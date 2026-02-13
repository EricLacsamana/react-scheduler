import { SLOT_TYPES } from './constants';

export type SlotType = typeof SLOT_TYPES[keyof typeof SLOT_TYPES];

export interface ScheduleNode<T = any> {
  instanceId: string;
  type: SlotType;
  startAt: string;
  endAt: string;
  isLocked: boolean;
  data: T | null;
}


export interface NumericNode<T = any> {
  instanceId: string;
  startMs: number;
  endMs: number;
  isLocked: boolean;
  data: T;
}

export interface OccupiedNode<T> {
  instanceId: string;
  type: typeof SLOT_TYPES.OCCUPIED;
  startAt: string;
  endAt: string;
  isLocked: boolean;
  data: T;
}

export interface UseSchedulerProps<T> {
  startAt: string;
  endAt: string;
  data?: T[];
 
  toNode: (item: T) => {
    startAt: string;
    endAt: string;
    instanceId?: string;
    isLocked?: boolean;
  };
  onScheduleChange?: (nodes: ScheduleNode<T>[]) => void;
}
