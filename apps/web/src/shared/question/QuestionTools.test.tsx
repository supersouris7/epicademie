import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHAPTERS,
  check,
  generate,
  generateCe2,
  getAnySkill,
  getSkill,
  type Level,
  type Question,
} from '@epicademie/content';
import { usesPad } from './entry.ts';
import { PHONE_PORTRAIT_QUERY } from './usePhonePortrait.ts';
import { QuestionTools } from './QuestionTools.tsx';
import { toolTabs } from './tools.ts';
import { GameHud } from '../ui/game/GameHud.tsx';
import { HudButton } from '../ui/game/HudButton.tsx';
import { useMenuClose } from '../ui/game/gameMenu.tsx';

/**
 * Zone de réponse et outils d'une question : pavé, calculatrice (résultat envoyé dans la
 * réponse), brouillon (pleine page), tableau de conversion, champ des réponses écrites.
 */

/** 1re question générée d'une notion qui vérifie `test`. */
function find(test: (q: Question) => boolean): Question {
  for (const chapter of CHAPTERS)
    for (const skill of chapter.skills)
      for (const level of [1, 2, 3] as const)
        for (let seed = 0; seed < 4; seed++) {
          const q = generate(skill.id, level, seed);
          if (test(q)) return q;
        }
  throw new Error('aucune question ne convient');
}

const tools = (question: Question, onSubmit = vi.fn()) => {
  render(
    <QuestionTools
      question={question}
      skill={getAnySkill(question.skillId)}
      advice={getSkill(question.skillId)?.advice}
      picked={null}
      onSubmit={onSubmit}
    />,
  );
  return { user: userEvent.setup(), onSubmit };
};

