/**
 * Consent before Search Containment sends the CloudTAK sign-in token to WiSAR.
 *
 * Every WiSAR request carries the user's CloudTAK session token in
 * "Authorization: Bearer" (lib/wisar.ts request()). WiSAR requires it on every
 * call except /health, and checks it by calling CloudTAK. CloudTAK
 * 14.24.0 has no narrower token a plugin can mint, so the user is told and
 * asked once per WiSAR server before the first request goes out.
 *
 * The answer is kept per server origin in this browser's (or app's)
 * localStorage. No CloudTAK or Vue imports, so node:test can run it.
 */
import { normalizeBaseUrl } from './wisar.ts';

export const WISAR_CONSENT_KEY = 'search-containment:wisar-token-consent';

/** The origin the token would be sent to, e.g. https://wisar.clpdevtak.com. */
export function wisarConsentOrigin(url: string): string {
    try {
        return new URL(normalizeBaseUrl(url) || url).origin;
    } catch {
        return url;
    }
}

export function wisarTokenNotice(url: string): string {
    return 'Your CloudTAK sign-in token is sent to ' + wisarConsentOrigin(url)
        + ' so WiSAR can confirm you are signed in.';
}

function readList(raw: string | null | undefined): string[] {
    if (!raw) return [];
    try {
        const list = JSON.parse(raw) as unknown;
        return Array.isArray(list) ? list.filter((v): v is string => typeof v === 'string') : [];
    } catch {
        return [];
    }
}

/** Has the user allowed sending the token to this server? */
export function wisarConsentGiven(raw: string | null | undefined, url: string): boolean {
    return readList(raw).includes(wisarConsentOrigin(url));
}

/** The stored value after allowing this server. Other servers' answers are kept. */
export function withWisarConsent(raw: string | null | undefined, url: string): string {
    const list = readList(raw);
    const origin = wisarConsentOrigin(url);
    if (!list.includes(origin)) list.push(origin);
    return JSON.stringify(list);
}

/** Allowed for this visit even if localStorage could not save it. */
const sessionAllowed = new Set<string>();

function stored(): string | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage.getItem(WISAR_CONSENT_KEY);
    } catch {
        return null;
    }
}

export function hasWisarConsent(url: string): boolean {
    return sessionAllowed.has(wisarConsentOrigin(url)) || wisarConsentGiven(stored(), url);
}

/** Remember the answer. Returns false if it could only be kept for this visit. */
export function rememberWisarConsent(url: string): boolean {
    sessionAllowed.add(wisarConsentOrigin(url));
    try {
        if (typeof localStorage === 'undefined') return false;
        localStorage.setItem(WISAR_CONSENT_KEY, withWisarConsent(stored(), url));
        return true;
    } catch {
        return false;
    }
}
