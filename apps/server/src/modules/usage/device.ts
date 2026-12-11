import type { IncomingHttpHeaders } from 'node:http';
import { INSTALLED_APP_HEADER, type DeviceSystem, type DeviceType } from '@epicademie/shared';

/**
 * Catégorie grossière d'appareil déduite de l'en-tête User-Agent. L'en-tête n'est ni conservé ni
 * journalisé : seule la catégorie sort d'ici. Limite connue : un iPad qui demande la version
 * « ordinateur » des sites se présente comme un Mac, et compte comme tel.
 */
export interface DeviceCategory {
  readonly deviceType: DeviceType;
  readonly deviceSystem: DeviceSystem;
  readonly deviceInstalled: boolean;
}

/** Au-delà, l'en-tête n'apporte rien (et ne mérite pas d'être analysé). */
const MAX_LENGTH = 512;

const TV =
  /smart-?tv|hbbtv|google ?tv|android ?tv|apple ?tv|crkey|bravia|web0s|webos|tizen|viera|netcast|roku|aquos|\baft[a-z]{1,4}\b|\btv\b/;

/** Ordre important : iOS cite « Mac OS X », Android et ChromeOS citent « Linux ». */
const SYSTEMS: readonly (readonly [RegExp, DeviceSystem])[] = [
  [/iphone|ipad|ipod|apple ?tv/, 'ios'],
  [/android/, 'android'],
  [/windows/, 'windows'],
  [/\bcros\b/, 'chromeos'],
  [/macintosh|mac os x/, 'macos'],
  [/linux|x11/, 'linux'],
];

const DESKTOP: readonly DeviceSystem[] = ['windows', 'macos', 'chromeos', 'linux'];

function typeOf(ua: string, system: DeviceSystem): DeviceType {
  if (TV.test(ua)) return 'tv';
  if (/ipad|tablet|kindle|\bsilk\/|playbook/.test(ua)) return 'tablette';
  if (/iphone|ipod|mobi|windows phone/.test(ua)) return 'telephone';
  // Android sans la mention « Mobile » : tablette.
  if (system === 'android') return 'tablette';
  return DESKTOP.includes(system) ? 'ordinateur' : 'inconnu';
}

export function parseDevice(headers: IncomingHttpHeaders): DeviceCategory {
  const ua = (headers['user-agent'] ?? '').slice(0, MAX_LENGTH).toLowerCase();
  const deviceSystem = SYSTEMS.find(([pattern]) => pattern.test(ua))?.[1] ?? 'autre';
  return {
    deviceType: typeOf(ua, deviceSystem),
    deviceSystem,
    deviceInstalled: headers[INSTALLED_APP_HEADER] === '1',
  };
}
