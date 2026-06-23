import React from 'react';
import '../styles/EvalBar.css';

interface Evaluation {
  score: number;
  mate: number | null;
  depth: number;
  nodes: number;
  nps: number;
  bestMove: string;
  principalVariation: string[];
}

interface EvalBarProps {
  evaluation: Evaluation | null;
  isThinking: boolean;
}

const EvalBar: React.FC<EvalBarProps> = ({ evaluation, isThinking }) => {

  if (!evaluation) {
    return <div className="eval-bar empty">No evaluation</div>;
  }

  // Calculate percentage (assuming range is -10 to +10)
  let percentage = 50;
  
  if (evaluation.mate) {
    // If mate is found, show as near 100% or 0%
    percentage = evaluation.mate > 0 ? 95 : 5;
  } else {
    // Convert score to percentage (assuming -10 to +10 is full range)
    const maxScore = 12;
    const normalizedScore = Math.max(-maxScore, Math.min(maxScore, evaluation.score));
    percentage = 50 + Math.tanh(evaluation.score / 4) * 50;
  }

  const scoreText = evaluation.mate 
    ? `M${evaluation.mate}` 
    : `${evaluation.score > 0 ? '+' : ''}${evaluation.score.toFixed(2)}`;

  return (
    <div className={`eval-bar-container ${isThinking ? 'thinking' : ''}`}>
      <div className="eval-bar-wrapper">
        <div className="eval-bar">
  <div
    className="eval-fill black"
    style={{ height: `${100 - percentage}%` }}
  />

  <div
    className="eval-fill white"
    style={{ height: `${percentage}%` }}
  />
</div>
      </div>

    </div>
  );
};

export default EvalBar;
