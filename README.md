# 🌾 AgriSense: AI-Powered Smart Agriculture & Decision-Support Platform

![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/Frontend-React_18_%2B_Vite_%2B_TailwindCSS-61DAFB?logo=react)
![Node](https://img.shields.io/badge/Backend-Node.js_%2B_Express_%2B_MongoDB-339933?logo=node.js)
![Python](https://img.shields.io/badge/ML_Service-FastAPI_%2B_Scikit--Learn_%2B_SHAP-3776AB?logo=python)
![Voice](https://img.shields.io/badge/Voice_AI-Bilingual_(English_%26_Kannada)-FF6F00)

**AgriSense** is a comprehensive, production-ready AI smart farming decision-support platform designed to empower farmers with data-driven insights. It bridges complex agricultural science—soil chemistry, visual crop pathology, market volatility, and meteorological trends—into actionable, transparent, and farmer-friendly guidance.

---

## 🚀 Key Modules & Capabilities

### 1. 🧪 Smart Soil Lab Report Extraction & Unit Normalization
- **Multimodal Document AI**: Automatically ingests PDF, JPG, and PNG soil testing laboratory reports.
- **Unit Normalization Engine**: Automatically standardizes diverse lab reporting units (`mg/kg`, `%`, `ppm`) into uniform agronomic metrics (`kg/ha` for N, P, K).
- **Mandatory Farmer Review & Edit Gate**: Farmers can inspect, verify, adjust, or manually supply values before running predictive models.

### 2. 🌱 Precision Crop Recommendation
- **High-Accuracy ML Model**: Powered by a Random Forest Classifier trained across 22 major Indian agricultural crops, achieving **97.27% cross-validation accuracy**.
- **Multi-Factor Input**: Analyzes Nitrogen (N), Phosphorus (P), Potassium (K), Soil pH, Temperature, Humidity, and Rainfall.

### 3. 🔍 Explainable AI (XAI)
- **SHAP (SHapley Additive exPlanations) & LIME**: Unpacks "black-box" machine learning predictions.
- **Dual Perspective**: Provides simple visual feature attribution cards for farmers alongside technical bar charts for agricultural researchers.

### 4. 🔬 Two-Stage Crop Pest & Disease Diagnostic Suite
- **Stage 1 (Plant Gatekeeper)**: Validates whether an uploaded image is a genuine agricultural plant leaf, rejecting non-plant images (e.g., invoices, animals, objects) with polite guidance.
- **Stage 2 (Pathology Classification)**: Evaluates across **38 crop disease classes** (Rice blast, Tomato blight, Potato late blight, Apple scab, etc.).
- **Actionable Remedies**: Returns pathology classification, confidence scores, visual heatmap overlays, severity levels, and tailored **biological (organic)** and **chemical** treatment regimens.

### 5. 🎙️ Bilingual AI Voice Assistant ("Hi Agri" / "ಹಾಯ್ ಅಗ್ರಿ")
- **Wake Word Detection**: Background speech recognition responds to `"Hi Agri"`, `"Hey Agri"`, `"ಹಾಯ್ ಅಗ್ರಿ"`, or `"ಅಗ್ರಿ"`.
- **Fluent Native Kannada Speech**: Incorporates native Kannada speech synthesis (`kn-IN`) eliminating robotic pronunciation artifacts.
- **Regional Dialect & Slang Comprehension**: Recognizes regional slangs from North Karnataka, Coastal, Mandya, and Mysuru across all navigation and pages.
- **Voice Form Filling**: Translates Kannada numeral characters (`೦-೯`) and spoken words (`ತೊಂಬತ್ತು` ➔ `90`, `ನಲವತ್ತೆರಡು` ➔ `42`) to auto-populate agricultural forms.

### 6. 🌦️ Real-Time Agricultural Weather Forecast
- Live temperature, atmospheric humidity, precipitation levels, and 7-day predictive weather advisories.

### 7. 📈 APMC Mandi Market Trends & Analytics
- Live commodity market rates, 30-day historical price trends, and demand forecasting across Karnataka APMC mandis.

### 8. 💰 Profit & Yield Optimization Matrix
- Computes estimated yield per acre, gross revenue, farming expenditure (fertilizer, seeds, irrigation, labor), and net projected profit per crop.

### 9. 💧 Precision Irrigation Advisory
- Calculates crop-specific daily and weekly watering requirements based on soil texture, current humidity, and evapotranspiration rates.

---

## 🏗️ System Architecture

AgriSense is organized as a decoupled, multi-tier full-stack architecture:

```
agrisense/
├── client/          # Modern React 18 SPA (Vite, Tailwind CSS, Lucide Icons, Recharts)
├── server/          # Node.js + Express REST API Backend (MongoDB, JWT Auth, Multer, Gemini AI)
├── ml-service/      # Python Microservice (FastAPI, Scikit-learn, SHAP, Disease Classifier)
└── demo-samples/    # Verified test leaf samples for instant demo testing
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS, Lucide React, Recharts, Web Speech API |
| **Backend** | Node.js (ES Modules), Express.js, MongoDB (Mongoose), JWT, Multer, Axios, @google/generative-ai |
| **ML Microservice** | Python 3.10+, FastAPI, Uvicorn, Scikit-Learn, Pandas, NumPy, Joblib, Pillow, SHAP |
| **Database** | MongoDB |

---

## ⚡ Quickstart & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (v3.10 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port `27017`

---

### Step 1: Start the Python ML Microservice
```bash
cd ml-service
pip install -r requirements.txt
python training/train.py
python -m uvicorn api.main:app --host 127.0.0.1 --port 8000 --reload
```
*Microservice will be available at `http://127.0.0.1:8000` (Interactive Swagger docs at `http://127.0.0.1:8000/docs`).*

---

### Step 2: Start the Node.js Express Backend
```bash
cd server
npm install
cp .env.example .env   # (Configure your keys or use defaults)
npm run dev
```
*Backend server will run on `http://localhost:5000`.*

---

### Step 3: Start the React Frontend Client
```bash
cd client
npm install
npm run dev
```
*Client application will launch on `http://localhost:5174` (or `5173`).*

---

## 🔑 Environment Configuration

Create a `.env` file in the `server/` directory:

| Key | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Node.js Server Port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGODB_URI` | MongoDB Connection URL | `mongodb://127.0.0.1:27017/agrisense` |
| `JWT_SECRET` | Secret key for JWT signing | `your_jwt_secret_here` |
| `ML_SERVICE_URL` | Endpoint of the FastAPI service | `http://127.0.0.1:8000` |
| `GEMINI_API_KEY` | Google Gemini API Key (for PDF extraction) | Optional (built-in fallback parser active) |
| `WEATHER_API_KEY`| OpenWeather API Key | Optional (built-in meteorological fallback active) |
| `MARKET_API_KEY` | Data.gov.in Mandi API Key | Optional (built-in APMC Karnataka dataset active) |

---

## 🧪 Testing with Demo Samples

The repository includes ready-to-test sample images in `demo-samples/`:
- `sample_healthy_leaf.jpg` ➔ Verified healthy crop leaf
- `sample_rice_leaf_blast.jpg` ➔ Rice blast diagnostic test
- `sample_tomato_early_blight.jpg` ➔ Tomato early blight pathology test
- `sample_non_plant_invoice.jpg` ➔ Non-plant image rejection verification

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
