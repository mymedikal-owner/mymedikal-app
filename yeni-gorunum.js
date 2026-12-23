



(function () {
  'use strict';
  var MM = window.MM = window.MM || {}, KOK = document.documentElement;
  
  var AILE = { makineler: 'mak', 'uretim-plan': 'mak', sterilizasyon: 'mak', kalite: 'mak', 'kalite-yukle': 'mak', isg: 'mak', sikayet: 'mak', ges: 'mak',
    siparis: 'sip', stok: 'sip', eldiven: 'sip', nakliye: 'nak', 'nakliye-yukle': 'nak', 'dmo-nakliyat': 'nak',
    dmo: 'dmo', ihale: 'dmo', finans: 'dmo', muhasebe: 'dmo', yonetim: 'dmo', ik: 'dmo', onay: 'dmo', toplanti: 'dmo', gizlilik: 'dmo' };
  var ILK = { dmo: 1, siparis: 1, nakliye: 1, 'dmo-nakliyat': 1, makineler: 1 };   
  function al(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function koy(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {   } }
  var acik = al('mm-eski-gorunum') !== '1', main = null, bekliyor = false;
  var tumSutun = al('mm-yg-sutun') === '1', analizKapali = al('mm-yg-analiz') === '0';

  
  var SIMGE = [
    [/bilinm|veri yok|unknown|no data/i, 'soru'], [/blok|block/i, 'kilit'], [/ceza|penalt/i, 'ceza'], [/alarm/i, 'zil'],
    [/duran|duruş|stop|down/i, 'dur'], [/gecik|geçen|geç |riskli|risk|late|delay|overdue/i, 'uyari'], [/bekli|await|waiting|pending/i, 'saat'],
    [/muayene|inspect/i, 'buyutec'], [/iade|return/i, 'iade'], [/ihale|tender/i, 'belge'], [/tamam|kabul|onay|complet|accept|approv/i, 'onay'],
    [/çıkan|çıkış|çıktı|teslim|gönder|sevk|ship|dispatch|deliver/i, 'kamyon'], [/hat\b|line/i, 'fabrika'], [/hedef|oran|target|rate/i, 'hedef'],
    [/karşılaştır|compar/i, 'grafik'], [/üretim|adet|quantity|output|produc/i, 'yigin'], [/açık|sipariş|open|order/i, 'kutu']];
  function simge(ad) { ad = ad.replace(/İ/g, 'i'); for (var i = 0; i < SIMGE.length; i++) if (SIMGE[i][0].test(ad)) return SIMGE[i][1]; return 'grafik'; }
  function her(sec, fn) { Array.prototype.forEach.call(main.querySelectorAll(sec), fn); }
  function nit(e, ad, d) { if (e.getAttribute(ad) !== d) e.setAttribute(ad, d); }

  function sayilar() {
    her('.kpi:not([data-yg-i])', function (k) {
      var b = k.querySelector('.kpi-baslik'); if (!b) return;
      var ad = simge(b.textContent || '');
      
      nit(k, 'data-yg-i', ad === 'grafik' && !ILK[main.getAttribute('data-modul')] && !/karşılaştır|compar/i.test(b.textContent || '') ? 'yok' : ad);
    });
    her('.kpi', function (k) {   
      var s = k.querySelector('.kpi-sayi'), t = s ? (s.textContent || '').trim() : '';
      var bas = k.querySelector('.kpi-baslik');   
      if (bas && /\d+\s*gün içinde|(within|next)\s*\d+\s*days?/i.test(bas.textContent || '')) nit(k, 'data-yg-amber', '1');
      nit(k, 'data-yg-d', !t || t === '—' || t === '-' ? 'bos' : (t === '0' ? 'sifir' : (t.length > 9 && !/^[\d.,\s%/]+$/.test(t) ? 'yazi' : 'var')));
    });
  }
  
  function cakisma() {
    var tel = window.innerWidth < 600, g = tel ? 32 : 46, sag = tel ? 9 : 12, alt = tel ? 8 : 10;
    her('.kpi[data-yg-i]', function (k) {
      var r = k.getBoundingClientRect(); if (!r.width) return;
      var x2 = r.right - sag, y2 = r.bottom - alt, x1 = x2 - g, y1 = y2 - g, dar = false;
      function degdi(q) { if (q.width && q.right > x1 + 4 && q.left < x2 && q.bottom > y1 + 4 && q.top < y2) dar = true; }
      var w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT), n, a = document.createRange();
      while ((n = w.nextNode())) if (n.textContent.trim()) { a.selectNodeContents(n); Array.prototype.forEach.call(a.getClientRects(), degdi); }
      Array.prototype.forEach.call(k.querySelectorAll('svg'), function (s) { if (!s.closest('.kpi-ikon')) degdi(s.getBoundingClientRect()); });
      if (dar) nit(k, 'data-yg-dar', '1'); else k.removeAttribute('data-yg-dar');
    });
  }
  function ust(m) {
    
    var h = main.querySelector('.sayfa-basi, .mk-ozet, .gz-kok') || (m === 'kalite-yukle' ? main.querySelector('section.karar') : null), k = h, once = false, p;
    while (k && k.parentNode !== main) k = k.parentNode;
    
    if (ILK[m] && window.innerWidth >= 600) k = null;   
    var kap = !!k && k !== h && k.children.length > 1;
    if (kap && k.firstElementChild !== h) k = null;
    
    if (m === 'makineler' && k && window.innerWidth < 600 && k.matches('.mk-ozet')) kap = true;
    her(':scope > [data-yg-bas]', function (e) { if (e !== k) e.removeAttribute('data-yg-bas'); });
    if (k) { nit(k, 'data-yg-bas', kap ? 'kap' : '1'); for (p = k.previousElementSibling; p; p = p.previousElementSibling) if (p.matches('.ara-kutu, .kalite-birlesik-sekme') && !p.hidden) once = true; }
    if (once) nit(main, 'data-yg-sira', '1'); else main.removeAttribute('data-yg-sira');
    
    var e = main;
    while (e && !e.matches('.sayfa-basi, .mk-ozet')) { e = e.firstElementChild; while (e && (e.hidden || e.matches('.ara-kutu, .kalite-birlesik-sekme'))) e = e.nextElementSibling; }
    if (e && (e.classList.contains('sayfa-basi') || e.querySelector('section.karar'))) nit(main, 'data-yg-ust', '1'); else main.removeAttribute('data-yg-ust');
  }
  
  var ANA_SUTUN = [/^(sipariş|order)$/i, /^(ürün|product)$/i, /^(durum|status)$/i, /^(teslim yeri|delivery|ship)/i, /^(istenen teslim|requested)/i, /^(tutar|amount)/i];
  function siparis() {
    her('.sp-liste table.tablo', function (t) {
      var ths = t.querySelectorAll('thead th'), giz = [];
      Array.prototype.forEach.call(ths, function (th, i) {
        var ad = (th.textContent || '').replace(/[▲▼↑↓]/g, '').replace(/İ/g, 'i').trim();
        if (!ANA_SUTUN.some(function (r) { return r.test(ad); })) giz.push(i + 1);
      });
      if (ths.length < 10 || ths.length - giz.length < 4) giz = [];   
      nit(t, 'data-yg-gizle', tumSutun ? '' : giz.join(' '));
      var kart = t.closest('.kart2'), yer = kart && kart.querySelector('.sp-eylem');
      if (yer && giz.length && !yer.querySelector('.yg-sutun')) {
        var d = document.createElement('button');
        d.type = 'button'; d.className = 'dugme ikincil yg-sutun';
        d.addEventListener('click', function () { tumSutun = !tumSutun; koy('mm-yg-sutun', tumSutun ? '1' : null); d.textContent = ''; calis(); });
        yer.insertBefore(d, yer.firstChild);
      }
      var dg = yer && yer.querySelector('.yg-sutun');
      if (dg) { if (!dg.textContent) dg.textContent = tumSutun ? 'Kısa liste' : 'Tüm sütunlar'; nit(dg, 'aria-pressed', String(tumSutun)); }
    });
    var ad = main.querySelector('.sp-daha');   
    if (ad && ad.parentNode && !main.querySelector('.sp-daha-dugme')) { nit(ad.parentNode, 'data-yg-govde', 'gizli'); return; }   
    if (ad && ad.parentNode) nit(ad.parentNode, 'data-yg-govde', !ad.hidden && Array.prototype.some.call(ad.parentNode.children, function (c) { return c.classList.contains('kart2'); }) ? 'iki' : 'tek');   
    if (ad && ad.hidden && !analizKapali && window.innerWidth >= 1360 && !ad.hasAttribute('data-yg-ac')) {
      nit(ad, 'data-yg-ac', '1');
      var dug = main.querySelector('.sp-daha-dugme'); if (dug && dug.getAttribute('aria-expanded') === 'false') dug.click();
    }
  }
  function nakliye() {   
    her('.ns-gecikmis .tq-kart', function (k) {
      var s = k.querySelector('.tq-kart-sag'), i = k.querySelector('.tq-kart-ikon'), m = s && /(\d+)\s*(gün|days?)/i.exec(s.textContent || '');
      if (!i) return;
      if (m) { nit(i, 'data-yg-gun', m[1]); nit(i, 'data-yg-b', m[2]); } else if (i.hasAttribute('data-yg-gun')) i.removeAttribute('data-yg-gun');
    });
  }
  function sekmeler() {   
    if (window.innerWidth < 900 || al('mm-yg-sekme') === '0') return;
    her('.dm-seg .daha-fazla-sekme[aria-expanded="false"]', function (d) {
      var s = d.closest('.dm-seg'); if (!s || s.hasAttribute('data-yg-ac')) return;
      nit(s, 'data-yg-ac', '1'); d.click();
    });
  }
  function muhasebe() {   
    if (al('mm-yg-sekme-mhs') === '0') return;
    her('.sekme-sira[role="tablist"] .daha-fazla-sekme[aria-expanded="false"]', function (d) {
      var s = d.parentNode; if (s.hasAttribute('data-yg-ac')) return;
      nit(s, 'data-yg-ac', '1'); d.click();
    });
  }
  function makine() {   
    if (window.innerWidth < 900) return;
    her('.me-ek > details.acilir-p0:not([data-yg-ac])', function (d) {
      var b = d.querySelector('.acilir-baslik'), k = 'mm-yg-' + simge(b ? b.textContent : '');
      nit(d, 'data-yg-ac', k); if (al(k) !== '0') d.open = true;
    });
  }
  function muhasebeRenk() {   
    her('section.karar', function (s) {
      var b = s.querySelector('.karar-baslik'), r = b && /(\d+)\s*(kalem|items?)/i.exec(b.textContent || '');
      if (r && +r[1] > 0) nit(s, 'data-yg-sari', '1'); else s.removeAttribute('data-yg-sari');
    });
  }
  function calis() {
    bekliyor = false;
    if (!main || !acik) return;
    var m = main.getAttribute('data-modul');
    if (!AILE[m]) { kok(); return; }
    try {
      nit(main, 'data-yg', AILE[m]); if (ILK[m]) main.removeAttribute('data-yg-yeni'); else nit(main, 'data-yg-yeni', '1');
      ust(m); sayilar();
      if (m === 'siparis') siparis(); else if (m === 'nakliye') nakliye(); else if (m === 'dmo') sekmeler(); else if (m === 'makineler') makine(); else if (m === 'muhasebe') { muhasebe(); muhasebeRenk(); }
      cakisma();
    } catch (e) {   }
  }
  function iste() { if (bekliyor || !acik) return; bekliyor = true; requestAnimationFrame(calis); }
  function sinif() { KOK.classList.toggle('yg', acik); if (acik) iste(); else temizle(); }
  function kok() { ['data-yg', 'data-yg-yeni', 'data-yg-ust', 'data-yg-sira', 'data-tek-arama'].forEach(function (a) { main.removeAttribute(a); }); }
  function temizle() {
    if (!main) return;
    kok();
    her('.yg-sutun', function (e) { e.remove(); });
    ['data-yg-i', 'data-yg-d', 'data-yg-gizle', 'data-yg-govde', 'data-yg-ac', 'data-yg-gun', 'data-yg-b', 'data-yg-bas', 'data-yg-amber', 'data-yg-dar', 'data-yg-sari'].forEach(function (a) { her('[' + a + ']', function (e) { e.removeAttribute(a); }); });
  }
  
  MM.gorunumUzak = function (eski) { koy('mm-eski-gorunum', eski ? '1' : null); if (acik === !eski) return; acik = !eski; sinif(); };
  MM.gorunumYeni = function () { return acik; };
  
  var sonOku = Date.now();
  function yokla() {
    var V = window.MMVeri;
    if (document.visibilityState !== 'visible' || Date.now() - sonOku < 300000 || !V || !V.bayrakHam || (V.kisitli && V.kisitli())) return;
    sonOku = Date.now();
    var n = MM.bayrakSira ? MM.bayrakSira() : 0;   
    try { V.bayrakHam().then(function (v) { if (v) MM.gorunumSirali ? MM.gorunumSirali(n, v.eski_gorunum === true) : MM.gorunumUzak(v.eski_gorunum === true); }, function () {   }); } catch (e) {   }
  }
  if (acik) KOK.classList.add('yg');
  function basla() {
    main = document.getElementById('icerik'); if (!main) return;
    new MutationObserver(iste).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-modul', 'hidden'] });
    main.addEventListener('click', function (e) {   
      if (!e.isTrusted || !acik || !e.target.closest) return;
      var a = e.target.closest('.sp-daha-dugme'), s = e.target.closest('details[data-yg-ac] > summary'), t = e.target.closest('.dm-seg .daha-fazla-sekme');
      if (a) { analizKapali = a.getAttribute('aria-expanded') === 'true'; koy('mm-yg-analiz', analizKapali ? '0' : null); }
      if (t) koy('mm-yg-sekme', t.getAttribute('aria-expanded') === 'true' ? '0' : null);
      var h = main.getAttribute('data-modul') === 'muhasebe' && e.target.closest('.sekme-sira[role="tablist"] .daha-fazla-sekme');
      if (h) koy('mm-yg-sekme-mhs', h.getAttribute('aria-expanded') === 'true' ? '0' : null);
      if (s) koy(s.parentNode.getAttribute('data-yg-ac'), s.parentNode.open ? '0' : null);
    }, true);
    window.addEventListener('resize', iste);
    document.addEventListener('visibilitychange', yokla);
    iste();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
