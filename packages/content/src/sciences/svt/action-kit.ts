import type { Modele } from './nutrition-kit.ts';

// ——— Explications guidées des notions « Écosystèmes et action humaine » (4e) ———

/**
 * Explication en trois bulles, lisible sans adulte : où regarder, pourquoi (la bulle du modèle), puis la réponse à
 * retenir, introduite par un verbe d'action.
 */
export const guide =
  (modele: Modele, regarde: string): Modele =>
  (rng) => {
    const q = modele(rng);
    const [pourquoi = '', reponse = ''] = q.steps;
    // Un calcul (« 55 − 40 = 15 ») est introduit par « Calcule » ; sinon la réponse est « à retenir ».
    const fin = /^\d/.test(reponse)
      ? `Calcule : ${reponse}`
      : reponse.replace(/^(Réponses?|Ordre|Par exemple) :/, (_, debut: string) =>
          debut === 'Par exemple' ? 'Retiens par exemple :' : 'Retiens :',
        );
    return { ...q, steps: [regarde, pourquoi, fin] };
  };
