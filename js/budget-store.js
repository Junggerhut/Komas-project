(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PantauBudgetStore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEY = 'pantau_sendangmulyo_ta2026_v1';
  const VALID_STATUS = ['direncanakan', 'berjalan', 'selesai'];
  const NIK_PATTERN = /\b\d{16}\b/;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createSampleData() {
    return {
      tahun: 2026,
      kelurahan: 'Kelurahan Sendangmulyo',
      kecamatan: 'Kecamatan Tembalang, Kota Semarang',
      isSynthetic: true,
      projects: [
        {
          id: 'SM-2026-01',
          nama: 'Perbaikan penutup saluran dan drainase ruas Jl. Klipang Raya',
          bidang: 'Infrastruktur',
          wilayah: 'RW 01 dan RW 02',
          sumber: 'Musrenbangkel / APBD Kota Semarang',
          pagu: 185000000,
          realisasi: 179500000,
          progres: 100,
          status: 'selesai',
          periode: 'Februari - Mei 2026',
          catatan: 'Penggantian 24 plat penutup beton saluran air dan normalisasi sedimen untuk mengurangi genangan saat hujan deras.',
          rincianBiaya: [
            { pos: 'Pengadaan plat beton bertulang pracetak (24 unit)', nominal: 96000000 },
            { pos: 'Pekerjaan pemasangan dan perapian bibir saluran', nominal: 54500000 },
            { pos: 'Pengerukan sedimen dan angkut material', nominal: 29000000 }
          ]
        },
        {
          id: 'SM-2026-02',
          nama: 'Pemeliharaan dan renovasi atap Balai RW',
          bidang: 'Infrastruktur',
          wilayah: 'RW 04',
          sumber: 'DPA Kelurahan / APBD Kota Semarang',
          pagu: 140000000,
          realisasi: 105000000,
          progres: 75,
          status: 'berjalan',
          periode: 'Agustus - November 2026',
          catatan: 'Penggantian rangka atap baja ringan, plafon ruang pertemuan, serta pengecatan dinding luar balai warga.',
          rincianBiaya: [
            { pos: 'Material rangka baja ringan dan genteng metal', nominal: 68000000 },
            { pos: 'Upah tukang dan pekerjaan pemasangan atap', nominal: 37000000 }
          ]
        },
        {
          id: 'SM-2026-03',
          nama: 'Pembangunan talud penahan tanah kawasan perbukitan',
          bidang: 'Infrastruktur',
          wilayah: 'RW 07',
          sumber: 'Musrenbangkel / APBD Kota Semarang',
          pagu: 210000000,
          realisasi: 147000000,
          progres: 70,
          status: 'berjalan',
          periode: 'September - Desember 2026',
          catatan: 'Penguatan tebing jalan lingkungan sepanjang 45 meter sebagai langkah mitigasi longsor musim penghujan.',
          rincianBiaya: [
            { pos: 'Batu belah, pasir, dan semen konstruksi', nominal: 92000000 },
            { pos: 'Pekerjaan galian pondasi dan pasangan talud', nominal: 55000000 }
          ]
        },
        {
          id: 'SM-2026-04',
          nama: 'Pelatihan pengemasan dan pemasaran digital UMKM warga',
          bidang: 'Pemberdayaan Masyarakat',
          wilayah: 'RW 03 dan RW 06',
          sumber: 'Dana Pemberdayaan Kelurahan',
          pagu: 45000000,
          realisasi: 42800000,
          progres: 100,
          status: 'selesai',
          periode: 'April - Juni 2026',
          catatan: 'Diikuti 40 pelaku usaha kuliner dan kerajinan rumahan dengan pendampingan foto produk dan katalog daring.',
          rincianBiaya: [
            { pos: 'Honor narasumber dan modul pelatihan', nominal: 16500000 },
            { pos: 'Paket contoh kemasan ramah pangan (40 paket)', nominal: 18300000 },
            { pos: 'Sewa perlengkapan dan konsumsi peserta', nominal: 8000000 }
          ]
        },
        {
          id: 'SM-2026-05',
          nama: 'Operasional Posyandu balita, lansia, dan gerakan PSN',
          bidang: 'Kesehatan & Sosial',
          wilayah: 'Seluruh RW (RW 01 - RW 12)',
          sumber: 'DPA Kelurahan / APBD Kota Semarang',
          pagu: 64000000,
          realisasi: 51200000,
          progres: 80,
          status: 'berjalan',
          periode: 'Januari - Desember 2026',
          catatan: 'Dukungan pemberian makanan tambahan balita, pemeriksaan tekanan darah lansia, serta pemantauan jentik rutin bersama FKK.',
          rincianBiaya: [
            { pos: 'Bahan makanan tambahan (PMT) Posyandu bulanan', nominal: 31200000 },
            { pos: 'Alat ukur antropometri dan perlengkapan pemeriksaan', nominal: 12000000 },
            { pos: 'Perlengkapan kerja bakti dan sosialisasi PSN', nominal: 8000000 }
          ]
        },
        {
          id: 'SM-2026-06',
          nama: 'Dukungan kegiatan LPMK, PKK, dan pelestarian tradisi Bersih Sendang',
          bidang: 'Pemberdayaan Masyarakat',
          wilayah: 'Seluruh RW (RW 01 - RW 12)',
          sumber: 'DPA Kelurahan / APBD Kota Semarang',
          pagu: 52000000,
          realisasi: 49500000,
          progres: 100,
          status: 'selesai',
          periode: 'Maret - Oktober 2026',
          catatan: 'Fasilitasi rapat koordinasi kelembagaan warga serta dukungan penyelenggaraan tradisi tahunan Bersih Sendang.',
          rincianBiaya: [
            { pos: 'Operasional koordinasi LPMK dan TP PKK', nominal: 23500000 },
            { pos: 'Sarana pendukung kegiatan budaya Bersih Sendang', nominal: 26000000 }
          ]
        },
        {
          id: 'SM-2026-07',
          nama: 'Pengadaan gerobak pilah sampah dan bank sampah lingkungan',
          bidang: 'Lingkungan',
          wilayah: 'RW 05 dan RW 08',
          sumber: 'Musrenbangkel / APBD Kota Semarang',
          pagu: 58000000,
          realisasi: 0,
          progres: 10,
          status: 'direncanakan',
          periode: 'Rencana Triwulan IV 2026',
          catatan: 'Tahap finalisasi spesifikasi 4 unit gerobak pilah dan timbangan digital untuk bank sampah warga.',
          rincianBiaya: [
            { pos: 'Estimasi 4 unit gerobak sampah terpilah', nominal: 44000000 },
            { pos: 'Estimasi timbangan digital dan papan edukasi', nominal: 14000000 }
          ]
        }
      ],
      aspirations: [
        {
          id: 'ASP-01',
          tanggal: '2026-10-14',
          rw: 'RW 02',
          topik: 'Drainase Jl. Klipang Raya',
          pesan: 'Apakah perbaikan penutup saluran di ruas dekat kantor kelurahan sudah mencakup pengerukan lumpur di bawahnya?',
          status: 'dijawab',
          jawaban: 'Sudah tercakup dalam pos pengerukan sedimen kegiatan SM-2026-01 sebesar Rp 29.000.000 dan pekerjaan selesai pada Mei 2026.',
          tglJawab: '2026-10-16'
        },
        {
          id: 'ASP-02',
          tanggal: '2026-11-08',
          rw: 'RW 07',
          topik: 'Progres Talud Penahan Tanah',
          pesan: 'Kapan target penyelesaian talud penahan tanah RW 07 mengingat curah hujan mulai tinggi di akhir November?',
          status: 'dijawab',
          jawaban: 'Pemasangan pondasi dan pasangan batu tahap utama sudah mencapai 70% dan ditargetkan tuntas pertengahan Desember 2026.',
          tglJawab: '2026-11-10'
        },
        {
          id: 'ASP-03',
          tanggal: '2026-11-29',
          rw: 'RW 05',
          topik: 'Pengadaan Gerobak Sampah',
          pesan: 'Mohon informasi jadwal penyerahan gerobak pilah sampah untuk bank sampah RW 05 agar pengurus bisa menyiapkan tempat parkirnya.',
          status: 'menunggu',
          jawaban: '',
          tglJawab: ''
        }
      ]
    };
  }

  function createMemoryAdapter() {
    let raw = null;
    return {
      getItem: function () { return raw; },
      setItem: function (_k, val) { raw = String(val); },
      removeItem: function () { raw = null; }
    };
  }

  function createBudgetStore(storageAdapter) {
    const storage = storageAdapter || createMemoryAdapter();

    function load() {
      try {
        const saved = storage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.aspirations)) {
            return parsed;
          }
        }
      } catch (_err) {
        // Fallback to clean sample data if storage is unreadable
      }
      return createSampleData();
    }

    let state = load();

    function persist() {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_err) {
        // Ignore storage quota errors in restricted preview modes
      }
    }

    function getState() {
      return deepClone(state);
    }

    function getSummary() {
      let totalPagu = 0;
      let totalRealisasi = 0;
      const byStatus = { selesai: 0, berjalan: 0, direncanakan: 0 };
      const bidangMap = new Map();

      for (const p of state.projects) {
        totalPagu += p.pagu;
        totalRealisasi += p.realisasi;
        if (byStatus[p.status] !== undefined) byStatus[p.status] += 1;

        if (!bidangMap.has(p.bidang)) {
          bidangMap.set(p.bidang, { bidang: p.bidang, pagu: 0, realisasi: 0, jumlah: 0 });
        }
        const b = bidangMap.get(p.bidang);
        b.pagu += p.pagu;
        b.realisasi += p.realisasi;
        b.jumlah += 1;
      }

      const sisaAnggaran = Math.max(0, totalPagu - totalRealisasi);
      const persenSerapan = totalPagu > 0 ? Math.round((totalRealisasi / totalPagu) * 1000) / 10 : 0;
      const perBidang = Array.from(bidangMap.values()).sort((a, b) => b.pagu - a.pagu);
      const aspirasiMenunggu = state.aspirations.filter((a) => a.status === 'menunggu').length;

      return {
        totalPagu,
        totalRealisasi,
        sisaAnggaran,
        persenSerapan,
        jumlahKegiatan: state.projects.length,
        byStatus,
        perBidang,
        aspirasiMenunggu
      };
    }

    function filterProjects(criteria) {
      const c = criteria || {};
      const bidang = String(c.bidang || '').trim();
      const status = String(c.status || '').trim();
      const query = String(c.query || '').trim().toLowerCase();

      return deepClone(
        state.projects.filter((p) => {
          if (bidang && p.bidang !== bidang) return false;
          if (status && p.status !== status) return false;
          if (query) {
            const hay = `${p.id} ${p.nama} ${p.wilayah} ${p.bidang} ${p.sumber}`.toLowerCase();
            if (!hay.includes(query)) return false;
          }
          return true;
        })
      );
    }

    function getProjectById(id) {
      const found = state.projects.find((p) => p.id === id);
      return found ? deepClone(found) : null;
    }

    function submitAspiration(input) {
      const rw = String((input && input.rw) || '').trim();
      const topik = String((input && input.topik) || '').trim();
      const pesan = String((input && input.pesan) || '').trim();

      if (!rw || !topik || !pesan) {
        return { ok: false, error: 'Pilih wilayah RW, isi topik, dan tuliskan pertanyaan atau usulan Anda.' };
      }
      if (NIK_PATTERN.test(topik) || NIK_PATTERN.test(pesan)) {
        return {
          ok: false,
          error: 'Demi pelindungan data warga, mohon hapus angka 16 digit (NIK) sebelum mengirim aspirasi.'
        };
      }
      if (pesan.length < 10) {
        return { ok: false, error: 'Tuliskan pertanyaan atau usulan minimal 10 karakter agar mudah ditindaklanjuti.' };
      }

      const nextNum = state.aspirations.length + 1;
      const item = {
        id: `ASP-${String(nextNum).padStart(2, '0')}`,
        tanggal: '2026-12-03',
        rw,
        topik: topik.slice(0, 120),
        pesan: pesan.slice(0, 500),
        status: 'menunggu',
        jawaban: '',
        tglJawab: ''
      };
      state.aspirations.unshift(item);
      persist();
      return { ok: true, data: deepClone(item) };
    }

    function updateProject(id, patch) {
      const project = state.projects.find((p) => p.id === id);
      if (!project) return { ok: false, error: 'Kegiatan tidak ditemukan.' };

      const status = String(patch.status || project.status);
      const realisasi = Math.round(Number(patch.realisasi));
      const progres = Math.round(Number(patch.progres));
      const catatan = String(patch.catatan || '').trim();

      if (!VALID_STATUS.includes(status)) {
        return { ok: false, error: 'Status kegiatan harus Direncanakan, Berjalan, atau Selesai.' };
      }
      if (!Number.isFinite(realisasi) || realisasi < 0) {
        return { ok: false, error: 'Nominal realisasi tidak boleh negatif.' };
      }
      if (realisasi > project.pagu) {
        return { ok: false, error: 'Nominal realisasi tidak boleh melebihi pagu anggaran kegiatan.' };
      }
      if (!Number.isFinite(progres) || progres < 0 || progres > 100) {
        return { ok: false, error: 'Persentase progres harus antara 0 sampai 100.' };
      }

      project.status = status;
      project.realisasi = realisasi;
      project.progres = progres;
      if (catatan) project.catatan = catatan.slice(0, 400);
      persist();
      return { ok: true, data: deepClone(project) };
    }

    function answerAspiration(id, jawabanText) {
      const item = state.aspirations.find((a) => a.id === id);
      if (!item) return { ok: false, error: 'Aspirasi tidak ditemukan.' };

      const jawaban = String(jawabanText || '').trim();
      if (jawaban.length < 5) {
        return { ok: false, error: 'Tuliskan tanggapan kelurahan minimal 5 karakter.' };
      }

      item.jawaban = jawaban.slice(0, 500);
      item.status = 'dijawab';
      item.tglJawab = '2026-12-03';
      persist();
      return { ok: true, data: deepClone(item) };
    }

    function resetToSample() {
      state = createSampleData();
      try {
        storage.removeItem(STORAGE_KEY);
      } catch (_err) {
        // Ignore removal error
      }
      return getState();
    }

    return {
      getState,
      getSummary,
      filterProjects,
      getProjectById,
      submitAspiration,
      updateProject,
      answerAspiration,
      resetToSample
    };
  }

  return {
    STORAGE_KEY,
    createBudgetStore,
    createMemoryAdapter
  };
});
