import type { Chapter, Skill } from '../../types.ts';
import { contexte } from './contexte.ts';
import type { CM } from './outils.ts';
import { buildNombres } from './nombres.ts';
import { buildFractions } from './fractions.ts';
import { buildDecimaux } from './decimaux.ts';
import { buildCalculMental } from './calculMental.ts';
import { buildOperations } from './operations.ts';
import { buildProblemes } from './problemes.ts';
import { buildAlgebre } from './algebre.ts';
import { buildMesures } from './mesures.ts';
import { buildAires } from './aires.ts';
import { buildDurees } from './durees.ts';
import { buildGeometrie } from './geometrie.ts';
import { buildAngles } from './angles.ts';
import { buildDonnees } from './donnees.ts';
import { buildProbabilites } from './probabilites.ts';
import { buildProportionnalite } from './proportionnalite.ts';
import { buildComplements } from './complements.ts';
import { buildComplementsCm2 } from './complementsCm2.ts';
import { nombresCm1 } from './nombresCm1.ts';
import { nombresCm2 } from './nombresCm2.ts';
import { fractionsCm1 } from './fractionsCm1.ts';
import { fractionsCm2 } from './fractionsCm2.ts';
import { operationsCm2 } from './operationsCm2.ts';
import { problemesCm2 } from './problemesCm2.ts';
import { algebreCm2 } from './algebreCm2.ts';
import { mesuresCm2 } from './mesuresCm2.ts';
import { airesCm2 } from './airesCm2.ts';
import { dureesCm2 } from './dureesCm2.ts';
import { geometrieCm2 } from './geometrieCm2.ts';
import { decimauxCm1 } from './decimauxCm1.ts';
import { decimauxCm2 } from './decimauxCm2.ts';
import { calculMentalCm1, sansRetenueCm1 } from './calculMentalCm1.ts';
import { calculMentalCm2 } from './calculMentalCm2.ts';
import { operationsCm1 } from './operationsCm1.ts';
import { problemesCm1 } from './problemesCm1.ts';
import { algebreCm1 } from './algebreCm1.ts';
import { mesuresCm1 } from './mesuresCm1.ts';
import { airesCm1 } from './airesCm1.ts';
import { dureesCm1 } from './dureesCm1.ts';
import { geometrieCm1 } from './geometrieCm1.ts';
import { anglesCm1 } from './anglesCm1.ts';
import { anglesCm2 } from './anglesCm2.ts';
import { donneesCm1 } from './donneesCm1.ts';
import { donneesCm2 } from './donneesCm2.ts';
import { probabilitesCm1 } from './probabilitesCm1.ts';
import { probabilitesCm2 } from './probabilitesCm2.ts';
import { proportionnaliteCm1 } from './proportionnaliteCm1.ts';
import { proportionnaliteCm2 } from './proportionnaliteCm2.ts';

/**
 * Programmes du CM1 et du CM2 (cycle 3, BO n°16 du 17 avril 2025). Les deux années ont la même structure ;
 * les bornes changent : nombres jusqu'à 999 999 (CM1) ou 999 999 999 (CM2), décimaux jusqu'aux centièmes
 * (CM1) ou millièmes (CM2), fractions de dénominateur ≤ 20 (CM1) ou ≤ 60 (CM2)…
 */
function build(g: CM): Chapter[] {
  const k = contexte(g);
  const base = buildComplements(k);
  const plus = buildComplementsCm2(k);
  const extra: Record<string, readonly Skill[]> = { ...base };
  for (const [cle, skills] of Object.entries(plus)) extra[cle] = [...(base[cle] ?? []), ...skills];
  const chapters = [
    buildNombres(k),
    buildFractions(k),
    buildDecimaux(k),
    buildCalculMental(k),
    buildOperations(k),
    buildProblemes(k),
    buildAlgebre(k),
    buildMesures(k),
    buildAires(k),
    buildDurees(k),
    buildGeometrie(k),
    buildAngles(k),
    buildDonnees(k),
    buildProbabilites(k),
    buildProportionnalite(k),
  ];
  // Notions déjà portées à 5 niveaux : elles remplacent la version à 3 niveaux, sous le même identifiant.
  const portees =
    g === 'cm1'
      ? [
          nombresCm1,
          fractionsCm1,
          decimauxCm1,
          calculMentalCm1,
          operationsCm1,
          problemesCm1,
          algebreCm1,
          mesuresCm1,
          airesCm1,
          dureesCm1,
          geometrieCm1,
          anglesCm1,
          donneesCm1,
          probabilitesCm1,
          proportionnaliteCm1,
        ].flatMap((f) => f(k))
      : // CM2 : lots ma-cm2-nXX (notions existantes portées à 5 niveaux, mêmes identifiants).
        [
          nombresCm2,
          fractionsCm2,
          decimauxCm2,
          calculMentalCm2,
          operationsCm2,
          problemesCm2,
          algebreCm2,
          mesuresCm2,
          airesCm2,
          dureesCm2,
          geometrieCm2,
          anglesCm2,
          donneesCm2,
          probabilitesCm2,
          proportionnaliteCm2,
        ].flatMap((f) => f(k));
  const renewed = new Map(portees.map((s) => [s.id, s]));
  // Hors programme du CM1 : la linéarité pour l'addition n'est attendue qu'au CM2 (programme du cycle 3, 17 avril 2025).
  const retirees = g === 'cm1' ? new Set(['mcm1-propor-additivite']) : new Set<string>();
  // Notions ajoutées par l'audit du programme (complements.ts), rangées dans leur chapitre (m<classe>-<clé>).
  return chapters.map((c) => {
    const cle = c.id.replace(`m${g}-`, '');
    const sansRetenue = g === 'cm1' && cle === 'calcul-mental' ? [sansRetenueCm1(k)] : [];
    const more = [...(extra[cle] ?? []), ...sansRetenue];
    return {
      ...c,
      skills: [...c.skills.filter((s) => !retirees.has(s.id)).map((s) => renewed.get(s.id) ?? s), ...more],
    };
  });
}

export const CM1: readonly Chapter[] = build('cm1');
export const CM2: readonly Chapter[] = build('cm2');
