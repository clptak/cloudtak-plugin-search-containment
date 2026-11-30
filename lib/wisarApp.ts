/** The WiSAR client as this plugin uses it, in a browser or the CloudTAK apps. */
import { getServerUrl, getToken } from './host.ts';
import { appInstanceOrigin, createWisarClient, type WisarClient } from './wisar.ts';

export function wisarClientFor(baseUrl: string): WisarClient {
    return createWisarClient({
        baseUrl,
        getToken,
        // Not location.origin, which some web views report as "null" for custom schemes
        getInstance: async () => appInstanceOrigin(`${location.protocol}//${location.host}`, await getServerUrl()),
    });
}
