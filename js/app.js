(function () {
  'use strict';

  const { createBudgetStore } = window.PantauBudgetStore;
  const store = createBudgetStore(window.localStorage);

  const STATUS_LABEL = {
    selesai: 'Selesai',
    berjalan: 'Sedang berjalan',
    direncanakan: 'Direncanakan'
  };

  function formatRupiah(num) {
    const n = Math.round(Number(num || 0));
    return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function statusTag(status) {
    const label = STATUS_LABEL[status] || status;
    return `<span class="tag tag-${escapeHtml(status)}">${escapeHtml(label)}</span>`;
  }

  function showFeedback(elId, ok, message) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.hidden = false;
    el.className = `feedback ${ok ? 'feedback-ok' : 'feedback-err'}`;
    el.textContent = message;
  }

  // ---------- Screen 1: Ringkasan ----------
  function renderRingkasan() {
    const summary = store.getSummary();
    document.getElementById('sum-pagu').textContent = formatRupiah(summary.totalPagu);
    document.getElementById('sum-kegiatan-count').textContent = `${summary.jumlahKegiatan} program kegiatan terdaftar`;
    document.getElementById('sum-realisasi').textContent = formatRupiah(summary.totalRealisasi);
    document.getElementById('sum-serapan-text').textContent = `${summary.persenSerapan}% dari total pagu`;
    document.getElementById('sum-sisa').textContent = formatRupiah(summary.sisaAnggaran);
    document.getElementById('sum-serapan-pct').textContent = `${summary.persenSerapan}%`;
    document.getElementById('sum-serapan-bar').style.width = `${Math.min(100, summary.persenSerapan)}%`;

    // Horizontal SVG bar chart per bidang
    const maxPagu = Math.max(1000000, ...summary.perBidang.map((b) => b.pagu));
    const rowH = 62;
    const svgH = summary.perBidang.length * rowH + 16;
    const svgW = 560;
    const barMaxW = svgW;

    const bars = summary.perBidang
      .map((b, i) => {
        const y = i * rowH + 8;
        const wPagu = Math.max(6, Math.round((b.pagu / maxPagu) * barMaxW));
        const wReal = Math.max(b.realisasi > 0 ? 6 : 0, Math.round((b.realisasi / maxPagu) * barMaxW));
        const pct = b.pagu > 0 ? Math.round((b.realisasi / b.pagu) * 100) : 0;
        return `
          <g transform="translate(0, ${y})">
            <text x="0" y="14" font-size="13" font-weight="600" fill="#15181C">${escapeHtml(b.bidang)} (${b.jumlah})</text>
            <text x="${svgW}" y="14" text-anchor="end" font-size="12" fill="#495057">${escapeHtml(formatRupiah(b.realisasi))} / ${escapeHtml(formatRupiah(b.pagu))} (${pct}%)</text>
            <rect x="0" y="24" width="${wPagu}" height="10" rx="3" fill="#CBD1D6"></rect>
            <rect x="0" y="38" width="${wReal}" height="10" rx="3" fill="#8B1E2B"></rect>
          </g>
        `;
      })
      .join('');

    document.getElementById('bidang-chart-wrap').innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" width="100%" role="img" aria-label="Perbandingan pagu dan realisasi anggaran per bidang" style="display:block;">
        ${bars}
      </svg>
      <div class="chart-legend">
        <span class="legend-item"><span class="swatch swatch-pagu"></span>Pagu anggaran</span>
        <span class="legend-item"><span class="swatch swatch-real"></span>Realisasi terserap</span>
      </div>
    `;

    document.getElementById('status-breakdown').innerHTML = `
      <li><span>Selesai dilaksanakan</span><strong class="num">${summary.byStatus.selesai} kegiatan</strong></li>
      <li><span>Sedang berjalan</span><strong class="num">${summary.byStatus.berjalan} kegiatan</strong></li>
      <li><span>Tahap direncanakan</span><strong class="num">${summary.byStatus.direncanakan} kegiatan</strong></li>
      <li><span>Pertanyaan warga menunggu jawaban</span><strong class="num">${summary.aspirasiMenunggu} pesan</strong></li>
    `;

    const badge = document.getElementById('nav-asp-badge');
    if (summary.aspirasiMenunggu > 0) {
      badge.hidden = false;
      badge.textContent = String(summary.aspirasiMenunggu);
    } else {
      badge.hidden = true;
    }
  }

  // ---------- Screen 2: Daftar Kegiatan ----------
  function renderKegiatan() {
    const bidang = document.getElementById('f-bidang').value;
    const status = document.getElementById('f-status').value;
    const query = document.getElementById('f-query').value;
    const items = store.filterProjects({ bidang, status, query });
    const container = document.getElementById('kegiatan-table-container');

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-box">
          <p>Tidak ada kegiatan yang sesuai dengan filter atau kata kunci pencarian.</p>
          <button type="button" class="btn btn-secondary" id="inline-clear-filter">Tampilkan semua kegiatan</button>
        </div>
      `;
      document.getElementById('inline-clear-filter').addEventListener('click', resetFilters);
      return;
    }

    const rows = items
      .map((p) => {
        return `
          <tr>
            <td>
              <span class="code-chip">${escapeHtml(p.id)}</span>
              <div style="font-weight: 500; margin-top: 4px;">${escapeHtml(p.nama)}</div>
              <div class="sub-line">${escapeHtml(p.bidang)} | ${escapeHtml(p.wilayah)}</div>
            </td>
            <td class="text-right num">${escapeHtml(formatRupiah(p.pagu))}</td>
            <td class="text-right num"><strong>${escapeHtml(formatRupiah(p.realisasi))}</strong></td>
            <td style="min-width: 120px;">
              <div class="num" style="font-size: 0.8rem; margin-bottom: 4px;">${p.progres}%</div>
              <div class="progress-track" aria-hidden="true">
                <div class="progress-fill" style="width: ${p.progres}%"></div>
              </div>
            </td>
            <td>${statusTag(p.status)}</td>
            <td><a href="#detail/${encodeURIComponent(p.id)}" class="btn btn-secondary btn-sm">Lihat rincian</a></td>
          </tr>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Kegiatan dan lokasi</th>
              <th class="text-right">Pagu</th>
              <th class="text-right">Realisasi</th>
              <th>Progres</th>
              <th>Status</th>
              <th>Rincian</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function resetFilters() {
    document.getElementById('f-bidang').value = '';
    document.getElementById('f-status').value = '';
    document.getElementById('f-query').value = '';
    renderKegiatan();
  }

  // ---------- Screen 3: Detail Realisasi ----------
  function renderDetail(projectId) {
    const state = store.getState();
    const project = store.getProjectById(projectId) || state.projects[0];
    const switcher = document.getElementById('detail-switcher');
    switcher.innerHTML = state.projects
      .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === project.id ? 'selected' : ''}>${escapeHtml(p.id)} - ${escapeHtml(p.nama)}</option>`)
      .join('');

    document.getElementById('h-detail').textContent = project.nama;
    document.getElementById('detail-subtitle').textContent = `${project.id} | ${project.sumber}`;

    const totalRincian = project.rincianBiaya.reduce((acc, r) => acc + r.nominal, 0);
    const rincianRows = project.rincianBiaya
      .map(
        (r, i) => `
          <tr>
            <td class="num">${i + 1}</td>
            <td>${escapeHtml(r.pos)}</td>
            <td class="text-right num">${escapeHtml(formatRupiah(r.nominal))}</td>
          </tr>
        `
      )
      .join('');

    const pctReal = project.pagu > 0 ? Math.round((project.realisasi / project.pagu) * 100) : 0;

    document.getElementById('detail-content').innerHTML = `
      <div class="detail-meta-grid">
        <div class="detail-meta-cell">
          <div class="detail-meta-label">Bidang</div>
          <div class="detail-meta-val">${escapeHtml(project.bidang)}</div>
        </div>
        <div class="detail-meta-cell">
          <div class="detail-meta-label">Wilayah layanan</div>
          <div class="detail-meta-val">${escapeHtml(project.wilayah)}</div>
        </div>
        <div class="detail-meta-cell">
          <div class="detail-meta-label">Periode pelaksanaan</div>
          <div class="detail-meta-val">${escapeHtml(project.periode)}</div>
        </div>
        <div class="detail-meta-cell">
          <div class="detail-meta-label">Status</div>
          <div class="detail-meta-val">${statusTag(project.status)}</div>
        </div>
      </div>

      <div class="ledger-band" style="margin-bottom: var(--s-6);">
        <div class="ledger-figures">
          <div class="ledger-cell is-primary">
            <p class="figure-label">Pagu kegiatan</p>
            <p class="figure-value num">${escapeHtml(formatRupiah(project.pagu))}</p>
          </div>
          <div class="ledger-cell">
            <p class="figure-label">Realisasi terserap (${pctReal}%)</p>
            <p class="figure-value num">${escapeHtml(formatRupiah(project.realisasi))}</p>
          </div>
          <div class="ledger-cell">
            <p class="figure-label">Progres fisik lapangan</p>
            <p class="figure-value num">${project.progres}%</p>
          </div>
        </div>
        <div class="absorption-row">
          <div class="progress-track" aria-hidden="true">
            <div class="progress-fill" style="width: ${project.progres}%"></div>
          </div>
          <p class="prose" style="margin: var(--s-2) 0 0; font-size: 0.9rem;">${escapeHtml(project.catatan)}</p>
        </div>
      </div>

      <h2>Rincian pos anggaran contoh</h2>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th style="width: 48px;">No</th>
              <th>Uraian pos biaya</th>
              <th class="text-right">Nominal</th>
            </tr>
          </thead>
          <tbody>
            ${rincianRows}
            <tr class="row-total">
              <td colspan="2">Total rincian pos tercatat</td>
              <td class="text-right num">${escapeHtml(formatRupiah(totalRincian))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  // ---------- Screen 4: Aspirasi Warga ----------
  function renderAspirasi() {
    const { aspirations } = store.getState();
    const listEl = document.getElementById('asp-list');

    if (aspirations.length === 0) {
      listEl.innerHTML = `<div class="empty-box"><p>Belum ada pertanyaan warga yang tercatat.</p></div>`;
      return;
    }

    listEl.innerHTML = aspirations
      .map((a) => {
        const isAnswered = a.status === 'dijawab';
        return `
          <article class="qa-item">
            <div class="qa-meta">
              <span class="code-chip">${escapeHtml(a.id)}</span>
              <strong>Warga ${escapeHtml(a.rw)}</strong>
              <span class="num">${escapeHtml(a.tanggal)}</span>
              <span class="tag ${isAnswered ? 'tag-selesai' : 'tag-berjalan'}">
                ${isAnswered ? 'Sudah ditanggapi' : 'Menunggu tanggapan'}
              </span>
            </div>
            <h3>${escapeHtml(a.topik)}</h3>
            <p class="qa-question prose">${escapeHtml(a.pesan)}</p>
            ${
              isAnswered
                ? `<div style="margin-top: var(--s-2);">
                    <button type="button" class="btn btn-secondary btn-sm qa-toggle-btn" aria-expanded="false" aria-controls="ans-${escapeHtml(a.id)}">Lihat tanggapan kelurahan</button>
                  </div>
                  <div id="ans-${escapeHtml(a.id)}" class="qa-answer" hidden><strong>Tanggapan Kelurahan (${escapeHtml(a.tglJawab)}):</strong> ${escapeHtml(a.jawaban)}</div>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll('.qa-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (!panel) return;
        const opening = panel.hidden;
        panel.hidden = !opening;
        btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
        btn.textContent = opening ? 'Sembunyikan tanggapan' : 'Lihat tanggapan kelurahan';
      });
    });
  }

  // ---------- Screen 5: Admin Simulasi ----------
  function syncAdminProjectFields() {
    const id = document.getElementById('adm-project').value;
    const p = store.getProjectById(id);
    if (!p) return;
    document.getElementById('adm-status').value = p.status;
    document.getElementById('adm-progres').value = p.progres;
    document.getElementById('adm-realisasi').value = p.realisasi;
    document.getElementById('adm-realisasi').max = p.pagu;
    document.getElementById('adm-pagu-hint').textContent = `Batas pagu kegiatan ini: ${formatRupiah(p.pagu)}`;
    document.getElementById('adm-catatan').value = p.catatan;
  }

  function renderAdmin() {
    const state = store.getState();
    const sel = document.getElementById('adm-project');
    const currentVal = sel.value || state.projects[0].id;
    sel.innerHTML = state.projects
      .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === currentVal ? 'selected' : ''}>${escapeHtml(p.id)} - ${escapeHtml(p.nama)}</option>`)
      .join('');
    syncAdminProjectFields();

    const pending = state.aspirations.filter((a) => a.status === 'menunggu');
    const adminAspEl = document.getElementById('admin-asp-list');

    if (pending.length === 0) {
      adminAspEl.innerHTML = `
        <div class="empty-box">
          <p>Semua pertanyaan warga telah ditanggapi. Kirim pertanyaan baru di layar Aspirasi untuk mencoba alur tanggapan.</p>
          <a href="#aspirasi" class="btn btn-secondary btn-sm">Buka layar Aspirasi</a>
        </div>
      `;
      return;
    }

    adminAspEl.innerHTML = pending
      .map(
        (a) => `
          <div class="qa-item">
            <div class="qa-meta">
              <span class="code-chip">${escapeHtml(a.id)}</span>
              <strong>Warga ${escapeHtml(a.rw)}</strong>
              <span class="num">${escapeHtml(a.tanggal)}</span>
            </div>
            <h3>${escapeHtml(a.topik)}</h3>
            <p class="qa-question">${escapeHtml(a.pesan)}</p>
            <form class="form-stack admin-answer-form" data-asp-id="${escapeHtml(a.id)}" style="margin-top: var(--s-3);">
              <div class="field">
                <label for="jwb-${escapeHtml(a.id)}">Tanggapan resmi kelurahan</label>
                <textarea id="jwb-${escapeHtml(a.id)}" name="jawaban" placeholder="Tulis penjelasan jadwal atau realisasi anggaran terkait..." required></textarea>
              </div>
              <div>
                <button type="submit" class="btn btn-secondary btn-sm">Publikasikan tanggapan</button>
              </div>
            </form>
          </div>
        `
      )
      .join('');

    adminAspEl.querySelectorAll('.admin-answer-form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = form.getAttribute('data-asp-id');
        const jawaban = form.querySelector('textarea').value;
        const res = store.answerAspiration(id, jawaban);
        if (!res.ok) {
          showFeedback('admin-feedback', false, res.error);
          return;
        }
        showFeedback('admin-feedback', true, `Tanggapan untuk ${id} berhasil dipublikasikan ke layar Aspirasi.`);
        renderAll();
      });
    });
  }

  // ---------- Hash Router ----------
  function parseRoute() {
    const hash = window.location.hash.replace(/^#/, '') || 'ringkasan';
    if (hash.startsWith('detail/')) {
      return { screen: 'detail', param: decodeURIComponent(hash.slice(7)) };
    }
    if (['ringkasan', 'kegiatan', 'detail', 'aspirasi', 'admin'].includes(hash)) {
      return { screen: hash, param: 'SM-2026-01' };
    }
    return { screen: 'ringkasan', param: '' };
  }

  function renderAll() {
    const { screen, param } = parseRoute();
    document.querySelectorAll('.screen').forEach((sec) => {
      sec.hidden = sec.id !== `screen-${screen}`;
    });
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === screen);
    });

    renderRingkasan();
    if (screen === 'kegiatan') renderKegiatan();
    if (screen === 'detail') renderDetail(param);
    if (screen === 'aspirasi') renderAspirasi();
    if (screen === 'admin') renderAdmin();
  }

  // ---------- Wire Events ----------
  window.addEventListener('hashchange', renderAll);

  ['f-bidang', 'f-status', 'f-query'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(id === 'f-query' ? 'input' : 'change', renderKegiatan);
  });
  document.getElementById('btn-reset-filter').addEventListener('click', resetFilters);

  document.getElementById('detail-switcher').addEventListener('change', (e) => {
    window.location.hash = `detail/${encodeURIComponent(e.target.value)}`;
  });

  document.getElementById('asp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = store.submitAspiration({
      rw: document.getElementById('asp-rw').value,
      topik: document.getElementById('asp-topik').value,
      pesan: document.getElementById('asp-pesan').value
    });
    if (!res.ok) {
      showFeedback('asp-feedback', false, res.error);
      return;
    }
    e.target.reset();
    showFeedback('asp-feedback', true, `Pertanyaan ${res.data.id} berhasil dicatat dan muncul pada daftar publik.`);
    renderAll();
  });

  document.getElementById('adm-project').addEventListener('change', syncAdminProjectFields);

  document.getElementById('admin-project-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('adm-project').value;
    const res = store.updateProject(id, {
      status: document.getElementById('adm-status').value,
      progres: document.getElementById('adm-progres').value,
      realisasi: document.getElementById('adm-realisasi').value,
      catatan: document.getElementById('adm-catatan').value
    });
    if (!res.ok) {
      showFeedback('admin-feedback', false, res.error);
      return;
    }
    showFeedback('admin-feedback', true, `Pembaruan kegiatan ${id} tersimpan dan langsung tercermin di Ringkasan serta Daftar Kegiatan.`);
    renderAll();
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    store.resetToSample();
    showFeedback('admin-feedback', true, 'Seluruh data simulasi telah dikembalikan ke kondisi awal TA 2026.');
    renderAll();
  });

  renderAll();
})();
