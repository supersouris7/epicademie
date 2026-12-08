import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { generate, getAnySkill, getSkill, type Question } from '@epicademie/content';
import { PHONE_PORTRAIT_QUERY } from './usePhonePortrait.ts';
import { QuestionTools } from './QuestionTools.tsx';
import { toolTabs } from './tools.ts';

/** Opération posée : saisie par rang, virgule, envoi dans la réponse, état gardé puis remis à zéro. */

/** Une question à réponse en nombre d'une notion de technique opératoire (seule à proposer l'outil). */
const numeric = (() => {
  for (const level of [5, 4, 3, 2, 1] as const)
    for (let seed = 1; seed < 20; seed++) {
      const q = generate('mcm1-multiplication-posee', level, seed);
      if (q.answer.kind === 'number') return q;
    }
  throw new Error('aucune question numérique');
})();

function mount(question: Question, onSubmit = vi.fn()) {
  const ui = (key: string) => (
    <QuestionTools
      key={key}
      question={question}
      skill={getAnySkill(question.skillId)}
      advice={getSkill(question.skillId)?.advice}
      picked={null}
      onSubmit={onSubmit}
    />
  );
  const view = render(ui('q1'));
  return { user: userEvent.setup(), onSubmit, next: () => view.rerender(ui('q2')) };
}

const cell = (name: RegExp | string) => screen.getByRole('button', { name });
const tool = () => document.querySelector<HTMLElement>('[data-tool="operation"]')!;
const key = (user: ReturnType<typeof userEvent.setup>, k: string) =>
  user.click(within(tool()).getByRole('button', { name: k }));

afterEach(() => vi.unstubAllGlobals());

describe('opération posée : l’outil est proposé', () => {
  it('seulement pour une réponse en nombre, jamais en calcul mental', () => {
    expect(toolTabs(numeric, getSkill(numeric.skillId))).toContain('operation');
    const mental = generate('m5-tables', 1, 1);
    expect(toolTabs(mental, getSkill(mental.skillId))).not.toContain('operation');
    const fraction = generate('m5-fractions-addition', 1, 1);
    expect(toolTabs(fraction, getSkill(fraction.skillId))).not.toContain('operation');
  });
});

