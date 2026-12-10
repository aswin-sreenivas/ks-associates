import { startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { parseRouteFromLocation } from './types/app';
import { preloadPageComponent } from './utils/pageLoader';

async function bootstrap() {
  const initialRoute = parseRouteFromLocation(window.location.pathname, window.location.hash);

  await preloadPageComponent(initialRoute);

  const rootElement = document.getElementById('root');
  if (!rootElement) return;

  if (rootElement.hasChildNodes()) {
    startTransition(() => {
      hydrateRoot(rootElement, <App />);
    });
  } else {
    createRoot(rootElement).render(<App />);
  }
}

void bootstrap();
