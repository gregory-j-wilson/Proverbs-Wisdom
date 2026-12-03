import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './lib/AuthContext.jsx';
import { SelectionProvider } from './lib/Selection.jsx';
import { HighlightsProvider } from './lib/Highlights.jsx';
import './styles.css';

// Google Translate replaces text nodes inside React-managed elements; without
// this, React can crash when it later removes or moves those nodes.
if (typeof Node === 'function' && Node.prototype) {
  const removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function (child) {
    if (child.parentNode !== this) return child;
    return removeChild.apply(this, arguments);
  };
  const insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function (newNode, ref) {
    if (ref && ref.parentNode !== this) return newNode;
    return insertBefore.apply(this, arguments);
  };
}

// Service worker: installable app + offline reading (production builds only).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SelectionProvider>
          <HighlightsProvider>
            <App />
          </HighlightsProvider>
        </SelectionProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
