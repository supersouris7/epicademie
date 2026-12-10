/**
 * Module « usages » : catégorie d'appareil des parties, statistiques agrégées, opposition de la
 * famille et durée de conservation. API publique du module (les autres n'importent que ce fichier).
 */
export { createUsageService, type UsageService } from './usage.service.ts';
export { usageRoutes } from './usage.routes.ts';
export { purgeDeviceCategories } from './purge.ts';
export type { DeviceCategory } from './device.ts';
