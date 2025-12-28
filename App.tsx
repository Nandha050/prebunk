import React, { useState } from 'react';
import { Shield, Info, Lock } from 'lucide-react';
import InputSection from './components/InputSection';
import ResultCard from './components/ResultCard';
import { analyzeContent } from './services/geminiService';
import { AnalysisResult, AnalysisStatus } from './types';
import { APP_NAME, APP_TAGLINE } from './constants';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async (text: string, image: string | null, mimeType: string | null) => {
    setStatus(AnalysisStatus.ANALYZING);
    setErrorMsg(null);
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
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 selection:bg-primary-100 selection:text-primary-900">
      
      {/* Navbar */}
      <nav className="glass-panel sticky top-0 z-50 border-b border-white/40">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4 group cursor-pointer" onClick={handleReset}>
            {/* Custom Logo */}
            <div className="relative">
              <svg width="48" height="48" viewBox="0 0 48 48" className="transition-transform group-hover:scale-105">
                <defs>
                  <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#2563eb', stopOpacity: 1 }} />
                    <stop offset="50%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: '#1d4ed8', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                {/* Outer Shield */}
                <path 
                  d="M24 4 L38 10 L38 22 C38 32 31 40 24 44 C17 40 10 32 10 22 L10 10 Z" 
                  fill="url(#logoGradient)" 
                  className="drop-shadow-lg"
                />
                {/* Inner Shield Accent */}
                <path 
                  d="M24 10 L32 14 L32 22 C32 28 28 34 24 37 C20 34 16 28 16 22 L16 14 Z" 
                  fill="white" 
                  opacity="0.3"
                />
                {/* AI Brain Symbol */}
                <circle cx="24" cy="22" r="6" fill="white" opacity="0.9" />
                <path 
                  d="M21 22 L23 24 L27 20" 
                  stroke="#2563eb" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  fill="none"
                />
                {/* Scanning Lines */}
                <line x1="24" y1="28" x2="24" y2="34" stroke="white" strokeWidth="2" opacity="0.8" strokeLinecap="round"/>
                <line x1="20" y1="30" x2="20" y2="32" stroke="white" strokeWidth="1.5" opacity="0.6" strokeLinecap="round"/>
                <line x1="28" y1="30" x2="28" y2="32" stroke="white" strokeWidth="1.5" opacity="0.6" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-primary-700 transition-colors flex items-center gap-2">
                  {APP_NAME}
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary-100 text-primary-700 border border-primary-300">AI</span>
                </h1>
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{APP_TAGLINE}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600">
                <Lock size={12} />
                <span>Private & Secure</span>
             </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="grow p-4 md:p-8 flex flex-col">
        <div className="max-w-4xl mx-auto w-full grow flex flex-col">
            
            {status === AnalysisStatus.IDLE && (
                <div className="text-center mb-12 mt-16 animate-fade-in space-y-8">
                    <div className="space-y-4">
                      <h2 className="text-5xl md:text-6xl font-black text-slate-900 mb-4 tracking-tight leading-tight">
                        Spot the <span className="text-transparent bg-clip-text bg-linear-to-r from-red-600 to-orange-500">fake</span>.<br/>
                        <span className="text-transparent bg-clip-text bg-linear-to-r from-primary-600 to-primary-500 text-4xl md:text-5xl">
                            Before it takes hold.
                        </span>
                      </h2>
                      <p className="text-lg md:text-xl text-slate-700 max-w-3xl mx-auto leading-relaxed font-medium">
                        The world's most advanced AI engine for detecting text manipulation, deepfakes, and cognitive warfare techniques. Analyze any content in seconds.
                      </p>
                    </div>
                </div>
            )}

            {status === AnalysisStatus.IDLE && (
                <InputSection onAnalyze={handleAnalyze} isLoading={false} />
            )}

            {status === AnalysisStatus.ANALYZING && (
                <div className="grow flex flex-col items-center justify-center animate-fade-in min-h-100 space-y-10 px-4">
                    {/* Advanced Multi-layer Spinner */}
                    <div className="relative w-40 h-40">
                        {/* Outer glow effect */}
                        <div className="absolute inset-0 rounded-full bg-primary-400 opacity-20 animate-ping"></div>
                        
                        {/* Outer rotating ring with gradient */}
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 border-r-cyan-500 animate-spin shadow-lg shadow-blue-400/30"></div>
                        
                        {/* Middle rotating ring (opposite direction) */}
                        <div className="absolute inset-6 rounded-full border-3 border-transparent border-b-primary-500 border-l-blue-400 animate-spin shadow-md shadow-primary-300/30" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                        
                        {/* Inner pulsing ring */}
                        <div className="absolute inset-12 rounded-full border-2 border-primary-300 animate-pulse"></div>
                        
                        {/* Center icon with glow */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="relative">
                                <div className="absolute inset-0 rounded-full bg-blue-500 blur-xl opacity-40 animate-pulse"></div>
                                <svg width="48" height="48" viewBox="0 0 48 48" className="relative animate-bounce">
                                  <defs>
                                    <linearGradient id="analyzeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
                                      <stop offset="100%" style={{ stopColor: '#2563eb', stopOpacity: 1 }} />
                                    </linearGradient>
                                  </defs>
                                  <path 
                                    d="M24 4 L38 10 L38 22 C38 32 31 40 24 44 C17 40 10 32 10 22 L10 10 Z" 
                                    fill="url(#analyzeGradient)" 
                                  />
                                  <circle cx="24" cy="22" r="6" fill="white" opacity="0.9" className="animate-pulse" />
                                  <path 
                                    d="M21 22 L23 24 L27 20" 
                                    stroke="#2563eb" 
                                    strokeWidth="2" 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    fill="none"
                                  />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    {/* Animated Status Text */}
                    <div className="text-center space-y-4 max-w-xl">
                        <h3 className="text-3xl font-black text-slate-900 tracking-tight">
                            <span className="bg-clip-text text-transparent bg-linear-to-r from-blue-600 to-primary-600">
                                Analyzing patterns
                            </span>
                            <span className="inline-block animate-pulse">...</span>
                        </h3>
                        <p className="text-base text-slate-700 font-semibold flex items-center justify-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-100 border border-blue-300 animate-pulse">
                                <span className="inline-block w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
                                <span>Scanning artifacts</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-100 border border-primary-300 animate-pulse" style={{ animationDelay: '0.3s' }}>
                                <span className="inline-block w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                                <span>Detecting triggers</span>
                            </span>
                        </p>
                    </div>
                    
                    {/* Advanced Progress Bar */}
                    <div className="w-full max-w-md space-y-3">
                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                            <div className="h-full bg-linear-to-r from-blue-600 via-primary-500 to-cyan-400 rounded-full" style={{ animation: 'shimmer 2s infinite' }}></div>
                        </div>
                        <div className="flex justify-between text-xs font-semibold text-slate-500">
                            <span className="animate-pulse">Processing content</span>
                            <span className="animate-pulse" style={{ animationDelay: '0.5s' }}>AI Analysis</span>
                        </div>
                    </div>
                </div>
            )}

            {status === AnalysisStatus.ERROR && (
                 <div className="max-w-lg mx-auto text-center mt-12 bg-white p-8 rounded-2xl shadow-xl border-2 border-red-200 animate-fade-in">
                    <div className="w-14 h-14 bg-linear-to-br from-red-100 to-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Shield size={28} className="animate-bounce" />
                    </div>
                    <h3 className="text-xl font-extrabold text-red-700 mb-2">Analysis Interrupted</h3>
                    <p className="text-slate-600 mb-6 font-medium">{errorMsg}</p>
                    <button 
                        onClick={handleReset}
                        className="px-8 py-3 bg-linear-to-r from-red-600 to-red-500 text-white rounded-lg font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 active:scale-95 active:translate-y-0"
                    >
                        ↻ Try again
                    </button>
                 </div>
            )}

            {status === AnalysisStatus.COMPLETED && result && (
                <ResultCard result={result} onReset={handleReset} />
            )}

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/50 backdrop-blur-sm mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
             <div className="text-center md:text-left">
                <p className="text-sm font-semibold text-slate-900">{APP_NAME} &copy; {new Date().getFullYear()}</p>
                <p className="text-xs text-slate-500 mt-1">AI-Powered Cognitive Security</p>
             </div>
             <div className="text-xs text-slate-400 max-w-sm text-center md:text-right">
                Analysis provided by Gemini 2.0. This tool provides educational context and pattern matching, not absolute truth verification.
             </div>
        </div>
      </footer>

    </div>
  );
};

export default App;
