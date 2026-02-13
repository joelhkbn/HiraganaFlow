import React, { useState, useRef } from 'react';
import { Check, ArrowRight, Loader2, RefreshCcw, PenTool } from 'lucide-react';
import { HIRAGANA_DATA } from '../constants';
import { HiraganaChar, AnalysisResult } from '../types';
import { analyzeWriting } from '../services/geminiService';
import DrawingCanvas, { DrawingCanvasHandle } from './DrawingCanvas';

interface QuizModeProps {
  onBack: () => void;
}

const QuizMode: React.FC<QuizModeProps> = ({ onBack }) => {
  const [currentQuestion, setCurrentQuestion] = useState<HiraganaChar | null>(null);
  const [quizState, setQuizState] = useState<'idle' | 'drawing' | 'analyzing' | 'result'>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const canvasRef = useRef<DrawingCanvasHandle>(null);

  const validChars = HIRAGANA_DATA.filter(c => c.kana !== '');

  const nextQuestion = () => {
    const next = validChars[Math.floor(Math.random() * validChars.length)];
    setCurrentQuestion(next);
    setQuizState('drawing');
    setResult(null);
    if (canvasRef.current) canvasRef.current.clear();
  };

  const handleStart = () => {
    nextQuestion();
  };

  const checkAnswer = async () => {
    if (!canvasRef.current || !currentQuestion) return;
    
    setQuizState('analyzing');
    const imageData = canvasRef.current.getImageData();
    const analysis = await analyzeWriting(currentQuestion, imageData);
    setResult(analysis);
    setQuizState('result');
  };

  if (quizState === 'idle') {
    return (
      <div className="max-w-2xl mx-auto w-full p-6 text-center animate-in fade-in">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-12">
          <div className="w-20 h-20 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
             <PenTool size={40} />
           </div>
          <h2 className="text-3xl font-bold text-slate-800 mb-4">Stroke Challenge</h2>
          <p className="text-slate-600 mb-8 max-w-md mx-auto">
            Test your writing memory. We'll show you a sound (Romaji), and you have to draw the correct character. AI will grade your accuracy.
          </p>
          <div className="flex gap-4 justify-center">
            <button onClick={onBack} className="px-6 py-3 text-slate-500 font-semibold hover:text-slate-800">
              Cancel
            </button>
            <button 
              onClick={handleStart}
              className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white text-lg font-bold rounded-xl shadow-lg shadow-purple-200 transition-all"
            >
              Start Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full p-6 animate-in fade-in">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 font-medium">
          &larr; Quit
        </button>
        <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">
           Writing Quiz
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden flex flex-col md:flex-row min-h-[400px]">
        {/* Left Side: Prompt */}
        <div className="p-8 md:w-1/3 bg-slate-50 border-r border-slate-100 flex flex-col items-center justify-center text-center">
          <div className="text-sm font-semibold text-slate-500 mb-2">Draw</div>
          <div className="text-5xl font-mono font-bold text-slate-800 mb-2">
            {currentQuestion?.romaji}
          </div>
          {quizState === 'result' && (
             <div className="mt-4 animate-in fade-in zoom-in text-indigo-600 font-serif text-6xl">
               {currentQuestion?.kana}
             </div>
          )}
        </div>

        {/* Right Side: Canvas & Feedback */}
        <div className="p-8 md:w-2/3 flex flex-col items-center">
          
          {quizState !== 'result' ? (
             <>
               <DrawingCanvas 
                 ref={canvasRef} 
                 width={300} 
                 height={300} 
                 onDrawStart={() => {}}
               />
               <div className="mt-6 w-full">
                 <button
                   onClick={checkAnswer}
                   disabled={quizState === 'analyzing'}
                   className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                 >
                   {quizState === 'analyzing' ? (
                     <>
                       <Loader2 className="animate-spin" size={20} /> Grading...
                     </>
                   ) : (
                     <>
                       <Check size={20} /> Submit Answer
                     </>
                   )}
                 </button>
               </div>
             </>
          ) : (
            <div className="flex flex-col h-full w-full animate-in slide-in-from-right">
               <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800">AI Assessment</h3>
                  <div className={`px-3 py-1 rounded-full text-sm font-bold ${result && result.score >= 8 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    Score: {result?.score}/10
                  </div>
               </div>
               
               <div className="flex-1 bg-slate-50 rounded-xl p-4 mb-6 text-sm text-slate-700 leading-relaxed border border-slate-100">
                 {result?.feedback}
               </div>

               <button
                 onClick={nextQuestion}
                 className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
               >
                 Next Character <ArrowRight size={18} />
               </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default QuizMode;
