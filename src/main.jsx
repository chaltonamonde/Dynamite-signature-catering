import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { CatalogProvider } from './context/CatalogContext';
import { BookingProvider } from './context/BookingContext';
import { CartProvider } from './context/CartContext';
import './index.css';
import App from './App';

// Use HashRouter automatically when served as a static file (e.g. VS Code Live Server on dist/index.html),
// and clean URLs via BrowserRouter when running with Vite dev server or a production host.
const useHashRouting =
  window.location.protocol === 'file:' ||
  window.location.pathname.endsWith('.html') ||
  window.location.pathname.includes('/dist/');

const Router = useHashRouting ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <CatalogProvider>
        <BookingProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </BookingProvider>
      </CatalogProvider>
    </Router>
  </StrictMode>
);
