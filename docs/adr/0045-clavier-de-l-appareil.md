# ADR 0045 — Réponses écrites : clavier de l'appareil et pavé numérique

- Statut : Essai (à confirmer sur un téléphone réel)
- Date : 2026-11-30
- Ticket de pilotage : 157

## Contexte

Le clavier de lettres dessiné par l'application serrait ses touches sur téléphone et n'avait aucun chiffre : des
réponses attendues en chiffres ne pouvaient pas être saisies à l'écran.

## Décision

- Une réponse écrite dont la forme de référence (première réponse acceptée) est en chiffres se saisit au pavé de
  l'application, avec une touche de séparation (`,`, `.`, `:` ou `h`).
- Les autres se saisissent dans un champ natif, avec `autocomplete`, `autocorrect`, `autocapitalize` et `spellcheck`
  désactivés. Le clavier à l'écran de l'application est retiré.
- Clavier de l'appareil ouvert, l'écran de partie est ramené à la hauteur du viewport visuel (`visualViewport`),
  sans changer la balise `viewport` commune à tous les écrans.
- La correction (`check`) garde ses règles et le contrat avec le serveur ne change pas. Seule la normalisation du
  texte s'élargit à ce que produit un clavier d'appareil : apostrophes courbes ou droites équivalentes, accents
  composés (NFC).

## Conséquences

- Ces attributs sont des demandes : un clavier tiers peut encore afficher des suggestions. Si c'est le cas sur le
  téléphone de référence, ou si l'énoncé est masqué, revenir à un clavier de réponse sur mesure (annuler ce
  changement rend l'ancien clavier).
