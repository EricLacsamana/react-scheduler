import { ID_PREFIXES } from './constants';

export const generateId = (): string => {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
};

export const makeGapId = (prevId: string, nextId: string): string => 
  `${ID_PREFIXES.GAP}_${prevId}_${nextId}`;

export const toMs = (iso: string): number => new Date(iso).getTime();
export const toISO = (ms: number): string => new Date(ms).toISOString();

export const getWidthPercentage = (start: string, end: string, totalStart: string, totalEnd: string): number => {
  const s = toMs(start);
  const e = toMs(end);
  const ts = toMs(totalStart);
  const te = toMs(totalEnd);
  const duration = te - ts;
  return duration <= 0 ? 0 : Math.min(100, Math.max(0, ((e - s) / duration) * 100));
};