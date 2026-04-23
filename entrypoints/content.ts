import { maskNode, maskText } from '../utils/masker';
import { enabledStorage, rulesStorage } from '../utils/storage';
import type { MaskingRule } from '../utils/types';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',

  async main(ctx) {
    const [initialRules, initialEnabled] = await Promise.all([rulesStorage.getValue(), enabledStorage.getValue()]);

    let currentRules: MaskingRule[] = initialRules;
    let isEnabled = initialEnabled;

    function applyMasking() {
      if (!isEnabled || !document.body) {
        return;
      }

      maskNode(document.body, currentRules);
    }

    // initial DOM pass — before observer is set up so our own changes
    // don't trigger the callback unnecessarily.
    applyMasking();

    // watch for dynamic content added after initial load.
    const observer = new MutationObserver((mutations) => {
      if (!isEnabled) {
        return;
      }

      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          for (const node of mutation.addedNodes) {
            maskNode(node, currentRules);
          }
        } else if (mutation.type === 'characterData') {
          const node = mutation.target;
          const text = node.textContent ?? '';
          const masked = maskText(text, currentRules);

          if (masked !== text) {
            node.textContent = masked;
          }
        }
      }
    });

    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }

    // re-mask and re-observe when the user updates settings.
    const unwatchRules = rulesStorage.watch((newRules: MaskingRule[]) => {
      currentRules = newRules;
      applyMasking();
    });

    const unwatchEnabled = enabledStorage.watch((newEnabled: boolean) => {
      isEnabled = newEnabled;

      if (newEnabled && document.body) {
        applyMasking();
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true
        });
      } else {
        observer.disconnect();
      }
    });

    ctx.onInvalidated(() => {
      observer.disconnect();
      unwatchRules();
      unwatchEnabled();
    });
  }
});
