export const SLOT_TYPES = {
  OCCUPIED: 'occupied',
  EMPTY: 'empty',
} as const;

export const ID_PREFIXES = {
  GAP: 'gap',
  ORIGIN: 'origin',
  TERMINUS: 'terminus',
} as const;

export const SCHEDULER_CONFIG = {
  DEFAULT_IS_LOCKED: false,
  MIN_DURATION_MS: 0,
} as const;
