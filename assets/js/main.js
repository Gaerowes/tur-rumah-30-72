/* Interaksi website utama. Tanpa dependensi. */
(function () {
  'use strict';
  const $ = (s, a) => (a || document).querySelector(s), $$ = (s, a) => [...(a || document).querySelectorAll(s)];
  const NPK = window.NPK, TIPE = NPK.TIPE;
  const hemat = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  const wa = (teks, i) => `https://wa.me/${NPK.KONTAK.wa[i || 0]}?text=${encodeURIComponent(teks)}`;

  /* angka dari data.js */
  $$('[data-harga]').forEach(e => { e.textContent = rp(TIPE[e.dataset.harga].harga); });
  $$('[data-angsuran]').forEach(e => { const [t, th] = e.dataset.angsuran.split(':'); e.textContent = rp(TIPE[t].angsuran[th]); });

  /* ---------- navigasi ---------- */
  const nav = $('.nav'), menu = $('#menu'), burger = $('.nav__burger');
  const bukaMenu = ya => { nav.classList.toggle('nav--buka', ya); burger.setAttribute('aria-expanded', String(ya)); burger.setAttribute('aria-label', ya ? 'Tutup menu' : 'Buka menu'); document.documentElement.classList.toggle('kunci', ya); };
  burger.onclick = () => bukaMenu(!nav.classList.contains('nav--buka'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) bukaMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('nav--buka')) { bukaMenu(false); burger.focus(); } });
  matchMedia('(min-width: 1081px)').addEventListener('change', () => bukaMenu(false));
  const cekNav = () => nav.classList.toggle('nav--padat', scrollY > 40);
  addEventListener('scroll', cekNav, { passive: true }); cekNav();
  const tautan = new Map($$('#menu a[href^="#"]').map(a => [a.hash.slice(1), a]));
  const mata = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const a = tautan.get(e.target.dataset.nav || e.target.id); if (!a) return;
    tautan.forEach(x => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach(s => mata.observe(s));

  /* ---------- kemunculan saat digulir ---------- */
  const muncul = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('tampak'); muncul.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.m, .m-foto').forEach(e => muncul.observe(e));

  /* ---------- denah dan siteplan ---------- */
  const denah = $('#denah-zum'); NPK.zum(denah, { penuh: () => NPK.lightbox({ src: 'assets/img/denah-30-72.webp', judul: 'Denah tipe 30/72' }) });
  const situs = $('#siteplan-zum'); NPK.zum(situs, { penuh: () => NPK.lightbox({ src: 'assets/img/siteplan.webp', judul: 'Siteplan New Puri Kencana Regency' }) });

  const ruang = $$('.ruang'), area = $$('.area');
  const soroti = k => { ruang.forEach(r => r.classList.toggle('aktif', r.dataset.ruang === k)); area.forEach(a => a.classList.toggle('aktif', a.dataset.ruang === k)); };
  ruang.concat(area).forEach(e => { e.addEventListener('pointerenter', () => soroti(e.dataset.ruang)); e.addEventListener('pointerleave', () => soroti(null)); e.addEventListener('focusin', () => soroti(e.dataset.ruang)); e.addEventListener('focusout', () => soroti(null)); });
  $('#label-denah').onchange = e => denah.classList.toggle('tanpa-label', !e.target.checked);

  const legenda = $$('[data-sorot]'), selubung = $('#siteplan-sorot');
  legenda.forEach(b => b.onclick = () => {
    const nyala = b.getAttribute('aria-pressed') !== 'true';
    legenda.forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', String(nyala));
    if (nyala) { selubung.onload = () => selubung.classList.add('nyala'); selubung.src = `assets/img/siteplan-${b.dataset.sorot}.webp`; if (selubung.complete) selubung.classList.add('nyala'); }
    else selubung.classList.remove('nyala');
  });

  /* ---------- tabel perbandingan: dua kolom di layar kecil ---------- */
  const banding = $('.banding'), pilihTipe = $$('[data-banding]'), kecil = matchMedia('(max-width: 760px)'), URUT = ['30-60', '30-72', '36-72', '40-72'];
  $$('tr:not(.banding__grup)', banding).forEach(tr => {
    /* kolom 36/72 digabung per kelompok, jadi baris lanjutannya hanya punya tiga sel */
    const sel = [...tr.children].slice(1), kunci = sel.length === 4 ? URUT : URUT.filter(k => k !== '36-72');
    sel.forEach((c, i) => { c.dataset.k = kunci[i]; });
  });
  const aturBanding = () => {
    banding.classList.toggle('banding--dua', kecil.matches);
    const tampil = pilihTipe.map(x => x.value);
    $$('[data-k]', banding).forEach(c => c.toggleAttribute('data-sembunyi', !tampil.includes(c.dataset.k)));
    $$('.banding__grup th', banding).forEach(c => { c.colSpan = kecil.matches ? 3 : 5; });
  };
  let pasangan = pilihTipe.map(x => x.value);
  pilihTipe.forEach((x, i) => x.addEventListener('change', () => {
    if (pilihTipe[1 - i].value === x.value) pilihTipe[1 - i].value = pasangan[i]; /* memilih tipe yang sama berarti menukar */
    pasangan = pilihTipe.map(y => y.value); aturBanding();
  }));
  kecil.addEventListener('change', aturBanding); aturBanding();

  /* ---------- simulasi angsuran ---------- */
  const sim = $('#simulasi');
  const hitung = () => {
    const f = new FormData(sim), k = f.get('tipe'), th = f.get('tenor'), t = TIPE[k], a = t.angsuran[th];
    $('#sim-hasil').textContent = rp(a); $('#sim-harga').textContent = rp(t.harga); $('#sim-dp').textContent = t.dp ? rp(t.dp) : 'Rp0'; $('#sim-kategori').textContent = t.kategori;
    $('#sim-wa').href = wa(`Halo, saya tertarik dengan rumah tipe ${t.nama} di New Puri Kencana Regency. Harga ${rp(t.harga)}, simulasi angsuran ${th} tahun ${rp(a)} per bulan. Mohon info lebih lanjut.`);
  };
  sim.addEventListener('change', hitung); hitung();

  /* ---------- jadwal survei ---------- */
  const survei = $('#survei'), tgl = survei.elements.tanggal, kini = new Date();
  tgl.min = `${kini.getFullYear()}-${String(kini.getMonth() + 1).padStart(2, '0')}-${String(kini.getDate()).padStart(2, '0')}`;
  survei.onsubmit = e => {
    e.preventDefault(); const f = new FormData(survei);
    const hari = new Date(f.get('tanggal') + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    window.open(wa(`Halo, saya ${f.get('nama').trim()}. Saya ingin survei New Puri Kencana Regency pada ${hari}. Tipe yang diminati: ${f.get('tipe')}.`), '_blank', 'noopener');
  };

  /* ---------- rincian tipe ---------- */
  const dlg = $('#rincian');
  const isi = (k) => {
    const t = TIPE[k], d = [];
    d.push(`<div class="rinci__foto"><img src="assets/img/${t.foto}.webp" alt="Ilustrasi tampak depan tipe ${t.nama}"><span class="plat">${t.nama}</span></div>`);
    d.push(`<div class="rinci__isi"><div class="rinci__kepala"><div><p class="kategori">${t.kategori}${t.gaya ? ' · ' + t.gaya : ''}</p><h2 id="rincian-judul">Tipe ${t.nama}</h2></div><p class="harga">${rp(t.harga)}</p></div>`);
    d.push(`<dl class="ukuran"><div><dt>Luas bangunan</dt><dd>${t.bangunan} m²</dd></div><div><dt>Luas tanah</dt><dd>${t.tanah} m²</dd></div><div><dt>Angsuran mulai</dt><dd>${rp(t.angsuran[20])}<small> /bulan, 20 tahun</small></dd></div></dl>`);
    d.push(`<div class="rinci__dua"><div><h3>Ruang</h3><ul>${t.ruang.map(r => `<li>${r}</li>`).join('')}</ul><p class="promo-kecil"><b>${t.sorotan[0]}</b> ${t.sorotan[1]}</p></div>`);
    d.push(`<div><h3>Denah</h3><button type="button" class="rinci__denah" data-perbesar="assets/img/${t.denah}.webp" data-judul="Denah tipe ${t.nama}"><img src="assets/img/${t.denah}.webp" alt="Denah tipe ${t.nama}"><span>Perbesar denah</span></button></div></div>`);
    d.push('<h3>Spesifikasi</h3>');
    d.push(t.spek ? `<div class="spek">${Object.entries(t.spek).map(([j, l]) => `<div><h4>${j}</h4><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>` : '<p class="redup">Spesifikasi bahan untuk tipe ini belum tercantum di katalog. Marketing kami bisa menjelaskannya.</p>');
    d.push(`<div class="aksi">${t.tur ? '<a class="btn btn--biru" href="tur.html" data-tur="">Jelajahi rumah 3D</a>' : ''}<a class="btn ${t.tur ? 'btn--garis' : 'btn--biru'}" target="_blank" rel="noopener" href="${wa(`Halo, saya ingin bertanya tentang rumah tipe ${t.nama} di New Puri Kencana Regency.`)}">Tanya lewat WhatsApp</a></div></div>`);
    $('.rinci__badan', dlg).innerHTML = d.join('');
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tipe]'); if (b) { e.preventDefault(); isi(b.dataset.tipe); dlg.showModal(); dlg.scrollTop = 0; $('.rinci__badan', dlg).scrollTop = 0; }
  });
  $('.rinci__tutup', dlg).onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* ---------- tur 3D di dalam website ----------
     tur.html dibuka dalam lapisan layar penuh. Tanpa JavaScript, tautannya tetap membuka tur.html biasa. */
  let lapis = null, asal = null;
  function bukaTur(mulai, pemicu) {
    if (lapis) return;
    if (dlg.open) dlg.close();
    asal = pemicu;
    lapis = document.createElement('div'); lapis.className = 'lapis'; lapis.setAttribute('role', 'dialog'); lapis.setAttribute('aria-modal', 'true'); lapis.setAttribute('aria-label', 'Tur 3D rumah tipe 30/72');
    const poster = $('.tiga__poster'), r = poster.getBoundingClientRect(), tampak = r.bottom > 80 && r.top < innerHeight - 80;
    const foto = new Image(); foto.src = 'assets/img/tur-poster.webp'; foto.alt = ''; foto.className = 'lapis__foto'; lapis.appendChild(foto);
    const f = document.createElement('iframe'); f.title = 'Tur 3D rumah tipe 30/72'; f.allow = 'fullscreen'; f.allowFullscreen = true; f.src = 'tur.html' + (mulai ? '#' + mulai : ''); lapis.appendChild(f);
    document.body.appendChild(lapis); document.documentElement.classList.add('kunci'); $$('body > :not(.lapis)').forEach(x => { x.inert = true; });
    if (!hemat) {
      const dari = tampak ? `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)` : 'inset(48% 0 48% 0)';
      lapis.animate([{ clipPath: dari }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 850, easing: 'cubic-bezier(.7,0,.2,1)' });
    }
    f.onload = () => { lapis && lapis.classList.add('lapis--siap'); f.contentWindow && f.contentWindow.focus(); };
    history.pushState({ tur: 1 }, '', '#tur-3d');
  }
  function tutupTur() {
    if (!lapis) return; const l = lapis; lapis = null;
    document.documentElement.classList.remove('kunci'); $$('body > :not(.lapis)').forEach(x => { x.inert = false; });
    const buang = () => l.remove(); /* melepas iframe sekaligus membebaskan memori WebGL */
    if (hemat) buang(); else { l.style.pointerEvents = 'none'; l.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.02)' }], { duration: 420, easing: 'ease' }).onfinish = buang; l.style.opacity = 0; }
    if (asal && asal.isConnected) asal.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-tur]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); bukaTur(a.dataset.tur, a);
  });
  addEventListener('popstate', () => { if (lapis) tutupTur(); });
  addEventListener('message', e => { const f = lapis && $('iframe', lapis); if (f && e.source === f.contentWindow && e.data && e.data.npk === 'tutup') history.back(); });

  /* ambil berkas 3D lebih awal hanya jika pengunjung mendekati bagian tur */
  const hematData = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (!hematData && location.protocol !== 'file:') new IntersectionObserver((es, o) => {
    if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    ['assets/vendor/three-r128.min.js', 'assets/tour/model-30-72.js'].forEach(h => { const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = h; document.head.appendChild(l); });
  }, { rootMargin: '200px' }).observe($('#tur-3d'));
})();
