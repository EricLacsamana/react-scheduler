import { describe, it, expect } from 'vitest';
import { computeTimelineInternal } from './engine';
import { NumericNode } from './types';
import { SLOT_TYPES } from './constants';
import { toISO } from './utils';

const makeNode = (id: string, start: number, end: number): NumericNode<any> => ({
  instanceId: id,
  data: null,
  isLocked: false,
  startMs: start,
  endMs: end,
});

describe('Scheduler Engine (computeTimelineInternal)', () => {
  const RANGE_START = 1000;
  const RANGE_END = 5000;

  it('should generate a single empty gap for no nodes', () => {
    const result = computeTimelineInternal([], RANGE_START, RANGE_END);
    
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe(SLOT_TYPES.EMPTY);
    expect(result[0].startAt).toBe(toISO(RANGE_START));
    expect(result[0].endAt).toBe(toISO(RANGE_END));
  });

  it('should clamp nodes completely outside the range (Left side)', () => {
    const nodes = [makeNode('A', 0, 500)];
    const result = computeTimelineInternal(nodes, RANGE_START, RANGE_END);

    expect(result).toHaveLength(1);
    expect(result[0].type).toBe(SLOT_TYPES.EMPTY);
    expect(result[0].startAt).toBe(toISO(RANGE_START));
  });

  it('should clamp nodes crossing the start boundary', () => {
  
    const nodes = [makeNode('A', 500, 2000)]; 
    const result = computeTimelineInternal(nodes, RANGE_START, RANGE_END);

    expect(result[0].type).toBe(SLOT_TYPES.OCCUPIED);
    expect(result[0].startAt).toBe(toISO(1000));
    expect(result[0].endAt).toBe(toISO(2000));
    
    expect(result[1].type).toBe(SLOT_TYPES.EMPTY);
    expect(result[1].startAt).toBe(toISO(2000));
    expect(result[1].endAt).toBe(toISO(RANGE_END));
  });

  it('should handle "Domino Effect" collisions', () => {

    const nodes = [
      makeNode('A', 1000, 2000),
      makeNode('B', 1500, 2500),
      makeNode('C', 1600, 3000),
    ];

    const result = computeTimelineInternal(nodes, RANGE_START, 6000);

    const occupied = result.filter(n => n.type === SLOT_TYPES.OCCUPIED);
    
    expect(occupied[0].instanceId).toBe('A');
    expect(occupied[0].endAt).toBe(toISO(2000));

    expect(occupied[1].instanceId).toBe('B');
    expect(occupied[1].startAt).toBe(toISO(2000));
    expect(occupied[1].endAt).toBe(toISO(3000));

    expect(occupied[2].instanceId).toBe('C');
    expect(occupied[2].startAt).toBe(toISO(3000));
    expect(occupied[2].endAt).toBe(toISO(4400));
  });

  it('should fill exact gaps perfectly', () => {
    const nodes = [
      makeNode('A', 1000, 2000),
      makeNode('B', 4000, 5000)
    ];

    const result = computeTimelineInternal(nodes, RANGE_START, RANGE_END);

    expect(result).toHaveLength(3);
    expect(result[1].type).toBe(SLOT_TYPES.EMPTY);
    expect(result[1].startAt).toBe(toISO(2000));
    expect(result[1].endAt).toBe(toISO(4000));
  });

  it('should handle massive counts (Performance Smoke Test)', () => {
    const nodes = [];
    for(let i = 0; i < 5000; i++) {
      nodes.push(makeNode(`id-${i}`, RANGE_START + i, RANGE_START + i + 1));
    }
    const start = performance.now();
    const result = computeTimelineInternal(nodes, RANGE_START, RANGE_START + 6000);
    const end = performance.now();
    
    expect(result.length).toBeGreaterThan(4999);
    expect(end - start).toBeLessThan(50);
  });
});