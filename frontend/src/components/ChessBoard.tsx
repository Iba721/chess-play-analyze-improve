import React from 'react';
import { Chess } from 'chess.js';
import '../styles/ChessBoard.css';

interface ChessBoardProps {
  fen: string;
  pieceTheme: string;
  selectedSquare: string | null;
  lastMove: { from: string; to: string } | null;
  onSquareClick: (square: string) => void;
  highlightMoves: string[];
onPieceMouseDown: (
  square: string,
  imageSrc: string,
  e: React.MouseEvent
) => void;
  boardRef: React.RefObject<HTMLDivElement>;
}

const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  pieceTheme,
  selectedSquare,
  lastMove,
  onSquareClick,
  highlightMoves,
  onPieceMouseDown,
  boardRef,
}) => {
  const chess = new Chess();
  chess.load(fen);
  const board = chess.board();

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  type Piece = ReturnType<Chess['board']>[number][number];

  const getPieceImage = (piece: Piece): string => {
  if (!piece) return '';

  const color = piece.color; // w or b
  const typeMap: Record<string, string> = {
    p: 'P',
    r: 'R',
    n: 'N',
    b: 'B',
    q: 'Q',
    k: 'K'
  };

  return `/assets/pieces/${pieceTheme}/${color}${typeMap[piece.type]}.svg`;
};
    
   
  const getSquareColor = (row: number, col: number): string => {
    return (row + col) % 2 === 0 ? 'light' : 'dark';
  };

  const isSquareHighlighted = (file: string, rank: string): boolean => {
    const square = file + rank;
    return highlightMoves.includes(square);
  };

  return (
    <div className="chessboard" ref={boardRef}>
      {ranks.map((rank, rankIndex) => (
        <div key={rank} className="rank">
          <div className="rank-label">{rank}</div>
          {files.map((file, fileIndex) => {
            const square = file + rank;
            const piece = board?.[rankIndex]?.[fileIndex] ?? null;
            const isSelected = selectedSquare === square;
            const isLastMove = lastMove && (square === lastMove.from || square === lastMove.to);
            const isHighlighted = isSquareHighlighted(file, rank);
            const squareColor = getSquareColor(rankIndex, fileIndex);

            return (
<div
  key={square}
  className={`square ${squareColor} ${
    isSelected ? 'selected' : ''
  } ${isLastMove ? 'last-move' : ''} ${
    isHighlighted ? 'highlighted' : ''
  }`}
    onClick={() => onSquareClick(square)}
>
                {piece && (
                  <img
  className="piece-image"
  src={getPieceImage(piece)}
  alt=" "
   draggable={ false }
onMouseDown={(e) => {
  onPieceMouseDown(square, getPieceImage(piece), e);
}}
/>
                )}
                {isHighlighted && <div className="move-dot" />}
              </div>
            );
          })}
          <div className="rank-label">{rank}</div>
        </div>
      ))}
      <div className="file-labels">
        <div className="label-offset"></div>
        {files.map(file => (
          <div key={file} className="file-label">{file}</div>
        ))}
        <div className="label-offset"></div>
      </div>
    </div>
  );
};

export default ChessBoard;
