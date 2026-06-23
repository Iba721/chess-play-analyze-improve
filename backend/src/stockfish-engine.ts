import { spawn, ChildProcess } from 'child_process';
import path from "path";

const stockfishPath = path.join(
  process.cwd(),
  "..",
  "stockfish",
  "stockfish.exe"
);

export interface Evaluation {
  score: number;
  mate: number | null;
  depth: number;
  nodes: number;
  nps: number;
  bestMove: string;
  principalVariation: string[];
}

export class StockfishEngine {
  private process: ChildProcess | null = null;
  private isReady = false;
  private responseBuffer: string[] = [];
  private busy = false;
  private depth = 20;

  constructor() {
    this.initializeEngine();
  }

private initializeEngine(): void {
  try {
    console.log("Stockfish path:", stockfishPath);  
    this.process = spawn(stockfishPath);

    this.process.on('error', (err) => {
  console.error("Spawn failed:", err);
});

    if (!this.process.stdout || !this.process.stderr) {
      throw new Error('Failed to create Stockfish process');
    }

      this.process.stdout.on('data', (data: Buffer) => {
  const lines = data
    .toString()
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  console.log("Stockfish lines:", lines);

  this.responseBuffer.push(...lines);
});

      this.process.stderr.on('data', (data: Buffer) => {
        console.error(`Stockfish error: ${data}`);
      });

      this.sendCommand('uci');
      this.sendCommand('isready');
      this.isReady = true;
    } catch (error) {
      console.error('Stockfish engine failed to initialize. Install Stockfish: https://stockfishchess.org/download/', error);
      this.isReady = false;
    }
  }

  private sendCommand(command: string): void {
    if (this.process && this.process.stdin) {
      this.process.stdin.write(command + '\n');
    }
  }

private async waitUntilFree(): Promise<void> {
  while (this.busy) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }
}


  private async waitForResponse(timeout = 5000): Promise<string[]> {
  const startTime = Date.now();

  return new Promise((resolve) => {
    const checkResponse = () => {
      const hasBestMove = this.responseBuffer.some(line =>
        line.startsWith("bestmove")
      );

      console.log("BUFFER:", this.responseBuffer);

      if (hasBestMove) {
        const result = [...this.responseBuffer];
        this.responseBuffer = [];
        resolve(result);
      } else if (Date.now() - startTime > timeout) {
        console.log("Timed out. Buffer:", this.responseBuffer);

        const result = [...this.responseBuffer];
        this.responseBuffer = [];
        resolve(result);
      } else {
        setTimeout(checkResponse, 50);
      }
    };

    checkResponse();
  });
}

async analyze(fen: string, depth: number = 20): Promise<Evaluation> {
  if (!this.isReady) {
    throw new Error('Stockfish engine not ready');
  }

  await this.waitUntilFree();
  this.busy = true;

  try {
    this.responseBuffer = [];

    this.sendCommand(`position fen ${fen}`);
    this.sendCommand(`go depth ${depth}`);

    const response = await this.waitForResponse();
    return this.parseEvaluation(response);
  } finally {
    this.busy = false;
  }
}

  async getBestMove(fen: string, depth: number = 20): Promise<string> {
  if (!this.isReady) {
    throw new Error('Stockfish engine not ready');
  }

  await this.waitUntilFree();
  this.busy = true;

  try {
    this.responseBuffer = [];

    console.log("Sending to Stockfish:", fen);

    this.sendCommand(`position fen ${fen}`);
    this.sendCommand(`go depth ${depth}`);

    const response = await this.waitForResponse();

    console.log("Raw response:", response);

    const bestMoveLine = response.find(line =>
      line.startsWith('bestmove')
    );

    if (bestMoveLine) {
      const match = bestMoveLine.match(/^bestmove\s+(\S+)/);
      return match ? match[1] : '';
    }

    return '';
  } finally {
    this.busy = false;
  }
}

  private parseEvaluation(response: string[]): Evaluation {
    let score = 0;
    let mate: number | null = null;
    let depth = 0;
    let nodes = 0;
    let nps = 0;
    let bestMove = '';
    const pv: string[] = [];

    for (const line of response) {
      if (line.startsWith('info')) {
        const depthMatch = line.match(/\bdepth\s+(\d+)/);
        if (depthMatch) depth = parseInt(depthMatch[1]);

        const scoreMatch = line.match(/\bscore\s+(cp|mate)\s+(-?\d+)/);
        if (scoreMatch) {
          if (scoreMatch[1] === 'cp') {
            score = parseInt(scoreMatch[2]) / 100;
          } else {
            mate = parseInt(scoreMatch[2]);
          }
        }

        const nodesMatch = line.match(/\bnodes\s+(\d+)/);
        if (nodesMatch) nodes = parseInt(nodesMatch[1]);

        const npsMatch = line.match(/\bnps\s+(\d+)/);
        if (npsMatch) nps = parseInt(npsMatch[1]);

        const pvMatch = line.match(/\bpv\s+(.*?)$/);
        if (pvMatch) {
          pv.length = 0;
          pv.push(...pvMatch[1].split(/\s+/).filter(m => m.length > 0));
        }
      }

      if (line.startsWith('bestmove')) {
        const match = line.match(/^bestmove\s+(\S+)/);
        if (match) bestMove = match[1];
      }
    }

    return {
      score,
      mate,
      depth,
      nodes,
      nps,
      bestMove,
      principalVariation: pv,
    };
  }

  quit(): void {
    if (this.process) {
      this.sendCommand('quit');
      this.process.kill();
      this.process = null;
    }
  }
}
