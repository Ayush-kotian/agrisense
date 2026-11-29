import React from 'react';
import { Sprout } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-farm-600 flex items-center justify-center text-white">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-white">AgriSense</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md">
              AI-Powered Smart Farming Assistant converting soil laboratory data, environmental weather, and market trends into actionable agronomic decisions.
            </p>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Core Modules</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="hover:text-white transition-colors">Soil Report Extraction</span></li>
              <li><span className="hover:text-white transition-colors">Crop Recommendation ML</span></li>
              <li><span className="hover:text-white transition-colors">Explainable AI (XAI)</span></li>
              <li><span className="hover:text-white transition-colors">Market & Profit Analysis</span></li>
              <li><span className="hover:text-white transition-colors">Smart Irrigation</span></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Academic Context</h4>
            <p className="text-xs text-slate-400 mb-2">
              Final-Year CSE Major Project Demonstration.
            </p>
            <p className="text-xs text-slate-500">
              Built with Node.js, Express, MongoDB, Python ML (FastAPI, Scikit-Learn, SHAP) & React.
            </p>
          </div>
        </div>
        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} AgriSense. Decision support platform for modern farmers.
        </div>
      </div>
    </footer>
  );
};
