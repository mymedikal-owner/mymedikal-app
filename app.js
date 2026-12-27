 
(function () {
  'use strict';

   
  function h(etiket, ozellik, cocuklar) {
    var e = document.createElement(etiket);
    if (ozellik) for (var k in ozellik) {
      var v = ozellik[k];
      if (v == null || v === false) continue;
      if (k === 'sinif') e.className = v;
      else if (k === 'metin') e.textContent = v;
      else if (k.indexOf('on') === 0) { if (typeof v === 'function') e.addEventListener(k.slice(2), v); }   
      else if ((k === 'href' || k === 'src' || k === 'xlink:href') && /^\s*(javascript|data|vbscript):/i.test(String(v))) continue;   
      else e.setAttribute(k, v === true ? '' : v);
    }
    (cocuklar || []).forEach(function (c) {
      if (c == null || c === false) return;
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return e;
  }
  function svg(etiket, ozellik, cocuklar) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', etiket);
    for (var k in (ozellik || {})) if (ozellik[k] != null) e.setAttribute(k, ozellik[k]);
    (cocuklar || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var LOC = window.MM_LOC || 'tr-TR';   
  var sayiBicim = new Intl.NumberFormat(LOC);
  function sayi(n, ondalik) {
    if (n == null || isNaN(n)) return null;
    return ondalik ? new Intl.NumberFormat(LOC, { maximumFractionDigits: ondalik }).format(n) : sayiBicim.format(n);
  }
  var saatBicim = new Intl.DateTimeFormat(LOC, { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  function saat(d) { return d ? saatBicim.format(d) : '—'; }
  function yasMetin(dk) {
    if (dk == null) return 'bilinmiyor';
    if (dk < 1) return 'az önce';
    if (dk < 60) return Math.round(dk) + ' dk önce';
    if (dk < 1440) { var s = Math.floor(dk / 60), m = Math.round(dk % 60); return s + ' sa' + (m ? ' ' + m + ' dk' : '') + ' önce'; }
    return Math.floor(dk / 1440) + ' gün önce';
  }
  function yasDk(iso) { var t = Date.parse(iso); return isNaN(t) ? null : (Date.now() - t) / 60000; }

   
  function tazelikSatiri(asofIso, kaynakAdi) {
    var dk = yasDk(asofIso), eski = dk == null || dk > (window.MM_AYAR.eskiDk || 15);
    var kutu = h('div', { sinif: 'tazelik' });
    kutu.appendChild(h('span', { sinif: 'nokta ' + (eski ? 'sari' : 'yesil'), 'aria-hidden': 'true' }));
    kutu.appendChild(h('span', { metin: yasMetin(dk) + ' güncellendi' + (asofIso ? ' (' + saat(new Date(asofIso)) + ' TR)' : '') }));
    kutu.appendChild(h('span', { sinif: 'kaynak-etiket', metin: kaynakAdi === 'graph' ? 'OneDrive' : 'yerel kopya' }));
    var bant = eski ? h('div', { sinif: 'bant sari', role: 'status' }, [
      h('strong', { metin: 'Veri eski' }),
      ' — son güncelleme ' + yasMetin(dk) + '. Gösterilen değerler güncel olmayabilir.'
    ]) : null;
    return { satir: kutu, bant: bant, eski: eski, dk: dk };
  }

  window.MM = Object.assign(window.MM || {}, { h: h, svg: svg, sayi: sayi, saat: saat, yasMetin: yasMetin, yasDk: yasDk, tazelikSatiri: tazelikSatiri, moduller: {} });
   
  window.MM.mesaj = Object.assign(window.MM.mesaj || {}, { hesap: function () { var a = window.MM_AYAR || {}; return { oid: String(a.girisOid || ''), ad: String(a.girisAd || '') }; } });
  function mesajAcik() { var m = (window.MM_AYAR || {}).mesaj || {}; var cap = window.Capacitor; if (!((cap && cap.isNativePlatform && cap.isNativePlatform()) || window.MM_WEB === true)) return false; return !!(String(m.url || '').trim() && String(m.apiKapsam || '').trim()); }   

   
  var IKON = {
    ana: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    makineler: 'M3 20V9l6 4V9l6 4V5h3v15zM6 17h2M11 17h2M16 17h2',
    eldiven: 'M8 21c-2-2-3-4-3-7V7a1.5 1.5 0 013 0v4V4a1.5 1.5 0 013 0v7V3.5a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v9c0 3-2 6-5 6z',
    stok: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
    ik: 'M16 11a3 3 0 100-6 3 3 0 000 6zM8 12a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5',
    onay: 'M5 12l4.5 4.5L19 7',
    asistan: 'M4 5h16v11H9l-5 4zM8 10h8',
    toplanti: 'M3 7h12v10H3zM15 10.5l6-3.5v10l-6-3.5',
    mesaj: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
    gizlilik: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
    erisim: 'M8 11V8a4 4 0 018 0v3M6 11h12v9H6zM12 15v2',
    siparis: 'M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10',
    finans: 'M4 19V5M4 19h16M8 15v-4M12 15V8M16 15v-6',
    muhasebe: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12M9 8h6M9 12h6',
    kalite: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
    isg: 'M12 3l9 16H3zM12 10v4M12 17h.01',
    sikayet: 'M4 5h16v11H9l-5 4zM12 8v4M12 14h.01',
    dmo: 'M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h6',
    nakliye: 'M2 6h11v10H2zM13 9h4l3 3v4h-7zM6 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
    'dmo-nakliyat': 'M2 6h11v10H2zM13 9h4l3 3v4h-7zM6 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM5 10h5M5 13h3',
    'nakliye-yukle': 'M12 16V5M7 10l5-5 5 5M5 20h14',
    sterilizasyon: 'M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4a2 2 0 001.8-3l-5-9V3M8 15h8',
    'uretim-plan': 'M4 20V9M10 20V4M16 20v-8M22 20H2M3 5h4M9 2h4',
    ges: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4M12 16a4 4 0 100-8 4 4 0 000 8z',
    ihale: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h5',
    'kalite-yukle': 'M12 8v5M12 16.5h.01M10.3 3.9L2.6 17a2 2 0 001.7 3h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
    yonetim: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
    diger: 'M5 12h.01M12 12h.01M19 12h.01'
  };
  var MODULLER_TUM = [
    { id: 'ana', ad: 'Ana sayfa', aktif: true },
    { id: 'makineler', ad: 'Makineler', aktif: true },
    { id: 'eldiven', ad: 'Eldiven', aktif: true },
    { id: 'siparis', ad: 'Siparişler', aktif: true },
    { id: 'dmo', ad: 'DMO', aktif: true },
    { id: 'dmo-nakliyat', ad: 'DMO Nakliyat', kisa: 'DMO Nak.', aktif: true, menuAlt: 'nakliye' },   
    { id: 'stok', ad: 'Stok', aktif: true },
    { id: 'sikayet', ad: 'Şikâyetler', aktif: true },
    { id: 'kalite', ad: 'Kalite', aktif: true },
    { id: 'isg', ad: 'İSG', aktif: true },
    { id: 'nakliye', ad: 'Nakliye', aktif: true },
    { id: 'sterilizasyon', ad: 'Sterilizasyon', kisaYg: 'Steril.', aktif: true },
    { id: 'uretim-plan', ad: 'Üretim Planı', kisa: 'Plan', kisaYg: 'Plan', aktif: true, veriDosyasi: 'uretim-plan' },   
    { id: 'ges', ad: 'GES', aktif: true, veriDosyasi: 'ozet' },   
    { id: 'ihale', ad: 'İhaleler', aktif: true },
    { id: 'kalite-yukle', ad: 'Kalite bildir', aktif: true, menuAlt: 'kalite' },   
    { id: 'nakliye-yukle', ad: 'Yükleme', aktif: true, nakliyeci: true },
    { id: 'erisim-yok', ad: 'Erişim', aktif: true, erisimYok: true },   
    { id: 'ik', ad: 'İK', aktif: true, onizleme: true },
    { id: 'onay', ad: 'Onaylar', aktif: true, onizleme: true },
    { id: 'asistan', ad: 'Asistan', aktif: true },   
    { id: 'toplanti', ad: 'Mumu Meet', kisaYg: 'Meet', aktif: true },   
    { id: 'mesaj', ad: 'Mumu Talk', aktif: true, mesaj: true },   
    { id: 'yonetim', ad: 'Yönetim', aktif: true },
    { id: 'finans', ad: 'Finans', aktif: true },
    { id: 'muhasebe', ad: 'Muhasebe', aktif: true },
    { id: 'gizlilik', ad: 'Gizlilik', aktif: true, gizlilik: true }   
  ];
  function rolAl() {
    
    
    
    if (window.MMVeri && window.MMVeri.demo()) return 'yonetim';   
    if (window.MMVeri && window.MMVeri.mod() === 'graph') return window.MM_AYAR.girisRol || 'calisan';
    var q = new URLSearchParams(location.search).get('rol');
    return q || window.MM_AYAR.rol || 'yonetim';
  }
  


  var ACIK = null;
  function acikListe(l) { return Array.isArray(l) ? l.filter(function (x) { return typeof x === 'string'; }) : null; }
  ACIK = acikListe(window.MM_AYAR.acikModuller);
  var VARSAYILAN_ACIK = ACIK ? ACIK.slice() : null;   
   
  var BAYRAK_BEKLE = !!(window.MMVeri && window.MMVeri.mod() === 'graph' && !window.MMVeri.demo());
  if (BAYRAK_BEKLE) ACIK = [];
  function modAcik(id) { return id === 'ana' || id === 'nakliye-yukle' || id === 'erisim-yok' || id === 'gizlilik' || !ACIK || ACIK.indexOf(id) >= 0; }
  var onizQ = new URLSearchParams(location.search).get('moduller');
  var ONIZ = (onizQ && window.MMVeri && window.MMVeri.mod() === 'yerel') ? onizQ.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : null;   
  if (ONIZ) ACIK = ONIZ;
  window.MM.acik = modAcik;
  var ilkOkuma = true, KAPALI = [];
  


  var istekNo = 0, sonOku = null, gorunumNo = 0, listeNo = 0, gorunumYaz = window.MM.gorunumUzak;
  window.MM.bayrakSira = function () { return ++istekNo; };
  window.MM.gorunumSirali = function (no, eski) { if (no < gorunumNo || !gorunumYaz) return; gorunumNo = no; gorunumYaz(eski); };
  if (gorunumYaz) window.MM.gorunumUzak = function (eski) { window.MM.gorunumSirali(++istekNo, eski); };
  function bayrakOku() {
    if (ONIZ || !window.MMVeri || window.MMVeri.kisitli()) return Promise.resolve();   
    var ZAMAN = {}, ham = window.MMVeri.oku('ayar', 'moduller', 'ayar');
    if (!sonOku || sonOku.p !== ham) sonOku = { p: ham, no: ++istekNo };   
    var no = sonOku.no;
    var zaman = new Promise(function (c) { setTimeout(function () { c(ZAMAN); }, 3000); });
    var oku = ham.then(function (r) { var o = r && r.veri; return o && typeof o === 'object' && !Array.isArray(o) ? o : null; }).catch(function () { return null; });
    var gec = Promise.race([oku, zaman]).then(function (v) {
      if (v === ZAMAN) { oku.then(function (gv) { if (gv) return uygula(gv); }); return uygula(null, true); }   
      return uygula(v);
    });
    return gec;
    function uygula(v, zamanAsimi) {
      if (v) window.MM.gorunumSirali(no, v.eski_gorunum === true);   
      if (no < listeNo) return;   
      if (v) listeNo = no;
      var hamKapali = v ? v.kapali : undefined, metinler = acikListe(hamKapali) || [];
      var bozuk = !v || (hamKapali !== undefined && (!Array.isArray(hamKapali) || metinler.length !== hamKapali.length));   
      var kl = bozuk ? KAPALI.concat(metinler.filter(function (x) { return KAPALI.indexOf(x) < 0; })) : metinler, l = v && acikListe(v.acik), ilk = ilkOkuma; ilkOkuma = false;
      var varsayilanaDon = false;
      var bekliyordu = BAYRAK_BEKLE;
      if (BAYRAK_BEKLE && !zamanAsimi) {   
        if (l) BAYRAK_BEKLE = false;
        else if (typeof window.MMVeri.tokenSaglayici === 'function') { BAYRAK_BEKLE = false; if (VARSAYILAN_ACIK) { ACIK = VARSAYILAN_ACIK.slice(); varsayilanaDon = true; } }   
      }
      var pEski = window.MM.talimatPosta || '', tp = v ? v.talimat_posta : null, pYeni = tp == null ? (bozuk ? pEski : '') : (typeof tp !== 'string' ? pEski : (!tp.trim() ? '' : (/^[^@\s]{1,64}@(?=.{3,80}$)([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(tp.trim()) ? tp.trim() : pEski)));   
      window.MM.talimatPosta = pYeni;
      var kapaliDegisti = JSON.stringify(kl) !== JSON.stringify(KAPALI); KAPALI = kl;   
      if ((!l || JSON.stringify(l) === JSON.stringify(ACIK)) && !kapaliDegisti && pEski === pYeni && !varsayilanaDon && !(bekliyordu && !BAYRAK_BEKLE)) return;
      if (l) ACIK = l;
      if (kurulu) { filtrele(); menuKur(); }
      if (window.MM.ozet && window.MM.ozet.sifirla) window.MM.ozet.sifirla();   
      if (!ilk) { git(); if (window.MM.bildirimTazele) window.MM.bildirimTazele(); }   
    }
  }
  var BOS = [];   
  function bosYokla() {
    var V = window.MMVeri; if (!V || V.demo() || V.kisitli()) return;
    MODULLER_TUM.forEach(function (m) {
      if (!m.veriDosyasi || BOS.indexOf(m.id) >= 0 || !modAcik(m.id)) return;
      V.oku(m.id, m.veriDosyasi).then(function () { }, function (e) {
        if (!e || e.kod !== 'bulunamadi' || BOS.indexOf(m.id) >= 0) return;
        BOS.push(m.id);
        if (kurulu) { filtrele(); menuKur(); }
      });
    });
  }
   
  window.MM.yetkiBekliyor = function () { var V = window.MMVeri; return !!V && V.mod() === 'graph' && !V.demo() && !(V.kisitli && V.kisitli()) && (typeof V.tokenSaglayici !== 'function' || BAYRAK_BEKLE); };
  window.MM.acikHazir = bayrakOku();
  window.MM.acikHazir.then(function () { try { bosYokla(); } catch (e) { } }, function () { });
  window.MM.bayrakYenile = bayrakOku;   
  
  var DEMO_KAPALI = ['kalite-yukle', 'nakliye-yukle', 'asistan', 'toplanti', 'mesaj', 'ik', 'onay', 'yonetim'];
  function yonetimMi() {
    if (window.MMVeri && window.MMVeri.mod() === 'graph') return !!window.MMVeri.ozelErisim('yonetim') && !!(window.MM_AYAR.ozelErisim || {}).yonetim;
    return rolAl() === 'yonetim';
  }
  var kurulu = false, YUKLENDI = false;   
  function filtrele() {
    var nk = window.MMVeri && window.MMVeri.nakliyeci(), yz = !nk && window.MMVeri && window.MMVeri.misafirYetkisiz();
    document.body.classList.toggle('nakliyeci', !!nk || !!yz);
    if (yz) { MODULLER = MODULLER_TUM.filter(function (m) { return m.erisimYok; }); window.MM.modulListe = []; return; }   
    if (nk) {   
      MODULLER = MODULLER_TUM.filter(function (m) { return m.nakliyeci; });
      window.MM.modulListe = [];
      return;
    }
    var ym = yonetimMi();   
    MODULLER = MODULLER_TUM.filter(function (m) {
      if (m.nakliyeci || m.erisimYok) return false;
      if (window.MMVeri && window.MMVeri.demo() && DEMO_KAPALI.indexOf(m.id) >= 0) return false;   
      if ((m.mesaj || m.gizlilik) && !mesajAcik()) return false;   
      if (m.gizlilik) return true;   
      var r = (window.MM_AYAR.roller || {})[m.id];
      if (KAPALI.indexOf(m.id) >= 0 && m.id !== 'ana') return false;   
      if (BOS.indexOf(m.id) >= 0) return false;   
      if (ym && ACIK && VARSAYILAN_ACIK && VARSAYILAN_ACIK.indexOf(m.id) >= 0 && !modAcik(m.id)) return false;   
      if (!ym && !modAcik(m.id)) return false;   
      if (YUKLENDI && m.id !== 'ana' && !m.onizleme && !window.MM.moduller[m.id]) return false;   
      if (m.onizleme && !ym) return false;   
      if (window.MMVeri && !window.MMVeri.ozelErisim(m.id)) return false;
      if (m.id === 'kalite-yukle') { var kAk = window.MMVeri && window.MMVeri.kaliteAcik ? window.MMVeri.kaliteAcik() : null; if (kAk && !kAk.acik && kAk.neden === 'kapali') return false; return !window.MMVeri || window.MMVeri.kaliteGorur(ym); }   
      return window.MMVeri ? window.MMVeri.bolumGorur(m.id, rolAl()) : (!r || r.indexOf(rolAl()) >= 0);   
    });
    if (MODULLER.some(function (m) { return m.id === 'kalite-yukle'; }) && !MODULLER.some(function (m) { return m.id === 'kalite'; })) {   
      MODULLER = MODULLER.map(function (m) { if (m.id !== 'kalite-yukle') return m; var k = {}; for (var a in m) k[a] = m[a]; k.ad = 'Kalite'; return k; });
    }
    MODULLER = MODULLER.filter(function (m) { return !m.onizleme; }).concat(MODULLER.filter(function (m) { return m.onizleme; }));   
    window.MM.modulListe = MODULLER.map(function (m) { return { id: m.id, ad: m.ad, onizleme: !!m.onizleme }; });   
  }
  var MODULLER = [];
  function altMenu(m) { return m.menuAlt && MODULLER.some(function (x) { return x.id === m.menuAlt; }) ? m.menuAlt : null; }   
  window.MM.rol = rolAl;
  window.MM.modulIkon = function (id) { return ikon(id); };   
  filtrele();

  var menu = document.getElementById('menu'), icerik = document.getElementById('icerik');
   
  var SIKLIK = ['ana', 'makineler', 'eldiven', 'siparis', 'nakliye', 'dmo', 'stok', 'sikayet', 'kalite', 'uretim-plan', 'sterilizasyon', 'ihale', 'isg', 'ges', 'muhasebe', 'finans', 'yonetim', 'asistan', 'toplanti', 'mesaj'];
  function yeniGorunum() { return !!(window.MM.gorunumYeni && window.MM.gorunumYeni()); }
  function siklik(m) { var i = SIKLIK.indexOf(m.id); return i < 0 ? SIKLIK.length : i; }

  function ikon(id) {
    return svg('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [svg('path', { d: IKON[id] })]);
  }
  var ILK = 4;   
  var sheet = h('div', { sinif: 'diger-sheet', id: 'diger-sheet', hidden: true, role: 'menu', 'aria-label': 'Diğer modüller' });
   
  function kisaAd(m) { return yeniGorunum() ? m.kisaYg || m.kisa || m.ad : m.kisa || m.ad; }
  function menuOge(m, ekstra) {
    var yg = yeniGorunum(), kisa = kisaAd(m), iki = yg && kisa !== m.ad;
    return h('a', { href: '#' + m.id, 'data-modul': m.id, sinif: 'menu-oge' + (iki ? ' ks-kisali' : '') + (m.onizleme ? ' onizleme' : '') + (ekstra ? ' diger-oge' : ''), 'aria-label': m.ad, title: m.ad }, [
      ikon(m.id),
      h('span', { sinif: 'ad', metin: yg ? m.ad : kisa }),
      iki ? h('span', { sinif: 'ks-ad-kisa', 'aria-hidden': 'true', metin: kisa }) : null,
      null
    ]);
  }
  var BAR = {};
  var digerDugme = h('button', { type: 'button', sinif: 'menu-oge menu-diger', 'aria-haspopup': 'true', 'aria-controls': 'diger-sheet', 'aria-expanded': 'false' }, [ikon('diger'), h('span', { sinif: 'ad', metin: 'Diğer' })]);
   
  (function (s) { s.firstChild.setAttribute('class', 'ks-diger-eski'); s.appendChild(svg('path', { 'class': 'ks-diger-yg', d: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' })); })(digerDugme.querySelector('svg'));
  function kayarIpucu() { sheet.classList.toggle('kayar', sheet.scrollHeight > sheet.clientHeight + 4 && sheet.scrollTop + sheet.clientHeight < sheet.scrollHeight - 4); }   
  sheet.addEventListener('scroll', kayarIpucu);
  digerDugme.addEventListener('click', function () { sheet.hidden = !sheet.hidden; digerDugme.setAttribute('aria-expanded', String(!sheet.hidden)); if (!sheet.hidden) { sheet.scrollTop = 0; kayarIpucu(); } });
  



  var ERISIM_HARIC = ['ana', 'yonetim', 'sikayet', 'kalite-yukle'];   
  var ERISIM_NEDEN = [['gorev', 'İşim bu bölümü gerektiriyor'], ['ekip', 'Ekibim ya da yöneticim istedi'], ['gecici', 'Belirli bir iş için, geçici']];
  function erisimBolumleri() {
    return MODULLER_TUM.filter(function (m) {
      if (m.nakliyeci || m.erisimYok || m.gizlilik || m.onizleme || m.mesaj || ERISIM_HARIC.indexOf(m.id) >= 0) return false;
      if (!modAcik(m.id) || KAPALI.indexOf(m.id) >= 0) return false;
      if (YUKLENDI && !window.MM.moduller[m.id]) return false;
      return !MODULLER.some(function (x) { return x.id === m.id; });
    }).map(function (m) { return { id: m.id, ad: m.ad }; });
  }
  window.MM.erisimBolumleri = erisimBolumleri;
  function erisimUygun() {
    var V = window.MMVeri; if (!V || V.demo() || V.kisitli()) return false;
    if (V.mod() === 'graph') return !!window.MM_AYAR.girisUpn && !window.MM_AYAR.girisMisafir;   
    return true;   
  }
  var erisimKat = null;
  function erisimKapat() { if (!erisimKat) return; var o = erisimKat.onOdak; erisimKat.kok.remove(); erisimKat = null; if (o && o.focus) o.focus(); }
  function erisimAc() {
    if (erisimKat) return;
    var liste = erisimBolumleri(); if (!liste.length) return;
    var bolS = h('select', { 'aria-label': 'Bölüm' }), nedS = h('select', { 'aria-label': 'Neden' });
    liste.forEach(function (b) { bolS.appendChild(h('option', { value: b.id, metin: b.ad })); });
    ERISIM_NEDEN.forEach(function (n) { nedS.appendChild(h('option', { value: n[0], metin: n[1] })); });
    var baglanti = h('a', { sinif: 'dugme tam', role: 'button' }, [h('span', { metin: 'Erişim isteğini hazırla' })]);
    function guncelle() {
      var p = window.MM.talimatPosta || '', b = liste.filter(function (x) { return x.id === bolS.value; })[0] || liste[0];
      if (!p) { baglanti.removeAttribute('href'); baglanti.setAttribute('aria-disabled', 'true'); return; }
      var govde = 'Merhaba,\n\nAşağıdaki bölüm için erişim talep ederim.\n\nBölüm: ' + b.id + '\nNeden: ' + nedS.value + '\nSürüm: ' + (window.MM_AYAR.surum || '') + '\n\n(MY Medikal App · Erişim isteği)';
      baglanti.setAttribute('href', 'mailto:' + p + '?subject=' + encodeURIComponent('[App] Erişim isteği: ' + b.ad) + '&body=' + encodeURIComponent(govde));
      baglanti.removeAttribute('aria-disabled');
    }
    bolS.addEventListener('change', guncelle); nedS.addEventListener('change', guncelle); guncelle();
    var kok = h('div', { sinif: 'ei-kap', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Erişim iste' }, [
      h('div', { sinif: 'ei-perde', onclick: erisimKapat }),
      h('div', { sinif: 'ei-kutu' }, [
        h('h2', { metin: 'Erişim iste' }),
        h('p', { sinif: 'soluk', metin: 'İstek yöneticiye iletilir; karar verilene kadar erişiminiz değişmez.' }),
        h('label', { sinif: 'alan' }, [h('span', { metin: 'Bölüm' }), bolS]),
        h('label', { sinif: 'alan' }, [h('span', { metin: 'Neden' }), nedS]),
        baglanti,
        h('p', { sinif: 'soluk', metin: 'Posta uygulaması açılmadıysa ' + ((window.MM && MM.talimatPosta) || 'AI asistan') + ' adresine yazın.' }),
        h('button', { type: 'button', sinif: 'dugme ikincil tam', onclick: erisimKapat }, [h('span', { metin: 'Kapat' })])
      ])
    ]);
    kok.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); erisimKapat(); } });
    baglanti.addEventListener('click', function () { setTimeout(erisimKapat, 400); });
    erisimKat = { kok: kok, onOdak: document.activeElement };
    document.body.appendChild(kok); bolS.focus();
  }
  function erisimDugme(yan) {   
    if (!erisimUygun() || !erisimBolumleri().length) return null;
    return h('button', { type: 'button', sinif: 'menu-oge erisim-iste' + (yan ? ' ei-yan' : ''), role: yan ? null : 'menuitem', onclick: function () { sheet.hidden = true; digerDugme.setAttribute('aria-expanded', 'false'); erisimAc(); } }, [ikon('erisim'), h('span', { sinif: 'ad', metin: 'Erişim iste' })]);
  }
  function menuKur() {   
  menu.textContent = ''; sheet.textContent = ''; sheet.hidden = true; if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
  
  
  BAR = {};
  var mesajVar = MODULLER.some(function (m) { return m.id === 'mesaj'; });
  MODULLER.filter(function (m) { return m.id !== 'mesaj' && !altMenu(m); }).slice(0, mesajVar ? ILK - 1 : ILK).forEach(function (m) { BAR[m.id] = true; });
  if (mesajVar) BAR.mesaj = true;
  var sirali = yeniGorunum() ? MODULLER.slice().sort(function (a, b) { return siklik(a) - siklik(b); }) : MODULLER;
  sirali.forEach(function (m) {
    if (altMenu(m)) return;   
    var barda = !!BAR[m.id];
    var o = menuOge(m, !barda); o.classList.remove('onizleme');
    o.style.setProperty('--ks-bar', MODULLER.indexOf(m));
    menu.appendChild(o);
    var k = menuOge(m, false); k.classList.remove('onizleme'); k.setAttribute('role', 'menuitem'); k.addEventListener('click', function () { sheet.hidden = true; }); sheet.appendChild(k);
  });
  if (window.MM.yukle) sheet.appendChild(window.MM.yukle.dugme());   
  var eiDugme = erisimDugme(); if (eiDugme) sheet.appendChild(eiDugme);   
  sheet.appendChild(h('div', { sinif: 'diger-surum', role: 'presentation', metin: 'Sürüm ' + (window.MM_AYAR.surum || '') }));   
  if (MODULLER.length > ILK || MODULLER.length) { menu.appendChild(digerDugme); document.body.appendChild(sheet); }
  var eiYan = erisimDugme(true); if (eiYan) menu.appendChild(eiYan);
  if (window.MM.mesaj) { if (window.MM.mesaj.arkaBaslat) window.MM.mesaj.arkaBaslat(); if (window.MM.mesaj.rozetUygula) window.MM.mesaj.rozetUygula(); }   
  }
  menuKur(); kurulu = true;
  if (window.MutationObserver) {   
     
    var sonGorunum = yeniGorunum(), menuBekler = false, CIZ = { ana: 1, siparis: 1, stok: 1 };
    window.addEventListener('hashchange', function () { if (menuBekler) { menuBekler = false; menuKur(); } });   
    new MutationObserver(function () {
      if (yeniGorunum() === sonGorunum) return;
      sonGorunum = !sonGorunum;
      if (CIZ[icerik.getAttribute('data-modul')]) { menuKur(); git(); } else menuBekler = true;
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
   
  (function () {
    var m = document.getElementById('menu'), n = 0; if (!m || !window.MM.yetkiBekliyor()) return;
    m.classList.add('menu-bekler');
    var z = setInterval(function () { if (!window.MM.yetkiBekliyor() || ++n > 80) { clearInterval(z); m.classList.remove('menu-bekler'); } }, 100);
  })();
  window.MM.menuYenile = function () {   
    if (!kurulu) return;
    filtrele(); menuKur();
    if (window.MM.ozet && window.MM.ozet.sifirla) window.MM.ozet.sifirla();
    git();
    if (window.MM.bildirimTazele) window.MM.bildirimTazele();
  };
  document.addEventListener('click', function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !digerDugme.contains(e.target)) { sheet.hidden = true; digerDugme.setAttribute('aria-expanded', 'false'); } });

  function yolParcalari() { return (location.hash || '#ana').slice(1).split('?')[0].split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }); }
  window.MM.yol = function () { return yolParcalari().slice(1); };   
  var aktifTemizle = null;
   
  function toplantiAdresi(hash) {
    var m = /^#toplanti\/([A-Za-z0-9_-]{22})$/.exec(String(hash || ''));
    return m ? 'meet/index.html#toplanti/' + m[1] : '';
  }
  function toplantiYonlendir() {
    var adres = toplantiAdresi(location.hash);
    if (!adres) return false;
    var M = window.MM.mesaj;
    if (M && M.kabukMu && M.kabukMu() && M.meetCerceveAc) {   
      try { history.replaceState(null, '', location.pathname + location.search + '#ana'); } catch (e) { }
      M.meetCerceveAc(adres);
      return false;
    }
    location.replace(adres);   
    return true;
  }
  var ESKI_ROTA = { musteri: 'siparis/musteriler', mali: 'muhasebe', pano: 'makineler', fabrika: 'makineler' };   
  function git() {
    if (toplantiYonlendir()) return;
    var id = yolParcalari()[0] || 'ana';
    var m = MODULLER.filter(function (x) { return x.id === id; })[0];
    var KISITLI = !!(window.MMVeri && window.MMVeri.kisitli && window.MMVeri.kisitli());   
    if (!m && !KISITLI && ESKI_ROTA[id]) {   
      var eHedef = ESKI_ROTA[id], eId = eHedef.split('/')[0];
      if (MODULLER.some(function (x) { return x.id === eId; }) && history.replaceState) { try { history.replaceState(null, '', location.pathname + location.search + '#' + eHedef); } catch (e) { } return git(); }
    }
    if (!m && !BAYRAK_BEKLE && !KISITLI && !MODULLER_TUM.some(function (x) { return x.id === id; })) {   
      Array.prototype.forEach.call(menu.querySelectorAll('[data-modul]'), function (a) { a.classList.remove('secili'); a.removeAttribute('aria-current'); });
      sheet.hidden = true;
      if (aktifTemizle) { aktifTemizle(); aktifTemizle = null; }
      icerik.textContent = '';
      document.title = 'Sayfa bulunamadı — MY Medikal';
      icerik.appendChild(h('section', { sinif: 'yakinda-kutu' }, [
        h('h2', { metin: 'Bu sayfa bulunamadı' }),
        h('p', { metin: 'Bağlantı eski olabilir ya da bu bölüme erişiminiz yok.' }),
        h('a', { href: '#ana', sinif: 'mini-dugme', metin: 'Ana sayfaya dön' })]));
      icerik.scrollTop = 0; window.scrollTo(0, 0);
      return;
    }
    var BILINEN = !m && !KISITLI && BAYRAK_BEKLE && MODULLER_TUM.some(function (x) { return x.id === id; });   
    if (!m) { m = MODULLER[0]; if (!BILINEN && id !== m.id && history.replaceState) { try { history.replaceState(null, '', location.pathname + location.search + '#' + m.id); } catch (e) { } } }   
    Array.prototype.forEach.call(menu.querySelectorAll('[data-modul]'), function (a) {
      var on = a.getAttribute('data-modul') === (altMenu(m) || m.id);
      a.classList.toggle('secili', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var ekstraSecili = MODULLER.some(function (x) { return x.id === (altMenu(m) || m.id) &&!BAR[x.id]; });
    digerDugme.classList.toggle('secili', ekstraSecili);
     
    var digerAd = digerDugme.querySelector('.ad'), mAd = altMenu(m) ? (MODULLER.filter(function (x) { return x.id === altMenu(m); })[0] || m) : m;
    if (digerAd) { var yazi = ekstraSecili ? kisaAd(mAd) : 'Diğer'; digerAd.textContent = window.MM.t ? window.MM.t(yazi) : yazi; if (ekstraSecili) digerDugme.setAttribute('title', mAd.ad); else digerDugme.removeAttribute('title'); if (ekstraSecili && yeniGorunum()) digerDugme.setAttribute('aria-label', mAd.ad); else digerDugme.removeAttribute('aria-label'); }
    sheet.hidden = true;
    if (aktifTemizle) { aktifTemizle(); aktifTemizle = null; }
    icerik.textContent = '';
    document.title = m.ad + ' — MY Medikal';
    icerik.setAttribute('data-modul', m.id);    
    var hedef = icerik;
    if ((m.id === 'kalite' || m.id === 'kalite-yukle') && yolParcalari()[1] !== 'belge' && MODULLER.some(function (x) { return x.id === 'kalite'; }) && MODULLER.some(function (x) { return x.id === 'kalite-yukle'; }) && window.MM.gr && window.MM.gr.segment) {
       
      icerik.appendChild(h('div', { sinif: 'kalite-birlesik-sekme' }, [window.MM.gr.segment([['kalite', 'Kalite'], ['kalite-yukle', 'Bildir']], m.id, function (id) { location.hash = '#' + id; }, { ad: 'Kalite bölümleri' })]));
      hedef = h('div'); icerik.appendChild(hedef);
    }
    if (m.aktif && window.MM.moduller[m.id]) {
      aktifTemizle = window.MM.moduller[m.id](hedef) || null;
    } else {
      icerik.appendChild(h('section', { sinif: 'yakinda-kutu' }, [
        h('h2', { metin: m.ad }),
        h('p', { metin: 'Bu modül yakında. ' + (m.not || '') })
      ]));
    }
    icerik.scrollTop = 0; window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', git);

   
  function temaUygula(t) { if (t) document.documentElement.setAttribute('data-tema', t); else document.documentElement.removeAttribute('data-tema'); }
  try { temaUygula(localStorage.getItem('mm-tema')); } catch (e) { }
  var temaQ = new URLSearchParams(location.search).get('tema'); if (temaQ === 'koyu' || temaQ === 'acik') temaUygula(temaQ);   
  document.getElementById('tema').addEventListener('click', function () {
    var simdi = document.documentElement.getAttribute('data-tema') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik');
    var yeni = simdi === 'koyu' ? 'acik' : 'koyu';
    temaUygula(yeni);
    try { localStorage.setItem('mm-tema', yeni); } catch (e) { }
  });

   
  var menuAc = document.getElementById('menu-ac'), kabuk = document.querySelector('.kabuk');
  menuAc.addEventListener('click', function () { var g = kabuk.classList.toggle('menu-genis'); menuAc.setAttribute('aria-expanded', String(g)); });
  function kova() { var w = window.innerWidth; return w < 600 ? 'telefon' : (w < 1024 ? 'tablet' : 'genis'); }
  var sonKova = kova(), yenidenT = null;
  function yenidenCiz() { clearTimeout(yenidenT); yenidenT = setTimeout(function () { var k = kova(); if (k !== sonKova) { sonKova = k; if (k === 'genis') kabuk.classList.remove('menu-genis'); git(); } }, 250); }
  window.addEventListener('resize', yenidenCiz); window.addEventListener('orientationchange', yenidenCiz);
  window.addEventListener('DOMContentLoaded', function () { YUKLENDI = true; filtrele(); menuKur(); if (window.MM_AYAR && window.MMVeri) window.MM.acikHazir.then(git); });   

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    

    var oncekiDenetleyici = !!navigator.serviceWorker.controller, yenilendi = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!oncekiDenetleyici || yenilendi) return;
      yenilendi = true; location.reload();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) { try { reg.update(); } catch (e) {   } }).catch(function () {   });
  }
})();