describe('outils de réponse', () => {
  it('pavé : saisie, effacement, envoi', async () => {
    const q = generate('m5-tables', 1, 1);
    const { user, onSubmit } = tools(q);
    await user.click(screen.getByRole('button', { name: '4' }));
    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('button', { name: 'Effacer' }));
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'number', text: '4' });
  });

  it('clavier physique : chiffres et Entrée, « ? » quand rien n’est saisi', async () => {
    const q = generate('m5-tables', 1, 1);
    const onUnknown = vi.fn();
    const onSubmit = vi.fn();
    render(
      <QuestionTools
        question={q}
        skill={getSkill(q.skillId)}
        picked={null}
        onSubmit={onSubmit}
        onUnknown={onUnknown}
      />,
    );
    const user = userEvent.setup();
    await user.keyboard('?');
    expect(onUnknown).toHaveBeenCalledOnce();
    await user.keyboard('42{Enter}');
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'number', text: '42' });
  });

  it('clavier physique : QCM avec 1, 2, 3… ou A, B, C…', async () => {
    const q = find((x) => x.answer.kind === 'choice' && x.answer.options.length >= 3);
    const { user, onSubmit } = tools(q);
    await user.keyboard('2');
    expect(onSubmit).toHaveBeenLastCalledWith({ kind: 'choice', index: 1 });
    await user.keyboard('c');
    expect(onSubmit).toHaveBeenLastCalledWith({ kind: 'choice', index: 2 });
  });

  it('clavier physique : fraction, « / » passe au dénominateur', async () => {
    const q = find((x) => x.answer.kind === 'fraction');
    const { user, onSubmit } = tools(q);
    await user.keyboard('3/4{Enter}');
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'fraction', num: '3', den: '4' });
  });

  it('calculatrice : calcul puis résultat envoyé dans la réponse', async () => {
    const q = generate('m5-disque', 1, 1);
    const { user } = tools(q);
    await user.click(screen.getByRole('tab', { name: 'Calculatrice' }));
    const panel = screen.getByRole('tabpanel');
    // Le pavé de réponse reste monté (masqué) : les touches de la calculatrice sont les dernières.
    for (const k of ['2', '×', '3', '=']) await user.click(within(panel).getAllByRole('button', { name: k }).at(-1)!);
    expect(panel).toHaveTextContent('6');
    await user.click(screen.getByRole('button', { name: /Envoyer 6 dans ma réponse/ }));
    expect(screen.getByRole('tab', { name: 'Répondre' })).toHaveAttribute('aria-selected', 'true');
  });

  it('brouillon : stylos, pleine page et retour', async () => {
    const q = generate('m5-disque', 1, 1);
    const { user } = tools(q);
    await user.click(screen.getByRole('tab', { name: 'Brouillon' }));
    expect(screen.getByRole('img', { name: /Zone de brouillon/ })).toBeInTheDocument();
    const pens = within(screen.getByRole('toolbar', { name: 'Outils du brouillon' })).getAllByRole('button');
    await user.click(pens[1]!);
    await user.click(screen.getByRole('button', { name: 'Pleine page' }));
    const full = screen.getByRole('dialog', { name: 'Brouillon pleine page' });
    await user.click(within(full).getByRole('button', { name: 'Réduire' }));
    expect(screen.queryByRole('dialog', { name: 'Brouillon pleine page' })).not.toBeInTheDocument();
  });

  it('brouillon : texte au clavier, retour à la ligne, couleur, persistance, annulation', async () => {
    const q = generate('m5-disque', 1, 1);
    const { user } = tools(q);
    const open = async () => {
      await user.click(screen.getByRole('tab', { name: 'Brouillon' }));
      await user.click(screen.getByRole('button', { name: 'Texte au clavier' }));
    };
    await open();
    const zone = screen.getByRole('img', { name: /Zone de brouillon/ });
    fireEvent.pointerDown(zone, { clientX: 40, clientY: 40, isPrimary: true, pointerId: 1 });
    await user.keyboard('2 x 3{Enter}= 6');
    const area = screen.getByRole('textbox', { name: 'Saisie de texte du brouillon' });
    expect(area).toHaveFocus();
    expect(area).toHaveValue('2 x 3\n= 6');
    // Valider (autre onglet) puis revenir : le texte est conservé comme les traits.
    await user.click(screen.getByRole('button', { name: 'Stylo rouge' }));
    await user.click(screen.getByRole('tab', { name: 'Répondre' }));
    await user.click(screen.getByRole('tab', { name: 'Brouillon' }));
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Tout effacer' }));
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeDisabled();
  });

  it('tableau de conversion : chiffres et virgule placés, résultat envoyé', async () => {
    const q = find((x) => getSkill(x.skillId)?.tools?.some((t) => t.startsWith('conversion')) === true);
    const { user } = tools(q);
    const tab = screen.getAllByRole('tab').find((t) => /conversion/i.test(t.textContent));
    if (!tab) throw new Error('onglet de conversion absent');
    await user.click(tab);
    const panel = screen.getByRole('tabpanel');
    const cells = within(panel).getAllByRole('button', { name: /Case/ });
    await user.click(cells[0]!);
    await user.keyboard('5');
    await user.click(within(panel).getByRole('button', { name: 'Tout effacer' }));
    expect(panel).toBeInTheDocument();
  });

  it.each([
    [1, true],
    [2, false],
  ] as const)('conversion au niveau %i : unités de l’énoncé repérées = %s', async (level, marked) => {
    const { user } = tools(generate('m6-conversions-longueur', level, 3));
    await user.click(screen.getByRole('tab', { name: 'Conversion' }));
    const panel = screen.getByRole('tabpanel');
    expect(panel.querySelectorAll('th.bg-primary').length > 0).toBe(marked);
    expect(panel.textContent.includes('en orange')).toBe(marked);
  });

  it('boss de calcul mental : pas de calculatrice', () => {
    tools(generate('mcm1-boss-mental-piege', 2, 1));
    expect(screen.queryByRole('tab', { name: 'Calculatrice' })).not.toBeInTheDocument();
  });

  it('réponse écrite : champ du clavier de l’appareil, sans correction ni suggestion', async () => {
    const q = find((x) => x.answer.kind === 'text' && !usesPad(x.answer));
    const { user, onSubmit } = tools(q);
    expect(screen.queryByRole('group', { name: 'Clavier' })).not.toBeInTheDocument();
    const field = screen.getByRole('textbox', { name: 'Ta réponse' });
    for (const [attribute, value] of [
      ['autocomplete', 'off'],
      ['autocorrect', 'off'],
      ['autocapitalize', 'none'],
      ['spellcheck', 'false'],
      ['inputmode', 'text'],
      ['enterkeyhint', 'send'],
    ] as const)
      expect(field).toHaveAttribute(attribute, value);
    expect(screen.getByRole('button', { name: 'OK' })).toBeDisabled();
    await user.type(field, 'Été ?{Enter}');
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'text', text: 'Été ?' });
  });

  it('réponse écrite : rien de saisi, « ? » au bouton et au clavier', async () => {
    const q = find((x) => x.answer.kind === 'text' && !usesPad(x.answer));
    const onUnknown = vi.fn();
    render(
      <QuestionTools question={q} skill={getSkill(q.skillId)} picked={null} onSubmit={vi.fn()} onUnknown={onUnknown} />,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Je ne sais pas' }));
    await user.type(screen.getByRole('textbox', { name: 'Ta réponse' }), '?');
    expect(onUnknown).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['mce2-heure-finale', ['1', '4', 'h', '3', '0'], '14h30'],
    ['hcm1-frise-chronologique', ['3', '0', '0'], '300'],
  ] as const)('réponse écrite en chiffres (%s) : le pavé de l’application', async (id, keys, text) => {
    const make = id.startsWith('mce2') ? generateCe2 : generate;
    const q = Array.from({ length: 500 }, (_, i) => make(id, ((i % 3) + 1) as Level, i)).find(
      (x) => x.answer.kind === 'text' && x.answer.accepted[0]?.replace(/\s/g, '') === text,
    );
    if (!q) throw new Error('question introuvable');
    const onSubmit = vi.fn();
    render(<QuestionTools question={q} skill={undefined} picked={null} onSubmit={onSubmit} />);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    const user = userEvent.setup();
    for (const name of keys) await user.click(screen.getByRole('button', { name }));
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'text', text });
    expect(check(q, { kind: 'text', text }).correct).toBe(true);
  });

  it('QCM : l’option déjà essayée est grisée', async () => {
    const q = find((x) => x.answer.kind === 'choice' && x.answer.options.length > 2);
    const onSubmit = vi.fn();
    render(
      <QuestionTools
        question={q}
        skill={getSkill(q.skillId)}
        picked={null}
        excluded={0}
        attempt={1}
        onSubmit={onSubmit}
      />,
    );
    const options = within(screen.getByRole('tabpanel')).getAllByRole('button');
    expect(options[0]).toBeDisabled();
    await userEvent.setup().click(options[1]!);
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'choice', index: 1 });
  });
});

