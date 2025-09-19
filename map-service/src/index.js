import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';   // App.js'i buradan çağırıyoruz
import './index.css';      // İstersen buraya stil dosyası ekleyebilirsin

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
