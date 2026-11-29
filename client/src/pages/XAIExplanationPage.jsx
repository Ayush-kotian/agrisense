import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getXaiExplanation } from '../services/cropService.js';
import { Sparkles, HelpCircle, ArrowLeft, CheckCircle2, Cpu, BarChart2, Loader2 } from 'lucide-react';

export const XAIExplanationPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const targetCrop = searchParams.get('crop') || 'rice';
  const N = searchParams.get('N') || 90;
  const P = searchParams.get('P') || 42;
  const K = searchParams.get('K') || 45;
  const ph = searchParams.get('ph') || 6.5;
  const temp = searchParams.get('temp') || 25;
  const humidity = searchParams.get('humidity') || 75;
  const rainfall = searchParams.get('rainfall') || 200;

  const [xaiData, setXaiData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchXai = async () => {
      try {
        const res = await getXaiExplanation({
          N, P, K, ph, temperature: temp, humidity, rainfall, crop: targetCrop
        });
        setXaiData(res.xai);
      } catch (err) {
        console.error('[XAI Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchXai();
  }, [targetCrop]);

  return (
    <SmartFarmingLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Navigation Back */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Crop Recommendations</span>
          </button>

          <span className="px-3 py-1 rounded-full bg-farm-100 text-farm-800 text-xs font-extrabold uppercase">
            Target Crop: {targetCrop}
          </span>
        </div>

        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-farm-100 text-farm-800 text-xs font-bold mb-2 border border-farm-200">
            <Sparkles className="w-4 h-4 text-farm-600" />
            <span>Explainable Artificial Intelligence (XAI)</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Why was <span className="text-farm-600 capitalize">{targetCrop}</span> recommended?
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Dual explanation breakdown: Farmer-Friendly Summary & Technical Feature Attribution Metrics
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-farm-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">Calculating SHAP feature importances...</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* PANEL 1: Simple Farmer-Friendly Explanation */}
            <div className="bg-gradient-to-r from-farm-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-farm-400 block mb-2">
                FARMER-FRIENDLY EXPLANATION
              </span>
              <h2 className="text-xl font-bold text-white mb-4">
                Agronomic Decision Rationale
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed font-medium bg-slate-800/60 p-4 rounded-2xl border border-slate-700">
                "{xaiData?.farmerFriendlyExplanation}"
              </p>
            </div>

            {/* PANEL 2: Detailed Technical Explanation for Project Demonstration (SHAP Metrics) */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-farm-600" />
                  <span>Technical Feature Attribution Breakdown (Academic Demo)</span>
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md font-mono">
                  SHAP TreeExplainer Metrics
                </span>
              </div>

              <div className="space-y-4">
                {xaiData?.featureImportances && Object.entries(xaiData.featureImportances).map(([feat, imp]) => {
                  const percentage = Math.round(imp * 100);
                  return (
                    <div key={feat} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-800 capitalize">{feat}</span>
                        <span className="text-farm-700">{percentage}% Model Weight</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-farm-600 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(percentage, 8)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </SmartFarmingLayout>
  );
};
