'use client';

import { useState, useMemo, useCallback, useTransition } from 'react';
import { UseSchedulerProps, NumericNode } from './types';
import { SLOT_TYPES, SCHEDULER_CONFIG } from './constants';
import { generateId, toMs } from './utils';
import { computeTimelineInternal } from './engine';

export function useScheduler<T = any>({
  startAt,
  endAt,
  data = [],
  toNode,
  onScheduleChange,
}: UseSchedulerProps<T>) {
  const [isPending, startTransition] = useTransition();

  const { startMs, endMs } = useMemo(() => ({
    startMs: toMs(startAt),
    endMs: toMs(endAt),
  }), [startAt, endAt]);

  const normalize = useCallback((items: T[]): NumericNode<T>[] => {
    return items.map((item) => {
      const config = toNode(item);
      return {
        data: item,
        // Using Hardware Crypto for identity stability
        instanceId: config.instanceId || generateId(),
        isLocked: config.isLocked ?? SCHEDULER_CONFIG.DEFAULT_IS_LOCKED,
        startMs: toMs(config.startAt),
        endMs: toMs(config.endAt),
      };
    });
  }, [toNode]);

  const [nodes, setNodesState] = useState<NumericNode<T>[]>(() => normalize(data));

  const timeline = useMemo(() => 
    computeTimelineInternal(nodes, startMs, endMs), 
    [nodes, startMs, endMs]
  );

  const commit = useCallback((newNodes: NumericNode<T>[]) => {
    startTransition(() => {
      setNodesState(newNodes);
      onScheduleChange?.(computeTimelineInternal(newNodes, startMs, endMs));
    });
  }, [onScheduleChange, startMs, endMs]);

  const toggleLock = useCallback((id: string) => {
    const updated = nodes.map((n): NumericNode<T> => {
      if (n.instanceId !== id) return n;

      const willBeLocked = !n.isLocked;
      let { startMs: s, endMs: e } = n;

      if (willBeLocked) {
        const match = timeline.find((v) => v.instanceId === id);
        if (match && match.type === SLOT_TYPES.OCCUPIED) {
          s = toMs(match.startAt);
          e = toMs(match.endAt);
        }
      }
      return { ...n, isLocked: willBeLocked, startMs: s, endMs: e };
    });
    commit(updated);
  }, [nodes, timeline, commit]);

  const addNode = useCallback((item: T) => {
    commit([...nodes, ...normalize([item])]);
  }, [nodes, normalize, commit]);

  const removeNode = useCallback((id: string) => {
    commit(nodes.filter(n => n.instanceId !== id));
  }, [nodes, commit]);

  const moveNode = useCallback((id: string, newStart: string) => {
    const updated = nodes.map(n => {
      if (n.instanceId !== id) return n;
      const duration = n.endMs - n.startMs;
      const sMs = toMs(newStart);
      return { ...n, startMs: sMs, endMs: sMs + duration };
    });
    commit(updated);
  }, [nodes, commit]);

  return {
    timeline,
    isPending,
    toggleLock,
    addNode,
    removeNode,
    moveNode,
    reset: () => commit(normalize(data)),
    reinitialize: (rawItems: T[]) => commit(normalize(rawItems)),
  };
}