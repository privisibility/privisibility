import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/auto-icons', '@wxt-dev/module-react'],
  autoIcons: {
    baseIconPath: './assets/logo.svg',
    enabled: true,
    // biome-ignore lint/style/noMagicNumbers: icon sizes
    sizes: [16, 20, 24, 32, 48, 64, 128, 256]
  },
  vite: () => ({
    plugins: [tailwindcss()]
  }),
  manifest: {
    name: 'Privisibility',
    description: 'Protect your privacy by masking PII on any web page.',
    homepage_url: 'https://privisibility.com',
    permissions: ['storage'],
    commands: {
      'toggle-masking': {
        description: 'Turn masking on or off',
        // Option+P on Mac. not Ctrl+Shift+P: it's taken by Firefox (private window)
        // and by Chrome on Windows and Linux (system print dialog).
        suggested_key: {
          default: 'Alt+P'
        }
      }
    },
    browser_specific_settings: {
      gecko: {
        data_collection_permissions: {
          required: ['none']
        }
      }
    }
  }
});
