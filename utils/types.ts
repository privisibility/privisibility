export interface MaskingRule {
  id: string;
  label: string;
  pattern: string;
  replacement: string;
  type: 'regex' | 'literal';
  enabled: boolean;
}
