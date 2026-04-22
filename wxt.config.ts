import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Privisibility',
    description: 'Protect your privacy by masking PII on any web page.',
    permissions: ['storage']
  }
});
