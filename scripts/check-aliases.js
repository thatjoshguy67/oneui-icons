// Run after npm run build. All aliases must preserve the original component identity.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const cjs = require('../dist/index.js');
const source = readFileSync(join(__dirname, '../src/index.ts'), 'utf8');
const exportsByAlias = [...source.matchAll(/^export \{ (\w+) as (\w+) \}/gm)];

async function check() {
  const esm = await import('../dist/index.mjs');
  for (const icons of [cjs, esm]) {
    assert.ok(icons.Delete && icons.DeleteOutline);
    assert.equal(icons.Trash, icons.Delete);
    assert.equal(icons.Bin, icons.Delete);
    assert.equal(icons.TrashOutline, icons.DeleteOutline);
    assert.equal(icons.BinOutline, icons.DeleteOutline);
    assert.equal(icons.Gear, icons.Settings);
    assert.equal(icons.Bell, icons.Reminder);
    for (const [, target, alias] of exportsByAlias) {
      assert.equal(icons[target].displayName, target);
      assert.equal(icons[alias], icons[target], alias);
    }
  }
  const { buildSync } = require('esbuild');
  for (const name of ['Delete', 'Trash', 'Bin']) {
    const { outputFiles } = buildSync({
      stdin: { contents: `export { ${name} } from './dist/index.mjs'`, resolveDir: join(__dirname, '..') },
      bundle: true, format: 'esm', minify: true, external: ['react'], write: false,
    });
    assert.match(outputFiles[0].text, /displayName:"Delete"/);
    assert.doesNotMatch(outputFiles[0].text, /displayName:"Settings"/);
    console.log(`${name}: ${outputFiles[0].contents.length} bytes`);
  }
  console.log(`Checked ${exportsByAlias.length} aliases in CommonJS and ES modules`);
}

check().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
