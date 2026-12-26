/**
 * Compares the requirement tags on the tests with the traceability matrix.
 * Fails if a requirement has no test, or if the matrix and the tests disagree.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const matrix = readFileSync(
  new URL('../../../05-strategy-and-traceability/Requirements_Traceability.md', import.meta.url), 'utf8');

// Matrix rows look like: | BR-01 | requirement | risk | ... | UI: SAP, Oracle | API: SAP | ...
const documented = new Map<string, Set<string>>();
for (const line of matrix.split('\n')) {
  const id = /^\| (BR-\d+) \|/.exec(line)?.[1];
  if (!id) continue;
  const covered = new Set<string>();
  for (const [, layer, systems] of line.matchAll(/\b(UI|API): ([^|]+)/g)) {
    for (const system of systems!.split(',')) covered.add(`${layer} ${system.trim()}`);
  }
  documented.set(id, covered);
}

const report = JSON.parse(
  execFileSync('npx', ['playwright', 'test', '--list', '--reporter=json'], { encoding: 'utf8' }));
const actual = new Map<string, Set<string>>();
const visit = (suite: any): void => {
  for (const spec of suite.specs ?? []) {
    const layer = spec.tests[0].projectName.toUpperCase();
    const system = suite.title.startsWith('SAP') ? 'SAP' : 'Oracle';
    for (const tag of spec.tags as string[]) {
      if (!/^BR-\d+$/.test(tag)) continue;
      if (!actual.has(tag)) actual.set(tag, new Set());
      actual.get(tag)!.add(`${layer} ${system}`);
    }
  }
  (suite.suites ?? []).forEach(visit);
};
report.suites.forEach(visit);

const problems: string[] = [];
if (!documented.size) problems.push('No requirements were found in the matrix');
for (const id of new Set([...documented.keys(), ...actual.keys()])) {
  const inMatrix = documented.get(id);
  const inTests = actual.get(id) ?? new Set<string>();
  if (!inMatrix) { problems.push(`${id} is tagged on a test but is not in the matrix`); continue; }
  if (!inTests.size) problems.push(`${id} has no test`);
  for (const item of inMatrix) if (!inTests.has(item)) problems.push(`${id}: the matrix says ${item}, but no test has that tag`);
  for (const item of inTests) if (!inMatrix.has(item)) problems.push(`${id}: ${item} is tested but missing from the matrix`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`${documented.size} requirements checked: every one has a test, and the matrix matches the tests.`);
