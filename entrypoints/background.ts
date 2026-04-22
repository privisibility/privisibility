export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === 'install') {
      console.log('[Privisibility] Extension installed and ready.');
    }
  });
});
