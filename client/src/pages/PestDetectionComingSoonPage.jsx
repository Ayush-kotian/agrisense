import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar.jsx';
import { Bug, ArrowLeft, ShieldAlert, Sparkles, Camera, Cpu, CheckCircle } from 'lucide-react';

export const PestDetectionComingSoonPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar showBackToModules={true} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl text-center max-w-2xl w-full">
          
          <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-6 border border-amber-200 shadow-inner">
            <Bug className="w-10 h-10" />
          </div>

          <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300 inline-block mb-4">
            MODULE STATUS: COMING SOON
          </span>

          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
            Pest & Disease Detection
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-8 font-medium">
            This future module will allow farmers to upload crop leaf images and use Computer Vision AI to identify possible pests, plant diseases, and nutrient deficiencies.
          </p>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-left mb-8">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-farm-600" />
              <span>Planned Computer Vision Architecture:</span>
            </h3>
            <div className="space-y-3 text-xs text-slate-700 font-medium">
              <div className="flex items-center gap-3">
                <Camera className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Upload high-resolution photo of affected leaf or plant stem</span>
              </div>
              <div className="flex items-center gap-3">
                <Cpu className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Deep Learning CNN classification across 38+ crop disease categories</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Instant treatment recommendations and pesticide dosage guidance</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <Link
              to="/modules"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to AgriSense Services</span>
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
};
