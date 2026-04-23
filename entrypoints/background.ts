export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === 'install') {
      // biome-ignore lint/suspicious/noConsole: console.info is intentional here
      console.info('[Privisibility] Extension installed and ready.');
    }
  });

  browser.runtime.setUninstallURL('https://privisibility.com/feedback?source=uninstall');
});
