import { Chess, Move, Square } from 'chess.js';

export class ChessGame {
  private chess: Chess;
  private moveHistory: Array<{ move: Move; fen: string }> = [];

  constructor() {
    this.chess = new Chess();
  }

  makeMove(from: Square, to: Square, promotion?: string): Move | null {
    try {
      const moves = this.chess.moves({ verbose: true });
      const move = moves.find(
        m => m.from === from && m.to === to && (!promotion || m.promotion === promotion)
      );

      if (move) {
        const result = this.chess.move({ from, to, promotion });
        if (result) {
          this.moveHistory.push({ move: result, fen: this.chess.fen() });
          return result;
        }
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  getLegalMoves() {
    return this.chess.moves({ verbose: true });
  }

  getLegalMovesForSquare(square: Square): string[] {
    return this.chess.moves({ square, verbose: false });
  }

  getFEN(): string {
    return this.chess.fen();
  }

  loadFEN(fen: string): boolean {
    try {
      this.chess.load(fen);
      this.moveHistory = [];
      return true;
    } catch (error) {
      return false;
    }
  }

  undoMove(): boolean {
    const move = this.chess.undo();
    if (move) {
      this.moveHistory.pop();
      return true;
    }
    return false;
  }

  isGameOver(): boolean {
    return this.chess.isGameOver();
  }

getGameResult(): string {
  if (!this.chess.isGameOver()) {
    return 'ongoing';
  }

  if (this.chess.isCheckmate()) {
    return this.chess.turn() === 'w'
      ? 'black-wins'
      : 'white-wins';
  }

  if (this.chess.isStalemate()) {
    return 'stalemate';
  }

  if (this.chess.isThreefoldRepetition()) {
    return 'draw-threefold';
  }

  if (this.chess.isInsufficientMaterial()) {
    return 'draw-insufficient-material';
  }

  if (this.chess.isDraw()) {
    return 'draw';
  }

  return 'unknown';
}

  isInCheck(): boolean {
    return this.chess.isCheck();
  }

  isInCheckmate(): boolean {
    return this.chess.isCheckmate();
  }

  isInStalemate(): boolean {
    return this.chess.isStalemate();
  }

  getTurn(): 'w' | 'b' {
  return this.chess.turn();
}

  getHistory(): Array<{ move: Move; fen: string }> {
    return [...this.moveHistory];
  }

  getPGN(): string {
    return this.chess.pgn();
  }

  loadPGN(pgn: string): boolean {
    try {
      this.chess.loadPgn(pgn);
      this.moveHistory = [];
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get square of the last move
  getLastMove(): { from: string; to: string } | null {
    if (this.moveHistory.length === 0) return null;
    const lastMove = this.moveHistory[this.moveHistory.length - 1].move;
    return { from: lastMove.from, to: lastMove.to };
  }
}
