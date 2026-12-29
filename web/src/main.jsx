// Starts the app, and the service worker that lets it open offline.

import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { HisaabProvider } from './HisaabContext.jsx';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <HisaabProvider>
      <App />
    </HisaabProvider>
  </BrowserRouter>,
);

// Not while developing, or old copies of files would get in the way.
// Browsers have service workers only on localhost and https, so it can be missing.
if (import.meta.env.PROD) navigator.serviceWorker?.register('/sw.js');
