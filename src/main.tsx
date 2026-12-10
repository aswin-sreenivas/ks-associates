import { startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { parseProjectIdFromPathname, parseRouteFromLocation } from './types/app';
import { preloadPageComponent } from './utils/pageLoader';

async function bootstrap() {
  const initialRoute = parseRouteFromLocation(window.location.pathname, window.location.hash);
  const isProjectDeepLink = Boolean(parseProjectIdFromPathname(window.location.pathname));

  await preloadPageComponent(initialRoute);

  const rootElement = document.getElementById('root');
  if (!rootElement) return;

  const prerenderedRoute = rootElement.getAttribute('data-prerender-route');
  const canHydrate =
    rootElement.hasChildNodes() && prerenderedRoute === initialRoute && !isProjectDeepLink;

  if (canHydrate) {
    startTransition(() => {
      hydrateRoot(rootElement, <App />);
    });
  } else {
    createRoot(rootElement).render(<App />);
  }
}

void bootstrap();
