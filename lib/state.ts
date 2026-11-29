import type { PluginAPI } from '@tak-ps/cloudtak';
import type { useMapStore } from '../../../src/stores/map.ts';
import { hostStore } from './host.ts';

let api: PluginAPI | undefined;

export function setApi(value: PluginAPI): void {
    api = value;
}

/**
 * CloudTAK's live map store: the active DataSync and the database worker
 * are not in the Plugin API. Types only; nothing from the app is bundled.
 */
export function appMapStore(): ReturnType<typeof useMapStore> {
    if (!api) throw new Error('Search Containment is not loaded');
    return hostStore<ReturnType<typeof useMapStore>>(api, 'cloudtak');
}
