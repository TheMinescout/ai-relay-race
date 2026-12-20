// Registry of the seven chapters and the epilogue, in reading order.
import { CHAPTER1 } from '../levels/chapter1.js';
import { CHAPTER2 } from '../levels/chapter2.js';
import { CHAPTER3 } from '../levels/chapter3.js';
import { CHAPTER4 } from '../levels/chapter4.js';
import { CHAPTER5 } from '../levels/chapter5.js';
import { CHAPTER6 } from '../levels/chapter6.js';
import { CHAPTER7 } from '../levels/chapter7.js';
import { EPILOGUE } from '../levels/epilogue.js';

export const CHAPTERS = [CHAPTER1, CHAPTER2, CHAPTER3, CHAPTER4, CHAPTER5, CHAPTER6, CHAPTER7, EPILOGUE];
export const ALL_SPREADS = CHAPTERS.flatMap((c) => c.spreads);
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
export const chapterAt = (i) => CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, i))];
export const chapterNumberAt = (i) => chapterAt(i).number;
export const findChapterIndex = (number) => Math.max(0, CHAPTERS.findIndex((c) => c.number === number));
export const spreadCount = (ch) => ch.spreads.length;
export const TOTAL_SEALS = ALL_SPREADS.reduce((n, s) => n + (s.rows.join('').match(/K/g) || []).length, 0);
