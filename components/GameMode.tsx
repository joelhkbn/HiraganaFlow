import React, { useState, useEffect } from 'react';
import { Timer, Trophy, XCircle, ArrowRight, RefreshCcw } from 'lucide-react';
import { HIRAGANA_DATA } from '../constants';
import { HiraganaChar, GameQuestion } from '../types';

interface GameModeProps {
  onBack: () => void;
}

const GAME_DURATION = 60; // seconds

const GameMode: React.FC<GameModeProps> = ({ onBack }) => {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [question, setQuestion] = useState<GameQuestion | null>(null);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);

  const validChars = HIRAGANA_DATA.filter(c => c.kana !== '');

  const generateQuestion = (): GameQuestion => {
    // Pick random target
    const target = validChars[Math.floor(Math.random() * validChars.length)];
    // Pick 3 random wrong answers (excluding target)
    const options = [target];
    while (options.length < 4) {
      const option = validChars[Math.floor(Math.random() * validChars.length)];
      if (!options.find(o => o.kana === option.kana)) {
        options.push(option);
      }
    }
    // Shuffle options
    options.sort(() => Math.random() - 0.5);

    return {
      target,
      options,
      type: Math.random() > 0.5 ? 'romaji-to-kana' : 'kana-to-romaji'
    };
  };

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setGameState('playing');
    setQuestion(generateQuestion());
    setLastAnswerCorrect(null);
  };

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setGameState('end');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const handleAnswer = (answer: HiraganaChar) => {
    if (!question) return;

    if (answer.kana === question.target.kana) {
      setScore(prev => prev + 10 + Math.ceil(timeLeft / 10)); // Bonus for speed
      setLastAnswerCorrect(true);
      // Brief delay to show feedback if desired, or instant next
      setQuestion(generateQuestion());
      setTimeout(() => setLastAnswerCorrect(null), 500);
    } else {
      // Penalty? Or just shake
      setLastAnswerCorrect(false);
      // Wait a moment then allow retry or new question? Let's just go next to keep flow
      // But maybe deduct time?
      setTimeLeft(prev => Math.max(0, prev - 5));
      setQuestion(generateQuestion());
      setTimeout(() => setLastAnswerCorrect(null), 500);
    }
  };

  return (
    <div className="max-w-2xl mx-auto w-full p-6 animate-in fade-in slide-in-from-bottom-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 font-medium">
          &larr; Exit
        </button>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full font-bold">
           <Trophy size={18} /> Score: {score}
        </div>
      </div>

      {gameState === 'start' && (
        <div className="text-center py-12 bg-white rounded-3xl shadow-xl border border-slate-100">
           <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
             <Trophy size={40} />
           </div>
           <h2 className="text-3xl font-bold text-slate-800 mb-4">Time Attack</h2>
           <p className="text-slate-600 mb-8 max-w-sm mx-auto">
             Identify as many characters as you can in {GAME_DURATION} seconds. Speed adds bonus points!
           </p>
           <button 
             onClick={startGame}
             className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all hover:scale-105"
           >
             Start Game
           </button>
        </div>
      )}

      {gameState === 'playing' && question && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative">
           {/* Timer Bar */}
           <div className="absolute top-0 left-0 h-2 bg-slate-100 w-full">
             <div 
               className={`h-full transition-all duration-1000 ${timeLeft < 10 ? 'bg-red-500' : 'bg-indigo-500'}`} 
               style={{ width: `${(timeLeft / GAME_DURATION) * 100}%` }}
             />
           </div>

           <div className="p-8 text-center">
             <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
               {question.type === 'romaji-to-kana' ? 'Select the matching Kana' : 'Select the matching Romaji'}
             </div>
             
             <div className={`text-6xl font-bold text-slate-800 mb-12 transition-transform ${lastAnswerCorrect === false ? 'animate-shake text-red-500' : ''} ${lastAnswerCorrect === true ? 'text-green-500 scale-110' : ''}`}>
               {question.type === 'romaji-to-kana' ? question.target.romaji : question.target.kana}
             </div>

             <div className="grid grid-cols-2 gap-4">
               {question.options.map((opt) => (
                 <button
                   key={opt.kana}
                   onClick={() => handleAnswer(opt)}
                   className="h-24 rounded-xl text-3xl font-bold border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 transition-all flex items-center justify-center"
                 >
                   {question.type === 'romaji-to-kana' ? opt.kana : opt.romaji}
                 </button>
               ))}
             </div>
           </div>
           
           <div className="absolute top-4 right-4 font-mono font-bold text-slate-300">
             {timeLeft}s
           </div>
        </div>
      )}

      {gameState === 'end' && (
        <div className="text-center py-12 bg-white rounded-3xl shadow-xl border border-slate-100">
           <h2 className="text-3xl font-bold text-slate-800 mb-2">Time's Up!</h2>
           <p className="text-slate-500 mb-8">Great effort.</p>
           
           <div className="text-6xl font-black text-indigo-600 mb-8 tracking-tight">
             {score}
           </div>

           <div className="flex justify-center gap-4">
             <button 
               onClick={onBack}
               className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
             >
               Exit
             </button>
             <button 
               onClick={startGame}
               className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-colors flex items-center gap-2"
             >
               <RefreshCcw size={18} /> Play Again
             </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default GameMode;