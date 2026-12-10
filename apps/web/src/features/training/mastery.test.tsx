import { render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf, getChapter } from '@epicademie/content';
import { chestOfMatter, SUBJECTS, type Chest, type MasteryReward, type SkillProgress } from '@epicademie/shared';
import { cupsIn } from '../../testing/cups.ts';
import { medalsIn } from '../../testing/medals.ts';
import { renderApp } from '../../testing/renderApp.tsx';
import { ChestReward } from './MasteryViews.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Libellés retirés de l'Entraînement : aucune annonce par notion, aucun conseil de Questy. */
const BANNED = /à gagner|prochaine médaille|tu peux t’aider|je te conseille|épreuve du chapitre/i;

const CHAPTER = '/jouer/entrainement/maths/m5-calcul';
const calcul = getChapter('m5-calcul')!;
const best = (skillId: string, value: number): SkillProgress => ({
  skillId,
  stage: 1,
  due: null,
  attempts: 5,
  correct: 5,
  recent: [],
  maintained: 0,
  best: value,
  lastPracticed: '2026-11-20',
});
const bronze: MasteryReward = { kind: 'chapitre', target: 'm5-calcul', tier: 'bronze' };

const chest = (rarity: 'commun' | 'rare', from = calcul.title): Chest => ({
  rarity,
  from,
  items: {},
  coins: 40,
  diamonds: 0,
  hero: null,
});

/** Enveloppe du contour d'avatar (span relatif) dans une tuile ou un élément de la fenêtre. */
const frameWrap = (el: ParentNode): HTMLElement => el.querySelector('img[data-frame]')!.closest('span.relative')!;

