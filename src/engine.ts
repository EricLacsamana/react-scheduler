import { NumericNode, ScheduleNode } from './types';
import { SLOT_TYPES, ID_PREFIXES, SCHEDULER_CONFIG } from './constants';
import { makeGapId, toISO } from './utils';

export function computeTimelineInternal<T>(
  nodes: NumericNode<T>[],
  rangeStartMs: number,
  rangeEndMs: number
): ScheduleNode<T>[] {
  const result: ScheduleNode<T>[] = [];
  let cursor = rangeStartMs;
  let prevId: string = ID_PREFIXES.ORIGIN;

  const sorted = [...nodes].sort((a, b) => a.startMs - b.startMs);

  for (const node of sorted) {
    let effectiveStart = Math.max(rangeStartMs, node.startMs);
    if (effectiveStart < cursor) {
      effectiveStart = cursor;
    }

    if (effectiveStart > cursor && cursor < rangeEndMs) {
      result.push({
        instanceId: makeGapId(prevId, node.instanceId),
        type: SLOT_TYPES.EMPTY,
        startAt: toISO(cursor),
        endAt: toISO(Math.min(rangeEndMs, effectiveStart)),
        isLocked: false,
        data: null,
      });
    }

    let effectiveEnd = node.endMs;
    const originalDuration = Math.max(SCHEDULER_CONFIG.MIN_DURATION_MS, node.endMs - node.startMs);

    if (effectiveStart > node.startMs) {
   
       if (node.startMs < rangeStartMs && effectiveStart === rangeStartMs) {
           effectiveEnd = node.endMs;
       } else {
  
           effectiveEnd = effectiveStart + originalDuration;
       }
    }


    const clampedEnd = Math.min(rangeEndMs, effectiveEnd);

    if (effectiveStart < clampedEnd) {
      result.push({
        ...node,
        type: SLOT_TYPES.OCCUPIED,
        startAt: toISO(effectiveStart),
        endAt: toISO(clampedEnd),
      } as ScheduleNode<T>);

      cursor = Math.max(cursor, clampedEnd);
      prevId = node.instanceId;
    }
  }

  if (cursor < rangeEndMs) {
    result.push({
      instanceId: makeGapId(prevId, ID_PREFIXES.TERMINUS),
      type: SLOT_TYPES.EMPTY,
      startAt: toISO(cursor),
      endAt: toISO(rangeEndMs),
      isLocked: false,
      data: null,
    });
  }

  return result;
}