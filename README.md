![React](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/license-MIT-green)

# Chess Game

A full-stack chess application with legal move validation, Stockfish engine integration, real-time evaluation bar, and game review features.

## Motivation

This project was built to explore full-stack development, chess engine integration, and real-time game analysis using Stockfish. It also served as a practical way to learn React, TypeScript, backend API design, and engine communication through UCI protocols.

## Features

- ♟️ **Interactive Chessboard** - Piece movement with visual feedback and custom controls
- 🤖 **Stockfish Integration** - Real-time position evaluation and best move suggestions
- 📊 **Evaluation Bar** - Visual representation of position evaluation (White vs Black)
- ✓ **Legal Move Validation** - All moves are validated according to chess rules
- 📝 **Game Review** - Review past moves and replay positions
- 🎮 **Play Modes** - Play against the engine while analyzing the game

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Chess.js** for move validation and board management
- **Axios** for API communication
- CSS3 for styling

### Backend
- **Express.js** - REST API server
- **Stockfish** - Chess engine for evaluation and best move calculation
- **chess.js** - Chess logic and move generation
- **CORS** - Cross-origin request handling

## Installation

### Prerequisites
- Node.js 16+ and npm
- Stockfish executable placed inside the /stockfish directory

#### Installing Stockfish

**Windows:**
```bash
# Using scoop
scoop install stockfish

# Or download from https://stockfishchess.org/download/
```

**macOS:**
```bash
brew install stockfish
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install stockfish
```

### Setup

1. **Clone or navigate to the project:**
```bash
cd Chess
```

2. **Install root dependencies:**
```bash
npm install
```

3. **Install backend dependencies:**
```bash
cd backend
npm install
cd ..
```

4. **Install frontend dependencies:**
```bash
cd frontend
npm install
cd ..
```

## Running the Application

### Development Mode
```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

### Production Build
```bash
npm run build
npm start
```

## Usage

1. **Open your browser** at `http://localhost:3000`
2. **Play a game:**
   - Click a piece to select it
   - Click a highlighted square to move
   - The engine will automatically respond with its best move
3. **Analyze positions:**
   - Adjust the engine depth (5-25) for deeper analysis
   - Check the evaluation bar for position assessment
   - Use the "Review" tab to replay moves

## API Endpoints

### Board State
- `GET /api/board` - Get current board state
- `GET /api/moves/:square` - Get legal moves for a square
- `POST /api/move` - Make a move (body: {from, to, promotion?})
- `POST /api/reset` - Reset the game

### Engine
- `POST /api/evaluate` - Analyze position (body: {fen, depth?})
- `POST /api/bestmove` - Get best move (body: {fen, depth?})

### Game Management
- `POST /api/load-fen` - Load a FEN position (body: {fen})
- `POST /api/undo` - Undo last move

## Configuration

### Engine Depth
Adjust the analysis depth for deeper or faster evaluations:
- **5-10:** Quick analysis (fast)
- **15-20:** Balanced (recommended)
- **20-25:** Deep analysis (slow)

## Troubleshooting

### Stockfish not found
Make sure Stockfish is installed and available in your PATH. Verify with:
```bash
stockfish --version
```

### Port already in use
If port 5000 or 3000 is already in use, modify the port in `backend/src/server.ts`.

### Slow evaluation
- Reduce the depth setting
- Close other CPU-intensive applications
- Check that Stockfish is properly installed

## Project Structure

```
Chess/
├── backend/
│   ├── src/
│   │   ├── server.ts           # Express server
│   │   ├── stockfish-engine.ts # Stockfish wrapper
│   │   └── chess-utils.ts      # Chess game logic
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChessBoard.tsx
│   │   │   ├── EvalBar.tsx
│   │   │   └── GameReview.tsx
│   │   ├── styles/
│   │   │   ├── App.css
│   │   │   ├── ChessBoard.css
│   │   │   ├── EvalBar.css
│   │   │   └── GameReview.css
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── tsconfig.json
├── package.json
└── README.md
```

## Future Enhancements

- [ ] Online multiplayer support
- [ ] Opening book integration
- [ ] Endgame tablebase support
- [ ] PGN import/export
- [ ] Move annotations and analysis
- [ ] Lichess integration
- [ ] Mobile app
- [ ] ELO rating system

## License

MIT

## Resources

- [Stockfish Chess Engine](https://stockfishchess.org/)
- [Chess.js Documentation](https://github.com/jhlywa/chess.js)
- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com/)


Built by Iba721 using React, TypeScript, Express, and Stockfish.

## Screenshots
![Game Screen](./screenshots/game1.png)
![Game Screen](./screenshots/game2.png)
![Game Screen](./screenshots/game3.png)
![Game Screen](./screenshots/game4.png)
