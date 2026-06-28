import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ChessBoard from './components/ChessBoard';
import EvalBar from './components/EvalBar';
import GameReview from './components/GameReview';
import './styles/App.css';
import logo from './assets/logo.png';

interface LegalMove {
  from: string;
  to: string;
  piece: string;
}

interface BoardState {
  fen: string;
  legalMoves: LegalMove[];
  gameOver: boolean;
  result: string;
  history: any[];
  turn: 'w' | 'b';
}

interface Evaluation {
  score: number;
  mate: number | null;
  depth: number;
  nodes: number;
  nps: number;
  bestMove: string;
  principalVariation: string[];
}

const App: React.FC = () => {
  const [boardState, setBoardState] = useState<BoardState>({
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    legalMoves: [],
    gameOver: false,
    result: 'ongoing',
    history: [],
    turn: 'w'
  });

 const soundPaths = {
  moveSelf: "/sounds/move-self.mp3",
  moveOpponent: "/sounds/move-opponent.mp3",
  capture: "/sounds/capture.mp3",
  check: "/sounds/move-check.mp3",
  castle: "/sounds/castle.mp3",
  promote: "/sounds/promote.mp3",
  start: "/sounds/game-start.mp3",
  end: "/sounds/game-end.mp3",
  draw: "/sounds/draw.mp3",
}; 

const audioRef = useRef<HTMLAudioElement | null>(null);

const playSound = (src: string) => {
  if (!audioRef.current) {
    audioRef.current = new Audio();
  }

  audioRef.current.pause();
  audioRef.current.src = src;
  audioRef.current.currentTime = 0;
  audioRef.current.play().catch(console.error);
};

const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [depth, setDepth] = useState(20);
  const [gameMode, setGameMode] = useState<'review' | 'play'>('play');
  const [playerColor, setPlayerColor] = useState<'white' | 'black'>('white');
  const [reviewMoves, setReviewMoves] = useState<any[]>([]);
  const [reviewFen, setReviewFen] = useState<string | null>(null);
  const [vsAI, setVsAI] = useState(true);
  const aiRequestRef = useRef(0);
  const [draggedSquare, setDraggedSquare] = useState<string | null>(null);
  const [mouseDownSquare, setMouseDownSquare] = useState<string | null>(null);
const dragStartPos = useRef({ x: 0, y: 0 });
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [draggedPieceImage, setDraggedPieceImage] = useState<string | null>(null);
  const [wasDragging, setWasDragging] = useState(false);
  const [mousePosition, setMousePosition] = useState({
  x: 0,
  y: 0
});

  const [pieceTheme, setPieceTheme] = useState("Alpha");
  
  const pieceThemes = [
  "Alpha",
  "Anarcandy",
  "Caliente",
  "California",
  "Cardinal",
  "Cburnett",
  "Celtic",
  "Chess7",
  "Chessnut",
  "Companion",
  "Cooke",
  "Disguised",
  "Dubrovny",
  "Fantasy",
  "Firi",
  "Fresca",
  "Gioco",
  "Governor",
  "Horsey",
  "Icpieces",
  "Kiwen-suwi",
  "Kosal",
  "Leipzig",
  "Letter",
  "Maestro",
  "Merida",
  "Mpchess",
  "Papercut",
  "Pirouetti",
  "Pixel",
  "Reillycraig",
  "Rhosgfx",
  "Riohacha",
  "Shahi-ivory-brown",
  "Shapes",
  "Spatial",
  "Staunty",
  "Tatiana",
  "Totoy",
  "Xebg"
];

useEffect(() => {
  fetchBoardState();
  evaluatePosition(boardState.fen);
}, []);

  const [promotionMove, setPromotionMove] = useState<{
  from: string;
  to: string;
} | null>(null);

  // Fetch board state on mount and after moves
  useEffect(() => {
const handleMouseMove = (e: MouseEvent) => {
  setMousePosition({
    x: e.clientX,
    y: e.clientY
  });

  if (!mouseDownSquare) return;

  const dx = e.clientX - dragStartPos.current.x;
  const dy = e.clientY - dragStartPos.current.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance > 8 && !draggedSquare) {
    setDraggedSquare(mouseDownSquare);
    setWasDragging(true);
  }
};

 window.addEventListener("mousemove", handleMouseMove);

  return () => {
    window.removeEventListener("mousemove", handleMouseMove);
  };
}, [mouseDownSquare, draggedSquare]);

