import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import App from './App';
import { LangueProvider } from './providers/LangueProvider';
import { SiteProvider } from './providers/SiteProvider';
import { initialiserSite } from './data/siteStore';
import './styles/index.css';

initialiserSite();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <LangueProvider>
        <SiteProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </SiteProvider>
      </LangueProvider>
    </HelmetProvider>
  </React.StrictMode>
);
