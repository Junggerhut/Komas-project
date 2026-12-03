const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { createBudgetStore, createMemoryAdapter } = require('../js/budget-store');

// 1. Summary math & seeded sample integrity
const adapter = createMemoryAdapter();
const store = createBudgetStore(adapter);
const summary = store.getSummary();

assert.strictEqual(summary.jumlahKegiatan, 7);
assert.strictEqual(summary.totalPagu, 754000000);
assert.strictEqual(summary.totalRealisasi, 575000000);
assert.strictEqual(summary.sisaAnggaran, 179000000);
assert.strictEqual(summary.byStatus.selesai, 3);
assert.strictEqual(summary.byStatus.berjalan, 3);
assert.strictEqual(summary.byStatus.direncanakan, 1);
assert.strictEqual(summary.perBidang.length, 4);

// 2. Filtering by bidang, status, and keyword
assert.strictEqual(store.filterProjects({ bidang: 'Infrastruktur' }).length, 3);
assert.strictEqual(store.filterProjects({ status: 'selesai' }).length, 3);
assert.strictEqual(store.filterProjects({ query: 'klipang' }).length, 1);
assert.strictEqual(store.filterProjects({ query: 'tidak-ada-xyz' }).length, 0);

// 3. Privacy-by-design: reject 16-digit NIK in citizen aspiration
const nikBlocked = store.submitAspiration({
  rw: 'RW 03',
  topik: 'Usulan jalan',
  pesan: 'NIK saya 3374101203900001 mohon perbaikan jalan.'
});
assert.strictEqual(nikBlocked.ok, false);
assert(nikBlocked.error.includes('NIK'));

// Valid aspiration persists across store reloads using same adapter
const okAsp = store.submitAspiration({
  rw: 'RW 09',
  topik: 'Penerangan jalan lingkungan',
  pesan: 'Apakah ada alokasi lampu penerangan gang untuk wilayah RW 09 pada tahap berikutnya?'
});
assert.strictEqual(okAsp.ok, true);
assert.strictEqual(okAsp.data.status, 'menunggu');

// 4. Admin updates: validation + valid update + answering aspiration
const overPagu = store.updateProject('SM-2026-07', {
  status: 'berjalan',
  realisasi: 999999999,
  progres: 50
});
assert.strictEqual(overPagu.ok, false);

const okUpdate = store.updateProject('SM-2026-07', {
  status: 'berjalan',
  realisasi: 25000000,
  progres: 45,
  catatan: '2 unit gerobak pilah sudah dalam proses perakitan.'
});
assert.strictEqual(okUpdate.ok, true);

const okAnswer = store.answerAspiration(okAsp.data.id, 'Usulan lampu penerangan RW 09 dicatat untuk pembahasan Musrenbangkel berikutnya.');
assert.strictEqual(okAnswer.ok, true);
assert.strictEqual(okAnswer.data.status, 'dijawab');

// Reload from adapter verifies persistence seam
const reloaded = createBudgetStore(adapter);
assert.strictEqual(reloaded.getProjectById('SM-2026-07').progres, 45);
assert.strictEqual(reloaded.getSummary().totalRealisasi, 600000000);
assert.strictEqual(reloaded.getState().aspirations.find((a) => a.id === okAsp.data.id).status, 'dijawab');

// 5. Reset restores initial synthetic snapshot
reloaded.resetToSample();
assert.strictEqual(reloaded.getSummary().totalRealisasi, 575000000);
assert.strictEqual(reloaded.getState().aspirations.length, 3);

// 6. Craft-floor & privacy-by-design static checks
const root = path.join(__dirname, '..');
for (const rel of ['index.html', 'css/style.css', 'js/app.js', 'js/budget-store.js']) {
  const txt = fs.readFileSync(path.join(root, rel), 'utf8');
  assert(!txt.includes('\u2014'), `Em dash found in ${rel}`);
  assert(!/[\u{1F300}-\u{1FAFF}]/u.test(txt), `Decorative emoji found in ${rel}`);
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(!/kicker|eyebrow/i.test(html), 'Found kicker/eyebrow in index.html');
assert(!/id="nik"|name="nik"/i.test(html), 'Found NIK input field in index.html');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
assert(css.includes('::selection') && css.includes('caret-color'), 'Browser surfaces must be themed');
assert(!/::before\s*\{[^}]*left:\s*0/s.test(css), 'Found left-edge stripe pseudo-element');
assert(!/text-transform:\s*uppercase|letter-spacing:/i.test(css), 'Found uppercase or tracked label in style.css');
assert(!/font-weight:\s*(600|700|800|900)/.test(css), 'Found heading/font weight >= 600 in style.css');
const allowedPx = new Set([0, 1, 2, 4, 8, 12, 16, 24, 32, 48, 64, 96]);
css.split(/\r?\n/).forEach((line, i) => {
  if (/^\s*(padding|margin|gap|border-radius|width|height|min-height):/.test(line)) {
    const ms = line.match(/\b(\d+)px\b/g) || [];
    for (const m of ms) {
      const n = parseInt(m, 10);
      if (n < 100 && !allowedPx.has(n)) {
        throw new Error(`Off-grid px ${m} at style.css:${i + 1}`);
      }
    }
  }
});
const appJs = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
assert(!appJs.includes('btn-primary'), 'Dynamic rows in app.js should not render extra btn-primary buttons');

console.log('[PASS] All Pantau Sendangmulyo unit, privacy, and strict craft-floor checks passed.');
