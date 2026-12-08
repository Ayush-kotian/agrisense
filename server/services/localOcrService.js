import { execFile } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import util from 'util';

const execFileAsync = util.promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OCR_SCRIPT_PATH = path.join(__dirname, 'windowsOcr.ps1');

/**
 * Extracts text rows from an image or scanned PDF using the native OCR engine.
 * Preserves table row structure using word bounding boxes.
 *
 * @param {string} filePath - Absolute or relative path to the uploaded document
 * @param {'image'|'pdf'} mode - File processing mode
 * @returns {Promise<string>} Extracted plain text organized row-by-row
 */
export const runLocalOcr = async (filePath, mode = 'image') => {
  if (process.platform !== 'win32') {
    return '';
  }
  const absPath = path.resolve(filePath);

  try {
    const { stdout, stderr } = await execFileAsync(
      'powershell',
      [
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        OCR_SCRIPT_PATH,
        '-FilePath',
        absPath,
        '-Mode',
        mode
      ],
      {
        timeout: 45000,
        maxBuffer: 5 * 1024 * 1024,
        windowsHide: true
      }
    );

    if (stderr && stderr.trim()) {
      console.warn('[Local OCR Stderr]', stderr.trim());
    }

    return (stdout || '').trim();
  } catch (err) {
    console.error(`[Local OCR Error (${mode})]`, err.message);
    return '';
  }
};

export const extractTextFromImageOcr = async (filePath) => {
  return runLocalOcr(filePath, 'image');
};

export const extractTextFromPdfWithOcr = async (filePath) => {
  return runLocalOcr(filePath, 'pdf');
};
