import type { MaskingRule } from './types';

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'INPUT', 'TEXTAREA', 'SELECT', 'OPTION']);

// original text of masked nodes, so masking can be undone without a reload.
// kept in memory only, and released together with the nodes.
const maskedTexts = new WeakMap<Node, { original: string; masked: string }>();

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
      // skip rules with invalid patterns
    }
  }

  return result;
}

export function maskTextNode(node: Node, rules: MaskingRule[]): void {
  const text = node.textContent ?? '';
  const masked = maskText(text, rules);

  if (masked === text) {
    return;
  }

  // when masking on top of our own output, keep the first original.
  const previous = maskedTexts.get(node);
  const original = previous?.masked === text ? previous.original : text;

  maskedTexts.set(node, { original, masked });
  node.textContent = masked;
}

export function unmaskNode(root: Node): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const entry = maskedTexts.get(node);

    // if the page has changed the text since we masked it, leave it alone.
    if (entry && node.textContent === entry.masked) {
      node.textContent = entry.original;
    }

    maskedTexts.delete(node);
  }
}

export function maskNode(node: Node, rules: MaskingRule[]): void {
  if (!rules.some((r) => r.enabled)) {
    return;
  }

  if (node.nodeType === Node.TEXT_NODE) {
    if (node.textContent?.trim()) {
      maskTextNode(node, rules);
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
