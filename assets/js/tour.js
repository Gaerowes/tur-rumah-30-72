/* Tur 3D interaktif Tipe 30/72.
   Mesin asli dari tur.html (Three.js r128: model, tekstur, graf jalan, peta kecil) tetap dipakai.
   Ditambahkan: mode Eksterior, transisi kamera halus, potongan bangunan, tur terpandu, layar penuh, panel info.
   Koordinat lahan: x 0..6 (kiri-kanan), y 0..12 (depan-belakang), dalam meter. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const tertanam = window.parent !== window;
  const kabari = pesan => { if (tertanam) window.parent.postMessage({ npk: pesan }, '*'); };
  const hemat = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sentuhan = matchMedia('(pointer: coarse)').matches;

  /* ---------- pemuatan ---------- */
  const kemajuan = (f, teks) => {
    $('muat-isi').style.transform = `scaleX(${f})`;
    $('muat').querySelector('[role=progressbar]').setAttribute('aria-valuenow', Math.round(f * 100));
    if (teks) $('muat-teks').textContent = teks;
  };
  const gagal = teks => {
    $('muat').hidden = false; $('muat').classList.remove('selesai'); $('muat').classList.add('gagal');
    $('muat-teks').textContent = teks; $('muat-ulang').hidden = false; kabari('siap');
  };
  const skrip = src => new Promise((ya, tidak) => {
    const s = document.createElement('script'); s.src = src; s.onload = ya; s.onerror = () => tidak(new Error(src)); document.head.appendChild(s);
  });
  const jeda = () => new Promise(r => setTimeout(r));
  $('muat-ulang').onclick = () => location.reload();

  const kembali = () => { if (tertanam) kabari('tutup'); else location.href = 'index.html#tur-3d'; };
  $('kembali').onclick = kembali;
  $('muat-batal').onclick = kembali;

  (async function () {
    try {
      kemajuan(.08, 'Memuat mesin 3D');
      await skrip('assets/vendor/three-r128.min.js');
      kemajuan(.25, 'Memuat model rumah');
      await skrip('assets/tour/model-30-72.js');
      kemajuan(.5, 'Menyusun ruangan');
      await jeda();
    } catch (e) { gagal('Berkas 3D gagal dimuat. Periksa koneksi internet Anda, lalu coba lagi.'); return; }
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: true }); }
    catch (e) { gagal('Browser ini tidak bisa menampilkan 3D karena WebGL tidak aktif. Coba Chrome, Edge, atau Safari terbaru.'); return; }
    try { await jalankan(renderer); }
    catch (e) { console.error(e); gagal('Tur 3D tidak bisa ditampilkan di perangkat ini.'); }
  })();

  async function jalankan(renderer) {
  const DATA = window.NPK_MODEL_3072;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, sentuhan ? 1.75 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; /* model statis: bayangan cukup dihitung saat bagian rumah berganti */
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const P = (x, y, z) => new THREE.Vector3(x - 3, z, 6 - y);
  let perlu = true;
  function minta() { perlu = true; }

  /* ---------- tekstur buatan ---------- */
  let benih=7;const acak=()=>(benih=(benih*16807)%2147483647)/2147483647;
  const srgb=c=>c.map(v=>Math.round(Math.pow(v,1/2.2)*255));
  function kanvas(rgb,gambar){
    const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    g.fillStyle=`rgb(${rgb})`;g.fillRect(0,0,256,256);gambar(g,rgb);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;
    t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
  }
  const geser=(rgb,f)=>`rgb(${rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*f))))})`;
  const kayu=(g,rgb)=>{for(let i=0;i<150;i++){g.strokeStyle=geser(rgb,.78+acak()*.42);g.globalAlpha=.55;g.lineWidth=.6+acak()*2.4;
    const y=acak()*256,a=acak()*5;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(80,y+a,170,y-a,256,y);g.stroke()}g.globalAlpha=1};
  const ubin=nx=>(g,rgb)=>{for(let i=0;i<500;i++){g.fillStyle=geser(rgb,.97+acak()*.05);g.fillRect(acak()*256,acak()*256,3,3)}
    g.fillStyle=geser(rgb,.76);for(let i=0;i<nx;i++){g.fillRect(i*256/nx,0,1.6,256);g.fillRect(0,i*256/nx,256,1.6)}};
  const bintik=(kuat,bercak)=>(g,rgb)=>{for(let i=0;i<bercak;i++){const x=acak()*256,y=acak()*256,r=12+acak()*46;
      const w=g.createRadialGradient(x,y,0,x,y,r);const k=geser(rgb,acak()<.5?1-kuat:1+kuat);
      w.addColorStop(0,k.replace('rgb','rgba').replace(')',',.5)'));w.addColorStop(1,k.replace('rgb','rgba').replace(')',',0)'));
      g.fillStyle=w;g.fillRect(x-r,y-r,2*r,2*r)}
    for(let i=0;i<5200;i++){g.fillStyle=geser(rgb,1-kuat+acak()*2*kuat);g.fillRect(acak()*256,acak()*256,1.6,1.6)}};
  /* [pembuat, ukuran satu petak dalam meter, serat tegak] */
  const TEKSTUR={
   Int_Kayu_Natural:[kayu,.9],Int_Kayu_Gelap:[kayu,.7,1],Pintu_Kayu:[kayu,1.2,1],Furnitur_Kayu:[kayu,.9],
   Int_Keramik_Terang:[ubin(1),.6],Lantai_KM:[ubin(2),.6],Keramik_Dinding_KM:[ubin(2),.6],
   Luar_Acian_Semen:[bintik(.13,70),2.4],Luar_Lantai_Semen:[bintik(.09,40),2],Carport_Beton:[bintik(.08,30),2],
   Rumput:[bintik(.28,60),1.1],Pagar:[bintik(.03,12),2],
   Int_Sofa_Kain:[bintik(.12,0),.35],Int_Bantal_Sofa:[bintik(.12,0),.35],Int_Jok_Abu:[bintik(.08,0),.35],Int_Pouf:[bintik(.14,0),.3]
  };

  /* lingkungan sederhana untuk pantulan logam dan cermin */
  const env=(function(){const s=new THREE.Scene();s.background=new THREE.Color(.5,.52,.54);
    const p=(c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(5,3,5),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);s.add(m)};
    p(0xffffff,0,9,0);p(0xd9d2c3,-9,1,0);p(0x6f7a80,9,0,0);p(0xeef3f8,0,2,9);p(0x8b8378,0,-9,0);
    const g=new THREE.PMREMGenerator(renderer);return g.fromScene(s,.04).texture})();


  /* ---------- model ---------- */
  const byte = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  const grup = { tetap: new THREE.Group(), tinggi: new THREE.Group(), potong: new THREE.Group(), atap: new THREE.Group() };
  Object.values(grup).forEach(g => scene.add(g));
  const bahan={};
  function material(nama){
    if(bahan[nama])return bahan[nama];
    const d=DATA.mats[nama];
    const m=new THREE.MeshStandardMaterial({roughness:Math.max(.12,d.r),metalness:d.m});
    m.color.setRGB(...d.c);
    if(DATA.imgs[nama]){const t=new THREE.TextureLoader().load('data:image/png;base64,'+DATA.imgs[nama],minta); /* tekstur tertanam di data model */
      t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;m.map=t;m.color.setRGB(1,1,1)}
    else if(TEKSTUR[nama]){m.map=kanvas(srgb(d.c),TEKSTUR[nama][0]);m.color.setRGB(1,1,1)}
    if(d.a<1){m.transparent=true;m.opacity=Math.max(.22,d.a*.8);m.depthWrite=false;m.envMap=env;m.roughness=.05}
    if(nama==='Int_Cermin'){m.envMap=env;m.metalness=.9;m.roughness=.04}
    if(d.m>.5){m.envMap=env;m.metalness=.75;m.roughness=Math.max(.2,d.r)}
    if(nama.indexOf('Daun')>=0)m.side=THREE.DoubleSide;
    return bahan[nama]=m;
  }
  const T_POTONG = 1.75, T_PENUH = 5; /* tinggi dinding terpotong pada model, dan di atas bubungan atap */
  const bidang = new THREE.Plane(new THREE.Vector3(0, -1, 0), T_PENUH);
  const jaring = [];
  let hitung = 0;
  for (const b of DATA.parts) {
    const q = new Uint16Array(byte(b.p)), n8 = new Int8Array(byte(b.n)), idx = new Uint32Array(byte(b.i)), jml = q.length / 3;
    const pos = new Float32Array(q.length), nor = new Float32Array(q.length), uv = new Float32Array(jml * 2);
    for (let i = 0; i < q.length; i++) { pos[i] = q[i] / 1000 - 10; nor[i] = n8[i] / 127; }
    if (b.t) { const t = new Int16Array(byte(b.t)); for (let i = 0; i < t.length; i++) uv[i] = t[i] / 1000; }
    else if (TEKSTUR[b.mat]) {
      const [, s, tegak] = TEKSTUR[b.mat];
      for (let i = 0; i < jml; i++) {
        const x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2], ax = Math.abs(nor[3 * i]), ay = Math.abs(nor[3 * i + 1]), az = Math.abs(nor[3 * i + 2]);
        let u, v; if (ay >= ax && ay >= az) { u = x; v = z; } else if (ax >= az) { u = z; v = y; } else { u = x; v = y; }
        if (tegak) { const k = u; u = v; v = k; }
        uv[2 * i] = u / s; uv[2 * i + 1] = v / s;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const bhn = material(b.mat); bhn.clippingPlanes = [bidang];
    const m = new THREE.Mesh(g, bhn), kaca = DATA.mats[b.mat].a < 1;
    m.castShadow = !kaca; m.receiveShadow = !kaca; grup[b.g].add(m); jaring.push(m);
    if (++hitung % 10 === 0) { kemajuan(.5 + .45 * hitung / DATA.parts.length); await jeda(); }
  }
  if (bahan.Rumput) bahan.Rumput.color.setRGB(.86, .74, .9); /* redam hijau taman agar lebih alami */
  window.NPK_MODEL_3072 = null; /* bebaskan string base64 */

  /* ---------- lingkungan: langit, tanah, jalan ---------- */
  const STUDIO = new THREE.Color(0xe9edf2), KAKI_LANGIT = new THREE.Color(0xdfe6ea);
  scene.background = STUDIO;
  scene.fog = new THREE.Fog(KAKI_LANGIT.getHex(), 40, 120);
  const kubah = (function () {
    const g = new THREE.SphereGeometry(150, 32, 48), p = g.attributes.position, w = new Float32Array(p.count * 3);
    const atas = new THREE.Color(0x6d9fd2), tengah = new THREE.Color(0xb9d2e6);
    for (let i = 0; i < p.count; i++) {
      const t = Math.max(0, p.getY(i) / 150 - .1), c = KAKI_LANGIT.clone().lerp(tengah, Math.min(1, t / .16)).lerp(atas, Math.max(0, Math.min(1, (t - .16) / .6)));
      c.convertSRGBToLinear(); /* r128 mencampur kabut setelah sRGB; samakan warna di garis cakrawala */
      w.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(w, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, transparent: true, depthWrite: false }));
    m.renderOrder = -5; scene.add(m); return m;
  })();
  const bidangTanah = (w, d, x, z, y, bahanTanah, urut) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), bahanTanah);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = urut; scene.add(m); return m;
  };
  const luarBahan = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 1, transparent: true, depthWrite: false }, o));
  const rumput = kanvas([128, 140, 104], bintik(.045, 0)); rumput.repeat.set(110, 110);
  const aspal = kanvas([146, 148, 150], bintik(.05, 0)); aspal.repeat.set(80, 2);
  const beton = kanvas([196, 196, 192], bintik(.04, 0)); beton.repeat.set(80, .3);
  const lapisLuar = [
    bidangTanah(240, 240, 0, 0, -.03, luarBahan({ map: rumput }), -4),
    bidangTanah(240, 5, 0, 9.3, -.024, luarBahan({ map: aspal }), -3),
    bidangTanah(240, .55, 0, 6.5, -.018, luarBahan({ map: beton }), -2)
  ];
  const alasStudio = bidangTanah(60, 60, 0, 0, -.034, new THREE.ShadowMaterial({ opacity: .16, transparent: true, depthWrite: false }), -4);

  /* ---------- cahaya ---------- */
  const langit = new THREE.HemisphereLight(0xffffff, 0x8f8576, .6); scene.add(langit);
  const surya = new THREE.DirectionalLight(0xfff0d8, .62); surya.position.set(-7, 10, 12.5); surya.castShadow = true;
  Object.assign(surya.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  surya.shadow.mapSize.set(sentuhan ? 1024 : 2048, sentuhan ? 1024 : 2048); surya.shadow.bias = -.0004; surya.shadow.normalBias = .025; surya.shadow.radius = 2; scene.add(surya);
  const lampu = [[1.5, 5.7], [1.5, 8.3], [4.3, 5.5], [3.7, 8.1], [5.2, 8.2]].map(([x, y]) => { const l = new THREE.PointLight(0xffe6c4, .26, 5.5, 1.4); l.position.copy(P(x, y, 2.8)); scene.add(l); return l; });

  /* ---------- titik jalan ---------- */
  const T={ /* [x, y, tinggi lantai, nama, titik pandang] */
   carport:[1.5,1.6,.04,'Carport',[2.6,5,1.4]],
   depan:[4.7,1.7,.04,'Taman depan',[3,5,1.4]],
   teras:[3.6,3.4,.04,'Teras',[3.9,6,1.2]],
   p1:[3.6,4.2,.15],
   tamu:[3.55,4.75,.15,'Ruang keluarga',[5.2,5.9,.7]],
   tengah:[3.6,6.55,.15,'Ruang tamu',[5.2,4.7,.7]],
   k2a:[3.45,6.48,.15],k2b:[2.65,6.48,.15],
   kdepan:[2.55,6.05,.15,'Kamar tidur depan',[.5,5.3,.6]],
   lorong:[3.7,7.75,.15,'Lorong',[3.6,11,1.3]],
   k1a:[3.45,7.52,.15],k1b:[2.65,7.52,.15],
   kbelakang:[2.55,7.8,.15,'Kamar tidur belakang',[.6,8.5,.6]],
   kma:[4.1,7.95,.15],kmb:[4.75,7.95,.15],
   mandi:[4.72,7.98,.15,'Kamar mandi',[5.55,8.45,.4]],
   b1:[3.6,8.7,.15],b2:[3.6,9.3,.11],b3:[3.6,10.15,.055],b4:[2.6,10.6,.055],
   dapur:[1.8,11.25,.055,'Dapur belakang',[.85,9.7,.75]],
   taman:[4.9,10.75,.04,'Taman belakang',[2,9.6,1]]
  };
  const SAMBUNG=[['carport','depan'],['carport','teras'],['depan','teras'],['teras','p1'],['p1','tamu'],['tamu','tengah'],['tengah','lorong'],
   ['tengah','k2a'],['k2a','k2b'],['k2b','kdepan'],['lorong','k1a'],['tengah','k1a'],['k1a','k1b'],['k1b','kbelakang'],
   ['lorong','kma'],['kma','kmb'],['kmb','mandi'],['lorong','b1'],['b1','b2'],['b2','b3'],['b3','b4'],['b4','dapur'],['b3','taman']];
  const tetangga={};for(const [a,b] of SAMBUNG){(tetangga[a]=tetangga[a]||[]).push(b);(tetangga[b]=tetangga[b]||[]).push(a)}
  const SEMBUNYI=['teras','tamu']; /* tetap dilewati saat berjalan, tapi bukan pilihan */
  const bernama=Object.keys(T).filter(k=>T[k][3]&&!SEMBUNYI.includes(k));
  function rute(a,b){const asal={[a]:null},antre=[a];while(antre.length){const k=antre.shift();if(k===b)break;
    for(const n of tetangga[k])if(!(n in asal)){asal[n]=k;antre.push(n)}}
    const r=[];for(let k=b;k;k=asal[k])r.unshift(k);return r}
  function dekat(a){const hasil=[],lihat=new Set([a]),antre=[...tetangga[a]];while(antre.length){const k=antre.shift();if(lihat.has(k))continue;lihat.add(k);
    if(bernama.includes(k))hasil.push(k);else antre.push(...tetangga[k])}return hasil}

  const cincin={};
  for(const k of bernama){const g=new THREE.Group();
    const a=new THREE.Mesh(new THREE.RingGeometry(.13,.18,40),new THREE.MeshBasicMaterial({color:0xe8a33d,side:THREE.DoubleSide}));
    const b=new THREE.Mesh(new THREE.CircleGeometry(.13,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.45,depthWrite:false}));
    a.rotation.x=b.rotation.x=-Math.PI/2;g.add(a,b);g.position.copy(P(T[k][0],T[k][1],T[k][2]+.018));scene.add(g);
    a.userData.titik=b.userData.titik=k;cincin[k]=g}

  /* ukuran dari denah katalog tipe 30/72 */
  const KETERANGAN = {
    carport: ['3,00 × 4,50 m', 'Lantai rabat beton finishing aci.'],
    depan: ['3,00 × 4,00 m', 'Bidang hijau di sisi pintu utama.'],
    tengah: ['3,00 × 3,50 m', 'Menyambut dari pintu utama, dengan jendela ke taman depan.'],
    kdepan: ['3,00 × 2,50 m', 'Berjendela, menghadap carport.'],
    kbelakang: ['3,00 × 2,50 m', 'Berjendela, menghadap halaman belakang.'],
    lorong: ['1,50 × 1,50 m', 'Menghubungkan ruang tamu, kamar mandi, dan pintu belakang.'],
    mandi: ['1,50 × 1,50 m', 'Lantai keramik 25×25, dinding keramik 25×40.'],
    dapur: ['Ilustrasi', 'Contoh penataan dapur di halaman belakang; tidak termasuk daftar ruang di katalog.'],
    taman: ['Lebar 6,00 m', 'Kedalaman 2,50 sampai 3,00 m di belakang rumah.']
  };
  const LUAR_RUANG = ['carport', 'depan', 'teras', 'dapur', 'taman'];

  /* ---------- keadaan ---------- */
  const PUTAR = {
    luar: { az: -.56, el: .19, fov: 30, hh: 3.5, hw: 5.3, tx: 0, ty: 1.45, tz: 0, zoom: 1 },
    tiga: { az: -.42, el: .98, fov: 32, hh: 5.5, hw: 5.4, tx: 0, ty: .2, tz: 0, zoom: 1 },
    denah: { az: 0, el: Math.PI / 2, fov: 6, hh: 6.25, hw: 3.4, tx: 0, ty: 0, tz: 0, zoom: 1 }
  };
  const BATAS = { luar: [.05, 1.25], tiga: [.45, 1.5], denah: [Math.PI / 2, Math.PI / 2] };
  const kam = new THREE.PerspectiveCamera(30, 1, .1, 400);
  let mode = 'luar', kini = 'carport', yaw = 0, pitch = 0, fov = 72, gerak = null, alih = null, tur = null;
  const orb = Object.assign({}, PUTAR.luar), tuju = Object.assign({}, PUTAR.luar);
  let studio = 0, tinggiPotong = T_PENUH, dalamnya = 0;
  const mata = k => P(T[k][0], T[k][1], T[k][2] + 1.5);
  function arah(dari, ke) { const d = ke.clone().sub(dari); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; }
  const posisi = mata(kini);
  function hadapAwal(k) { const t = T[k][4]; [yaw, pitch] = arah(mata(k), P(t[0], t[1], t[2])); }

  const lerp = (a, b, f) => a + (b - a) * f;
  const halus = f => f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
  const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
  const putarPendek = (a, b, f) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;

  function aturPotong(h) {
    const potong = h <= T_POTONG + .02, lama = grup.potong.visible;
    tinggiPotong = h; bidang.constant = potong ? T_PENUH : h;
    grup.tinggi.visible = grup.atap.visible = !potong; grup.potong.visible = potong;
    if (lama !== potong) renderer.shadowMap.needsUpdate = true;
  }
  function aturStudio(s) {
    studio = s;
    kubah.material.opacity = 1 - s; kubah.visible = s < .99;
    lapisLuar.forEach(m => { m.material.opacity = 1 - s; m.visible = s < .99; });
    alasStudio.visible = s > .01; alasStudio.material.opacity = .16 * s;
  }
  function aturDalam(d) { dalamnya = d; lampu.forEach(l => { l.intensity = lerp(.1, .3, d); }); langit.intensity = lerp(.66, .68, d); }

  /* ---------- kamera ---------- */
  let W = 1, H = 1;
  const sisi = () => ({ atas: 76, bawah: W < 720 ? 132 : 104 });
  function poseOrbit(o) {
    const s = sisi(), v = Math.tan(o.fov * Math.PI / 360), a = W / H;
    const jarak = Math.max(o.hh / (v * Math.max(.45, (H - s.atas - s.bawah) / H)), o.hw / (v * a * .96)) / o.zoom;
    const arahK = new THREE.Vector3(Math.sin(o.az) * Math.cos(o.el), Math.sin(o.el), Math.cos(o.az) * Math.cos(o.el));
    return { pos: arahK.multiplyScalar(jarak).add(new THREE.Vector3(o.tx, o.ty, o.tz)), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(-o.el, o.az, 0, 'YXZ')), fov: o.fov, jarak, geser: (s.bawah - s.atas) / 2 };
  }
  const fovJalan = () => W < H ? Math.min(95, fov * 1.18) : fov;
  const poseJalan = () => ({ pos: posisi.clone(), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), fov: fovJalan(), jarak: 0, geser: 0 });
  let poseKini = null;
  function terapkan(p) {
    poseKini = p;
    kam.aspect = W / H; kam.fov = p.fov; kam.position.copy(p.pos); kam.quaternion.copy(p.quat);
    kam.near = Math.max(.04, p.jarak * .05); kam.far = p.jarak + 320;
    scene.fog.near = p.jarak + 14; scene.fog.far = p.jarak + 62;
    if (Math.abs(p.geser) > .5) kam.setViewOffset(W, H, 0, p.geser, W, H); else kam.clearViewOffset();
    kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  }

  /* ---------- perpindahan mode ---------- */
  const nilaiMode = m => m === 'jalan' ? { s: 0, h: T_PENUH, d: 1 } : m === 'luar' ? { s: 0, h: T_PENUH, d: 0 } : { s: 1, h: T_POTONG, d: 0 };
  function mulaiAlih(lama, langkahF, selesai) {
    if (hemat) { langkahF(1); alih = null; selesai && selesai(); minta(); return; }
    alih = { t0: performance.now(), lama, langkah: langkahF, selesai }; minta();
  }
  function aturMode(m, selesai) {
    const asal = mode; mode = m; gerak = null;
    const a = { s: studio, h: tinggiPotong, d: dalamnya }, b = nilaiMode(m);
    const lingkungan = f => { aturStudio(lerp(a.s, b.s, f)); aturDalam(lerp(a.d, b.d, f)); };
    if (m === 'jalan') {
      /* dari pandangan orbit terbang ke titik berdiri; dinding menurun lalu tumbuh kembali di sekitar pengunjung */
      posisi.copy(mata(kini));
      const p0 = poseKini || poseOrbit(orb), p1 = poseJalan(), dalam = !LUAR_RUANG.includes(kini) || kini === 'dapur' || kini === 'taman';
      const kendali = dalam ? new THREE.Vector3(p1.pos.x, 7, p1.pos.z + 2.2) : p0.pos.clone().lerp(p1.pos, .6).setY(Math.max(2.4, p0.pos.y * .4));
      const jauh = p0.jarak;
      /* dari denah (fov sempit, kamera sangat jauh) mulai dari jarak yang setara secara visual */
      if (p0.fov < 20) { const skala = Math.tan(p0.fov * Math.PI / 360) / Math.tan(16 * Math.PI / 180), pusat = new THREE.Vector3(orb.tx, orb.ty, orb.tz); p0.pos = p0.pos.clone().sub(pusat).multiplyScalar(skala).add(pusat); p0.fov = 32; }
      mulaiAlih(dalam ? 2100 : 1500, f => {
        const e = halus(f), u = 1 - e;
        const pos = p0.pos.clone().multiplyScalar(u * u).add(kendali.clone().multiplyScalar(2 * u * e)).add(p1.pos.clone().multiplyScalar(e * e));
        const p = { pos, quat: p0.quat.clone().slerp(p1.quat, e), fov: lerp(p0.fov, p1.fov, e), jarak: f < 1 ? Math.min(jauh, pos.length() * .5) * (1 - e) : 0, geser: p0.geser * (1 - e) };
        terapkan(p); lingkungan(e);
        if (dalam) aturPotong(f < .3 ? lerp(a.h, T_POTONG, f / .3) : f < .8 ? T_POTONG : lerp(T_POTONG, T_PENUH, (f - .8) / .2)); else aturPotong(lerp(a.h, T_PENUH, f));
      }, () => { perbarui(); selesai && selesai(); });
    } else {
      Object.assign(tuju, PUTAR[m]);
      if (asal === 'jalan') {
        Object.assign(orb, tuju);
        const p0 = poseKini, akhir = poseOrbit(orb), sempit = akhir.fov < 20, p1 = sempit ? poseOrbit(Object.assign({}, orb, { fov: 32 })) : akhir;
        const kendali = new THREE.Vector3(p0.pos.x, 8, p0.pos.z + 2);
        mulaiAlih(1900, f => {
          const e = halus(f), u = 1 - e;
          if (f >= 1) { terapkan(poseOrbit(orb)); lingkungan(1); aturPotong(b.h); return; }
          const pos = p0.pos.clone().multiplyScalar(u * u).add(kendali.clone().multiplyScalar(2 * u * e)).add(p1.pos.clone().multiplyScalar(e * e));
          terapkan({ pos, quat: p0.quat.clone().slerp(p1.quat, e), fov: lerp(p0.fov, p1.fov, e), jarak: p1.jarak * e * e * .5, geser: p1.geser * e });
          lingkungan(e);
          aturPotong(f < .2 ? lerp(a.h, T_POTONG, f / .2) : f < .7 ? T_POTONG : lerp(T_POTONG, b.h, (f - .7) / .3));
        }, () => { perbarui(); selesai && selesai(); });
      } else {
        const dari = Object.assign({}, orb), ke = tuju;
        mulaiAlih(asal === m ? 700 : 1300, f => {
          const e = halus(f);
          for (const k in dari) orb[k] = k === 'fov' ? Math.exp(lerp(Math.log(dari.fov), Math.log(ke.fov), e)) : k === 'az' ? putarPendek(dari.az, ke.az, e) : lerp(dari[k], ke[k], e);
          terapkan(poseOrbit(orb)); lingkungan(e); aturPotong(lerp(a.h, b.h, e));
        }, () => { orb.az = ke.az; perbarui(); selesai && selesai(); });
      }
    }
    perbarui();
  }
  function masuk(k, selesai) { kini = k; fov = 72; hadapAwal(k); aturMode('jalan', selesai); gulir(k); }

  function jalan(k, selesai) {
    if (alih) return;
    if (mode !== 'jalan') { masuk(k, selesai); return; }
    if (k === kini && !gerak) { selesai && selesai(); return; }
    const r = rute(kini, k), titik = [posisi.clone(), ...r.slice(1).map(mata)];
    if (titik.length < 2) { selesai && selesai(); return; }
    const ruas = []; let total = 0; for (let i = 1; i < titik.length; i++) { const l = titik[i].distanceTo(titik[i - 1]); ruas.push(l); total += l; }
    const t = T[k][4], akhir = arah(mata(k), P(t[0], t[1], t[2]));
    kini = k; gerak = { titik, ruas, total, mulai: performance.now(), lama: hemat ? 1 : Math.max(700, total / 1.7 * 1000), akhir, selesai };
    if (hemat) [yaw, pitch] = akhir;
    perbarui(); gulir(k);
  }

  function langkah(now, dt) {
    if (alih) {
      const a = alih, f = Math.min(1, (now - a.t0) / a.lama);
      if (f >= 1) { alih = null; a.langkah(1); a.selesai && a.selesai(); } else a.langkah(Math.max(0, f));
      minta(); return;
    }
    if (gerak) {
      const g = gerak, f = Math.min(1, (now - g.mulai) / g.lama), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      let s = e * g.total, i = 0; while (i < g.ruas.length - 1 && s > g.ruas[i]) { s -= g.ruas[i]; i++; }
      posisi.lerpVectors(g.titik[i], g.titik[i + 1], Math.min(1, g.ruas[i] ? s / g.ruas[i] : 1));
      const maju = g.titik[i + 1].clone().sub(g.titik[i]), h = 1 - Math.pow(.004, dt);
      if (f < .72 && Math.hypot(maju.x, maju.z) > .05) { yaw = putarPendek(yaw, Math.atan2(-maju.x, -maju.z), h); pitch += (-.12 - pitch) * h; }
      else { const h2 = 1 - Math.pow(.0008, dt); yaw = putarPendek(yaw, g.akhir[0], h2); pitch += (g.akhir[1] - pitch) * h2; }
      if (f >= 1) { gerak = null; perbarui(); g.selesai && g.selesai(); } else petaGambar();
      minta();
    }
    if (tur && tur.lihat && !tur.jeda && !gerak) {
      tur.lihat += dt; $('pandu-garis').style.transform = `scaleX(${Math.min(1, tur.lihat / TAHAN)})`;
      if (!hemat) { if (mode === 'jalan') { yaw += dt * .28 * Math.sin(Math.min(tur.lihat, 4.2) * 1.5); petaGambar(); } else tuju.az += dt * .16; }
      minta(); if (tur.lihat > TAHAN) langkahTur(tur.i + 1);
    }
    if (mode !== 'jalan') { /* orbit mengikuti sasaran dengan redaman */
      const h = hemat ? 1 : 1 - Math.pow(.0006, dt); let beda = 0;
      for (const k of ['az', 'el', 'zoom', 'tx', 'tz']) { const d = tuju[k] - orb[k]; if (Math.abs(d) > .0004) { orb[k] += d * h; beda = 1; } }
      if (beda) minta();
    }
  }

  /* ---------- tur terpandu ---------- */
  const TAHAN = 5, URUT = ['eksterior', 'carport', 'tengah', 'kdepan', 'kbelakang', 'mandi', 'lorong', 'dapur', 'taman'];
  function langkahTur(i) {
    if (!tur) return;
    if (i >= URUT.length) { stopTur(); aturMode('luar'); return; }
    tur.i = Math.max(0, i); tur.lihat = 0; tur.jeda = false;
    const k = URUT[tur.i], [ukuran, teks] = k === 'eksterior' ? ['Lahan 6 × 12 m', 'Luas bangunan 30 m² di atas lahan 72 m².'] : KETERANGAN[k];
    $('pandu-nama').textContent = k === 'eksterior' ? 'Tampak luar' : T[k][3];
    $('pandu-ukuran').textContent = ukuran; $('pandu-teks').textContent = teks;
    $('pandu-nomor').textContent = `${tur.i + 1} dari ${URUT.length}`;
    $('pandu-garis').style.transform = 'scaleX(0)'; $('pandu-mundur').disabled = tur.i === 0;
    tombolJeda();
    const ini = tur, tiba = () => { if (tur === ini && URUT[tur.i] === k) tur.lihat = .001; };
    if (alih) { alih = null; if (mode === 'jalan') { aturPotong(T_PENUH); aturStudio(0); aturDalam(1); } }
    if (k === 'eksterior') aturMode('luar', tiba); else if (mode === 'jalan') { gerak = null; if (k === kini) masukSini(tiba); else jalan(k, tiba); } else masuk(k, tiba);
  }
  function masukSini(selesai) { hadapAwal(kini); posisi.copy(mata(kini)); aturPotong(T_PENUH); aturStudio(0); aturDalam(1); perbarui(); selesai(); }
  function tombolJeda() { const b = $('pandu-jeda'), j = !!(tur && tur.jeda); b.setAttribute('aria-label', j ? 'Lanjutkan tur' : 'Jeda tur'); b.dataset.jeda = j; }
  function mulaiTur() { bukaInfo(false); tur = { i: 0, lihat: 0, jeda: false }; document.body.classList.add('memandu'); $('terpandu').setAttribute('aria-pressed', 'true'); langkahTur(0); }
  function stopTur() { if (!tur) return; tur = null; document.body.classList.remove('memandu'); $('terpandu').setAttribute('aria-pressed', 'false'); perbarui(); }
  function jedaTur() { if (tur && !tur.jeda) { tur.jeda = true; tombolJeda(); } }
  $('terpandu').onclick = () => tur ? stopTur() : mulaiTur();
  $('pandu-jeda').onclick = () => { if (!tur) return; tur.jeda = !tur.jeda; if (!tur.jeda && !tur.lihat && !gerak && !alih) tur.lihat = .001; tombolJeda(); minta(); };
  $('pandu-maju').onclick = () => langkahTur(tur.i + 1);
  $('pandu-mundur').onclick = () => langkahTur(tur.i - 1);
  $('pandu-tutup').onclick = stopTur;

  /* ---------- antarmuka ---------- */
  const KET = {
    luar: 'Seret untuk memutar, gulir atau cubit untuk memperbesar',
    tiga: 'Tanpa atap. Ketuk ruangan untuk masuk',
    denah: 'Denah dari atas. Ketuk ruangan untuk masuk'
  };
  function perbarui() {
    document.body.dataset.mode = mode;
    for (const k of bernama) cincin[k].visible = !alih && (mode === 'tiga' || mode === 'jalan' && !(k === kini && !gerak));
    $('ket').textContent = mode === 'jalan' ? `${T[kini][3]}${KETERANGAN[kini] ? ' · ' + KETERANGAN[kini][0] : ''}` : KET[mode];
    for (const b of $('mode').children) b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    for (const b of $('ruang').children) b.setAttribute('aria-current', String(b.dataset.k === kini));
    labelUlang(); petaGambar(); minta();
  }
  function gulir(k) { const w = $('ruang'), b = w.querySelector(`[data-k="${k}"]`); if (b) w.scrollTo({ left: b.offsetLeft - w.clientWidth / 2 + b.offsetWidth / 2, behavior: hemat ? 'auto' : 'smooth' }); }
  let daftarLabel = [];
  function labelUlang() {
    const L = $('label'); L.textContent = ''; daftarLabel = [];
    if (alih) return;
    const buat = (teks, titik, aksi, kelas) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = teks; if (kelas) b.className = kelas; b.onclick = aksi; L.appendChild(b); daftarLabel.push([b, titik]); };
    if (mode === 'luar') { if (!tur) buat('Masuk ke rumah', P(3.6, 4, 1.35), () => masuk('tengah'), 'utama'); return; }
    if (tur) return;
    const ks = mode === 'jalan' ? (gerak ? [] : dekat(kini)) : bernama.filter(k => k !== 'lorong');
    for (const k of ks) {
      const t = T[k]; let titik = P(t[0], t[1], t[2] + .05);
      if (mode !== 'jalan' && PUSAT[k]) titik = P(PUSAT[k][0], PUSAT[k][1], .3);
      buat(t[3], titik, () => mode === 'jalan' ? jalan(k) : masuk(k));
    }
  }
  /* pusat ruangan untuk label dan ketukan pada model tanpa atap */
  const PUSAT = { carport: [1.5, 2.2], depan: [4.5, 2], tengah: [4.6, 5.6], kdepan: [1.5, 5.8], kbelakang: [1.5, 8.3], mandi: [5.2, 8.25], lorong: [3.7, 8.2], dapur: [1.5, 10.8], taman: [4.6, 10.6] };
  const KOTAK = { carport: [0, 3, 0, 4.5], depan: [3, 6, 0, 4], kdepan: [0, 3, 4.5, 7], kbelakang: [0, 3, 7, 9.5], mandi: [4.5, 6, 7.5, 9], lorong: [3, 4.5, 7.5, 9], tengah: [3, 6, 4, 7.5], dapur: [0, 3, 9.5, 12], taman: [3, 6, 9, 12] };
  function labelLetak() {
    for (const [b, p] of daftarLabel) {
      const v = p.clone().project(kam), ada = v.z < 1 && Math.abs(v.x) < .97 && Math.abs(v.y) < .92;
      b.style.visibility = ada ? '' : 'hidden';
      if (ada) b.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px)`;
    }
  }
  const DINDING=[[0,.15,4.425,9.575],[0,3.075,4.425,4.575],[0,3.075,6.925,7.075],[0,3.075,9.425,9.575],[2.925,3.075,3.925,9.575],
   [2.925,6,3.925,4.075],[5.85,6,3.925,9.075],[3.075,6,8.925,9.075],[4.425,4.575,7.425,9.075],[4.425,6,7.425,7.575]];
  function petaGambar() {
    const g = $('mini').getContext('2d'), s = 40, X = x => x * s, Y = y => (12 - y) * s, kotak = (a, b, c, d, w) => { g.fillStyle = w; g.fillRect(X(a), Y(d), (b - a) * s, (d - c) * s); };
    g.clearRect(0, 0, 240, 480); kotak(0, 6, 0, 12, '#b5cda0'); kotak(0, 3, 0, 4.4, '#c9ced4'); kotak(0, 3.075, 9.575, 12, '#c9ced4'); kotak(3.075, 4.2, 9.075, 10.4, '#c9ced4');
    kotak(0, 3, 4.425, 9.575, '#fff'); kotak(3, 6, 4, 9, '#fff'); kotak(4.575, 5.85, 7.575, 8.925, '#cfe3f1');
    DINDING.forEach(d => kotak(d[0], d[1], d[2], d[3], '#20242b'));
    [[3.17, 4.02, 3.9, 4.1], [3.15, 3.97, 8.9, 9.1], [2.9, 3.1, 7.12, 7.92], [2.9, 3.1, 6.08, 6.88], [4.4, 4.6, 7.6, 8.3]].forEach(d => kotak(...d, '#fff'));
    [[.65, 1.35, 9.43, 9.57], [.65, 1.35, 4.43, 4.57], [4.15, 4.85, 3.93, 4.07]].forEach(d => kotak(...d, '#7db4e6'));
    for (const k of bernama) { if (k === kini) continue; g.fillStyle = '#2465ad'; g.beginPath(); g.arc(X(T[k][0]), Y(T[k][1]), 6, 0, 7); g.fill(); }
    if (mode === 'jalan') {
      const x = X(posisi.x + 3), y = Y(6 - posisi.z), a = -Math.PI / 2 - yaw;
      g.fillStyle = 'rgba(36,101,173,.28)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 60, a - .62, a + .62); g.fill();
      g.fillStyle = '#e5202e'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
    }
  }
  $('mini').addEventListener('click', e => {
    const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 6, y = 12 - (e.clientY - r.top) / r.height * 12;
    const k = bernama.reduce((a, b) => Math.hypot(T[b][0] - x, T[b][1] - y) < Math.hypot(T[a][0] - x, T[a][1] - y) ? b : a); stopTur(); mode === 'jalan' ? jalan(k) : masuk(k);
  });

  /* ---------- kendali ---------- */
  const sentuh = new Map(); let geserTotal = 0, jarakCubit = 0;
  const layar = $('layar'), sinar = new THREE.Raycaster();
  function kena(e, ketuk) {
    if (alih || mode === 'luar') return null;
    if (mode === 'denah' || mode === 'tiga' && ketuk) { /* potong sinar dengan lantai, lalu cari ruangannya */
      sinar.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, kam);
      const h = sinar.intersectObjects(jaring.filter(m => m.parent.visible), false)[0]; if (!h) return null;
      const x = h.point.x + 3, y = 6 - h.point.z;
      return Object.keys(KOTAK).find(k => { const [a, b, c, d] = KOTAK[k]; return x >= a && x < b && y >= c && y < d; }) || null;
    }
    sinar.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, kam);
    const obj = []; for (const k of bernama) if (cincin[k].visible) obj.push(...cincin[k].children);
    const h = sinar.intersectObjects(obj, false)[0]; if (!h) return null;
    const tembok = sinar.intersectObjects(jaring.filter(m => m.parent.visible), false)[0];
    return tembok && tembok.distance < h.distance - .05 ? null : h.object.userData.titik;
  }
  function zum(f) { if (alih) return; if (mode === 'jalan') fov = jepit(fov / f, 38, 88); else tuju.zoom = jepit(tuju.zoom * f, .7, mode === 'luar' ? 2.6 : 4); minta(); }
  function putar(dx, dy) {
    if (alih) return;
    if (mode === 'jalan') { const k = fov / H * .017; yaw += dx * k; pitch = jepit(pitch + dy * k, -1.3, 1.3); petaGambar(); }
    else if (mode === 'denah') { const m = 2 * poseKini.jarak * Math.tan(orb.fov * Math.PI / 360) / H; tuju.tx = jepit(tuju.tx - dx * m, -3, 3); tuju.tz = jepit(tuju.tz - dy * m, -6, 6); }
    else { tuju.az -= dx * .006; tuju.el = jepit(tuju.el + dy * .005, ...BATAS[mode]); }
    minta();
  }
  function atur() {
    if (alih) return;
    if (mode === 'jalan') { gerak = null; posisi.copy(mata(kini)); fov = 72; hadapAwal(kini); perbarui(); } else aturMode(mode);
  }
  layar.addEventListener('pointerdown', e => { layar.setPointerCapture(e.pointerId); sentuh.set(e.pointerId, [e.clientX, e.clientY]); if (sentuh.size === 1) geserTotal = 0; jarakCubit = 0; jedaTur(); layar.classList.add('seret'); });
  let hoverT = 0;
  layar.addEventListener('pointermove', e => {
    const l = sentuh.get(e.pointerId);
    if (!l) { if (e.timeStamp - hoverT > 60) { hoverT = e.timeStamp; layar.classList.toggle('tunjuk', !!kena(e)); } return; }
    const dx = e.clientX - l[0], dy = e.clientY - l[1]; sentuh.set(e.pointerId, [e.clientX, e.clientY]); geserTotal += Math.abs(dx) + Math.abs(dy);
    if (sentuh.size === 2) { const [a, b] = [...sentuh.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (jarakCubit) zum(d / jarakCubit); jarakCubit = d; geserTotal += 10; }
    else if (!gerak) putar(dx, dy);
  });
  const lepas = e => {
    if (!sentuh.delete(e.pointerId)) return; if (!sentuh.size) layar.classList.remove('seret');
    if (e.type === 'pointerup' && !sentuh.size && geserTotal < 8) { const k = kena(e, true); if (k) { stopTur(); mode === 'jalan' ? jalan(k) : masuk(k); } }
  };
  layar.addEventListener('pointerup', lepas); layar.addEventListener('pointercancel', lepas);
  layar.addEventListener('wheel', e => { e.preventDefault(); jedaTur(); zum(Math.exp(-jepit(e.deltaY, -120, 120) * .0011)); }, { passive: false });
  layar.addEventListener('dblclick', () => zum(1.4));
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { if (!$('panel').hidden) bukaInfo(false); else if (tur) stopTur(); else if (!document.fullscreenElement && tertanam) kembali(); return; }
    if (e.target.closest && e.target.closest('#ruang,#mode')) return;
    const d = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
    if (d) { e.preventDefault(); jedaTur(); putar(...d); }
    if (e.key === '+' || e.key === '=') zum(1.15); if (e.key === '-') zum(1 / 1.15); if (e.key === '0') atur();
  });
  $('perbesar').onclick = () => zum(1.25); $('perkecil').onclick = () => zum(1 / 1.25); $('atur').onclick = atur;
  $('mode').onclick = e => { const b = e.target.closest('button'); if (!b || alih) return; stopTur(); const m = b.dataset.mode; if (m === mode) return; m === 'jalan' ? masuk(kini === 'carport' ? 'tengah' : kini) : aturMode(m); };
  for (const k of bernama) { const b = document.createElement('button'); b.type = 'button'; b.textContent = T[k][3]; b.dataset.k = k; b.onclick = () => { stopTur(); jalan(k); }; $('ruang').appendChild(b); }

  function bukaInfo(ya) { $('panel').hidden = !ya; $('info').setAttribute('aria-expanded', String(ya)); if (ya) $('panel-tutup').focus(); }
  $('info').onclick = () => bukaInfo($('panel').hidden);
  $('panel-tutup').onclick = () => { bukaInfo(false); $('info').focus(); };

  const akar = document.documentElement, bisaPenuh = document.fullscreenEnabled && akar.requestFullscreen;
  $('penuh').hidden = !bisaPenuh;
  $('penuh').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : akar.requestFullscreen().catch(() => {}); };
  document.addEventListener('fullscreenchange', () => { const p = !!document.fullscreenElement; $('penuh').setAttribute('aria-pressed', String(p)); $('penuh').setAttribute('aria-label', p ? 'Keluar dari layar penuh' : 'Layar penuh'); });

  layar.addEventListener('webglcontextlost', e => { e.preventDefault(); renderer.setAnimationLoop(null); gagal('Tampilan 3D terhenti karena memori perangkat penuh. Muat ulang untuk melanjutkan.'); });

  /* ---------- mulai ---------- */
  function ukuran() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); minta(); }
  addEventListener('resize', ukuran);
  ukuran(); aturPotong(T_PENUH); aturStudio(0); aturDalam(0); terapkan(poseOrbit(orb)); perbarui();
  renderer.shadowMap.needsUpdate = true;
  renderer.compile(scene, kam);

  const h = location.hash.slice(1);
  if (h === '3d') { Object.assign(orb, PUTAR.tiga); terapkan(poseOrbit(orb)); aturPotong(T_POTONG); aturStudio(1); aturMode('tiga'); }
  else if (h === 'denah') { Object.assign(orb, PUTAR.denah); terapkan(poseOrbit(orb)); aturPotong(T_POTONG); aturStudio(1); aturMode('denah'); }
  let mulai = h === '360' ? () => masuk('carport') : h === 'terpandu' ? mulaiTur : h.startsWith('ruang-') && bernama.includes(h.slice(6)) ? () => masuk(h.slice(6)) : null;

  let lalu = performance.now(), pertama = true;
  renderer.setAnimationLoop(now => {
    const dt = Math.min(.1, Math.max(0, (now - lalu) / 1000)); lalu = now; langkah(now, dt);
    if (!perlu) return; perlu = false;
    if (!alih) terapkan(mode === 'jalan' ? poseJalan() : poseOrbit(orb));
    renderer.render(scene, kam); labelLetak();
    if (pertama) { pertama = false; kemajuan(1, 'Selesai'); $('muat').classList.add('selesai'); document.body.classList.add('siap'); setTimeout(() => { $('muat').hidden = true; }, 600); kabari('siap'); if (mulai) setTimeout(mulai, hemat ? 0 : 500); }
  });
  window.__tur = { masuk, aturMode, jalan, mulaiTur, stopTur, orb, tuju, minta, get keadaan() { return { mode, kini, jalan: !!gerak, alih: !!alih, tur: tur && { i: tur.i, jeda: tur.jeda } }; } };
  }
})();
