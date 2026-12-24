import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from '@your-username/nila-ui';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider position="bottom-right" maxToasts={3}>
      <App />
    </ToastProvider>
  </StrictMode>
);
