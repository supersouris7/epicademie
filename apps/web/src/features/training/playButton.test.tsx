import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf, getChapter } from '@epicademie/content';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const calcul = getChapter('m5-calcul')!;
const [first, second] = calcul.skills;
const chapters = chaptersOf('maths', '5e');
const play = (list: HTMLElement) => within(list).getAllByRole('button', { name: 'Jouer' });
const series = () => screen.findByRole('progressbar', { name: 'Progression de la série' });

describe('« Jouer » sur les tuiles de l’Entraînement', () => {
  it('chaque notion a son bouton, qui lance sa série d’un toucher', async () => {
    const { user, address } = renderApp('/jouer/entrainement/maths/m5-calcul');
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    expect(play(path)).toHaveLength(calcul.skills.length);
    expect(play(path)[1]).toHaveAccessibleDescription(second!.title);
    await user.click(play(path)[1]!);
    expect(await series()).toBeInTheDocument();
    expect(address()).toBe(`/partie/entrainement/m5-calcul/${second!.id}`);
  });

  it('chaque chapitre a son bouton, qui lance la série de sa première notion à acquérir', async () => {
    const { user, address } = renderApp('/jouer/entrainement/maths');
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    expect(play(path)).toHaveLength(chapters.length);
    const i = chapters.findIndex((c) => c.id === calcul.id);
    await vi.waitFor(() => expect(play(path)[i]).toBeEnabled());
    await user.click(play(path)[i]!);
    expect(await series()).toBeInTheDocument();
    expect(address()).toBe(`/partie/entrainement/m5-calcul/${first!.id}`);
  });

  it('notion en maintenance : « Jouer » désactivé sur sa tuile', async () => {
    renderApp('/jouer/entrainement/maths/m5-calcul', { disabled: [first!.id] });
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    await vi.waitFor(() => expect(play(path)[0]).toBeDisabled());
    expect(play(path)[1]).toBeEnabled();
  });

  it('le chapitre saute une notion en maintenance', async () => {
    const { user, address } = renderApp('/jouer/entrainement/maths', { disabled: [first!.id] });
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    const i = chapters.findIndex((c) => c.id === calcul.id);
    await vi.waitFor(() => expect(play(path)[i]).toBeEnabled());
    await user.click(play(path)[i]!);
    await vi.waitFor(() => expect(address()).toBe(`/partie/entrainement/m5-calcul/${second!.id}`));
  });

  it('chapitre réservé à l’abonnement : comme un boss verrouillé, « Jouer » explique sans lancer', async () => {
    const { user, address } = renderApp('/jouer/entrainement/maths?classe=5e', { premium: false });
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    await within(path).findAllByText('Abonnement');
    const locked = within(path)
      .getAllByRole('listitem')
      .find((li) => within(li).queryByText('Abonnement'))!;
    await user.click(within(locked).getByRole('button', { name: 'Jouer' }));
    expect(await screen.findByText(/demande à tes parents/)).toBeInTheDocument();
    expect(address()).toBe('/jouer/entrainement/maths');
  });

  it('notions d’un chapitre réservé (adresse directe) : même explication', async () => {
    const paid = chapters.find((c) => c.id !== calcul.id)!;
    const { user, address } = renderApp(`/jouer/entrainement/maths/${paid.id}`, { premium: false });
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    await within(path).findAllByText('Abonnement');
    await user.click(play(path)[0]!);
    expect(await screen.findByText(/demande à tes parents/)).toBeInTheDocument();
    expect(address()).toBe(`/jouer/entrainement/maths/${paid.id}`);
  });
});
