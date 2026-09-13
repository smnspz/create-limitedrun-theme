import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const BIN = path.join(fileURLToPath(new URL('.', import.meta.url)), '../dist/bin.js');
const TEMPLATE_IDS = ['skeleton', 'telescope', 'hyde', 'binoculars', 'winter', 'winter-peak'];

/**
 * Run the built CLI raw (no --yes, piped stdio so there is no TTY) and
 * collect its exit code plus merged output.
 *
 * @param args - CLI arguments.
 * @returns the exit code and combined stdout/stderr text.
 */
function scaffoldRaw(args: string[]): { code: number; output: string } {
  if (!existsSync(BIN)) {
    throw new Error('build the package first: npm run build -w create-limitedrun-theme');
  }

  // Run the child and treat any non-zero exit as a thrown result
  try {
    const stdout = execFileSync('node', [BIN, ...args], { encoding: 'utf8' });
    return { code: 0, output: stdout };
  } catch (err) {
    const e = err as { status?: number; stdout?: string; stderr?: string };
    return { code: e.status ?? 1, output: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
}

function scaffold(name: string, args: string[] = []): string {
  if (!existsSync(BIN)) {
    throw new Error('build the package first: npm run build -w create-limitedrun-theme');
  }
  const dir = path.join(mkdtempSync(path.join(tmpdir(), 'lr-scaffold-')), name);
  execFileSync('node', [BIN, dir, '--yes', '--no-install', '--no-git', ...args], {
    stdio: 'ignore',
  });
  return dir;
}

describe('create-limitedrun-theme', () => {
  it('scaffolds the default (skeleton) theme with wired package.json', () => {
    const dir = scaffold('my-theme');

    expect(existsSync(path.join(dir, 'layouts/default.html'))).toBe(true);
    expect(existsSync(path.join(dir, 'templates/index.html'))).toBe(true);
    expect(existsSync(path.join(dir, '.gitignore'))).toBe(true);
    expect(existsSync(path.join(dir, '_gitignore'))).toBe(false);
    expect(existsSync(path.join(dir, 'store.json'))).toBe(true);
    expect(existsSync(path.join(dir, 'store.schema.json'))).toBe(true);
    expect(existsSync(path.join(dir, 'AGENTS.md'))).toBe(true);
    expect(existsSync(path.join(dir, 'CLAUDE.md'))).toBe(true);
    expect(readFileSync(path.join(dir, 'AGENTS.md'), 'utf8')).toContain('npm run dev');

    const pkg = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('my-theme');
    expect(pkg.scripts.dev).toBe('limitedrun dev');
    expect(pkg.devDependencies['@limitedrun/cli']).toMatch(/^\^/);
  });

  it('rejects an unknown --template', () => {
    expect(() => scaffold('x', ['--template', 'nope'])).toThrow();
  });

  it('rejects a missing directory when non-interactive', () => {
    const run = scaffoldRaw(['--no-install', '--no-git']);
    expect(run.code).not.toBe(0);
    expect(run.output).toContain('pass the target directory');
  });

  it('requires an explicit template when non-interactive', () => {
    const dir = path.join(mkdtempSync(path.join(tmpdir(), 'lr-scaffold-')), 'x');
    const run = scaffoldRaw([dir, '--no-install', '--no-git']);
    expect(run.code).not.toBe(0);
    expect(run.output).toContain('pass --template');
  });

  it('scaffolds fully specified without a TTY or --yes', () => {
    const dir = path.join(mkdtempSync(path.join(tmpdir(), 'lr-scaffold-')), 'plain');
    const run = scaffoldRaw([dir, '--template', 'hyde', '--no-install', '--no-git']);
    expect(run.code).toBe(0);
    expect(existsSync(path.join(dir, 'layouts/default.html'))).toBe(true);
    expect(existsSync(path.join(dir, 'node_modules'))).toBe(false);
  });

  for (const id of TEMPLATE_IDS) {
    it(`scaffolds the "${id}" template with the shared store mock`, () => {
      const dir = scaffold(`theme-${id}`, ['--template', id]);
      expect(existsSync(path.join(dir, 'configs/default.json'))).toBe(true);
      expect(existsSync(path.join(dir, 'layouts/default.html'))).toBe(true);
      expect(existsSync(path.join(dir, 'store.json'))).toBe(true);
      expect(existsSync(path.join(dir, '.gitignore'))).toBe(true);
      expect(existsSync(path.join(dir, 'package.json'))).toBe(true);
    });
  }
});
