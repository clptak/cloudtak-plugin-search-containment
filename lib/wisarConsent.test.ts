import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    wisarConsentGiven,
    wisarConsentOrigin,
    wisarTokenNotice,
    withWisarConsent,
} from './wisarConsent.ts';

test('consent is per server origin, ignoring /api/v1 and trailing slash', () => {
    assert.equal(wisarConsentOrigin('https://wisar.clpdevtak.com/api/v1/'), 'https://wisar.clpdevtak.com');
    const saved = withWisarConsent(null, 'https://wisar.clpdevtak.com');
    assert.equal(wisarConsentGiven(saved, 'https://wisar.clpdevtak.com/api/v1'), true);
    assert.equal(wisarConsentGiven(saved, 'https://other.example.org'), false);
    assert.equal(wisarConsentGiven(saved, 'http://wisar.clpdevtak.com'), false);
});

test('nothing stored, or junk, means no consent', () => {
    for (const raw of [null, undefined, '', 'not json', '{}', '"https://wisar.clpdevtak.com"', '[1]']) {
        assert.equal(wisarConsentGiven(raw, 'https://wisar.clpdevtak.com'), false);
    }
});

test('allowing a second server keeps the first, without duplicates', () => {
    let saved = withWisarConsent(null, 'https://a.example.org');
    saved = withWisarConsent(saved, 'https://b.example.org');
    saved = withWisarConsent(saved, 'https://a.example.org/');
    assert.deepEqual(JSON.parse(saved), ['https://a.example.org', 'https://b.example.org']);
});

test('notice names the host the token goes to', () => {
    assert.equal(
        wisarTokenNotice('https://wisar.clpdevtak.com/api/v1'),
        'Your CloudTAK sign-in token is sent to https://wisar.clpdevtak.com so WiSAR can confirm you are signed in.',
    );
});