describe('chemin d’un chapitre', () => {
  it('notions avec médaille ou creux, puis seulement le coffre du prochain palier (grisé)', async () => {
    const [first] = calcul.skills;
    renderApp(CHAPTER, { skills: [best(first!.id, 5)], rewards: [bronze] });
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    await within(path).findByText('Coffre d’argent');
    const steps = within(path).getAllByRole('listitem');
    // Plus de tuile « Médaille du chapitre » : les notions, puis le coffre.
    expect(steps).toHaveLength(calcul.skills.length + 1);
    expect(steps.at(-1)).toHaveTextContent('Coffre d’argent');
    expect(within(steps.at(-1)!).getByTestId('chest-reward')).toHaveAttribute('data-state', 'locked');
    expect(path).not.toHaveTextContent('Médaille du chapitre');
    expect(medalsIn(steps.at(-1)!)).toEqual([]);
    // Récompense verrouillée : image et nom seuls, sans texte de déblocage.
    expect(path).not.toHaveTextContent(/\d+\/\d+ en (bronze|argent|or|diamant)/);
    expect(cupsIn(document.body)).toEqual([]);
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it('notion sans médaille : un creux enfoncé de la forme de la médaille', async () => {
    renderApp(CHAPTER);
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    expect(await within(path).findByText('Coffre de bronze')).toBeInTheDocument();
    const medals = medalsIn(path);
    expect(medals).toHaveLength(calcul.skills.length);
    expect(medals.every((m) => m === 'aucune')).toBe(true);
    expect(within(path).getAllByTestId('medal-hollow')[0]).toHaveAccessibleName('Pas encore de médaille');
  });

  it('coffre gagné : à récupérer d’un toucher, il s’ouvre puis passe à « Récupéré »', async () => {
    const collected = {
      rewards: [bronze, { ...bronze, tier: 'argent' as const }],
      chests: [chest('commun'), chest('rare')],
    };
    const { user, server } = renderApp(CHAPTER, {
      rewards: [
        { ...bronze, chestPending: true },
        { ...bronze, tier: 'argent', chestPending: true },
      ],
      collected,
    });
    const tile = await screen.findByRole('button', { name: /Touche pour récupérer/ });
    expect(tile).toHaveAttribute('data-state', 'ready');
    expect(tile).toHaveTextContent('Touche pour récupérer (2 coffres)');
    // La récupération ne se fait qu'au toucher : rien n'est demandé avant.
    expect(server.calls.filter((c) => c.path.endsWith('/mastery-rewards/collect'))).toHaveLength(0);
    await user.click(tile);
    for (const name of ['Coffre de bronze', 'Coffre d’argent']) {
      await user.click(await screen.findByRole('button', { name: /Ouvrir le coffre/ }));
      expect(await screen.findByRole('dialog', { name })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Continuer' }));
    }
    await user.click(screen.getByRole('button', { name: 'Récupéré' }));
    expect(screen.queryByRole('region', { name: 'Coffres récupérés' })).not.toBeInTheDocument();
    const calls = server.calls.filter((c) => c.path.endsWith('/mastery-rewards/collect'));
    expect(calls).toHaveLength(1);
    expect(calls[0]!.body).toEqual({ what: 'chest', kind: 'chapitre', target: 'm5-calcul' });
  });
});

describe('chemin d’une matière', () => {
  const chapters = chaptersOf('maths', '5e');

  it('chapitres avec leur médaille ou son creux, puis les 2 coffres et le titre grisés', async () => {
    renderApp('/jouer/entrainement/maths', { rewards: [bronze] });
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    expect(await within(path).findByText(/Médaille de bronze/)).toBeInTheDocument();
    expect(path).not.toHaveTextContent('Chapitres :');
    const steps = within(path).getAllByRole('listitem');
    expect(steps.at(-2)).toHaveTextContent('2 coffres de bronze');
    expect(steps.at(-1)).toHaveTextContent('Espoir en Maths · 5e');
    expect(path).not.toHaveTextContent('Trophée de la matière');
    expect(screen.queryByRole('region', { name: 'Mon titre' })).not.toBeInTheDocument();
    // Une médaille par chapitre, seule la première gagnée ; les autres, un creux.
    expect(medalsIn(path)).toEqual(['bronze', ...Array<string>(chapters.length - 1).fill('aucune')]);
    expect(within(steps.at(-2)!).getByTestId('chest-reward')).toHaveAttribute('data-state', 'locked');
    expect(within(steps.at(-1)!).getByTestId('title-reward')).toHaveAttribute('data-state', 'locked');
    expect(within(steps.at(-1)!).getByTestId('title-reward-icon').firstElementChild).toHaveStyle({
      filter: 'grayscale(1) brightness(0.6)',
    });
    expect(within(steps.at(-1)!).getByTestId('lock-badge')).toBeInTheDocument();
    expect(within(steps.at(-2)!).getByTestId('lock-badge')).toBeInTheDocument();
    expect(cupsIn(document.body)).toEqual(['bronze']);
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it('matière gagnée : titre sous le pseudo, palier suivant, sans étape trophée', async () => {
    renderApp('/jouer/entrainement/maths', { rewards: [{ kind: 'matiere', target: 'maths:5e', tier: 'bronze' }] });
    expect(await screen.findByRole('region', { name: 'Mon titre' })).toHaveTextContent('Espoir en Maths · 5e');
    const path = screen.getByRole('list', { name: 'Chemin des chapitres' });
    expect(path).toHaveTextContent('2 coffres d’argent');
    expect(path).not.toHaveTextContent('Trophée de bronze');
  });

  it('titre de matière : une seule coupe, au bout du chemin, après les coffres', async () => {
    renderApp('/jouer/entrainement/maths', {
      rewards: ['bronze', 'argent', 'or'].map((tier) => ({
        kind: 'matiere' as const,
        target: 'maths:5e',
        tier: tier as 'bronze' | 'argent' | 'or',
      })),
    });
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    await waitFor(() => expect(cupsIn(document.body)).toEqual(['or']));
    const [chestStep, titleStep] = within(path).getAllByRole('listitem').slice(-2);
    expect(chestStep).toHaveTextContent('2 coffres de diamant');
    expect(titleStep).toHaveTextContent('Virtuose en Maths · 5e');
    expect(within(titleStep!).getByTestId('title-reward')).toHaveAttribute('data-state', 'claimed');
  });
});

describe('chemin des matières', () => {
  const rewards: MasteryReward[] = [{ kind: 'matiere', target: 'maths:5e', tier: 'argent' }];
  const chapters5e = (subject: string) => chaptersOf(subject, '5e');

  it('chaque matière avec sa relique, son trophée (coupe du palier, grisée « pas encore »), puis les 3 coffres et le titre de la classe', async () => {
    renderApp('/jouer/entrainement', {
      rewards,
      setup: (server) => {
        server.overview.records = [
          { chapterId: 'm5-calcul', wins: 1, bestHearts: 3, bestMedal: 'or', firstWonAt: '2026-11-19T10:00:00.000Z' },
        ];
      },
    });
    const path = await screen.findByRole('list', { name: 'Chemin des matières' });
    expect(path.tagName).toBe('UL');
    expect(within(path).getAllByRole('listitem')).toHaveLength(SUBJECTS.length);
    const rewardsList = screen.getByRole('list', { name: 'Récompenses' });
    const maths = within(path).getByRole('button', { name: 'Maths' });
    const bosses = chapters5e('maths').filter((c) => c.boss).length;
    await waitFor(() =>
      expect(maths).toHaveAccessibleDescription(`Éclats de la relique : 1/${bosses} · Trophée d’argent`),
    );
    expect(within(maths).getByRole('img', { name: `1 boss vaincus sur ${bosses} en Maths` })).toBeInTheDocument();
    // Trophée gagné (argent, fourni) : la coupe d’argent en couleur sur la tuile.
    const cup = maths.querySelector('img[src*="/rewards/cups/argent.webp"]');
    expect(cup).not.toBeNull();
    expect(cup!.classList.contains('grayscale')).toBe(false);
    // Matière sans trophée : coupe grisée et « pas encore » en description.
    const anglais = within(path).getByRole('button', { name: 'Anglais' });
    expect(anglais).toHaveAccessibleDescription(
      `Éclats de la relique : 0/${chapters5e('anglais').filter((c) => c.boss).length} · Pas encore de trophée`,
    );
    expect(anglais.querySelector('img[src*="/rewards/cups/bronze.webp"].grayscale')).not.toBeNull();
    // Une coupe par matière avec contenu : une seule en couleur (l’argent de Maths), les autres grises.
    const withContent = SUBJECTS.filter((s) => s.available && chapters5e(s.id).some((c) => c.skills.length > 0));
    const cups = cupsIn(document.body);
    expect(cups).toHaveLength(withContent.length);
    expect(cups).toContain('argent');
    expect(cups.filter((c) => c !== 'argent').every((c) => c === 'bronze gris')).toBe(true);
    // Matière à venir : aucune coupe.
    const soon = within(path).getByRole('button', { name: /à venir$/ });
    expect(soon.querySelector('img[src*="/rewards/cups/"]')).toBeNull();
    const steps = within(rewardsList).getAllByRole('listitem');
    // Les 3 coffres, puis le titre de la classe (le titre de section est décoratif).
    expect(steps).toHaveLength(2);
    expect(steps.at(-2)).toHaveTextContent('3 coffres de bronze');
    expect(steps.at(-2)).not.toHaveTextContent('Matières :');
    // Tuile du titre : le prochain contour à gagner, sans emblème ni cadenas ni grisé.
    const tile = steps.at(-1)!;
    expect(tile).toHaveTextContent('Prochain titre : Coach de 5e');
    expect(tile).not.toHaveTextContent('Toutes les matières');
    expect(tile).toHaveTextContent('20 % des notions médaillées');
    expect(within(tile).queryByTestId('lock-badge')).not.toBeInTheDocument();
    const frame = tile.querySelector('img[data-frame="bronze"]')!;
    expect(frame.getAttribute('src')).toContain('frames/bronze.webp');
    expect(frameWrap(tile).style.filter).toBe('');
    // Condition courte et progression vers le prochain titre : aucune notion médaillée au départ.
    expect(
      within(tile).getByRole('progressbar', { name: 'Avancée vers le prochain titre', hidden: true }),
    ).toBeInTheDocument();
    expect(tile).toHaveTextContent(/0 \/ \d+ notions médaillées/);
  });

  it('palier de classe gagné : prochain contour sur la tuile, 3 coffres d’argent ensuite', async () => {
    renderApp('/jouer/entrainement', { rewards: [{ kind: 'classe', target: '5e', tier: 'bronze' }] });
    const path = await screen.findByRole('list', { name: 'Récompenses' });
    expect(await within(path).findByText('Prochain titre : Champion de 5e')).toBeInTheDocument();
    expect(path).toHaveTextContent('3 coffres d’argent');
    expect(path).toHaveTextContent('40 % des notions médaillées');
    expect(path.querySelector('img[data-frame="argent"]')).not.toBeNull();
    // Cadenas seulement sur les coffres verrouillés, pas sur la tuile du titre.
    expect(within(within(path).getAllByRole('listitem').at(-1)!).queryByTestId('lock-badge')).not.toBeInTheDocument();
    // Aucun trophée de matière : toutes les coupes des tuiles sont grisées (« pas encore »).
    const cups = cupsIn(document.body);
    expect(cups.length).toBeGreaterThan(0);
    expect(cups.every((c) => c === 'bronze gris')).toBe(true);
    expect(
      within(screen.getByRole('list', { name: 'Chemin des matières' })).getByRole('button', { name: 'Maths' }),
    ).toHaveAccessibleDescription(/Pas encore de trophée/);
  });

  it('« Mes titres » : modale à fond violet, cinq contours, halo doré seul sur le titre porté, « Fermer »', async () => {
    const { user } = renderApp('/jouer/entrainement', {
      rewards: [{ kind: 'classe', target: '5e', tier: 'bronze' }],
    });
    const tile = await screen.findByRole('button', { name: /Prochain titre : Champion de 5e/ });
    await user.click(tile);
    const dialog = screen.getByRole('dialog', { name: 'Mes titres' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveFocus();
    const items = within(dialog).getAllByRole('listitem');
    expect(items.map((i) => i.getAttribute('data-frame'))).toEqual(['base', 'bronze', 'argent', 'or', 'diamant']);
    expect(items[0]).toHaveTextContent('Débutant');
    expect(items[1]).toHaveTextContent('Coach');
    expect(items[1]).not.toHaveTextContent('de 5e');
    // Le titre porté : halo doré, sans cadenas, et aucun texte « ton titre ».
    expect(items[1]).toHaveAttribute('aria-current', 'true');
    expect(items[0]).not.toHaveAttribute('aria-current');
    expect(within(items[1]!).queryByTestId('lock-badge')).not.toBeInTheDocument();
    expect(frameWrap(items[1]!).style.filter).toContain('drop-shadow');
    expect(dialog).not.toHaveTextContent(/ton titre/i);
    // Non gagnés : grisés avec cadenas et libellé « verrouillé ».
    expect(items[2]).toHaveTextContent('Champion (verrouillé)');
    expect(items[3]).toHaveTextContent('Maître (verrouillé)');
    expect(within(items[2]!).getByTestId('lock-badge')).toBeInTheDocument();
    expect(frameWrap(items[2]!)).toHaveStyle({ filter: 'grayscale(1) brightness(0.6)' });
    // Condition affichée seulement pour le prochain titre.
    expect(items[2]).toHaveTextContent('40 % des notions médaillées');
    expect(items[3]).not.toHaveTextContent('% des notions');
    expect(items[0]).not.toHaveTextContent('% des notions');
    expect(items[4]).not.toHaveTextContent('% des notions');
    // Tab : le focus reste dans la fenêtre, sur « Fermer ».
    await user.tab();
    const close = within(dialog).getByRole('button', { name: 'Fermer' });
    expect(close).toHaveFocus();
    // « Fermer » referme la fenêtre, le focus revient à la tuile.
    await user.click(close);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tile).toHaveFocus();
    // Échap aussi ferme.
    await user.click(tile);
    const again = screen.getByRole('dialog', { name: 'Mes titres' });
    expect(again).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tile).toHaveFocus();
  });

  it('titre de classe au diamant : contour diamant, « Grand maître de 5e », sans cadenas', async () => {
    renderApp('/jouer/entrainement', { rewards: [{ kind: 'classe', target: '5e', tier: 'diamant' }] });
    const path = await screen.findByRole('list', { name: 'Récompenses' });
    expect(await within(path).findByText('Grand maître de 5e')).toBeInTheDocument();
    expect(path.querySelector('img[data-frame="diamant"]')).not.toBeNull();
    expect(within(within(path).getAllByRole('listitem').at(-1)!).queryByTestId('lock-badge')).not.toBeInTheDocument();
  });

  it('3 coffres de classe à récupérer : ils s’ouvrent un à un, avec le nombre restant sous le coffre', async () => {
    const reward: MasteryReward = { kind: 'classe', target: '5e', tier: 'bronze' };
    const one: Chest = {
      rarity: 'commun',
      startRarity: 'commun',
      from: 'Toutes les matières · 5e',
      items: {},
      coins: 20,
      diamonds: 0,
      hero: null,
    };
    const { user } = renderApp('/jouer/entrainement', {
      rewards: [{ ...reward, chestPending: true, titlePending: true }],
      collected: { rewards: [reward], chests: [one, one, one] },
    });
    await user.click(await screen.findByRole('button', { name: /3 coffres de bronze/ }));
    await user.click(await screen.findByRole('button', { name: /Ouvrir le coffre de bronze/ }));
    expect(await screen.findByRole('dialog', { name: 'Coffre de bronze' })).toBeInTheDocument();
    expect(screen.getByTestId('chest-left')).toHaveTextContent('2 coffres à ouvrir');
  });

  it('titre de classe à récupérer : fête avec l’avatar dans son contour, accord au féminin', async () => {
    const reward: MasteryReward = { kind: 'classe', target: '5e', tier: 'bronze' };
    const { user, server } = renderApp('/jouer/entrainement', {
      rewards: [{ ...reward, titlePending: true }],
      collected: { rewards: [reward], chests: [] },
    });
    const tile = await screen.findByRole('button', { name: /Touche pour récupérer ton titre/ });
    expect(tile).toHaveAttribute('data-state', 'ready');
    expect(tile).toHaveTextContent('Touche pour récupérer ton titre');
    // Titre à récupérer : la tuile « Prochain titre » de « Mes titres » laisse la place.
    expect(screen.queryByText(/Prochain titre/)).not.toBeInTheDocument();
    await user.click(tile);
    const celebration = await screen.findByRole('dialog', { name: 'Félicitations' });
    expect(celebration).toHaveTextContent('Félicitations !');
    expect(celebration).toHaveTextContent(/Tu es deven(?:u|ue) Coach de 5e/);
    expect(within(celebration).getByTestId('celebration-art').querySelector('[data-frame="bronze"]')).not.toBeNull();
    expect(server.calls.filter((c) => c.path.endsWith('/mastery-rewards/collect'))).toHaveLength(1);
    await user.click(within(celebration).getByRole('button', { name: 'Super !' }));
    expect(screen.queryByRole('dialog', { name: 'Félicitations' })).not.toBeInTheDocument();
  });
});

describe('titre de matière à récupérer', () => {
  it('la coupe s’ouvre en grand avec les confettis, le titre accordé', async () => {
    const reward: MasteryReward = { kind: 'matiere', target: 'maths:5e', tier: 'or' };
    const { user } = renderApp('/jouer/entrainement/maths', {
      rewards: [{ ...reward, titlePending: true }],
      collected: { rewards: [reward], chests: [] },
    });
    const tile = await screen.findByRole('button', { name: /Touche pour récupérer ton titre/ });
    expect(tile).toHaveAttribute('data-state', 'ready');
    await user.click(tile);
    const celebration = await screen.findByRole('dialog', { name: 'Félicitations' });
    expect(celebration).toHaveTextContent(/Tu es deven(?:u|ue) Virtuose en Maths · 5e/);
    expect(cupsIn(celebration)).toEqual(['or']);
    // Confettis : pluie décorative, masquée aux lecteurs d'écran.
    expect(document.querySelector('.pointer-events-none.fixed[aria-hidden]')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Super !' }));
    expect(screen.queryByRole('dialog', { name: 'Félicitations' })).not.toBeInTheDocument();
  });
});

describe('coffre du chemin', () => {
  it('le coffre affiché est celui du prochain palier : même matière que le plancher des coffres reçus', () => {
    // chestOfMatter('or') = 'epique' : c'est aussi le startRarity des coffres remis à la
    // récupération d'un palier d'or (testé côté moteur dans loot.test.ts).
    render(
      <ChestReward
        rewards={[]}
        kind="chapitre"
        target="m5-calcul"
        next={{ tier: 'or', done: 4, total: 6 }}
        allDone="Tous les coffres du chapitre sont à toi !"
        iconSize={64}
        onCollect={() => undefined}
      />,
    );
    const tile = screen.getByTestId('chest-reward');
    expect(tile).toHaveTextContent('Coffre d’or');
    expect(tile.querySelector('img')).toHaveAttribute('src', expect.stringContaining(`chests/${chestOfMatter('or')}`));
  });
});

describe('Entraînement sans annonces parasites', () => {
  it('menu : la carte « Aujourd’hui » en tête, aucun encadré d’explication', async () => {
    renderApp('/jouer/entrainement');
    expect(await screen.findByRole('list', { name: 'Chemin des matières' })).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Aujourd’hui' })).toBeInTheDocument();
    expect(screen.queryByText(/Pour commencer/)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it.each(['m5-calcul/m5-tables', 'm5-espace/m5-disque'])(
    'série %s : barre de progression et médaille visée annoncée (aria-live), aucune bulle de conseil',
    async (path) => {
      renderApp(`/partie/entrainement/${path}`);
      await screen.findByRole('progressbar', { name: 'Progression de la série' });
      await screen.findAllByRole('button', { name: /^(OK|Ta réponse.*)$/ });
      // Médaille visée : forme + nom, annoncée aux lecteurs d'écran (ticket #151).
      const target = screen.getByTestId('target-medal');
      expect(target).toHaveAttribute('aria-live', 'polite');
      expect(target).toHaveTextContent('Médaille visée :');
      expect(target).toHaveTextContent('Diamant');
      expect(document.body.textContent).not.toMatch(BANNED);
    },
  );
});
