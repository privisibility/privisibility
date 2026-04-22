import { storage } from 'wxt/utils/storage';

import { DEFAULT_RULES } from './defaults';
import type { MaskingRule } from './types';

export const rulesStorage = storage.defineItem<MaskingRule[]>('local:privisibility_rules', {
  fallback: DEFAULT_RULES
});

export const enabledStorage = storage.defineItem<boolean>('local:privisibility_enabled', {
  fallback: true
});
