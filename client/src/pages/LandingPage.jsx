import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { Sprout, FileText, Cpu, TrendingUp, ShieldCheck, CloudSun, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-farm-50/80 via-white to-slate-50 py-20 lg:py-28 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-farm-100 text-farm-800 text-xs font-bold mb-6 border border-farm-200 shadow-xs">
              <Sparkles className="w-4 h-4 text-farm-600" />
              <span>AI-Powered Smart Farming Decision Support</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
              Empowering Farmers with <span className="text-farm-600 underline decoration-farm-300 decoration-wavy">Data-Driven</span> Crop Intelligence
            </h1>

            <p className="text-base sm:text-lg text-slate-600 mb-8 leading-relaxed font-medium">
              AgriSense integrates soil laboratory reports, real-time weather metrics, market price predictions, and explainable Machine Learning to recommend optimal crops and maximize agricultural profitability.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-base shadow-lg shadow-farm-600/25 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-base border border-slate-300 shadow-xs transition-all flex items-center justify-center"
              >
                Sign In to Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Project Introduction & How it Works */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-4">How AgriSense Works</h2>
            <p className="text-slate-600 text-sm sm:text-base">
              A 4-step decision-support framework converting complicated laboratory data into practical farming advice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', icon: FileText, title: 'Upload Lab Report', desc: 'AI reads PDF or image soil lab reports and extracts N, P, K, pH, and micronutrients.' },
              { step: '02', icon: ShieldCheck, title: 'Verify Soil Data', desc: 'Farmer inspects extracted values and confirms normalized soil parameter units.' },
              { step: '03', icon: Cpu, title: 'ML Crop Recommendation', desc: 'Trained Machine Learning algorithms analyze soil nutrients and weather conditions.' },
              { step: '04', icon: TrendingUp, title: 'Market & Profit Matrix', desc: 'Evaluate market prices, expected yields, estimated costs, and net farm profit.' },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.step} className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 hover:shadow-md transition-shadow relative">
                  <span className="text-3xl font-black text-slate-300 absolute top-4 right-4">{card.step}</span>
                  <div className="w-12 h-12 rounded-xl bg-farm-100 text-farm-700 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{card.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Features & AI/ML Section */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-farm-400 mb-2 block">
                Explainable Artificial Intelligence
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">
                Transparent Decision Support You Can Trust
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Unlike black-box models, AgriSense provides genuine Explainable AI (XAI) feature attributions. We show exactly why specific crops suit your farm based on soil Nitrogen, Phosphorus, Potassium, soil pH, ambient temperature, humidity, and rainfall patterns.
              </p>
              
              <ul className="space-y-3">
                {[
                  'Gemini Multimodal Document AI for automated lab report extraction',
                  'Trained Random Forest Classifier with high evaluation accuracy',
                  'SHAP (SHapley Additive exPlanations) for transparent model insights',
                  'Software-only irrigation demand calculator based on weather forecasts'
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-300">
                    <CheckCircle2 className="w-5 h-5 text-farm-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
                <span className="font-bold text-sm text-farm-400">Sample XAI Model Attribution</span>
                <span className="text-xs bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full font-mono">Target: Rice</span>
              </div>
              <div className="space-y-4">
                {[
                  { feature: 'Annual Rainfall (236 mm)', score: 'High Influence (+32%)', bar: 'w-[85%] bg-farm-500' },
                  { feature: 'Soil Nitrogen (90 kg/ha)', score: 'High Influence (+28%)', bar: 'w-[75%] bg-farm-500' },
                  { feature: 'Relative Humidity (82%)', score: 'Moderate Influence (+18%)', bar: 'w-[55%] bg-emerald-500' },
                  { feature: 'Soil pH (6.5)', score: 'Optimal (+12%)', bar: 'w-[40%] bg-teal-500' }
                ].map((row, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-200">{row.feature}</span>
                      <span className="text-farm-400">{row.score}</span>
                    </div>
                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${row.bar} rounded-full`}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-farm-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-black mb-4">Ready to Make Smarter Farming Decisions?</h2>
          <p className="text-farm-100 text-base mb-8">
            Upload your soil laboratory report and get personalized ML recommendations in under 60 seconds.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-farm-900 font-extrabold text-base shadow-lg hover:bg-farm-50 transition-all"
          >
            <span>Create Your Free Account</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};
