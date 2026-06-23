import React, { useState } from 'react';
import '../styles/GameReview.css';

interface MoveHistory {
  move: {
    from: string;
    to: string;
    san: string;
    lan: string;
    color: string;
  };
  fen: string;
  evaluation: number;
  classification: string;
}

interface GameReviewProps {
  history: MoveHistory[];
  onMoveClick: (fen: string) => Promise<void>;
}

const GameReview: React.FC<GameReviewProps> = ({ history, onMoveClick }) => {
  const [selectedMoveIndex, setSelectedMoveIndex] = useState<number | null>(history.length ? 0 : null);

  const handleMoveClick = async (index: number) => {
    setSelectedMoveIndex(index);
      const move = history[index];
  if (move) {
    await onMoveClick(move.fen);
  }
};

const goPrevious = async () => {
  if (selectedMoveIndex === null || selectedMoveIndex <= 0) return;

  const newIndex = selectedMoveIndex - 1;
  setSelectedMoveIndex(newIndex);

  const move = history[newIndex];
  if (move) {
    await onMoveClick(move.fen);
  }
};

const goNext = async () => {
  if (selectedMoveIndex === null) {
    if (history.length > 0) {
      setSelectedMoveIndex(0);
      await onMoveClick(history[0].fen);
    }
    return;
  }

  if (selectedMoveIndex >= history.length - 1) return;

  const newIndex = selectedMoveIndex + 1;
  setSelectedMoveIndex(newIndex);

  const move = history[newIndex];
  if (move) {
    await onMoveClick(move.fen);
  }
};


    // Reconstruct FEN by replaying moves up to index
    // This would require the backend to provide FENs for each move

  // Group moves by pairs (white and black)
  const movePairs: Array<{ white: MoveHistory; black?: MoveHistory }> = [];
  for (let i = 0; i < history.length; i += 2) {
    movePairs.push({
      white: history[i],
      black: history[i + 1],
    });
  }

  return (
    <div className="game-review">
      <h3>Game Review</h3>
      <div className="moves-list">
        {movePairs.length === 0 ? (
          <p className="no-moves">No moves yet</p>
        ) : (
          movePairs.map((pair, pairIndex) => (
            <div key={pairIndex} className="move-pair">
              <span className="move-number">{pairIndex + 1}.</span>
              <button
                className={`move white-move ${selectedMoveIndex === pairIndex * 2 ? 'selected' : ''}`}
                onClick={() => handleMoveClick(pairIndex * 2)}
              >
                {pair.white.move.san} ({pair.white.classification})
              </button>
              {pair.black && (
                <button
                  className={`move black-move ${selectedMoveIndex === pairIndex * 2 + 1 ? 'selected' : ''}`}
                  onClick={() => handleMoveClick(pairIndex * 2 + 1)}
                >
                  {pair.black.move.san} ({pair.black.classification})
                </button>
              )}
            </div>
          ))
        )}
      </div>
      <div className="review-controls">
  <button
    onClick={goPrevious}
    disabled={selectedMoveIndex === null || selectedMoveIndex <= 0}
  >
    ← Previous
  </button>

  <button
    onClick={goNext}
    disabled={
      history.length === 0 ||
      selectedMoveIndex === history.length - 1
    }
  >
    Next →
  </button>
</div>
    </div>
  );
};

export default GameReview;
