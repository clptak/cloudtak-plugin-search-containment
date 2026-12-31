import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createRequire, registerHooks } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = dirname(fileURLToPath(import.meta.url));

// The plugin has no dependencies of its own; like the bundle build, use CloudTAK's
function dependency(): string {
    const locations = [
        join(here, '..'),
        ...(process.env.CLOUDTAK_DIR ? [process.env.CLOUDTAK_DIR] : []),
        resolve(here, '../../CloudTAK'),
        resolve(here, '../../cloudtak'),
        join(homedir(), 'CloudTAK'),
    ];
    for (const location of locations) {
        for (const base of [location, join(location, 'app')]) {
            const pkg = join(base, 'package.json');
            if (!existsSync(pkg)) continue;
            try {
                return pathToFileURL(createRequire(pkg).resolve('geo-coordinates-parser')).href;
            } catch {
                // Try the next location
            }
        }
    }
    throw new Error('geo-coordinates-parser not found (set CLOUDTAK_DIR to a CloudTAK checkout)');
}

const parser = dependency();
const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === 'geo-coordinates-parser') return nextResolve(parser, context);
        return nextResolve(specifier, context);
    }
});
const { parseCoordPair, validateCoordPair } = await import('./coordinateFormat.ts');
hooks.deregister();

function near(actual: [number, number], expected: [number, number]): void {
    assert.ok(Math.abs(actual[0] - expected[0]) < 1e-6, `latitude: ${actual[0]}, expected ${expected[0]}`);
    assert.ok(Math.abs(actual[1] - expected[1]) < 1e-6, `longitude: ${actual[1]}, expected ${expected[1]}`);
}

test('reads an MGRS square that crosses the edge of a latitude band', () => {
    assert.equal(validateCoordPair('13T DE 78 27', 'mgrs'), '');
    near(parseCoordPair('13T DE 78 27', 'mgrs'), [39.9928911, -105.25770599]);
    near(parseCoordPair('13T DE 78 27'), [39.9928911, -105.25770599]);
});

test('reads an MGRS square inside a latitude band', () => {
    assert.equal(validateCoordPair('13T DJ 79 71', 'mgrs'), '');
    near(parseCoordPair('13T DJ 79 71', 'mgrs'), [43.99184123, -105.26189402]);
});
