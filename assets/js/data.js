/* Data resmi dari katalog v2 (harga efektif per 1 November 2026).
   Ubah harga atau angsuran di sini: kartu, tabel, simulasi, dan rincian tipe ikut berubah. */
window.NPK = window.NPK || {};
NPK.KONTAK = { wa: ['6282333377053', '6281246025566'], email: 'simandutasuryasentosa.adm@gmail.com' };
NPK.TIPE = {
  '30-60': {
    nama: '30/60', kategori: 'Subsidi', harga: 166000000, dp: 0, angsuran: { 10: 1730400, 15: 1287300, 20: 1072200 },
    bangunan: 30, tanah: 60, foto: 'tipe-30-60', denah: 'denah-30-60',
    ruang: ['1 ruang tamu', '2 kamar tidur', '1 kamar mandi', '1 taman', '1 carport'],
    sorotan: ['Bonus', 'Pagar belakang dan kanopi'],
    spek: {
      'Struktur dan pondasi': ['Pondasi batu kali', 'Struktur beton bertulang (besi 10 & 8 SNI)'],
      'Dinding dan finishing': ['Bata ringan (plester, aci)', 'Cat interior 1 lapis dasar, 3 lapis warna', 'Cat eksterior 1 lapis dasar, 3 lapis warna'],
      'Atap dan plafon': ['Atap spandek berpasir', 'Plafon gypsum 9 mm, rangka hollow (tinggi 3,3 m)'],
      'Kusen dan pintu': ['Kusen dan jendela aluminium 3″ (kaca 5 mm)', 'Pintu utama plat baja', 'Pintu kamar double plywood (finishing taco sheet)', 'Pintu kamar mandi PVC'],
      'Lantai dan sanitasi': ['Lantai utama keramik 40×40', 'Lantai dan dinding kamar mandi keramik 25×25 & 25×40', 'Closet jongkok, avoor aluminium'],
      'Utilitas dan eksterior': ['Daya listrik 900 watt', 'Air bersih sumur bor', 'Carport rabat beton (finishing aci)']
    }
  },
  '30-72': {
    nama: '30/72', kategori: 'Subsidi', harga: 166000000, dp: 0, angsuran: { 10: 1730400, 15: 1287300, 20: 1072200 },
    bangunan: 30, tanah: 72, foto: 'tipe-30-72', denah: 'denah-30-72', tur: true,
    ruang: ['1 ruang tamu', '2 kamar tidur', '1 kamar mandi', '1 taman', '1 carport'],
    sorotan: ['Promo terbatas', 'Lebihan tanah 12 m²'],
    spek: {
      'Struktur dan pondasi': ['Pondasi batu kali', 'Struktur beton bertulang (besi 10 & 8 SNI)'],
      'Dinding dan finishing': ['Bata ringan (plester, aci)', 'Cat interior 1 lapis dasar, 3 lapis warna', 'Cat eksterior 1 lapis dasar, 3 lapis warna (Weathershield/setara)'],
      'Atap dan plafon': ['Atap genteng beton flat', 'Plafon gypsum 9 mm, rangka hollow (tinggi 3,3 m)'],
      'Kusen dan pintu': ['Kusen dan jendela aluminium 3″ (kaca 5 mm)', 'Pintu utama plat baja', 'Pintu kamar double plywood (finishing taco sheet)', 'Pintu kamar mandi PVC'],
      'Lantai dan sanitasi': ['Lantai utama keramik 40×40', 'Lantai dan dinding kamar mandi keramik 25×25 & 25×40', 'Closet jongkok, avoor aluminium'],
      'Utilitas dan eksterior': ['Daya listrik 900 watt', 'Air bersih sumur bor', 'Carport rabat beton (finishing aci)']
    }
  },
  '36-72': {
    nama: '36/72', kategori: 'Komersil', gaya: 'Netherland Modern', harga: 390000000, dp: 0, angsuran: { 10: 5041900, 15: 4008200, 20: 3535000 },
    bangunan: 36, tanah: 72, foto: 'tipe-36-72', denah: 'denah-36-72',
    ruang: ['2 lantai', '1 ruang tamu', '2 kamar tidur', '1 kamar mandi', '2 halaman', '1 carport', '1 balkon', '1 dapur'],
    sorotan: ['Benefit', 'Bebas request desain bangunan, dengan syarat tidak mengubah fasad'],
    spek: null /* halaman spesifikasi 36/72 di katalog masih kosong */
  },
  '40-72': {
    nama: '40/72', kategori: 'Komersil', gaya: 'Modern Minimalis', harga: 280000000, dp: 0, angsuran: { 10: 3619900, 15: 2877700, 20: 2537900 },
    bangunan: 40, tanah: 72, foto: 'tipe-40-72', denah: 'denah-40-72',
    ruang: ['1 ruang tamu', '2 kamar tidur', '1 kamar mandi', '2 taman', '1 carport', '1 dapur'],
    sorotan: ['Benefit', 'Bebas request desain bangunan, dengan syarat tidak mengubah fasad'],
    spek: {
      'Struktur dan pondasi': ['Pondasi batu kali', 'Struktur beton bertulang (besi 10 & 8 SNI)'],
      'Dinding dan finishing': ['Bata ringan (plester, aci)', 'Cat interior 1 lapis dasar, 3 lapis warna', 'Cat eksterior 1 lapis dasar, 3 lapis warna'],
      'Atap dan plafon': ['Atap genteng beton flat', 'Plafon gypsum 9 mm, rangka hollow (tinggi 3,3 m)'],
      'Kusen dan pintu': ['Kusen dan jendela aluminium 3″ (kaca 5 mm)', 'Pintu utama kayu jati', 'Pintu kamar kayu solid', 'Pintu kamar mandi aluminium'],
      'Lantai dan sanitasi': ['Lantai utama granite tile 60×60', 'Lantai dan dinding kamar mandi keramik 25×25 & 25×40', 'Closet duduk, kitchen sink stainless'],
      'Utilitas dan eksterior': ['Daya listrik 1300 watt', 'Air bersih sumur bor', 'Carport rabat beton (finishing aci)']
    }
  }
};
