import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findMissingScripts, REQUIRED_SCRIPTS } from './verify.mjs';

test('root workspace is never required to declare scripts', () => {
    assert.deepEqual(findMissingScripts([{ name: 'simpletarot', location: '.', scripts: {} }]), []);
});

test('a workspace with build-types and test passes', () => {
    assert.deepEqual(
        findMissingScripts([
            { name: 'api', location: 'apps/api', scripts: { 'build-types': 'tsc', test: 'vitest' } }
        ]),
        []
    );
});

test('a workspace missing a required script is reported by name and script', () => {
    assert.deepEqual(
        findMissingScripts([{ name: 'api', location: 'apps/api', scripts: { test: 'vitest' } }]),
        ['api (apps/api) has no "build-types" script, so yarn verify cannot run it']
    );
});

test('a workspace with no scripts field reports both', () => {
    assert.equal(findMissingScripts([{ name: 'ui', location: 'packages/ui' }]).length, 2);
});

test('REQUIRED_SCRIPTS is build-types then test', () => {
    assert.deepEqual(REQUIRED_SCRIPTS, ['build-types', 'test']);
});
