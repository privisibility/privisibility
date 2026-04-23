import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.tsx';
import '../../styles/globals.css';

// biome-ignore lint/style/noNonNullAssertion: root element is guaranteed to exist in our HTML. see index.html
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