describe('opération posée : panneau (tablette, ordinateur)', () => {
  it('poser 347 + 58, envoyer le résultat 405 dans la réponse, valider', async () => {
    const { user, onSubmit } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    // La case choisie au départ est celle des unités du 1er nombre : 347, puis 58.
    await user.click(cell('unités, ligne 1 : vide'));
    for (const d of '347') await key(user, d);
    await user.click(cell('unités, ligne 2 : vide'));
    for (const d of '58') await key(user, d);
    await user.click(cell('unités, résultat : vide'));
    for (const d of '504') await key(user, d);
    expect(cell('centaines, résultat : 4')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Envoyer 405 dans ma réponse/ }));
    expect(screen.getByRole('tab', { name: 'Répondre' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'number', text: '405' });
  });

  it('les chiffres s’alignent par rang : une case par chiffre, unités à droite', async () => {
    const { user } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    await user.click(cell('unités, ligne 2 : vide'));
    for (const d of '58') await key(user, d);
    const row = within(tool()).getAllByRole('button', { name: /, ligne 2/ });
    expect(row.map((b) => b.textContent)).toEqual(['', '5', '8']);
  });

  it('grille minimale qui grandit : colonne à gauche, ligne d’addition ; pas de compteurs', async () => {
    const { user } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    const count = (re: RegExp) => within(tool()).queryAllByRole('button', { name: re }).length;
    expect(count(/^unités, ligne \d/)).toBe(2);
    expect(count(/^[^,]+, ligne 1 /)).toBe(3);
    expect(within(tool()).queryByRole('button', { name: /^(Plus|Moins) de / })).toBeNull();
    await user.click(cell('unités, ligne 1 : vide'));
    for (const d of '347') await key(user, d);
    expect(count(/^[^,]+, ligne 1 /)).toBe(4);
    expect(count(/^unités, ligne \d/)).toBe(2);
    await user.click(cell('unités, ligne 2 : vide'));
    await key(user, '8');
    expect(count(/^unités, ligne \d/)).toBe(3);
  });

  it('choix de l’opération en trois symboles : addition, soustraction, multiplication', async () => {
    const { user } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    expect(within(tool()).getAllByRole('button', { pressed: false })).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Soustraction' }));
    expect(screen.getByRole('button', { name: 'Soustraction' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(tool()).queryAllByRole('button', { name: /produit partiel/ })).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Multiplication' }));
    expect(within(tool()).getAllByRole('button', { name: /produit partiel/ }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Division' })).toBeNull();
  });

  it('virgule alignée, résultat décimal envoyé avec sa virgule', async () => {
    const { user } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    await user.click(cell('dizaines, résultat : vide'));
    await key(user, 'Virgule à droite de la case choisie');
    expect(cell('dixièmes, ligne 1 : vide')).toBeInTheDocument();
    await user.click(cell('dixièmes, résultat : vide'));
    for (const d of '521') await key(user, d);
    await user.click(screen.getByRole('button', { name: /Envoyer 12,5 dans ma réponse/ }));
    await user.click(screen.getByRole('button', { name: 'OK' }));
  });

  it('ne calcule pas : rien à envoyer tant que le résultat est vide', async () => {
    const { user } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    await user.click(cell('unités, ligne 1 : vide'));
    for (const d of '2') await key(user, d);
    expect(screen.getByRole('button', { name: /Envoyer le résultat/ })).toBeDisabled();
  });

  it('clavier physique : chiffres, effacement, flèches ; tout effacer', async () => {
    const { user } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    await user.click(cell('unités, résultat : vide'));
    await user.keyboard('78');
    expect(cell('unités, résultat : 7')).toBeInTheDocument();
    expect(cell('dizaines, résultat : 8')).toBeInTheDocument();
    await user.keyboard('{Backspace}');
    expect(cell('dizaines, résultat : vide')).toBeInTheDocument();
    await user.keyboard('{ArrowUp}');
    expect(cell('dizaines, ligne 2 : vide')).toHaveAttribute('tabindex', '0');
    await user.click(screen.getByRole('button', { name: 'Tout effacer' }));
    expect(cell('unités, résultat : vide')).toBeInTheDocument();
  });

  it('état gardé quand on ferme et rouvre, remis à zéro à la question suivante', async () => {
    const { user, next } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    await user.click(cell('unités, résultat : vide'));
    await key(user, '9');
    await user.click(screen.getByRole('tab', { name: 'Répondre' }));
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    expect(cell('unités, résultat : 9')).toBeInTheDocument();
    next();
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    expect(cell('unités, résultat : vide')).toBeInTheDocument();
  });
});

describe('opération posée : téléphone (pleine page)', () => {
  it('s’ouvre en pleine page, envoie le résultat et se referme ; la croix la ferme', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === PHONE_PORTRAIT_QUERY,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const { user, onSubmit } = mount(numeric);
    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    const page = screen.getByRole('dialog', { name: 'Opération posée en pleine page' });
    await user.click(within(page).getByRole('button', { name: 'unités, résultat : vide' }));
    for (const d of '504') await user.click(within(page).getByRole('button', { name: d }));
    await user.click(within(page).getByRole('button', { name: /Envoyer 405/ }));
    expect(screen.queryByRole('dialog', { name: 'Opération posée en pleine page' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'number', text: '405' });

    await user.click(screen.getByRole('tab', { name: 'Opération' }));
    await user.click(screen.getByRole('button', { name: 'Fermer l’opération' }));
    expect(screen.queryByRole('dialog', { name: 'Opération posée en pleine page' })).toBeNull();
  });
});
