import React, { useState, useEffect, useRef } from 'react';
import { X, BookOpen, PenTool, History, Check, Loader2, Sparkles, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { HiraganaChar, CharacterInfo, AnalysisResult, Tab } from '../types';
import { generateCharacterContent, analyzeWriting } from '../services/geminiService';
import DrawingCanvas, { DrawingCanvasHandle } from './DrawingCanvas';

interface PracticeModalProps {
  character: HiraganaChar;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
}

const PracticeModal: React.FC<PracticeModalProps> = ({ character, onClose, onNext, onPrev }) => {
  const [activeTab, setActiveTab] = useState<Tab>('practice');
  const [info, setInfo] = useState<CharacterInfo | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  
  const canvasRef = useRef<DrawingCanvasHandle>(null);

  // Fetch info when character changes
  useEffect(() => {
    let isMounted = true;
    const fetchInfo = async () => {
      setLoadingInfo(true);
      setInfo(null);
      setAnalysis(null);
      setShowGuide(false);
      if (canvasRef.current) canvasRef.current.clear();
      
      const data = await generateCharacterContent(character);
      if (isMounted) {
        setInfo(data);
        setLoadingInfo(false);
      }
    };
    fetchInfo();
    return () => { isMounted = false; };
  }, [character]);

  const handleAnalyze = async () => {
    if (!canvasRef.current) return;
    const imageData = canvasRef.current.getImageData();
    setAnalyzing(true);
    const result = await analyzeWriting(character, imageData);
    setAnalysis(result);
    setAnalyzing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl h-[90vh] md:h-[800px] rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Mobile Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full md:hidden z-10">
          <X size={20} />
        </button>

        {/* Sidebar / Topbar */}
        <div className="md:w-64 bg-slate-50 border-r border-slate-200 p-6 flex flex-col items-center flex-shrink-0">
           <div className="text-[120px] font-bold text-slate-800 leading-none font-serif mb-2">
             {character.kana}
           </div>
           <div className="text-2xl font-mono text-slate-500 mb-8 uppercase tracking-widest">
             {character.romaji}
           </div>

           <div className="flex md:flex-col gap-2 w-full">
             <button
               onClick={() => setActiveTab('practice')}
               className={`flex-1 flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${
                 activeTab === 'practice' 
                   ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                   : 'bg-white text-slate-600 hover:bg-slate-100'
               }`}
             >
               <PenTool size={18} />
               Practice
             </button>
             <button
               onClick={() => setActiveTab('mnemonics')}
               className={`flex-1 flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${
                 activeTab === 'mnemonics' 
                   ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                   : 'bg-white text-slate-600 hover:bg-slate-100'
               }`}
             >
               <BookOpen size={18} />
               Study
             </button>
             <button
               onClick={() => setActiveTab('history')}
               className={`flex-1 flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${
                 activeTab === 'history' 
                   ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                   : 'bg-white text-slate-600 hover:bg-slate-100'
               }`}
             >
               <History size={18} />
               Origin
             </button>
           </div>
           
           <div className="hidden md:flex flex-grow items-end w-full gap-2 mt-4">
              <button onClick={onClose} className="w-full py-2 text-slate-400 hover:text-slate-600 border border-transparent hover:border-slate-200 rounded-lg transition-colors">
                Back to Grid
              </button>
           </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
          
          <div className="flex-1 overflow-y-auto p-6 md:p-10 no-scrollbar">
            
            {/* --- PRACTICE TAB --- */}
            {activeTab === 'practice' && (
              <div className="flex flex-col items-center h-full">
                <div className="flex w-full justify-between items-center mb-6">
                   <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                      Draw "{character.kana}"
                      {analyzing && <span className="text-sm font-normal text-indigo-500 animate-pulse">(AI is watching...)</span>}
                   </h2>
                   <button 
                     onClick={() => setShowGuide(!showGuide)}
                     className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${showGuide ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                   >
                     {showGuide ? <Eye size={16} /> : <EyeOff size={16} />}
                     {showGuide ? 'Hide Guide' : 'Trace Guide'}
                   </button>
                </div>
                
                <div className="flex flex-col lg:flex-row gap-8 items-start w-full justify-center">
                  <div className="flex flex-col items-center gap-4">
                    <DrawingCanvas 
                      ref={canvasRef} 
                      width={300} 
                      height={300}
                      onDrawStart={() => setAnalysis(null)}
                      guideChar={character.kana}
                      showGuide={showGuide}
                    />
                    <button
                      onClick={handleAnalyze}
                      disabled={analyzing}
                      className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 font-semibold disabled:opacity-70 disabled:scale-100"
                    >
                      {analyzing ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                      {analyzing ? "Analyzing..." : "Check Stroke"}
                    </button>
                  </div>

                  {/* Analysis Result */}
                  <div className="flex-1 min-w-[300px] bg-slate-50 rounded-2xl p-6 border border-slate-100 h-full">
                    {!analysis && !analyzing && (
                      <div className="text-center text-slate-400 flex flex-col items-center justify-center h-full min-h-[200px]">
                        <PenTool size={48} className="mb-4 opacity-20" />
                        <p>Draw {showGuide ? 'by tracing the guide' : 'freely'} on the canvas.</p>
                        <p className="text-sm mt-2 opacity-75">Click "Check Stroke" for AI feedback.</p>
                      </div>
                    )}
                    {analyzing && (
                      <div className="text-center text-slate-400 flex flex-col items-center justify-center h-full min-h-[200px]">
                        <Loader2 size={48} className="mb-4 animate-spin text-indigo-500" />
                        <p>Consulting the Sensei...</p>
                      </div>
                    )}
                    {analysis && (
                      <div className="animate-in slide-in-from-bottom-4 duration-500">
                         <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-semibold uppercase text-slate-500 tracking-wider">Score</span>
                            <div className={`text-3xl font-bold ${analysis.score >= 8 ? 'text-green-500' : analysis.score >= 5 ? 'text-yellow-500' : 'text-red-500'}`}>
                              {analysis.score}/10
                            </div>
                         </div>
                         <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 mb-4">
                            <p className="text-slate-700 leading-relaxed text-sm">
                              {analysis.feedback}
                            </p>
                         </div>
                         {analysis.corrections.length > 0 && (
                           <div>
                             <h4 className="text-sm font-semibold text-slate-900 mb-2">Corrections</h4>
                             <ul className="space-y-2">
                               {analysis.corrections.map((corr, idx) => (
                                 <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                                   <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                                   {corr}
                                 </li>
                               ))}
                             </ul>
                           </div>
                         )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* --- MNEMONICS / STUDY TAB --- */}
            {activeTab === 'mnemonics' && (
              <div className="max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Learning Guide</h2>
                {loadingInfo ? (
                   <div className="space-y-4">
                     <div className="h-4 bg-slate-100 rounded w-3/4 animate-pulse"></div>
                     <div className="h-24 bg-slate-100 rounded w-full animate-pulse"></div>
                     <div className="h-4 bg-slate-100 rounded w-1/2 animate-pulse"></div>
                   </div>
                ) : info ? (
                  <div className="space-y-8 animate-in fade-in">
                    <section className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                      <h3 className="text-indigo-900 font-semibold mb-2 flex items-center gap-2">
                        <Sparkles size={18} /> Mnemonic
                      </h3>
                      <p className="text-indigo-800 text-lg leading-relaxed">{info.mnemonic}</p>
                    </section>
                    
                    <section>
                      <h3 className="text-slate-900 font-semibold mb-3 flex items-center gap-2">
                        <Check size={18} className="text-green-500"/> Writing Tips
                      </h3>
                      <p className="text-slate-600 bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        {info.tips}
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 font-semibold mb-4">Vocabulary</h3>
                      <div className="grid gap-3">
                        {info.vocabulary.map((vocab, i) => (
                          <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-300 transition-colors">
                            <div>
                               <div className="text-lg font-bold text-slate-800">{vocab.word}</div>
                               <div className="text-xs text-slate-500 font-mono">{vocab.reading}</div>
                            </div>
                            <div className="text-sm font-medium text-slate-600 bg-white px-3 py-1 rounded-full shadow-sm">
                              {vocab.meaning}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                ) : (
                  <div className="text-center text-red-400">Failed to load content. Check API Key.</div>
                )}
              </div>
            )}

            {/* --- HISTORY TAB --- */}
            {activeTab === 'history' && (
               <div className="max-w-2xl mx-auto text-center pt-10">
                 <div className="w-24 h-24 bg-slate-100 rounded-full mx-auto flex items-center justify-center mb-6 text-4xl font-serif text-slate-300">
                    ?
                 </div>
                 <h2 className="text-2xl font-bold text-slate-800 mb-4">Origin of {character.kana}</h2>
                 {loadingInfo ? (
                   <div className="h-4 bg-slate-100 rounded w-1/2 mx-auto animate-pulse"></div>
                 ) : info ? (
                   <div className="prose prose-slate mx-auto">
                     <p className="text-lg text-slate-600 leading-relaxed">
                       {info.origin}
                     </p>
                     <p className="mt-8 text-sm text-slate-400">
                       Hiragana characters evolved from the cursive writing style of Man'yogana (Kanji used for phonetics).
                     </p>
                   </div>
                 ) : (
                    <div className="text-center text-red-400">Failed to load content.</div>
                 )}
               </div>
            )}

          </div>

          {/* Navigation Footer */}
          <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
             <button 
                onClick={onPrev} 
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 disabled:opacity-30 transition-colors"
                disabled={!onPrev}
             >
               Previous
             </button>
             <div className="flex gap-1">
               {/* Indicators could go here */}
             </div>
             <button 
                onClick={onNext}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 disabled:opacity-30 transition-colors flex items-center gap-1"
                disabled={!onNext}
             >
               Next <ChevronRight size={14} />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeModal;
