import React, { useState } from 'react';
import { Shield, Lock } from 'lucide-react';
import InputSection from './components/InputSection';
import ResultCard from './components/ResultCard';
import CollageBackground from './components/CollageBackground';
import { analyzeContent } from './services/geminiService';
import { AnalysisResult, AnalysisStatus } from './types';
import { APP_NAME, APP_TAGLINE } from './constants';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analyzedImage, setAnalyzedImage] = useState<string | null>(null);

  const isHome = status === AnalysisStatus.IDLE;

  const handleAnalyze = async (text: string, image: string | null, mimeType: string | null) => {
    setStatus(AnalysisStatus.ANALYZING);
    setErrorMsg(null);
    setAnalyzedImage(image);
    try {
      const data = await analyzeContent(text, image || undefined, mimeType || undefined);
      setResult(data);
      setStatus(AnalysisStatus.COMPLETED);
    } catch (err) {
      console.error(err);
      setErrorMsg("Unable to analyze content. Please try again later.");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleReset = () => {
    setStatus(AnalysisStatus.IDLE);
    setResult(null);
    setErrorMsg(null);
    setAnalyzedImage(null);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans relative text-white">

      {/* Background for all states */}
      <div className="fixed inset-0 z-0">
        <CollageBackground />
        <div className={`absolute inset-0 transition-all duration-700 ${isHome ? 'hero-overlay' : 'bg-slate-950/85 backdrop-blur-2xl'}`} />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 group cursor-pointer" onClick={handleReset}>
            <div className="relative">
              <svg width="40" height="40" viewBox="0 0 48 48" className="transition-transform group-hover:scale-105">
                <defs>
                  <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: '#1d4ed8', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                <path d="M24 4 L38 10 L38 22 C38 32 31 40 24 44 C17 40 10 32 10 22 L10 10 Z" fill="url(#logoGradient)" />
                <circle cx="24" cy="22" r="6" fill="white" opacity="0.9" />
                <path d="M21 22 L23 24 L27 20" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight flex items-center gap-2 transition-colors text-white group-hover:text-blue-200">
                {APP_NAME}
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/15 text-blue-200 border border-white/20">AI</span>
              </h1>
              <p className="text-[9px] uppercase tracking-widest font-semibold text-slate-300">{APP_TAGLINE}</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 border border-white/15 text-slate-200">
            <Lock size={11} />
            <span>Private & Secure</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 grow p-4 md:p-8 flex flex-col">
        <div className={`mx-auto w-full grow flex flex-col ${isHome ? 'max-w-3xl' : 'max-w-4xl'}`}>

          {isHome && (
            <div className="text-center mb-10 mt-10 md:mt-16 animate-fade-in space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-200 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Multimodal AI Detection Engine
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.15]">
                Spot the{' '}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-400">fake</span>
                <br />
                <span className="text-3xl md:text-4xl font-semibold text-slate-200">
                  before it takes hold.
                </span>
              </h2>
              <p className="text-sm md:text-base text-slate-300 max-w-lg mx-auto leading-relaxed">
                Detect text manipulation, AI-generated images, and deepfakes — with separate risk and AI intensity scores.
              </p>
            </div>
          )}

          {isHome && <InputSection onAnalyze={handleAnalyze} isLoading={false} />}

          {status === AnalysisStatus.ANALYZING && (
            <div className="grow flex flex-col items-center justify-center animate-fade-in min-h-96 space-y-8 px-4">
              <div className="relative w-32 h-32">
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 border-r-cyan-400 animate-spin" />
                <div className="absolute inset-4 rounded-full border-2 border-transparent border-b-violet-400 border-l-blue-300 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.2s' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-200">
                    <Shield size={24} className="text-white" />
                  </div>
                </div>
              </div>

              <div className="text-center space-y-3 max-w-md">
                <h3 className="text-2xl font-bold text-white">
                  {analyzedImage ? 'Scanning for AI artifacts' : 'Analyzing patterns'}
                  <span className="inline-block animate-pulse">...</span>
                </h3>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {analyzedImage ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 border border-violet-200 text-violet-700 text-xs font-medium">
                        <span className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-pulse" />
                        Pixel-level scan
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-medium">
                        <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
                        Deepfake detection
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-medium">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                        Manipulation scan
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium">
                        <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-pulse" />
                        Emotion triggers
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="w-full max-w-xs h-1 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-linear-to-r from-blue-500 to-violet-500 rounded-full" style={{ animation: 'shimmer 2s infinite' }} />
              </div>
            </div>
          )}

          {status === AnalysisStatus.ERROR && (
            <div className="max-w-md mx-auto text-center mt-16 bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 p-8 rounded-2xl animate-fade-in shadow-2xl">
              <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield size={24} />
              </div>
              <h3 className="text-lg font-bold text-red-400 mb-2">Analysis Interrupted</h3>
              <p className="text-slate-300 text-sm mb-5">{errorMsg}</p>
              <button
                onClick={handleReset}
                className="px-6 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors"
              >
                Try again
              </button>
            </div>
          )}

          {status === AnalysisStatus.COMPLETED && result && (
            <ResultCard result={result} onReset={handleReset} imagePreview={analyzedImage} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t mt-auto border-white/10 bg-black/20 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="text-center md:text-left">
            <p className="text-sm font-medium text-slate-200">{APP_NAME} &copy; {new Date().getFullYear()}</p>
            <p className="text-xs mt-0.5 text-slate-400">AI-Powered Cognitive Security</p>
          </div>
          <p className="text-[11px] max-w-sm text-center md:text-right text-slate-400">
            Powered by Gemini 3 Flash. Educational pattern matching — not absolute truth verification.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
