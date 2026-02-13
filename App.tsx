import React, { useState } from 'react';
import { BookOpen, Github, Info, PenTool, Gamepad2, BrainCircuit } from 'lucide-react';
import HiraganaGrid from './components/HiraganaGrid';
import PracticeModal from './components/PracticeModal';
import GameMode from './components/GameMode';
import QuizMode from './components/QuizMode';
import { HiraganaChar, AppMode } from './types';
import { HIRAGANA_DATA } from './constants';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>('home');
  const [selectedChar, setSelectedChar] = useState<HiraganaChar | null>(null);

  // Filter out empty spacers for navigation logic
  const validChars = HIRAGANA_DATA.filter(c => c.kana !== '');

  const handleNext = () => {
    if (!selectedChar) return;
    const currentIndex = validChars.findIndex(c => c.kana === selectedChar.kana);
    if (currentIndex < validChars.length - 1) {
      setSelectedChar(validChars[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (!selectedChar) return;
    const currentIndex = validChars.findIndex(c => c.kana === selectedChar.kana);
    if (currentIndex > 0) {
      setSelectedChar(validChars[currentIndex - 1]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Header */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-lg bg-white/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setMode('home')}
          >
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg shadow-indigo-200">
              あ
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Hiragana<span className="text-indigo-600">Flow</span>
            </h1>
          </div>
          
          <nav className="flex items-center gap-4">
             {mode !== 'home' && (
                <button 
                  onClick={() => setMode('home')}
                  className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
                >
                  Home
                </button>
             )}
             <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-900 transition-colors">
               <Github size={20} />
             </a>
          </nav>
        </div>
      </header>

      {/* Hero Section (Only show on Home) */}
      {mode === 'home' && (
        <main className="pt-10 pb-20">
          <div className="max-w-4xl mx-auto text-center px-4 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-6 border border-indigo-100">
               <PenTool size={12} /> AI Powered Learning
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
              Master Japanese Characters <br className="hidden md:block" /> with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Smart Feedback</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10">
              Select a character below to start practicing, or challenge yourself with our game modes.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <button 
                onClick={() => setMode('game')}
                className="px-6 py-3 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 text-slate-700 font-bold rounded-xl shadow-sm hover:shadow-md transition-all flex items-center gap-2"
              >
                <Gamepad2 size={20} /> Time Attack
              </button>
              <button 
                onClick={() => setMode('quiz')}
                className="px-6 py-3 bg-white border border-slate-200 hover:border-purple-500 hover:text-purple-600 text-slate-700 font-bold rounded-xl shadow-sm hover:shadow-md transition-all flex items-center gap-2"
              >
                <BrainCircuit size={20} /> Drawing Quiz
              </button>
            </div>
            
            {!process.env.API_KEY && (
               <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg inline-block text-sm max-w-md mx-auto">
                 <div className="flex items-center justify-center gap-2 font-bold mb-1">
                   <Info size={16} /> Demo Mode
                 </div>
                 Please configure your <code>API_KEY</code> in the environment variables to enable AI features.
               </div>
            )}
          </div>

          {/* Grid */}
          <div className="animate-in slide-in-from-bottom-8 duration-700 fade-in">
            <HiraganaGrid onSelect={setSelectedChar} />
          </div>
        </main>
      )}

      {/* Game Modes */}
      {mode === 'game' && <GameMode onBack={() => setMode('home')} />}
      {mode === 'quiz' && <QuizMode onBack={() => setMode('home')} />}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>&copy; {new Date().getFullYear()} HiraganaFlow. Built with React, Tailwind & Gemini.</p>
        </div>
      </footer>

      {/* Modal */}
      {selectedChar && (
        <PracticeModal 
          character={selectedChar} 
          onClose={() => setSelectedChar(null)} 
          onNext={validChars.findIndex(c => c.kana === selectedChar.kana) < validChars.length - 1 ? handleNext : undefined}
          onPrev={validChars.findIndex(c => c.kana === selectedChar.kana) > 0 ? handlePrev : undefined}
        />
      )}
    </div>
  );
};

export default App;
