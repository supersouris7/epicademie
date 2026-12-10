import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';
import { LEGAL_PAGES } from './index.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/**
 * Pages légales de la bêta : les quatre pages publiques rendent leur contenu (faits issus des textes
 * officiels et du schéma de données réel), renvoient les unes vers les autres, et sont atteintes
 * depuis « À propos », l'inscription et le parcours élève.
 */

describe('pages légales', () => {
  it('mentions légales : éditeur, hébergeur en France, propriété, signalement LCEN', async () => {
    const { container } = renderApp('/legal/mentions', { loggedIn: false });
    expect(await screen.findByRole('heading', { level: 1, name: 'Mentions légales' })).toBeInTheDocument();
    expect(container).toHaveTextContent('Academy Fighters');
    expect(container).toHaveTextContent('OVH SAS');
    expect(container).toHaveTextContent('Roubaix');
    expect(container).toHaveTextContent('hébergées en France');
    expect(container).toHaveTextContent('tous droits réservés');
    // Signalement d'un contenu illicite : art. 6-I-5° de la LCEN (loi n° 2004-575 du 21 juin 2004).
    expect(container).toHaveTextContent('article 6-I-5°');
    expect(container).toHaveTextContent('loi n° 2004-575 du 21 juin 2004');
    expect(container).toHaveTextContent(/Bêta privée/);
  });

  it('CGU de la bêta : objet, comptes, paiement Stripe test, résiliation, droit français', async () => {
    const { container } = renderApp('/legal/cgu', { loggedIn: false });
    expect(await screen.findByRole('heading', { level: 1, name: 'CGU de la bêta' })).toBeInTheDocument();
    expect(container).toHaveTextContent('bêta privée');
    expect(container).toHaveTextContent('Stripe en mode test');
    expect(container).toHaveTextContent('aucun paiement réel');
    expect(container).toHaveTextContent('supprimer le compte');
    expect(container).toHaveTextContent('droit français');
    // Renvois vers les autres pages légales.
    expect(screen.getByRole('link', { name: 'politique de confidentialité' })).toHaveAttribute(
      'href',
      '/legal/confidentialite',
    );
    expect(screen.getByRole('link', { name: 'consentement parental' })).toHaveAttribute(
      'href',
      '/legal/consentement-parental',
    );
  });

  it('confidentialité : minimisation, registre des traitements avec durées réelles, droits, CNIL', async () => {
    const { container } = renderApp('/legal/confidentialite', { loggedIn: false });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Confidentialité et données personnelles' }),
    ).toBeInTheDocument();
    // Minimisation.
    expect(container).toHaveTextContent('Aucun nom réel');
    expect(container).toHaveTextContent('n’est jamais stocké');
    // Registre des traitements : durées issues du code (13 mois stats, 7 jours inscriptions non validées, 30 jours session).
    const registre = within(container).getByRole('table');
    expect(within(registre).getByText('Registre des traitements d’Épicadémie (bêta)')).toBeInTheDocument();
    for (const duree of ['13 mois', '7 jours', '30 jours']) expect(registre).toHaveTextContent(duree);
    for (const base of ['art. 6.1 b RGPD', 'art. 8 RGPD', 'art. 6.1 f RGPD']) expect(registre).toHaveTextContent(base);
    // Cookies : un seul cookie technique, aucun traceur.
    expect(container).toHaveTextContent('Un seul cookie');
    expect(container).toHaveTextContent('Aucun cookie tiers');
    // Sous-traitants.
    for (const st of ['OVH (France)', 'Brevo', 'Stripe', 'Google']) expect(container).toHaveTextContent(st);
    // Droits RGPD art. 15-22 et réclamation CNIL art. 77.
    expect(container).toHaveTextContent('art. 15 à 22');
    expect(container).toHaveTextContent('CNIL');
    expect(container).toHaveTextContent('art. 77 RGPD');
  });

  it('consentement parental : moins de 15 ans (RGPD art. 8, seuil français), rattachement par le parent', async () => {
    const { container } = renderApp('/legal/consentement-parental', { loggedIn: false });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Consentement parental (moins de 15 ans)' }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent('article 8');
    expect(container).toHaveTextContent('la France l’a fixé à 15 ans');
    expect(container).toHaveTextContent('loi n° 2018-493 du 20 juin 2018');
    expect(container).toHaveTextContent('aucune donnée personnelle avant 15 ans');
    expect(container).toHaveTextContent('code d’invitation');
    expect(container).toHaveTextContent('24 heures');
    expect(container).toHaveTextContent('Révoquer à tout moment');
  });

  it('chaque page renvoie vers les trois autres (« Voir aussi »)', async () => {
    for (const p of LEGAL_PAGES) {
      const { container, unmount } = renderApp(p.to, { loggedIn: false });
      await screen.findByRole('heading', { level: 1 });
      const voirAussi = within(container).getByText('Voir aussi').closest('section')!;
      const links = within(voirAussi)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'));
      expect(links).toHaveLength(3);
      expect(links).not.toContain(p.to);
      for (const other of LEGAL_PAGES.filter((o) => o.to !== p.to)) expect(links).toContain(other.to);
      unmount();
    }
  });
});

describe('liens vers les pages légales', () => {
  it('« À propos » : section « Pages légales » avec les quatre liens, puis navigation', async () => {
    const { user } = renderApp('/a-propos', { loggedIn: false });
    expect(await screen.findByRole('heading', { level: 1, name: 'À propos' })).toBeInTheDocument();
    for (const p of LEGAL_PAGES) expect(screen.getByRole('link', { name: p.label })).toHaveAttribute('href', p.to);
    await user.click(screen.getByRole('link', { name: 'Confidentialité et données personnelles' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Confidentialité et données personnelles' }),
    ).toBeInTheDocument();
  });

  it('inscription : CGU bêta et confidentialité rappelées avec liens', async () => {
    renderApp('/inscription', { loggedIn: false, profiles: [] });
    expect(await screen.findByRole('heading', { name: 'Compte familial' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'CGU de la bêta' })).toHaveAttribute('href', '/legal/cgu');
    expect(screen.getByRole('link', { name: 'politique de confidentialité' })).toHaveAttribute(
      'href',
      '/legal/confidentialite',
    );
  });

  it('compte élève de moins de 15 ans : explication du consentement parental avec lien', async () => {
    renderApp('/eleve/inscription', { loggedIn: false, recette: false });
    expect(await screen.findByRole('heading', { name: 'Ton compte' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'pourquoi un parent rattachera ton compte' })).toHaveAttribute(
      'href',
      '/legal/consentement-parental',
    );
  });
});
