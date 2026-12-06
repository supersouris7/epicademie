import { render, screen, within } from '@testing-library/react';
import { buildCampaign, type CardDef } from '@epicademie/content';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';
import { BuildingArt, MonumentArt } from './art.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const open = { available: true } as const;
const scene = () => screen.getByRole('group', { name: 'Vue du campus' });
const building = (name: RegExp) => within(scene()).getByRole('button', { name });
const wrongOf = (card: CardDef) =>
  card.kind === 'ordre'
    ? card.choices.map((c) => c.id).join(',')
    : (card.choices.find((c) => c.id !== card.correct)?.id ?? '');

describe('accueil : bande Campus', () => {
  it('absente avant la première partie terminée', async () => {
    renderApp('/hub', { campus: { available: false, coins: 500 } });
    await screen.findByRole('list', { name: 'Jouer' });
    expect(screen.queryByRole('region', { name: 'Campus' })).not.toBeInTheDocument();
  });

  it('présente ensuite et mène au campus', async () => {
    const { user, address } = renderApp('/hub', { campus: { ...open, coins: 100 } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    await user.click(within(band).getByRole('button', { name: /Campus/ }));
    expect(address()).toBe('/campus');
  });

  it('pastille d’information seulement quand un achat est possible', async () => {
    renderApp('/hub', { campus: { ...open, coins: 0 } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    expect(within(band).queryByText('Nouveau projet')).not.toBeInTheDocument();
  });
});

describe('Campus : un bâtiment, cinq états', () => {
  const art = (props: Partial<Parameters<typeof BuildingArt>[0]>) =>
    render(
      <BuildingArt id="tech-eolienne" color="orange" icon="icons-items-vitesse" level={1} {...props} />,
    ).container.querySelector('svg');

  it('libre, niveau 1, 2, 3 et bâché : hauteur et éléments différents, rien d’un emoji', () => {
    const states = [
      art({ level: 0 }),
      art({ level: 1 }),
      art({ level: 2 }),
      art({ level: 3 }),
      art({ level: 0, tarp: true }),
    ];
    expect(states.map((s) => s?.getAttribute('data-state'))).toEqual(['free', 'built', 'built', 'built', 'tarp']);
    const heights = states.slice(1, 4).map((s) => Number(s?.getAttribute('data-height')));
    expect(heights[0]).toBeLessThan(heights[1] ?? 0);
    expect(heights[1]).toBeLessThan(heights[2] ?? 0);
    // Hauteur du corps : × 1, × 1,4, × 1,8.
    [1, 1.4, 1.8].forEach((ratio, i) => expect((heights[i] ?? 0) / (heights[0] ?? 1)).toBeCloseTo(ratio, 1));
    const parts = states.map((s) => s?.querySelectorAll('*').length);
    expect(new Set(parts).size).toBe(5);
    for (const s of states) expect(s?.textContent ?? '').not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it.each(['house', 'garden', 'greenhouse', 'solar', 'stadium'] as const)(
    'chaque forme grandit à chaque niveau (%s)',
    (shape) => {
      const id = {
        house: 'tech-atelier',
        garden: 'eco-jardin',
        greenhouse: 'eco-serre',
        solar: 'tech-solaire',
        stadium: 'maths-stade',
      }[shape] as Parameters<typeof BuildingArt>[0]['id'];
      const count = (level: number) =>
        render(<BuildingArt id={id} color="green" icon="" level={level} />).container.querySelectorAll('svg *').length;
      expect(count(1)).toBeLessThan(count(3));
      expect(new Set([count(1), count(2), count(3)]).size).toBe(3);
    },
  );

  it('le chantier ajoute un échafaudage ; les monuments sont bâchés ou construits', () => {
    const plain = art({ level: 2 })?.querySelectorAll('*').length ?? 0;
    expect(art({ level: 2, constructing: true })?.querySelectorAll('*').length).toBeGreaterThan(plain);
    const tarp = render(<MonumentArt id="tech-phare" color="orange" built={false} />).container.querySelector('svg');
    const built = render(<MonumentArt id="tech-phare" color="orange" built />).container.querySelector('svg');
    expect([tarp?.getAttribute('data-state'), built?.getAttribute('data-state')]).toEqual(['tarp', 'built']);
  });
});

describe('Campus : vue de côté, quartiers et bâtiments', () => {
  it('quartiers nommés, bâtiments aux libellés complets, Langues bâché, objectif de Questy', async () => {
    renderApp('/campus', { campus: { ...open, coins: 340 } });
    expect(await screen.findByRole('status', { name: '340 pièces' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '6 diamants' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Quartiers' });
    expect(
      within(nav)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label')),
    ).toEqual([
      'Quartier précédent',
      'Quartier Écologie',
      'Quartier Technologie',
      'Quartier Informatique',
      'Quartier Maths appliquées',
      'Quartier Langues (bientôt)',
      'Quartier suivant',
    ]);
    expect(screen.getByText(/Bientôt : le quartier des Langues/)).toBeInTheDocument();
    expect(building(/^Jardin expérimental, niveau 1 sur 3, campagne disponible/)).toBeInTheDocument();
    expect(
      building(/^Station de la mare, bâché, S’ouvre après une campagne avec Jardin expérimental/),
    ).toBeInTheDocument();
    expect(building(/^Atelier de fabrication, emplacement libre, construction à 40 pièces/)).toBeInTheDocument();
    expect(building(/^Éolienne, bâché/)).toBeInTheDocument();
    expect(
      building(/^Biodôme, bâché, S’ouvre quand les 3 bâtiments du quartier Écologie sont au niveau 3/),
    ).toBeInTheDocument();
    expect(screen.getByText('Lance la campagne : Jardin expérimental, niveau 1 (gratuite).')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lancer : Jardin expérimental niv. 1' })).toBeEnabled();
    expect(screen.getByText(/4 étudiants · 0 étoile · 1 bâtiment sur 12/)).toBeInTheDocument();
  });

  it('aucun emoji dans le campus', async () => {
    renderApp('/campus', { campus: { ...open, coins: 340 } });
    await screen.findByRole('group', { name: 'Vue du campus' });
    expect(document.body.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('fiche d’un bâtiment : niveaux, règle, solde insuffisant écrit', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 15 } });
    await screen.findByRole('group', { name: 'Vue du campus' });
    await user.click(building(/^Atelier de fabrication/));
    const sheet = screen.getByRole('dialog', { name: 'Atelier de fabrication' });
    expect(within(sheet).getByText('Construis-le pour débloquer sa première campagne.')).toBeInTheDocument();
    expect(within(sheet).getAllByRole('listitem')).toHaveLength(3);
    expect(within(sheet).getByRole('button', { name: 'Construire · 40 pièces' })).toBeDisabled();
    expect(within(sheet).getByText('Il te manque 25 pièces. Tu les gagnes en jouant.')).toBeInTheDocument();
  });

  it('la nuit : bouton lune, bâtiments éclairés', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 0 } });
    await screen.findByRole('group', { name: 'Vue du campus' });
    await user.click(screen.getByRole('button', { name: 'Passer à la nuit' }));
    expect(screen.getByRole('button', { name: 'Passer en plein jour' })).toHaveAttribute('aria-pressed', 'true');
    expect(scene().querySelector('[data-night="true"]')).not.toBeNull();
  });
});

describe('Campus : campagne, construction, carnet', () => {
  it('parcours : campagne du Jardin avec une erreur et un nouvel essai, construction de l’Atelier, niveau qui change, carnet', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 100 } });
    await user.click(await screen.findByRole('button', { name: 'Lancer : Jardin expérimental niv. 1' }));
    const cards = buildCampaign({ target: 'eco-jardin', level: 1, seed: null }).cards;
    let dialog = await screen.findByRole('dialog', { name: 'Jardin expérimental' });
    for (const [i, card] of cards.entries()) {
      expect(within(dialog).getByText(`Carte ${i + 1} / ${cards.length}`)).toBeInTheDocument();
      expect(within(dialog).getByText(card.prompt)).toBeInTheDocument();
      if (i === 0) {
        // Une erreur : la conséquence apparaît, la carte reste, on peut réessayer.
        const wrong = wrongOf(card);
        await user.click(
          within(dialog).getByRole('button', { name: card.choices.find((c) => c.id === wrong)?.label ?? '' }),
        );
        expect(await within(dialog).findByText(card.consequences[wrong] ?? '')).toBeInTheDocument();
        await user.click(within(dialog).getByRole('button', { name: 'Réessayer' }));
        expect(within(dialog).getByText(card.prompt)).toBeInTheDocument();
      }
      await user.click(
        within(dialog).getByRole('button', { name: card.choices.find((c) => c.id === card.correct)?.label ?? '' }),
      );
      const last = i === cards.length - 1;
      await user.click(await within(dialog).findByRole('button', { name: last ? 'Continuer' : 'Carte suivante' }));
      if (!last) dialog = screen.getByRole('dialog');
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByText('Campagne enregistrée · 2 étoiles')).toBeInTheDocument();

    // L'Atelier : emplacement libre, 40 pièces, niveau 1 ensuite.
    await user.click(building(/^Atelier de fabrication/));
    await user.click(
      within(screen.getByRole('dialog', { name: 'Atelier de fabrication' })).getByRole('button', {
        name: 'Construire · 40 pièces',
      }),
    );
    expect(await screen.findByText('Chantier terminé : tu peux lancer une campagne.')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '60 pièces' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(building(/^Atelier de fabrication, niveau 1 sur 3, campagne disponible/)).toBeInTheDocument();
    expect(scene().querySelector('[data-building="tech-atelier"] svg')).toHaveAttribute('data-constructing', 'true');

    // Carnet de décisions : la phrase « J'ai décidé… ».
    await user.click(screen.getByRole('button', { name: 'Carnet 1' }));
    const book = screen.getByRole('dialog', { name: 'Carnet de décisions' });
    expect(within(book).getByText(/Jardin expérimental · niveau 1/)).toBeInTheDocument();
    expect(within(book).getByText(/J’ai /)).toBeInTheDocument();
    expect(within(book).getByRole('img', { name: '2 étoiles sur 3' })).toBeInTheDocument();
  });

  it('carnet vide : un message d’attente', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 0 } });
    await user.click(await screen.findByRole('button', { name: 'Carnet' }));
    expect(screen.getByText(/Tes campagnes terminées apparaîtront ici/)).toBeInTheDocument();
  });

  it('album : titres et décors, achat puis placement sur un emplacement', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 100 } });
    await user.click(await screen.findByRole('button', { name: 'Album' }));
    const album = screen.getByRole('dialog', { name: 'Album du campus' });
    expect(
      within(album).getByText(/Premier coup de pelle · Construis un bâtiment avec tes pièces/),
    ).toBeInTheDocument();
    await user.click(within(album).getByRole('button', { name: 'Acheter Buisson fleuri · 20 pièces' }));
    const select = await within(album).findByRole('combobox', { name: 'Emplacement de Buisson fleuri' });
    await user.selectOptions(select, 'eco-1');
    expect(within(album).getByText('Écologie · emplacement 1', { selector: 'small' })).toBeInTheDocument();
    expect(scene().querySelector('[data-decor="eco-buisson"]')).not.toBeNull();
    expect(screen.getByRole('status', { name: '80 pièces' })).toBeInTheDocument();
  });

  it('arbre du quartier : premier bâtiment, deux suivants, monument et projets', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 0 } });
    await user.click(await screen.findByRole('button', { name: 'Arbre' }));
    const tree = screen.getByRole('region', { name: 'Arbre de recherche' });
    expect(
      within(tree)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label')),
    ).toEqual([
      'Jardin expérimental, niveau 1 / 3',
      'Station de la mare, verrouillé',
      'Serre, verrouillé',
      'Biodôme, bâché',
    ]);
    expect(
      screen.getByText('S’ouvre quand Serre au niveau 2 et Arrosage automatique au niveau 2.'),
    ).toBeInTheDocument();
  });
});
