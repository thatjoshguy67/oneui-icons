// Run after generation with node scripts/check-icons.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const component = name => read(`src/icons/${name}.tsx`);
const names = [...read('src/index.ts').matchAll(/^export \{ \w+ \} from '\.\/icons\/(\w+)'/gm)].map(m => m[1]);

for (const name of names) {
  const icon = component(name);
  assert.doesNotMatch(icon, /(?:fill|stroke)="@/, name);
  for (const [mask] of icon.matchAll(/<mask\b[\s\S]*?<\/mask>/g)) {
    assert.doesNotMatch(mask, /\{color\}/, name);
  }
}

assert.match(component('SystemuiIcAbleSolid'), /<svg[^>]*fill=\{color\}/);
assert.match(component('IcFoldableSend'), /stroke=\{color\}/);

// The halo follows the foreground color, while its backing remains translucent black.
for (const name of ['CameraBlur', 'PhotoEditorBlur']) {
  const icon = component(name);
  assert.match(icon, /React\.useId\(\)/);
  assert.match(icon, /<radialGradient id=\{id \+ "(-[\w-]+)"\}[\s\S]*fill=\{"url\(#" \+ id \+ "\1\)"\}/);
  assert.match(icon, /stopColor=\{color\}/);
  assert.match(icon, /fill="rgb\(0, 0, 0\)" fillOpacity="0\./);
}

// Each additional signal level lights another bar or arc.
for (const [prefix, max] of Object.entries({
  StatSysSignal: 4, StatSysSignal5level: 5, IcSatelliteConnected: 2,
  StatSysSosSatellite: 3, StatSysSosSatelliteChn: 4, StatSysSosSatelliteVzw: 2,
  StatSysWifi5Signal: 4, StatSysWifi6Signal: 4, StatSysWifi7Signal: 4,
  SecIcWifiSignal: 4, SecIcWifiSignalLock: 4,
})) {
  for (let level = 0; level <= max; level++) {
    const name = prefix + level;
    const dimmed = component(name).match(/fillOpacity="0.32"/g) ?? [];
    // Some exports combine multiple inactive bars into a single path.
    const grouped = (prefix === 'StatSysSignal' && level === 0) ||
      (prefix === 'StatSysSosSatelliteVzw' && level === 0);
    assert.equal(dimmed.length, grouped ? 1 : max - level, name);
  }
}
console.log(`Checked ${names.length} icons`);
