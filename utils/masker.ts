import type { MaskingRule } from './types';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION'
]);

function shouldSkipElement(el: Element): boolean {
  if (SKIP_TAGS.has(el.tagName)) {
    return true;
  }

  const ce = el.getAttribute('contenteditable');

  return ce !== null && ce !== 'false';
}

export function maskText(text: string, rules: MaskingRule[]): string {
  let result = text;

  for (const rule of rules) {
    if (!rule.enabled) {
      continue;
    }

    try {
      if (rule.type === 'regex') {
        result = result.replace(new RegExp(rule.pattern, 'gi'), rule.replacement);
      } else {
        result = result.split(rule.pattern).join(rule.replacement);
      }
    } catch {
      // Skip rules with invalid patterns
    }
  }

  return result;
}

export function maskNode(node: Node, rules: MaskingRule[]): void {
  if (!rules.some((r) => r.enabled)) {
    return;
  }

  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? '';

    if (!text.trim()) {
      return;
    }

    const masked = maskText(text, rules);

    if (masked !== text) {
      node.textContent = masked;
    }

    return;
  }

  if (node.nodeType === Node.ELEMENT_NODE) {
    if (shouldSkipElement(node as Element)) {
      return;
    }

    for (const child of Array.from(node.childNodes)) {
      maskNode(child, rules);
    }
  }
}
