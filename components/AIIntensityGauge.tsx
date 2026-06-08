import React from 'react';
import ScoreGauge, { getAIGaugeMeta } from './ScoreGauge';

interface AIIntensityGaugeProps {
  score: number;
}

const AIIntensityGauge: React.FC<AIIntensityGaugeProps> = ({ score }) => {
  const meta = getAIGaugeMeta(score);
  return (
    <ScoreGauge
      score={score}
      title="AI Intensity"
      {...meta}
    />
  );
};

export default AIIntensityGauge;
