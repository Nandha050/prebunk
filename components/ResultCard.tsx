import React from 'react';
import { AnalysisResult } from '../types';
import RiskGauge from './RiskGauge';
import { ShieldAlert, Zap, Brain, CheckCircle, Info, ScanEye, RefreshCw } from 'lucide-react';

interface ResultCardProps {
  result: AnalysisResult;
  onReset: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onReset }) => {
  const isHighRisk = result.risk_score > 70;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in">
      
      {/* Dashboard Header */}
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-300 overflow-hidden hover:shadow-3xl transition-all duration-300">
        <div className={`h-4 w-full ${isHighRisk ? 'bg-linear-to-r from-red-600 via-red-500 to-orange-500' : 'bg-linear-to-r from-primary-600 via-primary-500 to-primary-400'}`} />
        
        <div className="p-10 md:p-12 grid grid-cols-1 md:grid-cols-3 gap-10">
            
            {/* Left: Risk Gauge */}
            <div className="flex flex-col items-center justify-center border-b md:border-b-0 md:border-r-2 border-slate-300 pb-8 md:pb-0 md:pr-10 bg-linear-to-b from-slate-50 via-white to-transparent">
                <RiskGauge score={result.risk_score} />
            </div>

            {/* Right: Key Findings */}
            <div className="md:col-span-2 flex flex-col justify-center space-y-8">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    <div className="space-y-3">
                        <div className="flex items-center space-x-2 text-primary-600">
                            <Brain size={18} className="font-bold" />
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-600">Primary Emotion Trigger</span>
                        </div>
                        <h3 className="text-4xl font-black text-slate-900 capitalize leading-tight">
                            {result.emotion}
                        </h3>
                    </div>
                    
                    <div className="flex flex-col items-start md:items-end space-y-3">
                        <div className="flex items-center space-x-2 text-primary-600">
                            <Info size={18} />
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-600">Content Classification</span>
                        </div>
                         <span className="px-5 py-2.5 rounded-full bg-linear-to-r from-primary-200 to-primary-100 text-primary-900 font-black text-sm border-2 border-primary-300 shadow-lg">
                            {result.context_classification || 'General Content'}
                        </span>
                    </div>
                </div>

                <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border-2 border-slate-200">
                     <div className="flex items-center space-x-2 text-primary-700">
                        <Zap size={18} className="font-bold" />
                        <span className="text-sm font-black uppercase tracking-widest">Detected Manipulation Patterns</span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {result.techniques.length > 0 ? (
                            result.techniques.map((tech, idx) => (
                                <span key={idx} className="bg-linear-to-r    text-red-900 px-5 py-2.5 border-black-200 border-2 
                                   rounded-xl text-sm font-bold  cursor-default">

                                    {tech}
                                </span>
                            ))
                        ) : (
                            <span className="text-slate-500 italic font-medium">✓ No specific manipulation patterns detected.</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Deep Dive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        
        {/* Analysis Column */}
        <div className="bg-linear-to-br from-slate-50 via-white to-slate-50 rounded-3xl shadow-lg border-2 border-slate-300 p-8 md:p-10 flex flex-col h-full hover:shadow-2xl transition-all duration-300 hover:border-slate-400">
            <div className="flex items-center space-x-4 mb-8">
                <div className="p-4 bg-linear-to-br from-slate-300 to-slate-200 rounded-2xl text-slate-800 shadow-md">
                    <ScanEye size={28} className="font-bold" />
                </div>
                <div className="space-y-1">
                    <h4 className="font-black text-2xl text-slate-900">How It Works</h4>
                    <p className="text-sm text-slate-600 font-semibold">Content breakdown & psychological mechanisms</p>
                </div>
            </div>
            <p className="text-slate-800 leading-relaxed text-base grow font-medium">
                {result.why_it_works}
            </p>
        </div>

        {/* Action Column */}
        <div className="bg-linear-to-br from-primary-100 via-primary-50 to-white rounded-3xl shadow-lg border-3 border-primary-300 p-8 md:p-10 flex flex-col h-full hover:shadow-2xl transition-all duration-300 hover:border-primary-400">
            <div className="flex items-center space-x-4 mb-8">
                <div className="p-4 bg-linear-to-br from-slate-300 to-slate-200 rounded-2xl text-slate-800 shadow-md">
                    <ShieldAlert size={28} className="font-bold" />
                </div>
                <div className="space-y-1">
                    <h4 className="font-black text-2xl text-primary-900">Your Shield</h4>
                    <p className="text-sm text-primary-700 font-semibold">How to protect yourself</p>
                </div>
            </div>
            <p className="text-primary-900 leading-relaxed text-base font-semibold grow">
                {result.recommended_action}
            </p>
        </div>
      </div>

      <div className="flex justify-center pt-12 pb-8">
        <button
            onClick={onReset}
            className="group flex items-center space-x-2 px-8 py-4 text-slate-800 font-bold text-base transition-all duration-300 border-3 border-slate-400 hover:border-primary-600 hover:bg-linear-to-r hover:from-primary-600 hover:to-primary-500 rounded-2xl hover:shadow-2xl shadow-lg transform hover:scale-105 active:scale-95"
        >
            <RefreshCw size={20} className="group-hover:rotate-180 transition-transform duration-700" />
            <span>Analyze Another Content</span>
        </button>
      </div>

    </div>
  );
};

export default ResultCard;
