import { getOpenChapter } from '@epicademie/content';
import { afterEach, describe, expect, it } from 'vitest';
import { readLastTraining, writeLastTraining } from './lastSession.ts';

afterEach(() => localStorage.clear());

describe('dernière partie d’Entraînement mémorisée sur l’appareil', () => {
  it('écrite au lancement d’une partie, relue pour le bouton « Reprendre »', () => {
    const chapter = getOpenChapter('m5-fractions');
    expect(chapter).toBeDefined();
    writeLastTraining(chapter!);
    expect(readLastTraining()).toEqual({ subject: 'maths', chapterId: 'm5-fractions', grade: '5e' });
  });

  it('ignorée si le chapitre n’existe plus ou la matière est à venir', () => {
    localStorage.setItem(
      'epicademie:derniere-partie-entrainement',
      JSON.stringify({ subject: 'francais', chapterId: 'm5-fractions', grade: '5e' }),
    );
    expect(readLastTraining()).toBeNull();
    localStorage.setItem(
      'epicademie:derniere-partie-entrainement',
      JSON.stringify({ subject: 'maths', chapterId: 'chapitre-inconnu', grade: '5e' }),
    );
    expect(readLastTraining()).toBeNull();
    localStorage.setItem('epicademie:derniere-partie-entrainement', 'pas du json');
    expect(readLastTraining()).toBeNull();
  });
});
