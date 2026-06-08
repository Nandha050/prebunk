import React from 'react';
import { AnalysisResult } from '../types';
import RiskGauge from './RiskGauge';
import AIIntensityGauge from './AIIntensityGauge';
import { ShieldAlert, Zap, Brain, Info, ScanEye, RefreshCw, Sparkles, Eye } from 'lucide-react';

interface ResultCardProps {
  result: AnalysisResult;
  onReset: () => void;
  imagePreview?: string | null;
}

const AI_KEYWORDS = ['ai', 'deepfake', 'synthetic', 'visual:', 'generative', 'fake image', 'gan'];

function isAITechnique(tech: string): boolean {
  const lower = tech.toLowerCase();
  return AI_KEYWORDS.some((kw) => lower.includes(kw));
}

function confidenceBadge(confidence: AnalysisResult['ai_confidence']) {
  const styles = {
    low: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    medium: 'bg-amber-100 text-amber-800 border-amber-300',
    high: 'bg-violet-100 text-violet-800 border-violet-300',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${styles[confidence]}`}>
      {confidence} confidence
    </span>
  );
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onReset, imagePreview }) => {
  const isHighRisk = result.risk_score > 70;
  const isHighAI = result.ai_intensity_score > 50;
  const showAI = imagePreview || result.ai_intensity_score > 0 || result.ai_artifacts.length > 0;

  const visualTechniques = result.techniques.filter(isAITechnique);
  const cognitiveTechniques = result.techniques.filter((t) => !isAITechnique(t));

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in">

      {/* Dashboard Header */}
      <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-700/50 overflow-hidden hover:border-slate-600 transition-all duration-300">
        <div className={`h-3 w-full ${isHighRisk ? 'bg-linear-to-r from-red-600 via-red-500 to-orange-500' : isHighAI ? 'bg-linear-to-r from-violet-600 via-purple-500 to-fuchsia-500' : 'bg-linear-to-r from-primary-600 via-primary-500 to-primary-400'}`} />

        <div className="p-8 md:p-10">
          <div className={`grid grid-cols-1 gap-8 ${showAI ? 'lg:grid-cols-[auto_1fr]' : 'md:grid-cols-3'}`}>

            {/* Gauges + Image Preview */}
            <div className={`flex flex-col items-center gap-6 ${showAI ? 'lg:border-r lg:border-slate-700/50 lg:pr-8' : 'md:border-r md:border-slate-700/50 md:pr-8 border-b md:border-b-0 border-slate-700/50 pb-8 md:pb-0'}`}>
              {imagePreview && (
                <div className="relative w-full max-w-[220px] rounded-2xl overflow-hidden border border-slate-700/50 shadow-lg group">
                  <img src={imagePreview} alt="Analyzed content" className="w-full h-40 object-cover" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <span className="text-white text-xs font-bold flex items-center gap-1">
                      <Eye size={12} /> Analyzed image
                    </span>
                  </div>
                </div>
              )}

              <div className={`flex ${showAI ? 'flex-row gap-6' : 'flex-col'} items-center justify-center w-full`}>
                <RiskGauge score={result.risk_score} />
                {showAI && <AIIntensityGauge score={result.ai_intensity_score} />}
              </div>

              {showAI && (
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-violet-600" />
                  {confidenceBadge(result.ai_confidence)}
                </div>
              )}
            </div>

            {/* Key Findings */}
            <div className={`flex flex-col justify-center space-y-6 ${showAI ? '' : 'md:col-span-2'}`}>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-primary-600">
                    <Brain size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Primary Emotion Trigger</span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black text-white capitalize leading-tight">
                    {result.emotion}
                  </h3>
                </div>

                <div className="flex flex-col items-start md:items-end space-y-2">
                  <div className="flex items-center space-x-2 text-primary-600">
                    <Info size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Content Classification</span>
                  </div>
                  <span className="px-4 py-2 rounded-full bg-primary-500/20 text-primary-300 font-bold text-sm border border-primary-500/30 shadow-sm">
                    {result.context_classification || 'General Content'}
                  </span>
                </div>
              </div>

              {/* AI Artifacts */}
              {showAI && result.ai_artifacts.length > 0 && (
                <div className="space-y-3 bg-violet-500/10 p-5 rounded-2xl border border-violet-500/20">
                  <div className="flex items-center space-x-2 text-violet-400">
                    <Sparkles size={16} />
                    <span className="text-sm font-black uppercase tracking-widest">AI Generation Artifacts</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.ai_artifacts.map((artifact, idx) => (
                      <span
                        key={idx}
                        className="bg-violet-500/20 text-violet-300 px-3 py-1.5 border border-violet-500/30 rounded-lg text-xs font-semibold shadow-sm"
                      >
                        {artifact}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Techniques */}
              <div className="space-y-4 bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                <div className="flex items-center space-x-2 text-primary-500">
                  <Zap size={16} />
                  <span className="text-sm font-black uppercase tracking-widest">Detected Patterns</span>
                </div>

                {result.techniques.length > 0 ? (
                  <div className="space-y-3">
                    {visualTechniques.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {visualTechniques.map((tech, idx) => (
                          <span
                            key={idx}
                            className="bg-violet-500/20 text-violet-300 px-4 py-2 border border-violet-500/30 rounded-xl text-sm font-bold"
                          >
                            {tech.replace(/^visual:\s*/i, '')}
                          </span>
                        ))}
                      </div>
                    )}
                    {cognitiveTechniques.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {cognitiveTechniques.map((tech, idx) => (
                          <span
                            key={idx}
                            className="bg-red-500/20 text-red-300 px-4 py-2 border border-red-500/30 rounded-xl text-sm font-bold"
                          >
                            {tech.replace(/^cognitive:\s*/i, '')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-slate-500 italic font-medium text-sm">No specific manipulation patterns detected.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Dive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-lg border border-slate-700/50 p-7 md:p-8 flex flex-col h-full hover:border-slate-600 transition-all duration-300">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-slate-800 rounded-xl text-slate-300">
              <ScanEye size={24} />
            </div>
            <div>
              <h4 className="font-black text-xl text-white">How It Works</h4>
              <p className="text-xs text-slate-400 font-semibold">Content breakdown & psychological mechanisms</p>
            </div>
          </div>
          <p className="text-slate-300 leading-relaxed text-sm grow">
            {result.why_it_works}
          </p>
        </div>

        <div className="bg-primary-900/20 backdrop-blur-xl rounded-3xl shadow-lg border border-primary-500/30 p-7 md:p-8 flex flex-col h-full hover:border-primary-500/50 transition-all duration-300">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-primary-500/20 rounded-xl text-primary-400">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h4 className="font-black text-xl text-white">Your Shield</h4>
              <p className="text-xs text-primary-400 font-semibold">How to protect yourself</p>
            </div>
          </div>
          <p className="text-primary-200 leading-relaxed text-sm font-medium grow">
            {result.recommended_action}
          </p>
        </div>
      </div>

      <div className="flex justify-center pt-8 pb-4">
        <button
          onClick={onReset}
          className="group flex items-center space-x-2 px-7 py-3.5 text-slate-300 font-bold text-sm transition-all duration-300 border border-slate-600 hover:border-primary-500 hover:bg-primary-600 hover:text-white rounded-2xl hover:shadow-lg transform hover:scale-105 active:scale-95"
        >
          <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-700" />
          <span>Analyze Another</span>
        </button>
      </div>
    </div>
  );
};

export default ResultCard;
