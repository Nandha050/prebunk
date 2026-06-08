import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface ScoreGaugeProps {
  score: number;
  color: string;
  label: string;
  subtext: string;
  title?: string;
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score, color, label, subtext, title }) => {
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full py-2">
      {title && (
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">{title}</p>
      )}
      <div className="relative w-44 h-28">
        <ResponsiveContainer width={176} height={112}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="80%"
              startAngle={180}
              endAngle={0}
              innerRadius={54}
              outerRadius={78}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
              cornerRadius={6}
            >
              <Cell key="score" fill={color} />
              <Cell key="remaining" fill="#334155" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-end mb-1">
          <span className="text-3xl font-extrabold text-white tracking-tight">{score}%</span>
        </div>
      </div>
      <div className="text-center -mt-1">
        <p className="text-base font-bold" style={{ color }}>{label}</p>
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{subtext}</p>
      </div>
    </div>
  );
};

export function getRiskGaugeMeta(score: number) {
  if (score > 70) return { color: '#ef4444', label: 'High Risk', subtext: 'Manipulation Detected' };
  if (score > 35) return { color: '#f59e0b', label: 'Medium Risk', subtext: 'Caution Advised' };
  return { color: '#10b981', label: 'Low Risk', subtext: 'Likely Safe' };
}

export function getAIGaugeMeta(score: number) {
  if (score > 70) return { color: '#7c3aed', label: 'Highly Synthetic', subtext: 'Strong AI Signals' };
  if (score > 50) return { color: '#a855f7', label: 'Likely AI', subtext: 'Multiple Artifacts' };
  if (score > 30) return { color: '#c084fc', label: 'Mixed Signals', subtext: 'Partial AI Signs' };
  if (score > 15) return { color: '#818cf8', label: 'Minor AI Touch', subtext: 'Light Enhancement' };
  return { color: '#34d399', label: 'Authentic', subtext: 'Human-Made' };
}

export default ScoreGauge;
