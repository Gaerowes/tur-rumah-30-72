/* Penampil zoom/geser untuk denah dan siteplan, plus lightbox layar penuh. */
(function () {
  'use strict';
  const NPK = window.NPK = window.NPK || {};
  const IKON = { in: 'M12 5v14M5 12h14', out: 'M5 12h14', reset: 'M4 4v6h6M4.6 15a8 8 0 1 0 1-8.6L4 10', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5' };
  const svg = n => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;

  NPK.zum = function (akar, opsi) {
    opsi = opsi || {};
    const bidang = akar.querySelector('.zum__bidang'), titik = new Map(), maks = 5;
    let s = 1, x = 0, y = 0, cubit = 0, gerak = 0;
    const alat = document.createElement('div'); alat.className = 'zum__alat';
    const tombol = (n, label, f) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = svg(n); b.onclick = f; alat.appendChild(b); return b; };
    const min = tombol('out', 'Perkecil', () => ke(s / 1.5)), plus = tombol('in', 'Perbesar', () => ke(s * 1.5)), ulang = tombol('reset', 'Kembalikan ukuran', () => ke(1));
    if (opsi.penuh) tombol('full', 'Buka layar penuh', opsi.penuh);
    akar.appendChild(alat);
    function pasang(halus) {
      const w = akar.clientWidth, h = akar.clientHeight, W = bidang.offsetWidth * s, H = bidang.offsetHeight * s;
      x = W <= w ? (w - W) / 2 : Math.min(0, Math.max(w - W, x)); y = H <= h ? (s === 1 ? 0 : (h - H) / 2) : Math.min(0, Math.max(h - H, y));
      bidang.style.transition = halus ? 'transform .35s cubic-bezier(.2,.7,.2,1)' : 'none';
      bidang.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      akar.dataset.besar = s > 1.01; min.disabled = ulang.disabled = s <= 1.01; plus.disabled = s >= maks - .01;
    }
    function ke(baru, px, py, halus) {
      const r = akar.getBoundingClientRect(); if (px == null) { px = r.width / 2; py = r.height / 2; }
      baru = Math.min(maks, Math.max(1, baru)); x = px - (px - x) * baru / s; y = py - (py - y) * baru / s; s = baru; pasang(halus !== false);
    }
    const lokal = e => { const r = akar.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    bidang.addEventListener('pointerdown', e => { if (!titik.size) gerak = 0; titik.set(e.pointerId, lokal(e)); cubit = 0; });
    bidang.addEventListener('pointermove', e => {
      const l = titik.get(e.pointerId); if (!l) return; const n = lokal(e); titik.set(e.pointerId, n); gerak += Math.abs(n[0] - l[0]) + Math.abs(n[1] - l[1]);
      /* tangkap pointer baru setelah benar-benar menyeret, supaya klik pada tautan ruangan tetap jalan */
      if (gerak > 6 && (s > 1 || titik.size > 1) && !bidang.hasPointerCapture(e.pointerId)) { bidang.setPointerCapture(e.pointerId); akar.dataset.geser = true; }
      if (titik.size === 2) { const [a, b] = [...titik.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cubit) ke(s * d / cubit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, false); cubit = d; }
      else if (s > 1) { x += n[0] - l[0]; y += n[1] - l[1]; pasang(false); }
    });
    const lepas = e => { titik.delete(e.pointerId); cubit = 0; if (!titik.size) akar.dataset.geser = false; };
    bidang.addEventListener('pointerup', lepas); bidang.addEventListener('pointercancel', lepas); bidang.addEventListener('pointerleave', e => { if (!bidang.hasPointerCapture(e.pointerId)) lepas(e); });
    bidang.addEventListener('click', e => { if (gerak > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    bidang.addEventListener('dragstart', e => e.preventDefault());
    bidang.addEventListener('dblclick', e => { const [a, b] = lokal(e); ke(s > 1.01 ? 1 : 2.4, a, b); });
    akar.addEventListener('wheel', e => { if (!opsi.roda && !e.ctrlKey) return; /* roda biasa tetap menggulir halaman */ e.preventDefault(); const [a, b] = lokal(e); ke(s * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .002), a, b, false); }, { passive: false });
    new ResizeObserver(() => pasang(false)).observe(akar);
    pasang(false);
    return { ke };
  };

  let lb;
  NPK.lightbox = function (o) {
    if (!lb) {
      lb = document.createElement('dialog'); lb.className = 'lb';
      lb.innerHTML = '<div class="lb__kepala"><span></span><button type="button" class="bulat" aria-label="Tutup"><svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="zum"><div class="zum__bidang"><img alt=""></div></div>';
      document.body.appendChild(lb);
      lb.querySelector('button').onclick = () => lb.close();
      lb.zum = NPK.zum(lb.querySelector('.zum'), { roda: true });
    }
    const i = lb.querySelector('img'); i.src = o.src; i.alt = o.alt || ''; lb.querySelector('span').textContent = o.judul || '';
    lb.setAttribute('aria-label', o.judul || 'Gambar'); lb.showModal(); lb.zum.ke(1, null, null, false);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-perbesar]'); if (!b) return;
    e.preventDefault(); NPK.lightbox({ src: b.dataset.perbesar, judul: b.dataset.judul, alt: b.dataset.judul });
  });
})();
