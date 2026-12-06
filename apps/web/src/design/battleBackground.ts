/**
 * Point d'entrée du décor du combat. `null` : le quadrillage dessiné en code (`BattleBackdrop`).
 * Pour un décor image : déposer le fichier dans `apps/web/public/assets/combat/` (ex. `fond.webp`) et indiquer ici son
 * adresse (ex. `'/assets/combat/fond.webp'`). Une seule image pour tous les combats, plein écran (recadrée « cover »).
 */
export const BATTLE_BACKGROUND_IMAGE: string | null = null;