useEffect(() => {
const handleMouseUp = (e: MouseEvent) => {
  console.log("MOUSE UP FIRED");

  // CLICK (not drag)
  if (!wasDragging) {
    if (mouseDownSquare) {
      handleSquareClick(mouseDownSquare);
    }

    setMouseDownSquare(null);
    setDraggedPieceImage(null);
    return;
  }


    if (!draggedSquare || !boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
   console.log("boardRef:", boardRef.current);

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (
      x < 0 ||
      y < 0 ||
      x > rect.width ||
      y > rect.height
    ) {
setDraggedSquare(null);
setDraggedPieceImage(null);
setMouseDownSquare(null);
setWasDragging(false);
      return;
    }

    const squareSize = rect.width / 8;

    const fileIndex = Math.floor(x / squareSize);
    const rankIndex = Math.floor(y / squareSize);

    const files = ['a','b','c','d','e','f','g','h'];
    const ranks = ['8','7','6','5','4','3','2','1'];

    const targetSquare = files[fileIndex] + ranks[rankIndex];
      console.log("Dropped on:", targetSquare);

    if (needsPromotion(draggedSquare, targetSquare)) {
  setPromotionMove({
    from: draggedSquare,
    to: targetSquare
  });
} else {
  makeMove(draggedSquare, targetSquare);
}

setDraggedSquare(null);
setDraggedPieceImage(null);
setMouseDownSquare(null);
setWasDragging(false);
  };

  window.addEventListener("mouseup", handleMouseUp);

  return () => {
    window.removeEventListener("mouseup", handleMouseUp);
  };
}, [draggedSquare, wasDragging, mouseDownSquare]);

  const fetchBoardState = async () => {
  try {
  const response = await axios.get('/api/board');
    setBoardState(response.data);
  } catch (error) {
    console.error('Failed to fetch board state:', error);
  }
};

  const fetchReview = async () => {
  try {
  const response = await axios.get('/api/review');
    setReviewMoves(response.data);
  } catch (error) {
    console.error('Review fetch failed:', error);
  }
};

  const evaluatePosition = async (fen: string) => {
    setIsThinking(true);
    try {
      const response = await axios.post('/api/evaluate', { fen, depth });
      setEvaluation(response.data);
    } catch (error) {
      console.error('Evaluation failed:', error);
    } finally {
      setIsThinking(false);
    }
  };

const isAITurn = (turn: 'w' | 'b') => {
  return (
    (playerColor === 'white' && turn === 'b') ||
    (playerColor === 'black' && turn === 'w')
  );
};

  const handleSquareClick = (square: string) => {
   if (wasDragging) return; 


   if (
  gameMode === 'review' ||
  boardState.gameOver
) {
  return;
}

if (vsAI && isAITurn(boardState.turn)) {
  return;
}

    if (selectedSquare === null) {
      // First click - select piece
      const canMoveFromSquare = boardState.legalMoves.some(move => {
  if (move.from !== square) return false;

  if (vsAI) {
    if (playerColor === 'white' && boardState.turn !== 'w') return false;
    if (playerColor === 'black' && boardState.turn !== 'b') return false;
  }

  return true;
}); 
  console.log(boardState.legalMoves);

	if (canMoveFromSquare) {
  	   setSelectedSquare(square);
	}
    } else {
      // Second click - make move
      if (needsPromotion(selectedSquare, square)) {
        setPromotionMove({
        from: selectedSquare,
        to: square
      });
      } else {
        makeMove(selectedSquare, square);
        }
      setSelectedSquare(null);
    }
  };

  const makeMove = async (
    from: string,
    to: string,
    promotion?: string,
    isAIMove: boolean = false
) => {
    try {
        if (isAIMove) {
  playSound(soundPaths.moveOpponent);
} else {
  playSound(soundPaths.moveSelf);
}

    const response = await axios.post('/api/move', {
      from,
      to,
      promotion
    });

console.log("=== MOVE COMPLETE ===");
console.log("FEN:", response.data.fen);
console.log("TURN:", response.data.turn);
console.log("isAIMove:", isAIMove);
console.log("Should AI move:", isAITurn(response.data.turn));

if (response.data.success) {

if (response.data.isCheckmate) {
  playSound(soundPaths.end);
}
else if (response.data.isDraw) {
  playSound(soundPaths.draw);
}
else if (response.data.isCheck) {
  playSound(soundPaths.check);
}
else if (response.data.isCastle) {
  playSound(soundPaths.castle);
}
else if (response.data.isPromotion) {
  playSound(soundPaths.promote);
}
else if (response.data.isCapture) {
  playSound(soundPaths.capture);
}

    setBoardState({
      fen: response.data.fen,
      legalMoves: response.data.legalMoves,
      gameOver: response.data.gameOver,
      result: response.data.result,
      history: response.data.history,
      turn: response.data.turn
    }); // backend is source of truth
        
        // Get AI move after player moves
 const shouldAIMove =
  !response.data.gameOver &&
  !isAIMove &&
  isAITurn(response.data.turn);

console.log("shouldAIMove =", shouldAIMove);

if (shouldAIMove) {
  await getAIMove(response.data.fen);
} else {
  await evaluatePosition(response.data.fen);
}
}
}
 catch (error) {
      console.error('Move failed:', error);
    }
  };

  const getAIMove = async (fen: string) => {
       aiRequestRef.current++;
      const requestId = aiRequestRef.current;


    try {
    console.log("Requesting AI move for:", fen);

    const response = await axios.post('/api/bestmove', { fen, depth });

    console.log("AI response:", response.data);

     if (requestId !== aiRequestRef.current) {
        console.log("Old AI response ignored");
        return;
     }

      if (response.data.bestMove) {
        const from = response.data.bestMove.substring(0, 2);
        const to = response.data.bestMove.substring(2, 4);
        await makeMove(from, to, undefined, true);
      }
    } catch (error) {
      console.error('AI move failed:', error);
    }
  };

  const handleReset = async () => {
    try {
      const response = await axios.post('/api/reset');
      playSound(soundPaths.start);

      await fetchBoardState();
           
      setEvaluation(null);
      setSelectedSquare(null);
      setReviewFen(null);
      setReviewMoves([]);
      setGameMode('play');

      await evaluatePosition(response.data.fen);
    } catch (error) {
      console.error('Reset failed:', error);
    }
  };

  const handleUndo = async () => {
  try {
    aiRequestRef.current++;
    const response = await axios.post('/api/undo');

    if (response.data.success) {
      setBoardState({
        fen: response.data.fen,
        legalMoves: response.data.legalMoves,
        history: response.data.history,
        gameOver: response.data.gameOver,
        result: response.data.result,
        turn: response.data.turn
      });

      setSelectedSquare(null);

      await evaluatePosition(response.data.fen);
  if (
    !response.data.gameOver &&
    vsAI &&
    isAITurn(response.data.turn)
  ) {
    console.log("Undo resulted in AI turn, requesting move...");
    await getAIMove(response.data.fen);
  }
}
  } catch (error) {

    console.error('Undo failed:', error);
  }
};

  const needsPromotion = (from: string, to: string) => {
  const fromRank = from[1];
  const toRank = to[1];

  const pieceMove = boardState.legalMoves.find(
    move => move.from === from && move.to === to
  );

  if (!pieceMove) return false;

  return (
    pieceMove.piece === 'p' &&
    (toRank === '8' || toRank === '1')
  );
};

  return (
    <div className="app">
      <header className="header">
        <h1 className="app-title">
  <img src={logo} alt="logo" className="app-logo" />
  Chess Game
</h1>
        <div className="mode-selector">
          <button 
            className={gameMode === 'play' ? 'active' : ''} 
            onClick={() => setGameMode('play')}
          >
            Play
          </button>
          <button
            className={gameMode === 'review' ? 'active' : ''}
            onClick={async () => {
            setGameMode('review');
            await fetchReview();
            }}
          >
          Review
          </button> 
        </div>
      </header>

<main className="main-content">
  <div className="game-layout">

      <EvalBar
        evaluation={evaluation}
        isThinking={isThinking}
      />

    <div className="center-panel">
      <ChessBoard
        boardRef={boardRef}
        fen={reviewFen || boardState.fen}
        pieceTheme={pieceTheme}
        selectedSquare={selectedSquare}
        lastMove={boardState.history.length > 0 ? {
          from: boardState.history[boardState.history.length - 1].from,
          to: boardState.history[boardState.history.length - 1].to,
        } : null}
        onSquareClick={handleSquareClick}
        highlightMoves={
          selectedSquare
            ? boardState.legalMoves
                .filter((move: LegalMove) => move.from === selectedSquare)
                .map((move: LegalMove) => move.to)
            : []
        }

onPieceMouseDown={(square, imageSrc, e) => {
  setMouseDownSquare(square);
  setDraggedPieceImage(imageSrc);
}}
      />
      
      <div className="controls">
  <button onClick={handleReset} disabled={gameMode === 'review'}>
    New Game
  </button>

  <button
    onClick={handleUndo}
    disabled={boardState.history.length === 0 || gameMode === 'review'}
  >
    Undo Move
  </button>

  <div className="depth-selector">
    <label>Depth:</label>
    <input
      type="range"
      min="5"
      max="25"
      value={depth}
      onChange={(e) => setDepth(parseInt(e.target.value))}
    />
    <span>{depth}</span>
  </div>
</div> {/* controls closes here */}

</div> {/* center-panel closes here */}

<div className="theme-selector">
  <label>Pieces Theme</label>

  <select
    value={pieceTheme}
    className="theme-dropdown"
    onChange={(e) => setPieceTheme(e.target.value)}
  >
    {pieceThemes.map(theme => (
      <option key={theme} value={theme}>
        {theme}
      </option>
    ))}
  </select>
</div>

<div className="analysis-panel">
  {gameMode === 'review' && (
    <GameReview
      history={reviewMoves}
      onMoveClick={async (fen: string) => {
        setReviewFen(fen);
      }}
    />
  )}

      <div className="info-panel">
  <h3>Game Status</h3>

  <p>
    Status: {boardState.gameOver
      ? `Game Over - ${boardState.result}`
      : 'In Progress'}
  </p>

  <p>Moves: {boardState.history.length}</p>

  {evaluation && (
    <>
      <p>
        Evaluation:{' '}
        {evaluation.mate
          ? `M${evaluation.mate}`
          : `${evaluation.score > 0 ? '+' : ''}${evaluation.score.toFixed(2)}`}
      </p>

      <p>Best Move: {evaluation.bestMove}</p>
      <p>Depth: {evaluation.depth}</p>
    </>
  )}
</div>

  </div> {/* closes analysis-panel */}
</div> {/* closes game-layout */}

</main>

      
{draggedPieceImage && (
  <img
    src={draggedPieceImage}
    className="floating-piece"
    alt=""
    style={{
      left: mousePosition.x - 40,
      top: mousePosition.y - 40,
      width: "80px",
      height: "80px"
    }}
  />
)}


      {promotionMove && (
  <div className="promotion-popup">
    {['q', 'r', 'b', 'n'].map(piece => (
      <button
        key={piece}
        onClick={() => {
          makeMove(
            promotionMove.from,
            promotionMove.to,
            piece
          );
          setPromotionMove(null);
        }}
      >
        {piece.toUpperCase()}
      </button>
    ))}
  </div>
)}
    </div>
  );
};

export default App;
