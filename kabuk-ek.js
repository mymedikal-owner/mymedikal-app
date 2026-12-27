

(function () {
  'use strict';
  var MM = window.MM, gr = MM.gr, h = gr.h;
  var KORU = ['rol', 'mod', 'durum', 'sakin', 'nakliyeci'];
  function nakliyeciMi() { return !!(window.MMVeri && window.MMVeri.kisitli && window.MMVeri.kisitli()); }   

  

  var vtBicim = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  MM.veriTarihi = function (el, iso) {
    if (!el) return null;
    var eski = el.querySelector && el.querySelector('.veri-tarihi'); if (eski) eski.remove();
    var t = iso ? Date.parse(iso) : NaN, en = MM.dil && MM.dil() === 'en', dk = isNaN(t) ? null : (Date.now() - t) / 60000, metin;
    if (isNaN(t)) metin = en ? 'Data: date unknown' : 'Veri: tarih bilinmiyor';
    else { var s = vtBicim.format(new Date(t)).replace(',', ''); metin = en ? 'Data as of ' + s : 'Veri: ' + s + ' itibarıyla'; }
    var e = MM.h('div', { sinif: 'veri-tarihi' + (dk != null && dk > 1440 ? ' eski' : ''), role: 'note', metin: metin });
    el.insertBefore(e, el.firstChild); return e;
  };
  

  MM.tazelikBirlestir = function (kok) {
    if (!kok || !kok.querySelectorAll) return;
    var aday = Array.prototype.filter.call(kok.querySelectorAll('.bant.sari[role=status], .tazelik, .veri-tarihi'), function (e) {
      if (e.closest('.kpi, .sheet-arka, table')) return false;
      var m = (e.textContent || '').trim();
      if (/^Portal/i.test(m)) return false;
      return e.classList.contains('veri-tarihi') || e.classList.contains('tazelik') || /^(Veri eski|Data is stale|Data is old)/.test(m);
    }), gruplar = [];
    aday.forEach(function (e) { var p = e.parentNode, g = null;
       
      if (e.classList.contains('veri-tarihi') && p && p !== kok && p.nodeName === 'DIV' && !p.className && p.children.length === 1 && p.parentNode) p = p.parentNode; gruplar.forEach(function (x) { if (x.p === p) g = x; }); if (!g) { g = { p: p, l: [] }; gruplar.push(g); } g.l.push(e); });
    gruplar.forEach(function (g) {
       
      var ilk = g.l.filter(function (e) { return e.classList.contains('bant'); })[0]
        || g.l.filter(function (e) { return e.classList.contains('eski') || !!e.querySelector('.nokta.sari'); })[0] || g.l[0];
      g.l.forEach(function (e) {
        if (e === ilk) { e.classList.remove('taze-ikincil'); e.classList.add('taze-birlesik'); e.setAttribute('title', g.l.map(function (x) {   return Array.prototype.filter.call(x.childNodes, function (n) { return !(n.classList && n.classList.contains('kaynak-etiket')); }).map(function (n) { return n.textContent || ''; }).join('').trim(); }).join(' · ')); }
        else { e.classList.remove('taze-birlesik'); e.classList.add('taze-ikincil'); }
      });
    });
  };
   
  MM.disaAktarEkle = function (kok) {
    if (!kok || !kok.querySelectorAll || !gr.disaAktarCubugu) return;
    Array.prototype.forEach.call(kok.querySelectorAll('table'), function (t) {
      if (t.getAttribute('data-disa') || t.closest('.veri-tablo, .disa-aktar-oto, .sheet-arka')) return;
      var satir = t.querySelectorAll('tbody tr').length, kol = t.querySelectorAll('thead th').length;
      if (!satir || !kol) return;
      t.setAttribute('data-disa', '1');
      var kap = t.closest('.kart, .kart2, .kart-govde, section, article') || t.parentNode;
      if (kap && kap.querySelector('.excel-dugme, .disa-aktar-cubugu')) return;
      var sar = t.closest('.tablo-kaydir') || t;
      var bas = (t.closest('section, .kart, .kart2, article') || document).querySelector('h2, h3, h4');
      var ad = (t.getAttribute('aria-label') || (bas && bas.textContent) || (document.title || 'Tablo')).trim().slice(0, 80);
      var cub = gr.disaAktarCubugu(function () { var r = gr.tabloOku(t); return { ad: ad, filtre: '', kolonlar: r.kolonlar, satirlar: r.satirlar }; });
      if (!cub || !sar.parentNode) return;
      var yer = MM.h('div', { sinif: 'disa-aktar-oto' }, [cub]); sar.parentNode.insertBefore(yer, sar);
    });
  };
   
  MM.kaynakDenetim = function (kok) {
    if (!kok || !kok.querySelector) return;
    var var_ = !!kok.querySelector('.veri-tarihi, .tazelik-rozet, .tazelik, .kaynak-etiket, .kaynak-not[data-kaynak="1"], .kaynak-cip');
    if (var_ || !kok.querySelector('table, .kpi, .kart')) { kok.removeAttribute('data-kaynak-yok'); return; }
    if (kok.getAttribute('data-kaynak-yok') !== '1') { kok.setAttribute('data-kaynak-yok', '1'); try { console.warn('[kaynak] ' + (kok.getAttribute('data-modul') || '') + ': veri kaynağı/tarihi belirtilmemiş'); } catch (e) {   } }
  };
   
  MM.ornekKisalt = function (kok) {
    if (!kok || !kok.querySelectorAll) return;
    Array.prototype.forEach.call(kok.querySelectorAll('.bant.ornek'), function (e) {
      if (e.getAttribute('data-kisa') || e.offsetParent === null) return;
      if (e.scrollWidth <= e.clientWidth + 1) return;
      var tam = (e.textContent || '').trim();
      e.setAttribute('data-kisa', '1'); e.setAttribute('title', tam);
      e.textContent = MM.t ? MM.t('ÖRNEK VERİ — gerçek değil') : 'ÖRNEK VERİ — gerçek değil';
    });
  };
  (function () {
    var ic = document.getElementById('icerik'), bek = false;
    if (!ic || !window.MutationObserver) return;
     
    function modulIsaret() { var id = (location.hash || '#ana').slice(1).split(/[/?]/)[0] || 'ana'; ic.setAttribute('data-modul', id); }
    modulIsaret(); window.addEventListener('hashchange', modulIsaret);
    new MutationObserver(function () { if (bek) return; bek = true; requestAnimationFrame(function () { bek = false; try { MM.tazelikBirlestir(ic); MM.ornekKisalt(ic); MM.disaAktarEkle(ic); MM.kaynakDenetim(ic); } catch (e) {   } }); }).observe(ic, { childList: true, subtree: true });
    MM.tazelikBirlestir(ic); MM.ornekKisalt(ic);
  })();
   
  (function () { var m = document.querySelector('.ust .marka'); if (m && !m.querySelector('a')) { var a = MM.h('a', { href: '#ana', sinif: 'marka-link', 'aria-label': 'MY Medikal — Ana sayfa' }); while (m.firstChild) a.appendChild(m.firstChild); m.appendChild(a); } })();

   
  if (/HeadlessChrome/.test(navigator.userAgent) || /[?&]sakin/.test(location.search)) document.documentElement.classList.add('sakin');

   
  MM.git = function (href) {
    var qi = href.indexOf('?'), hi = href.indexOf('#'), hash = hi >= 0 ? href.slice(hi) : '';
    var eski = new URLSearchParams(location.search), y = new URLSearchParams();
    KORU.forEach(function (k) { if (eski.has(k)) y.set(k, eski.get(k)); });
    if (qi >= 0) new URLSearchParams(href.slice(qi + 1, hi >= 0 ? hi : undefined)).forEach(function (v, k) { y.set(k, v); });
    var qs = y.toString();
    history.pushState(null, '', location.pathname + (qs ? '?' + qs : '') + hash);
    window.dispatchEvent(new Event('hashchange'));
  };
   
  (function () {
    var ust = document.querySelector('.ust'), marka = ust && ust.querySelector('.marka');
    if (!ust || !marka) return;
    var geri = document.createElement('button');
    geri.type = 'button'; geri.id = 'geri'; geri.className = 'ikon-dugme geri-dugme';
    geri.setAttribute('aria-label', MM.t ? MM.t('Geri') : 'Geri'); geri.title = 'Geri'; geri.hidden = true;
    geri.textContent = '←';
    ust.insertBefore(geri, marka);
    var yigin = [], onceki = location.hash || '#ana';
    function anaMi(x) { return !x || x === '#' || x === '#ana' || x.indexOf('#ana/') === 0 || x.indexOf('#ana?') === 0; }
    function goster() { geri.hidden = anaMi(location.hash); }
    window.addEventListener('hashchange', function () {
      var yeni = location.hash || '#ana';
      if (yigin.length && yigin[yigin.length - 1] === yeni) yigin.pop();
      else if (yeni !== onceki) { yigin.push(onceki); if (yigin.length > 50) yigin.shift(); }
      onceki = yeni; goster();
    });
    geri.addEventListener('click', function () {
      if (yigin.length) history.back();
      else MM.git('#ana');
    });
    goster();
  })();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    var q = new URLSearchParams(location.search), fazla = false; q.forEach(function (v, k) { if (KORU.indexOf(k) < 0) fazla = true; });
    if (fazla) { e.preventDefault(); MM.git(a.getAttribute('href')); }
  });
  window.addEventListener('hashchange', function () { setTimeout(function () { var m = document.getElementById('icerik'); if (m && document.activeElement === document.body) m.focus({ preventScroll: true }); }, 0); });

   
  var araAc = document.getElementById('ara-ac'), zil = document.getElementById('zil'), tema = document.getElementById('tema');
  araAc.querySelector('.ara-ikon').appendChild(gr.ikon('arama', 18));
  zil.querySelector('.zil-ikon').appendChild(gr.ikon('zil', 20));
  function temaIkonu() {
    var koyu = (document.documentElement.getAttribute('data-tema') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik')) === 'koyu';
    var k = tema.querySelector('.tema-ikon'); k.textContent = ''; k.appendChild(gr.ikon(koyu ? 'gun' : 'ay', 20)); tema.setAttribute('title', koyu ? 'Açık temaya geç' : 'Koyu temaya geç');
  }
  temaIkonu(); tema.addEventListener('click', function () { setTimeout(temaIkonu, 0); });
   
  var dilSag = tema.parentNode, dilKap = h('div', { sinif: 'dil-sec', role: 'group', 'aria-label': 'Dil / Language' });
  [['tr', 'TR', 'Türkçe'], ['en', 'EN', 'English']].forEach(function (d) {
    dilKap.appendChild(h('button', { type: 'button', sinif: 'dil-dugme' + (MM.dil() === d[0] ? ' secili' : ''), title: d[2], lang: d[0], 'aria-pressed': MM.dil() === d[0] ? 'true' : 'false', metin: d[1], onclick: function () { MM.dilSec(d[0]); } }));
  });
  dilSag.insertBefore(dilKap, tema);
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) araAc.querySelector('kbd').textContent = '⌘ K';

   
  var oz = null, ozYuk = null;
  function veriAl(zorla) { ozYuk = (MM.acikHazir || Promise.resolve()).then(function () { return MM.ozet.yukle(zorla); }).then(function (x) { oz = x; return x; }); return ozYuk; }

   
  var palet = null, sonOdak = null, tum = [], secimNo = 0, gorunen = [];
  var EYLEMLER = [
     
    { tur: 'Eylem', ad: 'Bildirimleri aç', alt: 'Uyarılar', fn: function () { setTimeout(function () { zil.click(); }, 50); } },
    { tur: 'Eylem', ad: 'Verileri yenile', alt: 'Kaynakları yeniden oku', fn: function () { veriAl(true).then(function () { MM.bildirimYenile && MM.bildirimYenile(); }).catch(function () { }); } }
  ];
  function normal(s) { return MM.aramaNorm ? MM.aramaNorm(s) : (s || '').toLocaleLowerCase('tr'); }   
  function yeniGorunum() { return !!(MM.gorunumYeni && MM.gorunumYeni()); }
  function ksOge(x, tur) { return { tur: tur, ad: x.ad, alt: x.alt, modul: x.modul, fn: function () { MM.kisayol.git(x); } }; }   
  function filtrele(ham) {
    var q = normal(ham).trim(), K = MM.kisayol;
    if (!q) {
      var sik = yeniGorunum() ? K.sik() : [];
      var kalan = K.bolumler().filter(function (b) { return !sik.some(function (s) { return s.modul === b.modul && s.ad === b.ad; }); });   
      return sik.map(function (x) { return ksOge(x, 'Sık arananlar'); }).concat(kalan.map(function (x) { return ksOge(x, 'Bölümler'); }), EYLEMLER);
    }
    var tok = q.split(/\s+/), sonuc = K.ara(q).map(function (r) { return { x: ksOge(r.x, 'Ekran'), s: r.s - 0.5 }; });
    tum.filter(function (x) { return x.tur !== 'Modül'; }).concat(EYLEMLER).forEach(function (x) {   
      var k = normal(x.k || x.ad + ' ' + x.alt); for (var i = 0; i < tok.length; i++) if (k.indexOf(tok[i]) < 0) return;
      var ad = normal(x.ad), s = ad === tok.join(' ') ? 0 : (ad.indexOf(tok[0]) === 0 ? 1 : (ad.indexOf(tok[0]) >= 0 ? 2 : 3));
      sonuc.push({ x: x, s: s });
    });
    if (MM.ykTani && MM.ykTani(q) && MM.ykErisim && MM.ykErisim()) {   
      var ykq = q; sonuc.push({ x: { tur: 'YK', ad: /^y[\s_-]*k[\s_-]*$/i.test(ykq) ? 'YK ekranı' : 'YK ' + ykq.toLocaleUpperCase('en'), alt: 'Hastane, siparişler ve hareketler tek ekranda', k: ykq, fn: function () { MM.ykAc(ykq); } }, s: -1 });
    }
    sonuc.sort(function (a, b) { return a.s - b.s; });
    var B = birlesik();   
    if (B && B.hazir()) B.ara(ham.trim()).forEach(function (k) {
      var d = dizinOge(B, k), ad = normal(d.ad);
      sonuc.push({ x: d, s: k.no ? -1 : (ad === tok.join(' ') ? 0 : (ad.indexOf(tok[0]) === 0 ? 1 : (ad.indexOf(tok[0]) >= 0 ? 2 : 3))) });   
    });
    sonuc.sort(function (a, b) { return a.s - b.s; });
    var yer = {}, tekil = [];
    sonuc.forEach(function (r) {   
      var z = r.x.tur + '|' + r.x.ad + '|' + (r.x.rota || r.x.href || '') + (r.x.ayirt || '');
      if (yer[z] === undefined) { yer[z] = tekil.length; tekil.push(r.x); } else if (r.x.dizin) tekil[yer[z]] = r.x;
    });
    var say = {}, grup = [], sira = {};
    tekil.forEach(function (x) {   
      if (sira[x.tur] === undefined) { sira[x.tur] = grup.length; grup.push([]); }
      if (grup[sira[x.tur]].length < 8) grup[sira[x.tur]].push(x);
    });
    var cikti = grup.reduce(function (a, g) { return a.concat(g); }, []);
    if (!cikti.length && K.sorabilir()) cikti = [{ tur: 'Asistan', ad: 'Asistana sor', alt: ham.trim(), modul: 'asistan', sor: true, fn: function () { K.sor(ham.trim()); } }];
    return cikti;
  }
   
  var HATA_AD = { fabrika: 'Makineler', dokuma: 'Makineler', eldiven: 'Eldiven', siparis: 'Siparişler', kalite: 'Kalite', isg: 'İSG', dmo: 'DMO', nakliye: 'Nakliye', stok: 'Stok', ihale: 'İhaleler', saha: 'İhaleler', sikayet: 'Şikâyetler', siparisler: 'Siparişler', 'siparisler-yonetim': 'Siparişler', sterilizasyon: 'Sterilizasyon' };
  MM.bolumHataAd = function (k) { var s = HATA_AD[k] || k; return MM.t ? MM.t(s) : s; };
  function hataNotu() {
    var Bh = birlesik(), ad = (oz || Bh) ? Object.keys((oz || {}).hata || {}).concat(Bh && Bh.hatalar ? Bh.hatalar() : []).map(function (k) { var s = HATA_AD[k] || k; return MM.t ? MM.t(s) : s; }).filter(function (x, i, a) { return a.indexOf(x) === i; }) : [];
    return ad.length ? h('p', { sinif: 'palet-not', metin: (MM.t ? MM.t('Verisi şu an alınamayan bölüm:') : 'Verisi şu an alınamayan bölüm:') + ' ' + ad.join(', ') }) : null;
  }
   
  MM.gorunurAlan = function (kap) {
    var v = window.visualViewport; if (!v) return function () { };
    function uy() {
      var klavye = window.innerHeight - v.height > 80 || v.offsetTop > 1;
      kap.style.top = klavye ? Math.max(0, v.offsetTop) + 'px' : ''; kap.style.height = klavye ? v.height + 'px' : ''; kap.style.bottom = klavye ? 'auto' : '';
    }
    v.addEventListener('resize', uy); v.addEventListener('scroll', uy); uy();
    return function () { v.removeEventListener('resize', uy); v.removeEventListener('scroll', uy); };
  };
  function birlesik() { return MM.herYerdeAra && MM.herYerdeAra.birlesik; }
  function dizinOge(B, k) {
    return { tur: B.tur(k.t), ad: MM.adTam(k.a), alt: MM.kayitAlt(k), rota: k.r, ayirt: /^(ihale|belge|urun)$/.test(k.t) ? '|' + (k.b || '') + '|' + (k.d || '') : '', dizin: true, fn: function (sorgu) { B.ac(k, function () { paletAc(sorgu); }); }, k: normal(k.a + ' ' + (k.b || '')) };
  }
  function paletCiz() {
    var liste = palet.querySelector('.palet-liste'), q = palet.querySelector('input').value;
    liste.textContent = '';
    gorunen = filtrele(q); if (secimNo >= gorunen.length) secimNo = 0;
    var Bd = birlesik(), okunuyor = !!(q.trim() && (!oz || (Bd && !Bd.hazir())));   
    if (!gorunen.length && !oz) { liste.appendChild(gr.iskelet('satir', 4)); return; }
    var yalnizSor = gorunen.length === 1 && gorunen[0].sor;
    if (!gorunen.length || (yalnizSor && !okunuyor)) { liste.appendChild(h('div', { sinif: 'palet-bos' }, [h('b', { metin: '“' + q + '” için sonuç yok' }), h('span', { metin: 'Konteyner no, sipariş no, hat/tezgâh no, belge adı veya modül adı deneyin.' })]));
      if (okunuyor) liste.appendChild(h('p', { sinif: 'palet-not palet-okunuyor', metin: 'Kaynaklar okunuyor…' })); var hb = hataNotu(); if (!gorunen.length) { if (hb) liste.appendChild(hb); return; } }
    var son = '';
    gorunen.forEach(function (x, i) {
      if (x.tur !== son) { son = x.tur; liste.appendChild(h('div', { sinif: 'palet-grup', role: 'presentation', metin: x.tur === 'Modül' && !q ? 'Modüller' : (x.tur === 'Eylem' ? 'Eylemler' : x.tur) })); }
      var o = h('div', { sinif: 'palet-oge' + (i === secimNo ? ' secili' : ''), role: 'option', id: 'palet-' + i, 'aria-selected': i === secimNo ? 'true' : 'false', onclick: function () { paletSec(i); }, onpointermove: function () { if (secimNo !== i) { secimNo = i; vurgu(); } } }, [
        h('span', { sinif: 'palet-ik' }, [x.modul ? MM.modulIkon(x.modul) : gr.ikon({ Konteyner: 'gemi', Sipariş: 'siparis', Makine: 'makineler', Belge: 'belge', Eylem: 'sag' }[x.tur] || 'sag', 18)]),
        h('span', { sinif: 'palet-ad' }, [h('b', { metin: x.dizin ? x.ad : MM.adTam(x.ad) }), h('small', { metin: MM.okunurAlt(x.alt) })])]);   
      liste.appendChild(o);
    });
    if (okunuyor) liste.appendChild(h('p', { sinif: 'palet-not palet-okunuyor', metin: 'Kaynaklar okunuyor…' }));
    var hn = hataNotu(); if (hn) liste.appendChild(hn);
  }
  function vurgu() {
    palet.querySelectorAll('.palet-oge').forEach(function (e, i) { e.classList.toggle('secili', i === secimNo); e.setAttribute('aria-selected', i === secimNo ? 'true' : 'false'); });
    var s = palet.querySelector('.palet-oge.secili'); if (s) { palet.querySelector('input').setAttribute('aria-activedescendant', s.id); s.scrollIntoView({ block: 'nearest' }); }
  }
  function paletSec(i) { var x = gorunen[i]; if (!x) return; var sorgu = palet.querySelector('input').value; paletKapat(); if (x.fn) x.fn(sorgu); else if (x.href) location.hash === x.href ? window.dispatchEvent(new Event('hashchange')) : MM.git(x.href); }
  function paletAc(sorgu) {
    if (nakliyeciMi()) return false;
    if (palet) return true; sonOdak = document.activeElement; secimNo = 0;
    var inp = h('input', { type: 'search', placeholder: 'Ekran, sipariş, konteyner, belge ara…', 'aria-label': 'Ara', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'palet-liste', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go' });
    palet = h('div', { sinif: 'palet-kap', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Ara ve git' }, [
      h('div', { sinif: 'palet-perde', onclick: paletKapat }),
      h('div', { sinif: 'palet' }, [
        h('div', { sinif: 'palet-ust' }, [gr.ikon('arama', 20), inp, h('button', { type: 'button', sinif: 'palet-kapat', 'aria-label': 'Kapat', onclick: paletKapat }, [gr.ikon('kapat', 18)])]),
        h('div', { sinif: 'palet-liste', id: 'palet-liste', role: 'listbox', 'aria-label': 'Sonuçlar' }),
        h('div', { sinif: 'palet-alt' }, [h('span', null, [h('kbd', { metin: '↑↓' }), ' seç']), h('span', null, [h('kbd', { metin: 'Enter' }), ' aç']), h('span', null, [h('kbd', { metin: 'Esc' }), ' kapat'])])])]);
    document.body.appendChild(palet); document.body.classList.add('palet-acik'); paletGorunur = MM.gorunurAlan(palet);
    inp.addEventListener('input', function () { secimNo = 0; paletCiz(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); secimNo = Math.min(gorunen.length - 1, secimNo + 1); vurgu(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); secimNo = Math.max(0, secimNo - 1); vurgu(); }
      else if (e.key === 'Enter') { e.preventDefault(); paletSec(secimNo); }
      else if (e.key === 'Tab') { e.preventDefault(); inp.focus(); }
    });
    palet.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); paletKapat(); } });
    if (typeof sorgu === 'string' && sorgu) inp.value = sorgu;
    paletCiz(); inp.focus();
    (oz ? Promise.resolve(oz) : veriAl()).then(function (x) { tum = MM.ozet.dizin(x); if (palet) paletCiz(); }).catch(function () { if (palet) paletCiz(); });
    if (oz && !tum.length) tum = MM.ozet.dizin(oz);
    var Bk = birlesik(); if (Bk) Bk.yukle().then(function () { if (palet) paletCiz(); });
    return true;
  }
  var paletGorunur = null;
  function paletKapat() { if (!palet) return; if (paletGorunur) { paletGorunur(); paletGorunur = null; } palet.remove(); palet = null; document.body.classList.remove('palet-acik'); if (sonOdak && sonOdak.focus) sonOdak.focus(); }
  araAc.addEventListener('click', function () { if (palet) return; paletAc(); });   
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); palet ? paletKapat() : paletAc(); }
    else if (e.key === '/' && !palet && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); paletAc(); }
  });
  MM.araAc = paletAc; MM.araAcik = function () { return !!palet; }; MM.araKapat = paletKapat;

   
  var panel = null, bildirim = [], okunanlar = {};
  try { okunanlar = window.MM_DEPO ? JSON.parse(window.MM_DEPO.getItem('mm-okunan') || '{}') : {}; } catch (e) { okunanlar = {}; }
  function anahtar(b) { return b.id + '|' + b.baslik; }
  function okunduYaz() { try { if (window.MM_DEPO) window.MM_DEPO.setItem('mm-okunan', JSON.stringify(okunanlar)); } catch (e) { } }
  function sayiGuncelle() {
    var n = bildirim.filter(function (b) { return b.sev === 'kritik' && !okunanlar[anahtar(b)]; }).length, e = zil.querySelector('.zil-sayi');    
    e.hidden = !n; e.textContent = n > 99 ? '99+' : String(n); zil.setAttribute('aria-label', 'Bildirimler' + (n ? ' — ' + n + ' kritik okunmamış' : ''));
  }
  var SEV = { kritik: ['Kritik', 'uyari'], uyari: ['Uyarı', 'uyari'], bilgi: ['Bilgi', 'bilgi'] };
  function panelCiz() {
    var g = panel.querySelector('.zil-liste'); g.textContent = '';
    if (!oz) { g.appendChild(gr.iskelet('satir', 3)); return; }
    if (!bildirim.length) {
      var hk = Object.keys(oz.hata);
      g.appendChild(gr.bos({ baslik: hk.length ? 'Bazı kaynaklar okunamadı' : 'Şu an bildirim yok', metin: hk.length ? 'Bazı bölümlerin verisi şu an alınamıyor' : 'Makine alarmı, süresi dolan konteyner, geciken sipariş ve yaklaşan belge tarihleri burada görünür.', tur: hk.length ? 'bekle' : 'veri' }));
      return;
    }
    var sonSev = '';
    bildirim.forEach(function (b) {
      var k = anahtar(b), s = SEV[b.sev];
      if (sonSev !== b.sev) { sonSev = b.sev; g.appendChild(h('div', { sinif: 'palet-grup', role: 'presentation', metin: b.sev === 'kritik' ? 'Kritik' : (b.sev === 'uyari' ? 'Diğer uyarılar' : 'Bilgi') })); }
      g.appendChild(h('a', { href: b.href, sinif: 'zil-oge sev-' + b.sev + (okunanlar[k] ? ' okundu' : ''), onclick: function () { okunanlar[k] = 1; okunduYaz(); sayiGuncelle(); panelKapat(); } }, [
        h('span', { sinif: 'zil-sev' }, [gr.ikon(b.sev === 'bilgi' ? 'bilgi' : 'uyari', 18)]),
        h('span', { sinif: 'zil-metin' }, [h('b', { metin: b.baslik }), h('small', { metin: b.metin }), h('em', { metin: s[0] + ' · ' + b.kaynak })])]));
    });
    var hn = hataNotu(); if (hn) g.appendChild(hn);
  }
  function panelAc() {
    if (nakliyeciMi()) return;
    if (panel) return panelKapat();
    panel = h('div', { sinif: 'zil-kap', role: 'dialog', 'aria-label': 'Bildirimler' }, [h('div', { sinif: 'palet-perde zil-perde', onclick: panelKapat }), h('div', { sinif: 'zil-panel' }, [
      h('div', { sinif: 'zil-ust' }, [h('h3', { metin: 'Bildirimler' }), h('button', { type: 'button', sinif: 'mini-dugme', onclick: function () { bildirim.forEach(function (b) { okunanlar[anahtar(b)] = 1; }); okunduYaz(); sayiGuncelle(); panelCiz(); } }, [gr.ikon('tik', 16), ' Okundu işaretle']), h('button', { type: 'button', sinif: 'ikon-dugme', 'aria-label': 'Kapat', onclick: panelKapat }, [gr.ikon('kapat', 18)])]),
      h('div', { sinif: 'zil-liste' }), h('p', { sinif: 'zil-dip' }, ['Uyarılar verilerden türetilir; kaynak güncelliği her modülde yazılıdır. ', h('button', { type: 'button', sinif: 'zil-tur', metin: 'Tanıtımı yeniden göster', onclick: function () { panelKapat(); setTimeout(function () { MM.tanitimAc && MM.tanitimAc(); }, 0); } })])])]);
    document.body.appendChild(panel); zil.setAttribute('aria-expanded', 'true'); panelCiz();
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') panelKapat(); });
    var ilk = panel.querySelector('.zil-oge, .ikon-dugme'); if (ilk) ilk.focus();
  }
  function panelKapat() { if (!panel) return; panel.remove(); panel = null; zil.setAttribute('aria-expanded', 'false'); zil.focus(); }
  zil.addEventListener('click', panelAc);
  var SIRA = { kritik: 0, uyari: 1, bilgi: 2 };
  MM.bildirimYenile = function () { bildirim = oz ? MM.ozet.bildirimler(oz).map(function (b, i) { b.__i = i; return b; }).sort(function (a, b) { return (SIRA[a.sev] - SIRA[b.sev]) || (a.__i - b.__i); }) : []; tum = oz ? MM.ozet.dizin(oz) : tum; sayiGuncelle(); if (panel) panelCiz(); if (palet) paletCiz(); };
  MM.bildirimTazele = function () { return veriAl(true).then(function () { MM.bildirimYenile(); }).catch(function () { }); };   
  function yukleVeBildir() { veriAl().then(function () { MM.bildirimYenile(); }).catch(function () { }); }
  window.addEventListener('DOMContentLoaded', yukleVeBildir); if (document.readyState !== 'loading') yukleVeBildir();
  setInterval(function () { if (!document.hidden) veriAl(true).then(function () { MM.bildirimYenile(); }).catch(function () { }); }, 300000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) yukleVeBildir(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel && !palet) panelKapat(); });

   
  var q = new URLSearchParams(location.search);
  if (q.get('palet')) setTimeout(function () { paletAc(); var i = document.querySelector('.palet input'); if (i) { i.value = q.get('palet') === '1' ? 'HAMU' : q.get('palet'); i.dispatchEvent(new Event('input')); } }, 400);
  if (q.get('zil')) setTimeout(function () { veriAl().then(function () { MM.bildirimYenile(); panelAc(); }); }, 400);
})();
