import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface RiskGaugeProps {
  score: number;
}

const RiskGauge: React.FC<RiskGaugeProps> = ({ score }) => {
  // Determine color based on score
  let color = '#10b981'; // Emerald 500
  let label = 'Low Risk';
  let subtext = 'Likely Safe';
  
  if (score > 35) {
    color = '#f59e0b'; // Amber 500
    label = 'Medium Risk';
    subtext = 'Caution Advised';
  }
  if (score > 70) {
    color = '#ef4444'; // Red 500
    label = 'High Risk';
    subtext = 'Manipulation Detected';
  }

  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  const emptyColor = '#f1f5f9';

  return (
    <div className="flex flex-col items-center justify-center h-full py-2">
      <div className="relative w-48 h-32">
        <ResponsiveContainer width={192} height={128}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="80%" // Moved down for semi-circle effect
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={85}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
              cornerRadius={6}
            >
              <Cell key="score" fill={color} />
              <Cell key="remaining" fill={emptyColor} />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-end mb-2">
             <span className="text-4xl font-extrabold text-slate-800 tracking-tight">{score}%</span>
        </div>
      </div>
      <div className="text-center -mt-2">
        <p className={`text-lg font-bold`} style={{ color }}>{label}</p>
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{subtext}</p>
      </div>
    </div>
  );
};

export default RiskGauge;
