import React from 'react';
import { HiraganaChar } from '../types';
import { HIRAGANA_DATA } from '../constants';

interface HiraganaGridProps {
  onSelect: (char: HiraganaChar) => void;
}

const HiraganaGrid: React.FC<HiraganaGridProps> = ({ onSelect }) => {
  // Create a 5x11 grid layout (actually transposed in UI typically: rows are vowels, cols are consonants)
  // Standard Japanese table: Columns are A, Ka, Sa, Ta... Rows are A, I, U, E, O.
  // We need to render it column by column effectively to look like the chart.
  
  // Let's restructure data for display: 5 rows (a, i, u, e, o)
  const rows = ['a', 'i', 'u', 'e', 'o'];
  // The groups in standard order right to left usually, but left to right for English speakers is common in apps.
  // Let's do standard English Left-to-Right: A, Ka, Sa, Ta, Na, Ha, Ma, Ya, Ra, Wa, N
  const cols = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa', 'n'];

  const getChar = (group: string, vowelIndex: number) => {
    // find char in that group at that index
    // group 'a', index 0 -> 'a'
    // group 'a', index 1 -> 'i'
    // Special handling for N, Wa, Ya
    
    // Filter chars belonging to group
    const charsInGroup = HIRAGANA_DATA.filter(c => c.group === group);
    
    if (group === 'n') {
        // N only has one char, usually placed at end or special spot.
        // We can place it in the first row for this grid logic or handle separately.
        if (vowelIndex === 0) return charsInGroup[0];
        return null;
    }

    // Default mapping: a=0, i=1, u=2, e=3, o=4.
    // However, my constant data is flat.
    // 'ya' group has ya(0), yu(1), yo(2) in the filtered array (if I filtered out spacers)
    // But in `HIRAGANA_DATA` I kept spacers for 'ya' and 'wa'.
    // Let's trust HIRAGANA_DATA order if it strictly follows a-i-u-e-o order within groups.
    
    // Actually, looking at constants.ts:
    // ya group: ya, spacer, yu, spacer, yo. Indices: 0, 1, 2, 3, 4. Perfect.
    
    return charsInGroup[vowelIndex];
  };

  return (
    <div className="overflow-x-auto pb-8">
      <div className="min-w-[800px] grid grid-cols-11 gap-2 mx-auto max-w-6xl px-4">
        {/* Header Row (Groups) */}
        {cols.map((col) => (
           <div key={col} className="text-center font-bold text-slate-400 uppercase tracking-widest text-xs py-2">
             {col === 'n' ? '' : col}
           </div>
        ))}

        {/* Rows */}
        {[0, 1, 2, 3, 4].map((rowIndex) => (
          <React.Fragment key={rowIndex}>
            {cols.map((colGroup) => {
               const char = getChar(colGroup, rowIndex);
               
               if (!char || !char.kana) {
                 return <div key={`${colGroup}-${rowIndex}`} className="aspect-square" />;
               }

               return (
                 <button
                   key={char.kana}
                   onClick={() => onSelect(char)}
                   className="aspect-square bg-white rounded-xl shadow-sm border border-slate-200 hover:border-indigo-400 hover:shadow-md hover:-translate-y-1 transition-all flex flex-col items-center justify-center gap-1 group relative overflow-hidden"
                 >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/0 to-indigo-50/0 group-hover:to-indigo-50/50 transition-all" />
                    <span className="text-3xl font-serif text-slate-800 group-hover:text-indigo-600 transition-colors z-10">
                      {char.kana}
                    </span>
                    <span className="text-xs font-mono text-slate-400 group-hover:text-indigo-400 uppercase z-10">
                      {char.romaji}
                    </span>
                 </button>
               );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default HiraganaGrid;
