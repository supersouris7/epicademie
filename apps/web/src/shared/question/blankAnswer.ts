import { createContext, useContext } from 'react';

/**
 * Entraînement : « OK » reste actif sans réponse saisie. Il envoie alors un « je ne sais pas » (voir
 * `useTraining`), traité comme une tentative ratée mais présenté comme un coup de pouce. Absent (null) ailleurs :
 * le bouton reste grisé tant que rien n'est saisi (ou devient « ? » à l'évaluation).
 */
export const BlankAnswer = createContext<(() => void) | null>(null);
export const useBlankAnswer = () => useContext(BlankAnswer);
