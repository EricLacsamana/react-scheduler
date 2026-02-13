import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useScheduler } from './useScheduler';
import { toISO } from './utils';

import React from 'react';

const START = toISO(10000);
const END = toISO(20000);

describe('useScheduler Hook', () => {
  const initialData = [
    { id: '1', start: toISO(11000), end: toISO(12000) }
  ];

  const toNode = (item: any) => ({
    instanceId: item.id,
    startAt: item.start,
    endAt: item.end,
    isLocked: false
  });

  it('should initialize with correct timeline', () => {
    const { result } = renderHook(() => useScheduler({
      startAt: START,
      endAt: END,
      data: initialData,
      toNode
    }));

    const timeline = result.current.timeline;

    expect(timeline).toHaveLength(3);
    expect(timeline[1].instanceId).toBe('1');
  });

  it('should add a node and update gaps', () => {
    const { result } = renderHook(() => useScheduler({
      startAt: START,
      endAt: END,
      data: initialData,
      toNode
    }));

    act(() => {
      result.current.addNode({ id: '2', start: toISO(15000), end: toISO(16000) });
    });

    const timeline = result.current.timeline;
    expect(timeline).toHaveLength(5);
    const node2 = timeline.find(n => n.instanceId === '2');
    expect(node2).toBeDefined();
    expect(node2?.startAt).toBe(toISO(15000));
  });

  it('should move a node and push subsequent nodes (Collision)', () => {
    const { result } = renderHook(() => useScheduler({
      startAt: START,
      endAt: END,
      data: [
        { id: 'A', start: toISO(11000), end: toISO(12000) },
        { id: 'B', start: toISO(13000), end: toISO(14000) }
      ],
      toNode
    }));

    act(() => {
      result.current.moveNode('A', toISO(12500));
    });

    const timeline = result.current.timeline;
    const nodeA = timeline.find(n => n.instanceId === 'A');
    const nodeB = timeline.find(n => n.instanceId === 'B');

    expect(nodeA?.startAt).toBe(toISO(12500));
    expect(nodeA?.endAt).toBe(toISO(13500));
    
    // Check if B got pushed
    expect(nodeB?.startAt).toBe(toISO(13500));
  });

  it('toggleLock should snapshot the current calculated time', () => {
    const { result } = renderHook(() => useScheduler({
      startAt: START,
      endAt: END,
      data: [
        { id: 'A', start: toISO(11000), end: toISO(12000) }, // 1000ms duration
        { id: 'B', start: toISO(11500), end: toISO(12500) }  // 1000ms duration
      ],
      toNode
    }));

    // Initially:
    // A: 11000 - 12000
    // B: 12000 - 13000 (Pushed by A because of overlap)

    // Verify B is currently pushed
    let nodeB = result.current.timeline.find(n => n.instanceId === 'B');
    expect(nodeB?.startAt).toBe(toISO(12000));

    // Lock B. This should "bake in" the pushed time (12000) as its new source of truth
    act(() => {
      result.current.toggleLock('B');
    });

    // Now Move A away to 10000. B should stay at 12000 because it is locked, 
    // even though the pressure from A is gone.
    act(() => {
      result.current.moveNode('A', toISO(10000));
    });

    nodeB = result.current.timeline.find(n => n.instanceId === 'B');
    expect(nodeB?.isLocked).toBe(true);
    expect(nodeB?.startAt).toBe(toISO(12000)); // Still 12000, not 11500
  });

  it('should call onScheduleChange when data changes', () => {
    const handleChange = vi.fn();
    const { result } = renderHook(() => useScheduler({
      startAt: START,
      endAt: END,
      data: initialData,
      toNode,
      onScheduleChange: handleChange
    }));

    act(() => {
      result.current.removeNode('1');
    });

    expect(handleChange).toHaveBeenCalledTimes(1);
    // Argument check: should be the new timeline (empty gap only)
    expect(handleChange.mock.calls[0][0]).toHaveLength(1);
    expect(handleChange.mock.calls[0][0][0].type).toBe('empty');
  });
});