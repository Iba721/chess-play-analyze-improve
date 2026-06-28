import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { StockfishEngine } from './stockfish-engine';
import { ChessGame } from './chess-utils';
import { Square } from 'chess.js';

const app: Express = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Stockfish engine and chess game
const engine = new StockfishEngine();
const evalEngine = new StockfishEngine();
let game = new ChessGame();

function classifyMove(before: number, after: number, color: string): string {
  const loss =
    color === "w"
      ? before - after
      : after - before;

  const normalizedLoss = Math.max(0, loss);

  if (normalizedLoss < 0.2) return "Best";
  if (normalizedLoss < 0.5) return "Excellent";
  if (normalizedLoss < 1.0) return "Good";
  if (normalizedLoss < 2.0) return "Inaccuracy";
  if (normalizedLoss < 4.0) return "Mistake";
  return "Blunder";
}

// Routes

// Get current board state
app.get('/api/board', (req: Request, res: Response) => {
  res.json({
    fen: game.getFEN(),
    legalMoves: game.getLegalMoves(),
    gameOver: game.isGameOver(),
    result: game.getGameResult(),
    history: game.getHistory(),
    turn: game.getTurn()
  });
});

// Get legal moves for a square
app.get('/api/moves/:square', (req: Request, res: Response) => {
  const square = req.params.square;

  if (!/^[a-h][1-8]$/.test(square)) {
    return res.status(400).json({ error: "Invalid square" });
  }

  const moves = game.getLegalMovesForSquare(square as Square);
  res.json({ square, moves });
});

app.get('/api/review', async (req, res) => {
  const history = game.getHistory();
interface ReviewMove {
  move: any;
  fen: string;
  evaluation: number;
  classification: string;
}

const review: ReviewMove[] = [];

let previousEval = 0;

for (const item of history) {
    const evalAfter = await evalEngine.analyze(item.fen, 8);

    const classification = classifyMove(
   previousEval,
   evalAfter.score,
   item.move.color
);

    review.push({
        move: item.move,
        fen: item.fen,
        evaluation: evalAfter.score,
        classification
    });

    previousEval = evalAfter.score;
}

res.json(review);
});

// Make a move
app.post('/api/move', (req: Request, res: Response) => {
  try {
    const { from, to, promotion } = req.body;
if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) {
  return res.status(400).json({ success: false, error: "Invalid move squares" });
}
const result = game.makeMove(from as Square, to as Square, promotion);
    
    if (result) {
  const isCapture = !!result.captured;
  const isPromotion = !!result.promotion;
  const isCheck = result.san.includes("+");
  const isCheckmate = result.san.includes("#");
  const isCastle =
    result.san.includes("O-O");

  const isDraw =
    game.isGameOver() &&
    game.getGameResult().toLowerCase().includes("draw");

  res.json({
    success: true,
    fen: game.getFEN(),
    move: result,
    legalMoves: game.getLegalMoves(),
    gameOver: game.isGameOver(),
    result: game.getGameResult(),
    history: game.getHistory(),
    turn: game.getTurn(),

    isCapture,
    isPromotion,
    isCheck,
    isCheckmate,
    isCastle,
    isDraw
  });
    } else {
      res.status(400).json({ success: false, error: 'Invalid move' });
    }
  } catch (error) {
    res.status(400).json({ success: false, error: String(error) });
  }
});

// Get engine evaluation and best move
app.post('/api/evaluate', async (req: Request, res: Response) => {
  try {
    const { fen, depth = 20 } = req.body;

    console.log("EVALUATE REQUEST:", fen);

    if (!fen || typeof fen !== "string") {
      return res.status(400).json({ error: "Invalid FEN" });
    }

    const evaluation = await evalEngine.analyze(fen, depth);

    res.json(evaluation);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

// Get engine best move
app.post('/api/bestmove', async (req: Request, res: Response) => {
  try {
    const { fen, depth = 20 } = req.body;

    console.log("BESTMOVE REQUEST:", fen);

    const bestMove = await engine.getBestMove(fen, depth);

    console.log("BESTMOVE RESULT:", bestMove);

    res.json({ bestMove });
  } catch (error) {
    console.log("BESTMOVE ERROR:", error);
    res.status(500).json({ error: String(error) });
  }
});

// Reset game
app.post('/api/reset', (req: Request, res: Response) => {
  game = new ChessGame();
  res.json({ success: true, fen: game.getFEN() });
});

// Load FEN
app.post('/api/load-fen', (req: Request, res: Response) => {
  try {
    const { fen } = req.body;
    game.loadFEN(fen);
    res.json({ success: true, fen: game.getFEN() });
  } catch (error) {
    res.status(400).json({ success: false, error: String(error) });
  }
});

// Undo move
app.post('/api/undo', (req: Request, res: Response) => {
  let undoneMoves = 0;

  // Undo latest move (usually AI move)
  if (game.undoMove()) {
    undoneMoves++;
  }

  // Undo previous move (usually player move)
  if (game.undoMove()) {
    undoneMoves++;
  }

  if (undoneMoves > 0) {
    res.json({
      success: true,
      fen: game.getFEN(),
      legalMoves: game.getLegalMoves(),
      history: game.getHistory(),
      gameOver: game.isGameOver(),
      result: game.getGameResult(),
      turn: game.getTurn()
    });
  } else {
    res.status(400).json({
      success: false,
      error: 'No moves to undo',
    });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Chess server running at http://localhost:${port}`);
});

// Cleanup on exit
process.on('SIGINT', () => {
  engine.quit();
  process.exit();
});
