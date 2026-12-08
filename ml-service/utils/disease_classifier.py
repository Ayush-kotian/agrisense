"""
AgriSense Segmented Spectral Foliage Analyzer (OpenCV + NumPy)
Isolates leaf foreground from background using CIELAB (a*, b*) + HSV Saturation Otsu
thresholding and contour extraction, then measures Necrotic Lesions, Chlorosis, and
total Damaged Leaf Area with damage-synchronized severity computation.
"""

import io
import json
import sys
from typing import Dict, Any, Optional, Tuple

import cv2
import numpy as np
from PIL import Image


class PlantDiseaseDiagnosisEngine:
    """OpenCV-based leaf segmentation & spectral foliage damage analyzer."""

    @staticmethod
    def _normalize_three_percentages(healthy_px: int, necrotic_px: int, chlorosis_px: int) -> Tuple[float, float, float]:
        """Normalize three pixel counts to 1 decimal place so their sum equals 100.0%."""
        total = healthy_px + necrotic_px + chlorosis_px
        if total <= 0:
            return 0.0, 0.0, 0.0

        raw = [
            (healthy_px / total) * 100.0,
            (necrotic_px / total) * 100.0,
            (chlorosis_px / total) * 100.0,
        ]
        largest_idx = int(np.argmax(raw))
        rounded = [round(val, 1) for val in raw]
        others_sum = sum(rounded[i] for i in range(3) if i != largest_idx)
        rounded[largest_idx] = round(max(0.0, 100.0 - others_sum), 1)
        return rounded[0], rounded[1], rounded[2]

    @staticmethod
    def compute_severity_from_damage(damaged_pct: float) -> str:
        """
        Compute infection severity strictly from segmented damaged leaf area:
          < 10%         -> Mild Infection
          10% <= d <=30% -> Moderate Infection
          > 30%         -> Severe Infection
        """
        if damaged_pct < 10.0:
            return "Mild Infection"
        if damaged_pct <= 30.0:
            return "Moderate Infection"
        return "Severe Infection"

    @classmethod
    def analyze_leaf_spectrum(cls, img_rgb: Image.Image) -> Dict[str, Any]:
        """
        Step A: Segment leaf foreground from background using CIELAB (a*, b*) + HSV Saturation Otsu
                thresholding, morphological closing, and largest contour extraction.
        Step B: Classify interior leaf pixels into Necrotic Lesions, Chlorosis, and Green Tissue.
        """
        rgb_np = np.array(img_rgb, dtype=np.uint8)
        h_orig, w_orig = rgb_np.shape[:2]
        max_dim = max(h_orig, w_orig)
        if max_dim > 512:
            scale = 512.0 / max_dim
            rgb_np = cv2.resize(
                rgb_np,
                (max(64, int(w_orig * scale)), max(64, int(h_orig * scale))),
                interpolation=cv2.INTER_AREA,
            )

        hsv = cv2.cvtColor(rgb_np, cv2.COLOR_RGB2HSV)
        lab = cv2.cvtColor(rgb_np, cv2.COLOR_RGB2LAB)

        h_ch = hsv[:, :, 0]
        s_ch = hsv[:, :, 1]
        v_ch = hsv[:, :, 2]
        _, a_ch, b_ch = cv2.split(lab)

        # CIELAB botanical foreground score:
        # Green leaves have strongly negative a* (128 - a_ch > 0); yellow/tan/brown have positive b* (b_ch - 128 > 0).
        green_chrom = np.maximum(0.0, 128.0 - a_ch.astype(np.float32))
        warm_chrom = np.maximum(0.0, b_ch.astype(np.float32) - 128.0)
        leaf_lab_score = np.clip((green_chrom + warm_chrom) * 2.0, 0, 255).astype(np.uint8)

        # Otsu thresholding on HSV Saturation & CIELAB botanical score
        otsu_s_thresh, _ = cv2.threshold(s_ch, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        otsu_lab_thresh, _ = cv2.threshold(leaf_lab_score, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

        fg_s = (s_ch > max(36.0, float(otsu_s_thresh))) & (leaf_lab_score > 6)
        fg_lab = leaf_lab_score > max(14.0, float(otsu_lab_thresh))

        # Include chlorophyll, autumn yellow/red, and dark-brown leaf pixels inside foreground
        botanical_hue = (h_ch >= 14) & (h_ch <= 92) & (s_ch > 35) & (v_ch > 30)
        fg_combined = fg_s | fg_lab | botanical_hue

        neutral_white_bg = (s_ch < 25) & (v_ch > 200) & (leaf_lab_score < 14)
        pitch_black_bg = (v_ch < 14) & (leaf_lab_score < 12)
        fg_clean = (fg_combined & (~neutral_white_bg) & (~pitch_black_bg)).astype(np.uint8) * 255

        # Morphological closing & opening to keep clean leaf boundary and small spot centers
        close_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
        open_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        fg_closed = cv2.morphologyEx(fg_clean, cv2.MORPH_CLOSE, close_kernel)
        fg_opened = cv2.morphologyEx(fg_closed, cv2.MORPH_OPEN, open_kernel)

        botanical_coverage = float(np.mean(botanical_hue))
        total_pixels = float(fg_opened.size)

        leaf_mask_u8 = np.zeros_like(fg_opened)
        if botanical_coverage > 0.78:
            leaf_mask_u8 = np.where((~neutral_white_bg) & (~pitch_black_bg), 255, 0).astype(np.uint8)
        else:
            contours_ext, _ = cv2.findContours(fg_opened, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            if contours_ext:
                largest_contour = max(contours_ext, key=cv2.contourArea)
                largest_area = float(cv2.contourArea(largest_contour))
                if largest_area >= 0.025 * total_pixels:
                    contour_gate = np.zeros_like(fg_opened)
                    cv2.drawContours(contour_gate, [largest_contour], -1, 255, thickness=cv2.FILLED)
                    for cnt in contours_ext:
                        if float(cv2.contourArea(cnt)) >= 0.20 * largest_area:
                            cv2.drawContours(contour_gate, [cnt], -1, 255, thickness=cv2.FILLED)

                    gated_fg = cv2.bitwise_and(fg_opened, contour_gate)
                    # Fill small interior spot holes (gray/tan necrotic centers) inside the leaf blade
                    inv_fg = cv2.bitwise_not(gated_fg)
                    holes_contours, _ = cv2.findContours(inv_fg, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
                    filled_holes = gated_fg.copy()
                    for h_cnt in holes_contours:
                        if float(cv2.contourArea(h_cnt)) <= 0.03 * largest_area:
                            cv2.drawContours(filled_holes, [h_cnt], -1, 255, thickness=cv2.FILLED)
                    leaf_mask_u8 = cv2.bitwise_and(filled_holes, contour_gate)

        leaf_mask = leaf_mask_u8 > 0
        leaf_pixels = int(np.sum(leaf_mask))
        leaf_area_ratio = leaf_pixels / total_pixels if total_pixels > 0 else 0.0

        # Non-plant gatekeeper (rejects invoices, receipts, documents, blue UI screenshots)
        blue_purple_mask = (h_ch > 98) & (h_ch < 155) & (s_ch > 35)
        blue_ratio = float(np.mean(blue_purple_mask))
        foliage_signal_pixels = int(np.sum(leaf_mask & (((h_ch >= 10) & (h_ch <= 95)) | (v_ch < 85))))
        foliage_signal_ratio = foliage_signal_pixels / total_pixels if total_pixels > 0 else 0.0

        if leaf_area_ratio < 0.035 or foliage_signal_ratio < 0.035 or (blue_ratio > 0.22 and botanical_coverage < 0.05):
            return {
                "is_plant": False,
                "error": (
                    "This image does not appear to be a clear plant leaf or crop specimen. "
                    "Please capture a well-lit close-up photo of the affected leaf against a simple background."
                ),
            }

        # Step B: Mutually-exclusive intra-leaf pixel classification
        chlorophyll_green = (h_ch >= 35) & (h_ch <= 88) & (s_ch > 45) & (v_ch > 50)
        dark_necrotic = (v_ch < 45) | ((v_ch < 85) & (~chlorophyll_green))
        light_center_necrotic = (v_ch >= 85) & (v_ch <= 200) & ((s_ch < 32) | ((s_ch < 65) & (~chlorophyll_green)))
        rust_brown_necrotic = ((h_ch < 18) | (h_ch > 155)) & (s_ch > 40) & (v_ch <= 215)
        bleached_center_necrotic = (s_ch < 32) & (v_ch > 200)

        necrotic_mask = leaf_mask & (dark_necrotic | light_center_necrotic | rust_brown_necrotic | bleached_center_necrotic)
        chlorosis_mask = leaf_mask & (~necrotic_mask) & (h_ch >= 18) & (h_ch <= 34) & (s_ch > 50)
        healthy_mask = leaf_mask & (~necrotic_mask) & (~chlorosis_mask) & chlorophyll_green

        healthy_px = int(np.sum(healthy_mask))
        necrotic_px = int(np.sum(necrotic_mask))
        chlorosis_px = int(np.sum(chlorosis_mask))
        classified_px = healthy_px + necrotic_px + chlorosis_px

        if classified_px < 50:
            return {
                "is_plant": False,
                "error": "Could not detect identifiable leaf tissue in the uploaded image.",
            }

        healthy_pct, necrotic_pct, chlorosis_pct = cls._normalize_three_percentages(
            healthy_px, necrotic_px, chlorosis_px
        )
        damaged_pct = round(min(100.0, necrotic_pct + chlorosis_pct), 1)
        severity_label = cls.compute_severity_from_damage(damaged_pct)

        return {
            "is_plant": True,
            "leaf_area_ratio": round(leaf_area_ratio, 4),
            "necrotic_lesion_percent": necrotic_pct,
            "chlorosis_percent": chlorosis_pct,
            "damaged_percent": damaged_pct,
            "severity": severity_label,
        }

    @classmethod
    def diagnose(cls, image_bytes: bytes, crop_hint: Optional[str] = None) -> Dict[str, Any]:
        """Run OpenCV segmented spectral foliage validation and quantification."""
        try:
            img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        except Exception as exc:
            return {"is_plant": False, "error": f"Could not decode uploaded image: {exc}"}

        return cls.analyze_leaf_spectrum(img)


def _cli_main() -> int:
    args = [a for a in sys.argv[1:] if a != "--spectrum"]
    if not args:
        print(json.dumps({"is_plant": False, "error": "Usage: disease_classifier.py <image_path>"}))
        return 1

    try:
        with open(args[0], "rb") as f:
            result = PlantDiseaseDiagnosisEngine.diagnose(f.read())
        print(json.dumps(result, ensure_ascii=False))
        return 0
    except Exception as exc:
        print(json.dumps({"is_plant": False, "error": str(exc)}))
        return 1


if __name__ == "__main__":
    raise SystemExit(_cli_main())
