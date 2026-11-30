import { describe, expect, it } from 'vitest';
import { INSTALLED_APP_HEADER } from '@epicademie/shared';
import { parseDevice } from './device.ts';

const MOZ = 'Mozilla/5.0';
const CASES: readonly (readonly [string, string, string])[] = [
  [`${MOZ} (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148`, 'telephone', 'ios'],
  [`${MOZ} (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148`, 'tablette', 'ios'],
  [`${MOZ} (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36`, 'telephone', 'android'],
  [`${MOZ} (Linux; Android 13; SM-X200) AppleWebKit/537.36 Chrome/126 Safari/537.36`, 'tablette', 'android'],
  [`${MOZ} (Android 13; Tablet; rv:127.0) Gecko/127.0 Firefox/127.0`, 'tablette', 'android'],
  [`${MOZ} (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36`, 'ordinateur', 'windows'],
  [`${MOZ} (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15`, 'ordinateur', 'macos'],
  [`${MOZ} (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 Chrome/126 Safari/537.36`, 'ordinateur', 'chromeos'],
  [`${MOZ} (X11; Ubuntu; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0`, 'ordinateur', 'linux'],
  [`${MOZ} (SMART-TV; LINUX; Tizen 6.5) AppleWebKit/537.36 TV Safari/537.36`, 'tv', 'linux'],
  [`${MOZ} (Web0S; Linux/SmartTV) AppleWebKit/537.36 Chrome/94 Safari/537.36`, 'tv', 'linux'],
  [`${MOZ} (Linux; Android 9; AFTMM) AppleWebKit/537.36 Silk/86 Safari/537.36`, 'tv', 'android'],
  [`${MOZ} (Linux; Android 12; BRAVIA 4K) AppleWebKit/537.36 Safari/537.36`, 'tv', 'android'],
  ['curl/8.5.0', 'inconnu', 'autre'],
  ['', 'inconnu', 'autre'],
];

describe('catégorie d’appareil', () => {
  it.each(CASES)('%s', (ua, deviceType, deviceSystem) => {
    expect(parseDevice({ 'user-agent': ua })).toEqual({ deviceType, deviceSystem, deviceInstalled: false });
  });

  it('sans en-tête : inconnu ; application installée seulement avec l’indice « 1 »', () => {
    expect(parseDevice({})).toEqual({ deviceType: 'inconnu', deviceSystem: 'autre', deviceInstalled: false });
    expect(parseDevice({ [INSTALLED_APP_HEADER]: '1' }).deviceInstalled).toBe(true);
    expect(parseDevice({ [INSTALLED_APP_HEADER]: 'oui' }).deviceInstalled).toBe(false);
  });

  it('ne renvoie que la catégorie, jamais l’en-tête', () => {
    const ua = `${MOZ} (iPhone; CPU iPhone OS 18_1 like Mac OS X) secret-unique`;
    expect(JSON.stringify(parseDevice({ 'user-agent': ua }))).not.toContain('secret-unique');
  });
});
