// yarn verify: the gate before calling any change done.
// Runs lint, this script's own tests, a check that every workspace declares the scripts
// verify needs, then each workspace's build-types and test. It keeps going after a failure
// so the summary shows every result, and exits 1 if any step failed.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const REQUIRED_SCRIPTS = ['build-types', 'test'];

/**
 * Lists every required script a non-root workspace does not declare.
 * Without this, a workspace with no test script would drop out of verify unnoticed.
 *
 * @param {Array<{ name: string; location: string; scripts?: Record<string, string> }>} workspaces
 * @returns {string[]} one message per missing script
 */
export function findMissingScripts(workspaces) {
    const problems = [];
    for (const { name, location, scripts = {} } of workspaces) {
        if (location === '.') continue;
        for (const script of REQUIRED_SCRIPTS) {
            if (!(script in scripts)) {
                problems.push(
                    `${name} (${location}) has no "${script}" script, so yarn verify cannot run it`
                );
            }
        }
    }
    return problems;
}

/** Runs a command with inherited stdio and resolves with its exit code. */
function run(command, args, options = {}) {
    return new Promise(resolve => {
        const child = spawn(command, args, { stdio: 'inherit', ...options });
        child.on('error', error => {
            console.error(`verify: could not start ${command}: ${error.message}`);
            resolve(127);
        });
        child.on('close', (code, signal) => resolve(code ?? (signal ? 1 : 0)));
    });
}

/** Runs a command and resolves with its exit code and captured stdout. */
function capture(command, args) {
    return new Promise(resolve => {
        const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'inherit'] });
        let stdout = '';
        child.stdout.on('data', chunk => (stdout += chunk));
        child.on('error', error => {
            console.error(`verify: could not start ${command}: ${error.message}`);
            resolve({ code: 127, stdout });
        });
        child.on('close', (code, signal) => resolve({ code: code ?? (signal ? 1 : 0), stdout }));
    });
}

async function readWorkspaces() {
    const { code, stdout } = await capture('yarn', ['workspaces', 'list', '--json']);
    if (code !== 0) return { code, workspaces: [] };
    const listed = stdout
        .split('\n')
        .filter(line => line.trim())
        .map(line => JSON.parse(line));
    const workspaces = await Promise.all(
        listed.map(async ({ name, location }) => {
            const manifest = JSON.parse(
                await readFile(path.join(location, 'package.json'), 'utf8')
            );
            return { name, location, scripts: manifest.scripts };
        })
    );
    return { code: 0, workspaces };
}

async function main() {
    const results = [];
    const step = async (label, action) => {
        console.log(`\n▶ ${label}`);
        const started = Date.now();
        const code = await action();
        results.push({ label, code, seconds: (Date.now() - started) / 1000 });
        return code;
    };

    await step('lint', () => run('yarn', ['lint']));
    await step('test:scripts', () => run('yarn', ['test:scripts']));

    let workspaces = [];
    await step('workspace scripts', async () => {
        const listed = await readWorkspaces();
        if (listed.code !== 0) return listed.code;
        workspaces = listed.workspaces.filter(workspace => workspace.location !== '.');
        const problems = findMissingScripts(listed.workspaces);
        for (const problem of problems) console.error(`  ✗ ${problem}`);
        return problems.length === 0 ? 0 : 1;
    });

    for (const { name } of workspaces) {
        for (const script of REQUIRED_SCRIPTS) {
            await step(`${name} ${script}`, () => run('yarn', ['workspace', name, 'run', script]));
        }
    }

    const failed = results.some(result => result.code !== 0);
    console.log('\nverify summary');
    for (const { label, code, seconds } of results) {
        console.log(`  ${code === 0 ? '✓' : '✗'} ${label}  exit ${code}  ${seconds.toFixed(1)}s`);
    }
    console.log(
        `workspaces: ${workspaces.length === 0 ? '0' : workspaces.map(w => w.name).join(', ')}`
    );
    console.log(failed ? 'verify: FAILED' : 'verify: passed');
    process.exitCode = failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    await main();
}
