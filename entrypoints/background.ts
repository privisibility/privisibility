import { enabledStorage } from '../utils/storage';

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === 'install') {
      // biome-ignore lint/suspicious/noConsole: console.info is intentional here
      console.info('[Privisibility] Extension installed and ready.');
    }
  });

  browser.commands.onCommand.addListener(async (command) => {
    if (command === 'toggle-masking') {
      await enabledStorage.setValue(!(await enabledStorage.getValue()));
    }
  });

  browser.runtime.setUninstallURL('https://privisibility.com/feedback?source=uninstall');
});
