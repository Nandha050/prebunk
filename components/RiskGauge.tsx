import React from 'react';
import ScoreGauge, { getRiskGaugeMeta } from './ScoreGauge';

interface RiskGaugeProps {
  score: number;
}

const RiskGauge: React.FC<RiskGaugeProps> = ({ score }) => {
  const meta = getRiskGaugeMeta(score);
  return (
    <ScoreGauge
      score={score}
      title="Manipulation Risk"
      {...meta}
    />
  );
};

export default RiskGauge;
