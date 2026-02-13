import { HiraganaChar } from './types';

export const HIRAGANA_DATA: HiraganaChar[] = [
  // A-row
  { romaji: 'a', kana: 'あ', group: 'a' },
  { romaji: 'i', kana: 'い', group: 'a' },
  { romaji: 'u', kana: 'う', group: 'a' },
  { romaji: 'e', kana: 'え', group: 'a' },
  { romaji: 'o', kana: 'お', group: 'a' },
  // Ka-row
  { romaji: 'ka', kana: 'か', group: 'ka' },
  { romaji: 'ki', kana: 'き', group: 'ka' },
  { romaji: 'ku', kana: 'く', group: 'ka' },
  { romaji: 'ke', kana: 'け', group: 'ka' },
  { romaji: 'ko', kana: 'こ', group: 'ka' },
  // Sa-row
  { romaji: 'sa', kana: 'さ', group: 'sa' },
  { romaji: 'shi', kana: 'し', group: 'sa' },
  { romaji: 'su', kana: 'す', group: 'sa' },
  { romaji: 'se', kana: 'せ', group: 'sa' },
  { romaji: 'so', kana: 'そ', group: 'sa' },
  // Ta-row
  { romaji: 'ta', kana: 'た', group: 'ta' },
  { romaji: 'chi', kana: 'ち', group: 'ta' },
  { romaji: 'tsu', kana: 'つ', group: 'ta' },
  { romaji: 'te', kana: 'て', group: 'ta' },
  { romaji: 'to', kana: 'と', group: 'ta' },
  // Na-row
  { romaji: 'na', kana: 'な', group: 'na' },
  { romaji: 'ni', kana: 'に', group: 'na' },
  { romaji: 'nu', kana: 'ぬ', group: 'na' },
  { romaji: 'ne', kana: 'ね', group: 'na' },
  { romaji: 'no', kana: 'の', group: 'na' },
  // Ha-row
  { romaji: 'ha', kana: 'は', group: 'ha' },
  { romaji: 'hi', kana: 'ひ', group: 'ha' },
  { romaji: 'fu', kana: 'ふ', group: 'ha' },
  { romaji: 'he', kana: 'へ', group: 'ha' },
  { romaji: 'ho', kana: 'ほ', group: 'ha' },
  // Ma-row
  { romaji: 'ma', kana: 'ま', group: 'ma' },
  { romaji: 'mi', kana: 'み', group: 'ma' },
  { romaji: 'mu', kana: 'む', group: 'ma' },
  { romaji: 'me', kana: 'め', group: 'ma' },
  { romaji: 'mo', kana: 'も', group: 'ma' },
  // Ya-row
  { romaji: 'ya', kana: 'や', group: 'ya' },
  { romaji: '', kana: '', group: 'ya' }, // Spacer
  { romaji: 'yu', kana: 'ゆ', group: 'ya' },
  { romaji: '', kana: '', group: 'ya' }, // Spacer
  { romaji: 'yo', kana: 'よ', group: 'ya' },
  // Ra-row
  { romaji: 'ra', kana: 'ら', group: 'ra' },
  { romaji: 'ri', kana: 'り', group: 'ra' },
  { romaji: 'ru', kana: 'る', group: 'ra' },
  { romaji: 're', kana: 'れ', group: 'ra' },
  { romaji: 'ro', kana: 'ろ', group: 'ra' },
  // Wa-row
  { romaji: 'wa', kana: 'わ', group: 'wa' },
  { romaji: '', kana: '', group: 'wa' }, // Spacer
  { romaji: '', kana: '', group: 'wa' }, // Spacer
  { romaji: '', kana: '', group: 'wa' }, // Spacer
  { romaji: 'wo', kana: 'を', group: 'wa' },
  // N
  { romaji: 'n', kana: 'ん', group: 'n' },
];

export const GROUPS = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa', 'n'];

// Path for 'A' (あ) as a demo for tracing guide.
// In a full app, this would be a map of all SVG paths.
export const DEMO_SVG_PATH_A = "M 20 40 C 40 40 60 40 80 40 M 50 20 C 50 40 50 60 50 80 M 60 50 C 70 40 90 40 90 60 C 90 80 60 90 30 70"; 
