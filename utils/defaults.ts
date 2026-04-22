import type { MaskingRule } from './types';

export const DEFAULT_RULES: MaskingRule[] = [
  {
    id: 'email',
    label: 'Email Address',
    pattern: '[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}',
    replacement: '[EMAIL ADDRESS]',
    type: 'regex',
    enabled: true
  },
  {
    id: 'phone-us',
    label: 'Phone Number',
    pattern: '(\\+?1[\\s.\\-]?)?\\(?\\d{3}\\)?[\\s.\\-]?\\d{3}[\\s.\\-]?\\d{4}',
    replacement: '[PHONE NUMBER]',
    type: 'regex',
    enabled: true
  },
  {
    id: 'credit-card',
    label: 'Credit Card Number',
    pattern: '\\b(?:\\d[ \\-]?){13,16}\\b',
    replacement: '[CREDIT CARD]',
    type: 'regex',
    enabled: false
  },
  {
    id: 'ip-address',
    label: 'IP Address',
    pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\b',
    replacement: '[IP ADDRESS]',
    type: 'regex',
    enabled: false
  }
];