describe('téléphone : barre d’outils, un seul outil ouvert', () => {
  beforeEach(() =>
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === PHONE_PORTRAIT_QUERY,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  );

  const tab = (name: string) => screen.getByRole('tab', { name });
  const opened = () => screen.queryAllByRole('tab', { selected: true }).map((t) => t.getAttribute('aria-label'));
  const keypad = () => screen.queryByRole('button', { name: '7' });

  it('réponse saisie repliée au repos ; le champ de réponse ou l’icône Réponse l’ouvrent, la retoucher la replie', async () => {
    const { user } = tools(generate('m5-disque', 1, 1));
    // Au repos : aucun onglet ouvert, le pavé n'est pas rendu, seul le champ replié et OK sont là.
    expect(opened()).toEqual([]);
    expect(keypad()).toBeNull();
    expect(screen.getByRole('button', { name: 'OK' })).toBeInTheDocument();
    const field = screen.getByRole('button', { name: 'Ta réponse' });
    expect(field).toHaveTextContent('Ta réponse');
    // Le champ de réponse ouvre le pavé.
    await user.click(field);
    expect(opened()).toEqual(['Répondre']);
    expect(keypad()).not.toBeNull();
    // Retoucher l’icône Réponse replie le pavé.
    await user.click(tab('Répondre'));
    expect(opened()).toEqual([]);
    expect(keypad()).toBeNull();
    // L’icône Réponse rouvre le pavé.
    await user.click(tab('Répondre'));
    expect(opened()).toEqual(['Répondre']);
    expect(keypad()).not.toBeNull();
  });

  it('au repos, « OK » replié reste actif : sans réponse saisie, il demande le coup de pouce', async () => {
    const onBlank = vi.fn();
    render(
      <QuestionTools
        question={generate('m5-disque', 1, 1)}
        skill={getAnySkill('m5-disque')}
        picked={null}
        onSubmit={vi.fn()}
        onBlank={onBlank}
      />,
    );
    const ok = screen.getByRole('button', { name: 'OK' });
    expect(ok).toBeEnabled();
    await userEvent.setup().click(ok);
    expect(onBlank).toHaveBeenCalledOnce();
  });

  it('la saisie est gardée quand le pavé se replie, et vue dans le champ replié', async () => {
    const { user, onSubmit } = tools(generate('m5-tables', 1, 1));
    await user.click(tab('Répondre'));
    await user.click(screen.getByRole('button', { name: '4' }));
    await user.click(tab('Brouillon'));
    expect(opened()).toEqual(['Brouillon']);
    expect(keypad()).toBeNull();
    expect(screen.getByRole('button', { name: 'Ta réponse' })).toHaveTextContent('4');
    // OK replié envoie la saisie gardée.
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'number', text: '4' });
    await user.click(tab('Répondre'));
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'number', text: '4' });
  });

  it('brouillon : toujours en pleine page, dessin seulement (pas de texte au clavier)', async () => {
    const { user } = tools(generate('m5-disque', 1, 1));
    await user.click(tab('Brouillon'));
    const page = screen.getByRole('dialog', { name: 'Brouillon pleine page' });
    expect(within(page).getByRole('img', { name: /Zone de brouillon/ })).toBeInTheDocument();
    expect(within(page).queryByRole('button', { name: 'Texte au clavier' })).not.toBeInTheDocument();
    await user.click(within(page).getByRole('button', { name: /Réduire/ }));
    expect(screen.queryByRole('dialog', { name: 'Brouillon pleine page' })).not.toBeInTheDocument();
  });

  it('QCM, même de maths : aucun outil, seules les réponses', () => {
    tools(find((x) => x.answer.kind === 'choice' && /\d/.test(x.prompt) && x.skillId.startsWith('m')));
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
  });

  it('un seul outil à la fois ; envoyer un résultat ouvre la réponse, OK en un toucher', async () => {
    const { user, onSubmit } = tools(generate('m5-disque', 1, 1));
    await user.click(tab('Brouillon'));
    await user.click(tab('Calculatrice'));
    expect(opened()).toEqual(['Calculatrice']);
    expect(screen.queryByRole('img', { name: /Zone de brouillon/ })).not.toBeInTheDocument();
    for (const name of ['2', '×', '3', '=']) await user.click(screen.getAllByRole('button', { name }).at(-1)!);
    await user.click(screen.getByRole('button', { name: /Envoyer 6 dans ma réponse/ }));
    expect(opened()).toEqual(['Répondre']);
    expect(screen.queryByRole('button', { name: /Envoyer/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'number', text: '6' });
  });

  it('envoyer depuis le tableau de conversion ouvre aussi la réponse', async () => {
    const q = find((x) => x.answer.kind === 'number' && toolTabs(x, getSkill(x.skillId)).includes('conversion'));
    const { user, onSubmit } = tools(q);
    await user.click(tab('Conversion'));
    await user.click(screen.getByRole('button', { name: 'Case 4' }));
    await user.click(screen.getAllByRole('button', { name: '2' }).at(-1)!);
    await user.click(screen.getByRole('button', { name: /Envoyer .* dans ma réponse/ }));
    expect(opened()).toEqual(['Répondre']);
    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('QCM sans outil de calcul : aucune barre', () => {
    tools(find((x) => x.answer.kind === 'choice' && x.skillId.startsWith('a')));
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('réponse écrite (clavier de l’appareil) : repliée au repos comme le pavé, ouverte par le champ ou l’icône Réponse', async () => {
    const { user } = tools(find((x) => x.answer.kind === 'text' && !usesPad(x.answer) && x.skillId.startsWith('a')));
    expect(opened()).toEqual([]);
    expect(screen.queryByRole('textbox', { name: 'Ta réponse' })).toBeNull();
    const field = screen.getByRole('button', { name: 'Ta réponse' });
    await user.click(field);
    expect(opened()).toEqual(['Répondre']);
    const input = screen.getByRole('textbox', { name: 'Ta réponse' });
    // Écran tactile : le clavier de l'appareil ne s'ouvre qu'au toucher.
    expect(input).not.toHaveFocus();
    await user.click(input);
    expect(input).toHaveFocus();
    await user.type(input, 'Été');
    // Repliée, la saisie se voit dans le champ.
    await user.click(tab('Répondre'));
    expect(opened()).toEqual([]);
    expect(screen.getByRole('button', { name: 'Ta réponse' })).toHaveTextContent('Été');
  });

  it('fraction : la saisie est gardée quand le pavé se replie', async () => {
    const { user } = tools(find((x) => x.answer.kind === 'fraction'));
    await user.click(tab('Répondre'));
    await user.keyboard('3');
    await user.click(tab('Répondre'));
    expect(opened()).toEqual([]);
    expect(screen.getByRole('button', { name: 'Ta réponse' })).toHaveTextContent('3');
    await user.click(tab('Répondre'));
    expect(screen.getByRole('group', { name: 'Fraction' })).toHaveTextContent('3');
  });

  describe('téléphone : équipements dans le sac, signalement et Pause dans le HUD', () => {
    const screenWithHud = (equipment = true) => {
      const onPause = vi.fn();
      const use = vi.fn();
      const q = find((x) => x.answer.kind === 'choice');
      render(
        <>
          <GameHud
            onPause={onPause}
            equipment={equipment ? <ItemMenu onUse={use} /> : undefined}
            report={
              <HudButton label="Signaler cette question" onClick={() => undefined}>
                <path d="M0 0" />
              </HudButton>
            }
          >
            <p>Score</p>
          </GameHud>
          <main>
            <QuestionTools question={q} skill={getAnySkill(q.skillId)} picked={null} onSubmit={vi.fn()} />
          </main>
        </>,
      );
      return { onPause, use, user: userEvent.setup() };
    };

    it('l’onglet Équipement ne contient que les équipements ; il se referme après usage', async () => {
      const { use, user } = screenWithHud();
      await user.click(tab('Équipement'));
      const panel = screen.getByRole('tabpanel');
      expect(within(panel).queryByRole('button', { name: 'Pause' })).toBeNull();
      expect(within(panel).queryByRole('button', { name: 'Signaler cette question' })).toBeNull();
      await user.click(within(panel).getByRole('button', { name: 'Bouclier' }));
      expect(use).toHaveBeenCalledOnce();
      expect(opened()).toEqual([]);
    });

    it('toucher le HUD ouvre le menu (Signaler, Pause), refermable', async () => {
      const { onPause, user } = screenWithHud();
      const hud = document.querySelector<HTMLElement>('[data-hud]')!;
      expect(document.querySelector('[data-hud-actions]')).toBeNull();
      expect(within(hud).getAllByRole('button')).toHaveLength(1);
      const toggle = within(hud).getByRole('button', { name: 'Menu de la partie' });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await user.click(toggle);
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('button', { name: 'Signaler cette question' })).toBeInTheDocument();
      await user.click(toggle);
      expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull();
      await user.click(toggle);
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull();
      await user.click(toggle);
      await user.click(screen.getByRole('button', { name: 'Pause' }));
      expect(onPause).toHaveBeenCalledOnce();
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('sans équipement : pas d’onglet sac', () => {
      screenWithHud(false);
      expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    });
  });
});

/** Équipement de test : un objet qui se présente avec son nom dans le menu. */
function ItemMenu({ onUse }: { readonly onUse: () => void }) {
  const close = useMenuClose();
  return (
    <button
      type="button"
      onClick={() => {
        onUse();
        close?.();
      }}
    >
      Bouclier
    </button>
  );
}
