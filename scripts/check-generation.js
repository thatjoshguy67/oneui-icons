// Exercise the real generator without modifying the working tree.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'oneui-generation-'));
const index = path.join(temp, 'src/index.ts');
const expected = fs.readFileSync(path.join(root, 'src/index.ts'), 'utf8');
const generate = () => spawnSync(process.execPath, ['scripts/generate.js'], {
  cwd: temp, encoding: 'utf8',
});

try {
  fs.mkdirSync(path.join(temp, 'scripts'));
  for (const file of ['generate.js', 'aliases.js']) {
    fs.copyFileSync(path.join(__dirname, file), path.join(temp, 'scripts', file));
  }
  fs.cpSync(path.join(root, 'SVG'), path.join(temp, 'SVG'), { recursive: true });
  for (const stale of [false, true]) {
    if (stale) fs.writeFileSync(path.join(temp, 'src/icons/Stale.tsx'), '');
    const result = generate();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(index, 'utf8'), expected, 'Export list changed');
  }

  fs.unlinkSync(path.join(temp, 'SVG/phone.svg'));
  const missing = generate();
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /Missing SVG sources for .*Phone\b/);
  assert.equal(fs.readFileSync(index, 'utf8'), expected);
  console.log('Clean generation, stale output and missing source checks passed');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
