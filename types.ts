export interface HiraganaChar {
  romaji: string;
  kana: string;
  group: string; // e.g., 'a', 'ka', 'sa'
}

export interface CharacterInfo {
  mnemonic: string;
  origin: string;
  tips: string;
  vocabulary: Array<{ word: string; reading: string; meaning: string }>;
}

export interface AnalysisResult {
  score: number; // 1-10
  feedback: string;
  corrections: string[];
}

export type Tab = 'practice' | 'mnemonics' | 'history';

export type AppMode = 'home' | 'game' | 'quiz';

export interface GameQuestion {
  target: HiraganaChar;
  options: HiraganaChar[];
  type: 'romaji-to-kana' | 'kana-to-romaji';
}
