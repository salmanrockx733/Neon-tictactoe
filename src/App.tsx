/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCcw, Trophy, User, Hash, RotateCcw } from 'lucide-react';

type Player = 'X' | 'O' | null;

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export default function App() {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<Player | 'Draw'>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [scores, setScores] = useState({ X: 0, O: 0 });
  const [playerNames, setPlayerNames] = useState({ X: 'Player X', O: 'Player O' });
  const [showNameModal, setShowNameModal] = useState(true);
  const [tempNames, setTempNames] = useState({ X: '', O: '' });

  const handleStartGame = (e: FormEvent) => {
    e.preventDefault();
    setPlayerNames({
      X: tempNames.X.trim() || 'Player X',
      O: tempNames.O.trim() || 'Player O'
    });
    setShowNameModal(false);
  };

  const checkWinner = (squares: Player[]) => {
    for (const [a, b, c] of WINNING_COMBINATIONS) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: [a, b, c] };
      }
    }
    if (!squares.includes(null)) {
      return { winner: 'Draw' as const, line: null };
    }
    return null;
  };

  const handleClick = (index: number) => {
    if (board[index] || winner) return;

    // Play click sound
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
    audio.volume = 0.3;
    audio.play().catch(() => {});

    const newBoard = [...board];
    newBoard[index] = isXNext ? 'X' : 'O';
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      if (result.winner !== 'Draw') {
        setScores(prev => ({
          ...prev,
          [result.winner as 'X' | 'O']: prev[result.winner as 'X' | 'O'] + 1
        }));
      }
    } else {
      setIsXNext(!isXNext);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  const resetScores = () => {
    setScores({ X: 0, O: 0 });
    resetGame();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative bg-dark-bg">
      {/* Creator Credit */}
      <div className="absolute top-6 left-0 w-full flex flex-col items-center z-20">
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/30">
          This App created by <span className="text-neon-cyan">salman</span> &nbsp; &nbsp; enjoy.
        </p>
        <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-neon-cyan/30 to-transparent mt-1" />
      </div>

      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-purple/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-cyan/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-extrabold tracking-tighter mb-2 italic">
            <span className="text-neon-cyan neon-text-cyan">NEON</span>
            <span className="text-white">TIC</span>
            <span className="text-neon-pink neon-text-pink">TAC</span>
          </h1>
          <p className="text-white/40 font-mono text-sm uppercase tracking-widest">The Ultimate Grid Battle</p>
        </div>

        {/* Score Board */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className={`glass-panel p-4 flex flex-col items-center transition-all duration-500 ${isXNext && !winner ? 'ring-2 ring-neon-cyan bg-neon-cyan/5' : ''}`}>
            <div className="flex items-center gap-2 text-white/60 mb-1">
              <User size={16} />
              <span className="text-xs font-bold uppercase tracking-wider truncate max-w-[120px]">{playerNames.X}</span>
            </div>
            <span className="text-3xl font-black text-neon-cyan neon-text-cyan">{scores.X}</span>
          </div>
          <div className={`glass-panel p-4 flex flex-col items-center transition-all duration-500 ${!isXNext && !winner ? 'ring-2 ring-neon-pink bg-neon-pink/5' : ''}`}>
            <div className="flex items-center gap-2 text-white/60 mb-1">
              <User size={16} />
              <span className="text-xs font-bold uppercase tracking-wider truncate max-w-[120px]">{playerNames.O}</span>
            </div>
            <span className="text-3xl font-black text-neon-pink neon-text-pink">{scores.O}</span>
          </div>
        </div>

        {/* Game Board */}
        <div className="glass-panel p-6 mb-8 relative overflow-hidden">
          <div className="grid grid-cols-3 gap-4">
            {board.map((square, i) => (
              <motion.button
                key={i}
                whileHover={!square && !winner ? { scale: 1.05, backgroundColor: 'rgba(255,255,255,0.08)' } : {}}
                whileTap={!square && !winner ? { scale: 0.95 } : {}}
                onClick={() => handleClick(i)}
                className={`
                  aspect-square rounded-2xl flex items-center justify-center text-5xl font-black
                  transition-colors duration-200
                  ${winningLine?.includes(i) 
                    ? (square === 'X' ? 'bg-neon-cyan/20 ring-2 ring-neon-cyan' : 'bg-neon-pink/20 ring-2 ring-neon-pink') 
                    : 'bg-white/5 border border-white/10'}
                  ${!square && !winner ? 'cursor-pointer hover:border-white/30' : 'cursor-default'}
                `}
              >
                <AnimatePresence mode="wait">
                  {square === 'X' && (
                    <motion.span
                      key="X"
                      initial={{ scale: 0, rotate: -45, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      className="text-neon-cyan neon-text-cyan"
                    >
                      X
                    </motion.span>
                  )}
                  {square === 'O' && (
                    <motion.span
                      key="O"
                      initial={{ scale: 0, rotate: 45, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      className="text-neon-pink neon-text-pink"
                    >
                      O
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            ))}
          </div>

          {/* Winner Overlay */}
          <AnimatePresence>
            {winner && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-dark-bg/80 backdrop-blur-md rounded-3xl"
              >
                <motion.div
                  initial={{ y: 20 }}
                  animate={{ y: 0 }}
                  className="text-center p-8"
                >
                  {winner === 'Draw' ? (
                    <>
                      <Hash className="mx-auto mb-4 text-white/60" size={48} />
                      <h2 className="text-4xl font-black text-white mb-6 uppercase tracking-tighter">It's a Draw!</h2>
                    </>
                  ) : (
                    <>
                      <Trophy className={`mx-auto mb-4 ${winner === 'X' ? 'text-neon-cyan' : 'text-neon-pink'}`} size={48} />
                      <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tighter">
                        <span className={winner === 'X' ? 'text-neon-cyan neon-text-cyan' : 'text-neon-pink neon-text-pink'}>
                          {winner === 'X' ? playerNames.X : playerNames.O}
                        </span> Wins!
                      </h2>
                      <p className="text-white/40 mb-6 font-mono text-xs uppercase tracking-widest">Victory is yours</p>
                    </>
                  )}
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={resetGame}
                    className="bg-white text-dark-bg px-8 py-3 rounded-full font-bold uppercase tracking-wider flex items-center gap-2 mx-auto shadow-xl"
                  >
                    <RefreshCcw size={18} />
                    Play Again
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center px-2">
          <div className="flex items-center gap-2 text-white/40 font-mono text-[10px] uppercase tracking-widest">
            <div className={`w-2 h-2 rounded-full animate-pulse ${winner ? 'bg-red-500' : 'bg-green-500'}`} />
            {winner ? 'Game Over' : `${isXNext ? playerNames.X : playerNames.O}'s Turn`}
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={resetGame}
              className="text-white/40 hover:text-white transition-colors flex items-center gap-1 text-xs font-bold uppercase tracking-tighter"
            >
              <RotateCcw size={14} />
              Reset Grid
            </button>
            <button 
              onClick={resetScores}
              className="text-white/40 hover:text-white transition-colors flex items-center gap-1 text-xs font-bold uppercase tracking-tighter"
            >
              <RotateCcw size={14} />
              Clear All
            </button>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="mt-12 text-white/20 font-mono text-[10px] uppercase tracking-[0.3em]">
        Neon Grid System v1.0
      </footer>

      {/* Name Entry Modal */}
      <AnimatePresence>
        {showNameModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-bg/90 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-panel p-8 w-full max-w-sm relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink" />
              
              <h2 className="text-3xl font-black text-white mb-6 italic tracking-tighter text-center">
                GRID <span className="text-neon-cyan neon-text-cyan">WARRIORS</span>
              </h2>

              <form onSubmit={handleStartGame} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-cyan ml-1">Player X Name</label>
                  <input
                    type="text"
                    maxLength={15}
                    placeholder="Enter Name..."
                    value={tempNames.X}
                    onChange={(e) => setTempNames(prev => ({ ...prev, X: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-neon-cyan/50 transition-all placeholder:text-white/20"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-pink ml-1">Player O Name</label>
                  <input
                    type="text"
                    maxLength={15}
                    placeholder="Enter Name..."
                    value={tempNames.O}
                    onChange={(e) => setTempNames(prev => ({ ...prev, O: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-neon-pink/50 transition-all placeholder:text-white/20"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full bg-white text-dark-bg py-4 rounded-xl font-black uppercase tracking-widest shadow-2xl hover:bg-neon-cyan transition-colors"
                >
                  Enter Arena
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
