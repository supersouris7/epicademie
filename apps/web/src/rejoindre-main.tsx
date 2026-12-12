import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GuestApp } from './features/quiz/guest/GuestApp.tsx';
import './index.css';

/** Démarrage de la page des invités du Quiz TV (rejoindre.html) : une page légère, sans le jeu ni son routeur. */
const root = document.getElementById('root');
if (!root) throw new Error('#root introuvable');

createRoot(root).render(
  <StrictMode>
    <GuestApp />
  </StrictMode>,
);
