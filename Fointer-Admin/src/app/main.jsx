import { createRoot } from 'react-dom/client';
import '../index.css';
import App from './App.jsx';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AppProviders from './providers/AppProviders.jsx';
import AppErrorBoundary from '../shared/components/AppErrorBoundary.jsx';

try {
  sessionStorage.removeItem('fointer_chunk_reload');
} catch {
  // ignore
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AppErrorBoundary>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
        <AppProviders>
          <App />
        </AppProviders>
      </GoogleOAuthProvider>
    </AppErrorBoundary>
  </BrowserRouter>
);
