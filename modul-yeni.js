


(function () {
  'use strict';
  var MM = window.MM, gr = MM.gr, h = MM.h;
  var toastEl = null, toastT = null;
  function bildir(m) { if (!toastEl) { toastEl = h('div', { sinif: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(toastEl); } toastEl.textContent = m; toastEl.classList.add('goster'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('goster'); }, 2800); }
  function ornekEt(t) { return h('span', { sinif: 'etiket ornek', metin: t || 'ÖRNEK' }); }
  function adimlar(l) { return h('ul', { sinif: 'ozellik-liste' }, l.map(function (x) { return h('li', null, [gr.ikon('tik', 16), h('span', { metin: x })]); })); }
  function bekleyen(l) { return h('div', { sinif: 'bekle-liste' }, l.map(function (x) { return h('div', { sinif: 'bekle-oge' }, [h('span', { sinif: 'bekle-ik' }, [gr.ikon(x[0], 18)]), h('div', null, [h('b', { metin: x[1] }), h('small', { metin: x[2] })]), h('span', { sinif: 'etiket kismi', metin: 'bekliyor' })]); })); }

  function kabuk(kok, o) {
    kok.appendChild(gr.sayfaBasi({ baslik: o.ad, alt: o.alt }));
    if (!o.canli) kok.appendChild(h('div', { sinif: 'bant ornek', role: 'status', metin: 'ÖNİZLEME — ÖRNEK VERİ: bu ekran taslaktır, rakamlar sahte, hiçbir düğme kayıt yapmaz' }));
    kok.appendChild(h('div', { sinif: 'yeni-izgara tek' }, [h('div', { sinif: 'yeni-onizleme' }, [o.govde])]));   
  }
  function darMi() { return !!(window.matchMedia && window.matchMedia('(max-width: 599px)').matches); }
   
  function darDiz(dugumler, sinif, n, ad) {
    if (!darMi() || dugumler.length <= n) return h('div', { sinif: sinif }, dugumler);
    var kalan = dugumler.slice(n);
    return h('div', null, [h('div', { sinif: sinif }, dugumler.slice(0, n)), gr.acilir('Diğer ' + kalan.length + ' ' + ad, h('div', { sinif: sinif }, kalan))]);
  }
  function aralik(n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f(i)); return a; }

   
   
  MM.moduller.ik = function (kok) {
    var tur = 'Yıllık izin', bas = '', bit = '';
    var halka = (function () { var W = 140, r = 56, c = 2 * Math.PI * r, k = 14 / 22; var s = gr.s('svg', { viewBox: '0 0 ' + W + ' ' + W, width: 130, height: 130, role: 'img', 'aria-label': 'Örnek izin bakiyesi: 22 günden 8 gün kullanıldı, 14 gün kaldı' });
      s.appendChild(gr.s('circle', { cx: 70, cy: 70, r: r, 'class': 'dm-hk-iz', fill: 'none', stroke: 'var(--yuzey3)', 'stroke-width': 14 })); s.appendChild(gr.s('circle', { cx: 70, cy: 70, r: r, fill: 'none', stroke: 'var(--s1)', 'stroke-width': 14, 'stroke-dasharray': (c * k).toFixed(1) + ' ' + c, 'stroke-linecap': 'round', transform: 'rotate(-90 70 70)' }));
      s.appendChild(gr.s('text', { x: 70, y: 70, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: 'var(--yazi)' }, ['14'])); s.appendChild(gr.s('text', { x: 70, y: 90, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--soluk)' }, ['gün kaldı'])); return s; })();
    var bakiye = gr.kart({ baslik: 'İzin bakiyem', alt: 'Yıllık izin (örnek)', eylem: ornekEt(), govde: h('div', { sinif: 'ik-bakiye' }, [halka, h('dl', { sinif: 'degerler' }, [h('dt', { metin: 'Hak edilen' }), h('dd', { metin: '22 gün' }), h('dt', { metin: 'Kullanılan' }), h('dd', { metin: '8 gün' }), h('dt', { metin: 'Bekleyen talep' }), h('dd', { metin: '0' })])]) });
    var tarih = function (ad, set) { return h('label', { sinif: 'alan' }, [h('span', { metin: ad }), h('input', { type: 'date', oninput: function (e) { set(e.target.value); } })]); };
    var form = gr.kart({ baslik: 'İzin talebi', alt: 'Yöneticiye gider (örnek akış)', eylem: ornekEt(), govde: h('form', { sinif: 'ik-form', onsubmit: function (e) { e.preventDefault(); bildir('Önizleme: talep gönderilmedi. Gerçek sürümde yöneticiye iletilir.'); } }, [
      h('label', { sinif: 'alan' }, [h('span', { metin: 'İzin türü' }), h('select', { onchange: function (e) { tur = e.target.value; } }, ['Yıllık izin', 'Mazeret izni', 'Ücretsiz izin'].map(function (t) { return h('option', { metin: t }); }))]),
      tarih('Başlangıç', function (v) { bas = v; }), tarih('Bitiş', function (v) { bit = v; }),
      h('label', { sinif: 'alan tam' }, [h('span', { metin: 'Not (isteğe bağlı)' }), h('input', { type: 'text', placeholder: 'Örnek açıklama', maxlength: 120 })]),
      h('button', { type: 'submit', sinif: 'dugme' }, [gr.ikon('gonder', 18), ' Talep gönder (örnek)'])]) });
    var aylar = ['Ekim', 'Eylül', 'Ağustos', 'Temmuz'], aylarNo = [9, 8, 7, 6], buAy = new Date().getMonth(), buYil = new Date().getFullYear();    
    var bordro = gr.kart({ baslik: 'Bordro pusulası', alt: 'Yalnız kişinin kendisi görür', eylem: ornekEt(), govde: darDiz(aylar.map(function (a, i) { return h('div', { sinif: 'pusula' }, [h('span', { sinif: 'pusula-ik' }, [gr.ikon('belge', 20)]), h('div', null, [h('b', { metin: a + ' ' + (aylarNo[i] > buAy ? buYil - 1 : buYil) + ' pusulası' }), h('small', { metin: 'PDF · örnek dosya' })]), h('button', { type: 'button', sinif: 'mini-dugme', onclick: function () { bildir('Önizleme: gerçek pusula yok. Gerçek sürümde yalnız oturum açan kişinin kayıtları açılır.'); } }, [gr.ikon('kilit', 16), ' Aç'])]); }), 'pusula-liste', 2, 'pusula') });
    var duyuru = gr.kart({ baslik: 'Duyurular', eylem: ornekEt(), govde: h('ul', { sinif: 'liste' }, [['ÖRNEK duyuru: yıllık izin planı', '3 gün önce'], ['ÖRNEK duyuru: İSG eğitimi takvimi', '1 hafta önce']].map(function (d) { return h('li', null, [h('span', { metin: d[0] }), h('span', { sinif: 'soluk', metin: d[1] })]); })) });
    var formOge = darMi() ? gr.acilir('İzin talebi', form, { say: 'örnek' }) : form;
    kabuk(kok, { ad: 'İK', alt: 'İzin, bordro pusulası, duyurular', govde: h('div', { sinif: 'iki-kolon' }, [h('div', { sinif: 'yigin' }, [bakiye, formOge]), h('div', { sinif: 'yigin' }, [bordro, duyuru])]), });
  };

   
  MM.moduller.onay = function (kok) {
    var ORN = [['ÖRNEK-001', 'Satınalma siparişi onayı', 'Satınalma', 'bekleyen', 'ÖRNEK tedarikçi · ÖRNEK tutar', 'Yetkili onayı gerekir'], ['ÖRNEK-002', 'Müşteri satış siparişi kaydı', 'Satış', 'bekleyen', 'ÖRNEK hastane · 3 kalem', 'Satış yetkilisi onayı gerekir'], ['ÖRNEK-003', 'Şirket dışı bilgilendirme maili', 'İletişim', 'bekleyen', 'ÖRNEK alıcı · taslak metin', 'Gönderimden önce yetkili içeriği görür'], ['ÖRNEK-004', 'e-fatura gönderimi', 'Fatura', 'onaylanan', 'ÖRNEK belge no', 'Yetkili onayı verildi'], ['ÖRNEK-005', 'Fiyat revizyonu girişi', 'İhale', 'reddedilen', 'ÖRNEK ihale', 'Karar sahibi onaylamadı']];
    var filtre = 'bekleyen', secili = ORN[0][0], govde = h('div');
    function ciz() {
      govde.textContent = ''; var l = ORN.filter(function (x) { return x[3] === filtre; }); if (!l.some(function (x) { return x[0] === secili; })) secili = l[0] ? l[0][0] : null;
      var say = function (f) { return ORN.filter(function (x) { return x[3] === f; }).length; };
      govde.appendChild(gr.cipler([['bekleyen', 'Bekleyen', say('bekleyen')], ['onaylanan', 'Onaylanan', say('onaylanan')], ['reddedilen', 'Reddedilen', say('reddedilen')]], filtre, function (v) { filtre = v; ciz(); }, 'Onay durumu'));
      var liste = h('div', { sinif: 'inbox-liste', role: 'listbox', 'aria-label': 'Onay kutusu' }), ayr = h('div', { sinif: 'inbox-detay' });
      l.forEach(function (x) { liste.appendChild(h('button', { type: 'button', role: 'option', 'aria-selected': String(x[0] === secili), sinif: 'inbox-oge' + (x[0] === secili ? ' secili' : ''), onclick: function () { secili = x[0]; ciz(); } }, [h('span', { sinif: 'inbox-ik' }, [gr.ikon('onay', 18)]), h('span', { sinif: 'palet-ad' }, [h('b', { title: x[1], metin: x[1] }), h('small', { metin: x[2] + ' · ' + x[4] })]), ornekEt()])); });
      if (!l.length) liste.appendChild(h('p', { sinif: 'veri-yok', metin: 'Bu durumda örnek kayıt yok.' }));
      var s = ORN.filter(function (x) { return x[0] === secili; })[0];
      if (s) {
        ayr.appendChild(h('div', { sinif: 'kart2-ust' }, [h('div', null, [h('h3', { metin: s[1] }), h('p', { sinif: 'kart2-alt', metin: 'Talep no ' + s[0] + ' · ' + s[2] })]), ornekEt()]));
        var dl = h('dl', { sinif: 'degerler' }); [['Konu', s[4]], ['Onay kuralı', s[5]], ['Durum', { bekleyen: 'Karar bekliyor', onaylanan: 'Onaylandı', reddedilen: 'Reddedildi' }[s[3]]], ['Onay yolu', 'Mevcut onay akışı']].forEach(function (c) { dl.appendChild(h('dt', { metin: c[0] })); dl.appendChild(h('dd', { metin: c[1] })); });
        ayr.appendChild(dl);
        if (s[3] === 'bekleyen') ayr.appendChild(h('div', { sinif: 'onay-dugme' }, [h('button', { type: 'button', sinif: 'dugme', disabled: true, title: 'Önizleme: kayıt yapmaz' }, [gr.ikon('tik', 18), ' ONAY']), h('button', { type: 'button', sinif: 'dugme ikincil', disabled: true, title: 'Önizleme: kayıt yapmaz' }, [gr.ikon('kapat', 18), ' RED'])]));
      }
      govde.appendChild(h('div', { sinif: 'inbox' }, [liste, ayr]));
    }
    ciz();
    kabuk(kok, { ad: 'Onaylar', alt: 'Onay kutusu — tek dokunuşla ONAY / RED', govde: darMi() ? h('div', { sinif: 'onay-dar' }, [govde]) : gr.kart({ baslik: 'Onay kutusu', alt: 'Bekleyen ve karara bağlanan onaylar', eylem: ornekEt(), govde: govde }), });
  };

   
  

  var AS = MM.asistanDurum = MM.asistanDurum || { gecmis: [], bekleyen: false, ui: null };
  function Tt(k) { return MM.t ? MM.t(k) : k; }
  var AS_KLASOR_AD = {};
  function asBalon(o) {
    var kaynaklar = o.klasorler;
    var ekSatir = null;
    if (o.k === 'kullanici' && o.ekBilgi && o.ekBilgi.length) {   
      ekSatir = h('div', { sinif: 'kaynak-satir as-ek-satir' }, o.ekBilgi.map(function (e) {
        var sil = h('button', { type: 'button', sinif: 'as-ek-sil', metin: Tt('Sil') });
        sil.addEventListener('click', async function () {
          if (!o.soruId || sil.disabled) return;
          sil.disabled = true;
          try { await window.MMVeri.sohbetEkSil(o.soruId, e.n, e.tur); sil.parentNode.classList.add('as-ek-silindi'); sil.parentNode.querySelector('.as-ek-ad').textContent = Tt('Ek silindi'); sil.remove(); }
          catch (err) { sil.disabled = false; sil.textContent = Tt('Silinemedi, tekrar dene'); }
        });
        return h('span', { sinif: 'as-ek-cip' }, [h('span', { sinif: 'as-ek-ad', metin: e.ad + ' · ' + Math.max(1, Math.round(e.boyut / 1024)) + ' KB' }), sil]);
      }));
    }
    var m = h('div', { sinif: 'mesaj ' + o.k }, [h('div', { sinif: 'balon' }, [o.alinti ? h('p', { sinif: 'soluk kucuk', metin: o.alinti }) : null, h('p', { metin: o.metin }), ekSatir, kaynaklar && kaynaklar.length ? h('div', { sinif: 'kaynak-satir' }, [h('span', { sinif: 'soluk kucuk', metin: Tt('Dayandığı bilgiler:') })].concat(kaynaklar.map(function (k) { return h('span', { sinif: 'kaynak-rozet' }, [gr.ikon('belge', 14), AS_KLASOR_AD[k] || k]); }))) : null])]);
    if (o.kanal === 'whatsapp') m.firstChild.appendChild(h('small', { sinif: 'soluk kucuk', metin: 'WhatsApp' }));
    if (o.k === 'kullanici' && o.gecikmis) m.firstChild.appendChild(h('p', { sinif: 'soluk kucuk as-gecikmeli', role: 'status', metin: Tt('Gecikmeli — cevap gelince burada görünecek.') }));
    if (o.k === 'kullanici') o.dom = m;
    return m;
  }
  function asMailHref(govde) { var p = window.MM.talimatPosta || ''; if (!p) return ''; return 'mailto:' + p + '?subject=' + encodeURIComponent('[Talimat] App asistan sorusu') + (govde ? '&body=' + encodeURIComponent(govde) : ''); }
  function asEylemSatiri(o) {   
    var ic = [];
    if (o.hata) { var yd = h('button', { type: 'button', sinif: 'dugme ikincil', metin: Tt('Yeniden dene') }); yd.addEventListener('click', function () { asGonder(o.soru, true, o.ekler, o.km); }); ic.push(yd); }
    ic.push(h('a', { sinif: 'dugme ikincil', href: asMailHref(o.soru), hidden: !asMailHref(o.soru), metin: Tt('İş olarak ilet') }));
    return h('div', { sinif: 'kaynak-satir' }, ic);
  }
  function asUiGuncelle() {
    var u = AS.ui; if (!u || !u.akis.isConnected) return;
    if (u.yaziyor && u.yaziyor.parentNode) u.yaziyor.parentNode.removeChild(u.yaziyor);
    if (AS.bekleyen) { u.yaziyor = h('div', { sinif: 'mesaj asistan yaziyor', role: 'status' }, [h('div', { sinif: 'balon' }, [h('p', { sinif: 'soluk', metin: Tt('yazıyor…') })])]); u.akis.appendChild(u.yaziyor); }
    if (u.dugme) u.dugme.disabled = AS.bekleyen;
    u.akis.scrollTop = u.akis.scrollHeight;
  }
  function asGecmisAnahtari(o) { return o.k + ':' + o.soruId; }

  function asGecmisKur(ui) {
    var akis = ui.akis, sayfalar = [], sira = 0, balonlar = new Set(), appBalonlari = new Map();
    var eski = h('button', { type: 'button', sinif: 'dugme ikincil', metin: Tt('Daha eski') });
    var yenile = h('button', { type: 'button', sinif: 'dugme ikincil', metin: Tt('Geçmişi yenile') });
    var dugmeler = h('div', { sinif: 'kaynak-satir' }, [eski, yenile]);
    ui.gecmisSil = function (o) {
      if (!o.soruId) return;
      var anahtar = asGecmisAnahtari(o), balon = appBalonlari.get(anahtar);
      if (balon) { balon.remove(); balonlar.delete(balon); appBalonlari.delete(anahtar); }
    };
    function sayfaEkle() {
      var sayfa = sayfalar[sira++], ref = dugmeler.nextSibling;
      var canli = new Set(AS.gecmis.filter(function (o) { return o.soruId; }).map(asGecmisAnahtari));
      sayfa.slice().reverse().forEach(function (k) {
        var o = { k: k.rol, metin: k.metin, kanal: k.kanal };
        var anahtar = asGecmisAnahtari({ k: k.rol, soruId: k.kaynak });
        if (k.kanal === 'app' && canli.has(anahtar)) return;
        var balon = asBalon(o);
        akis.insertBefore(balon, ref);
        balonlar.add(balon);
        if (k.kanal === 'app') appBalonlari.set(anahtar, balon);
      });
      eski.hidden = sira >= sayfalar.length;
    }
    eski.addEventListener('click', function () {
      if (sira >= sayfalar.length) return;
      var yukseklik = akis.scrollHeight, ust = akis.scrollTop;
      sayfaEkle();
      akis.scrollTop = ust + akis.scrollHeight - yukseklik;
    });
    var istek = 0;
    async function yukle() {
      var s = ++istek;
      yenile.disabled = true;
      var alinan = await window.MMVeri.sohbetGecmisi();
      if (s !== istek || AS.ui !== ui || !akis.isConnected) return;
      yenile.disabled = false;
      balonlar.forEach(function (balon) { balon.remove(); });
      balonlar.clear(); appBalonlari.clear(); dugmeler.remove();
      sayfalar = alinan; sira = 0;
      if (sayfalar.length) {
        akis.insertBefore(dugmeler, akis.firstChild);
        sayfaEkle();
      }
      if (ui.bos) ui.bos.hidden = balonlar.size > 0;
      akis.scrollTop = akis.scrollHeight;
    }
    yenile.addEventListener('click', yukle);
    return yukle;
  }
  function asEkle(o, sonra) {   
    o.ts = Date.now();
    var ix = sonra ? AS.gecmis.indexOf(sonra) : -1;
    if (ix >= 0) AS.gecmis.splice(ix + 1, 0, o); else AS.gecmis.push(o);
    if (AS.gecmis.length > 40) AS.gecmis.shift();
    var u = AS.ui;
    if (u && u.akis.isConnected) {
      if (u.gecmisSil) u.gecmisSil(o);
      var bosEl = u.akis.querySelector('.asistan-bos'); if (bosEl) bosEl.remove();
      var balon = asBalon(o), eylem = (o.soru && o.k === 'asistan') ? asEylemSatiri(o) : null;
      var ref = (ix >= 0 && sonra.dom && sonra.dom.parentNode === u.akis) ? sonra.dom : null;
      if (ref) { u.akis.insertBefore(balon, ref.nextSibling); if (eylem) u.akis.insertBefore(eylem, balon.nextSibling); }
      else { u.akis.appendChild(balon); if (eylem) u.akis.appendChild(eylem); }
    }
    asUiGuncelle();
  }
  function asBitir(o, sonra) { AS.bekleyen = false; AS.bekleyenId = null; asEkle(o, sonra); if (typeof MM.asistanDegisti === 'function') { try { MM.asistanDegisti(); } catch (e) {   } } }
  var AS_BEKLE_ANAHTAR = 'mm_as_bekleyen';
  function asBekleListe() { try { var l = JSON.parse(sessionStorage.getItem(AS_BEKLE_ANAHTAR) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function asBekleEkle(v) { try { var l = asBekleListe().filter(function (x) { return x && x.id !== v.id; }); l.push(v); sessionStorage.setItem(AS_BEKLE_ANAHTAR, JSON.stringify(l.slice(-5))); } catch (e) {   } }
  function asBekleSil(id) { try { var l = asBekleListe().filter(function (x) { return x && x.id !== id; }); if (l.length) sessionStorage.setItem(AS_BEKLE_ANAHTAR, JSON.stringify(l)); else sessionStorage.removeItem(AS_BEKLE_ANAHTAR); } catch (e) {   } }
  function asGecBasla(km) { km.gecikmis = true; if (km.dom && !km.dom.querySelector('.as-gecikmeli') && km.dom.firstChild) km.dom.firstChild.appendChild(h('p', { sinif: 'soluk kucuk as-gecikmeli', role: 'status', metin: Tt('Gecikmeli — cevap gelince burada görünecek.') })); }
  function asGecKaldir(km) { if (!km) return; km.gecikmis = false; var g = km.dom && km.dom.querySelector('.as-gecikmeli'); if (g) g.remove(); }
  function asBeklemeBirak(id) { if (AS.bekleyenId === id) { AS.bekleyen = false; AS.bekleyenId = null; asUiGuncelle(); } }   
  function asSonuc(id, o, km, soru) {   
    o.alinti = '↳ ' + String(soru || '').slice(0, 60);
    if (AS.bekleyenId === id) { delete o.alinti; asBitir(o, km); return; }
    asEkle(o, km);
    if (typeof MM.asistanDegisti === 'function') { try { MM.asistanDegisti(); } catch (e) {   } }
  }
  AS.goruldu = AS.goruldu || {}; AS.yoklayan = AS.yoklayan || {};
  function asYokla(id, soru, gecen, bekle, km) {
    AS.yoklayan[id] = true;
    setTimeout(async function () {
      if (AS.goruldu[id]) { delete AS.yoklayan[id]; return; }
      var c = null;
      try { c = await window.MMVeri.sohbetCevap(id); } catch (e) { c = null; }
      if (AS.goruldu[id]) { delete AS.yoklayan[id]; return; }   
      if (c) {
        AS.goruldu[id] = true; delete AS.yoklayan[id]; asBekleSil(id); asGecKaldir(km);
        MM.asistanSon = { metin: String(c.cevap || ''), ts: Date.now() };
        asSonuc(id, { k: 'asistan', metin: String(c.cevap || ''), klasorler: c.klasorler, soru: soru, soruId: id }, km, soru); return;
      }
      gecen += bekle;
      if (gecen >= 1800000) { delete AS.yoklayan[id]; asBekleSil(id); asGecKaldir(km); asSonuc(id, { k: 'asistan', metin: Tt('Cevap gecikti. Yeniden sorabilir ya da iş olarak iletebilirsiniz.'), soru: soru, hata: true }, km, soru); return; }
      if (gecen >= 300000 && km && !km.gecikmis) {   
        asGecBasla(km); asBeklemeBirak(id);
      }
      asYokla(id, soru, gecen, gecen >= 300000 ? 30000 : Math.min(15000, bekle + 2500), km);
    }, bekle);
  }
  function asDevam() {   
    asBekleListe().forEach(function (v) {
      if (!v || !v.id || AS.goruldu[v.id] || AS.yoklayan[v.id]) return;
      var gecen = Math.max(0, Date.now() - (v.ts || 0));   
      if (gecen >= 1800000) { asBekleSil(v.id); return; }
      var soru = String(v.soru || ''), km = { k: 'kullanici', metin: soru, soruId: v.id };
      asEkle(km);
      if (gecen < 300000) { if (!AS.bekleyen) { AS.bekleyen = true; AS.bekleyenId = v.id; asUiGuncelle(); } asYokla(v.id, soru, gecen, 5000, km); }
      else { asGecBasla(km); asYokla(v.id, soru, gecen, 1000, km); }
    });
  }
  async function asGonder(soru, tekrar, ekler, eskiKm) {
    soru = String(soru || '').trim().slice(0, 1000);
    if (!soru || AS.bekleyen) return false;
    AS.bekleyen = true;
    ekler = Array.isArray(ekler) ? ekler : [];
    var km = { k: 'kullanici', metin: soru, ekBilgi: ekler.map(function (e, i) { return { n: i + 1, tur: e.tur, boyut: e.boyut, ad: e.ad || (e.tur === 'pdf' ? 'belge.pdf' : 'fotoğraf.jpg') }; }) };
    if (tekrar && eskiKm) km = eskiKm;   
    if (!tekrar) asEkle(km); else asUiGuncelle();
    try { var s = await window.MMVeri.sohbetSor(soru, null, ekler); km.soruId = s.id; AS.bekleyenId = s.id; asBekleEkle({ id: s.id, soru: soru, ts: Date.now() }); asYokla(s.id, soru, 0, 5000, km); }
    catch (err) { asBitir({ k: 'asistan', metin: Tt('Soru iletilemedi') + ' (' + (err && err.message ? err.message : Tt('hata')) + ').', soru: soru, hata: true, ekler: ekler, km: km }); }
    return true;
  }
  MM.asistanSohbet = function () {
    var rol = MM.rol(), roller = (window.MM_AYAR.roller || {}), KAYNAK = [['eldiven', 'Eldiven haritası'], ['siparis', 'Siparişler'], ['makineler', 'Makineler'], ['kalite', 'Kalite belgeleri'], ['isg', 'İSG takvimi'], ['stok', 'Stok'], ['ik', 'İK (yalnız kendi kaydın)'], ['finans', 'Finans'], ['muhasebe', 'Muhasebe']];
    var erisilen = KAYNAK.filter(function (k) { return MM.acik(k[0]) && window.MMVeri.ozelErisim(k[0]) && ((roller[k[0]] || []).indexOf(rol) >= 0 || (window.MMVeri.mod() === 'graph' && !!(window.MM_AYAR.ozelErisim || {})[k[0]])); });
    var sohbetDurum = window.MMVeri.sohbetAcik ? window.MMVeri.sohbetAcik() : { acik: false, neden: 'kapali' };
    KAYNAK.forEach(function (k) { AS_KLASOR_AD[k[0]] = k[1]; });
    var akis = h('div', { sinif: 'sohbet-akis', 'aria-live': 'polite' });
    var ui = { akis: akis, dugme: null, yaziyor: null };
    AS.ui = ui;
    var sohbetGovde = h('div', { sinif: 'sohbet' });
    function mailGorunum(metin, yeniden) {
      sohbetGovde.textContent = '';
      sohbetGovde.appendChild(h('p', { metin: Tt(metin) }));
      if (yeniden) { var yd = h('button', { type: 'button', sinif: 'dugme ikincil', metin: Tt('Yeniden dene') }); yd.addEventListener('click', function () { kapiAc(true); }); sohbetGovde.appendChild(yd); }
      sohbetGovde.appendChild(h('a', { sinif: 'dugme dugme-mail', href: asMailHref(''), hidden: !asMailHref(''), metin: Tt('Soruyu mail ile ilet') }));
    }
    function acikGorunum() {
      sohbetGovde.textContent = '';
      var giriKutu = h('input', { type: 'text', maxlength: '1000', placeholder: Tt('Sorunuzu yazın…'), 'aria-label': Tt('Sorunuz'), autocomplete: 'off' });
      var gonderDugme = h('button', { type: 'submit', sinif: 'dugme', 'aria-label': Tt('Gönder') }, [gr.ikon('gonder', 18)]);
      ui.dugme = gonderDugme;
      
      var ekler = [], ekPanel = h('div', { sinif: 'as-ek-panel', hidden: true }), ekDugme = null, ekGirdi = null, ekHata = '';
      function ekCiz() {
        ekPanel.textContent = '';
        ekPanel.hidden = !ekler.length;
        if (!ekler.length) return;
        ekPanel.appendChild(h('p', { sinif: 'as-ek-uyari', metin: Tt('Yalnız ürün, ambalaj, etiket ve belge ekleyin. Hasta, hasta yakını, sağlık personeli yüzü, hasta bilekliği ya da dosyası, kimlik ve reçete eklemeyin. Ekler yalnız sizin klasörünüzde 30 gün saklanır, sonra silinir. Asistan eki okur ve cevabında kullanır.') }));
        ekler.forEach(function (e, i) {
          var kaldir = h('button', { type: 'button', sinif: 'as-ek-sil', metin: Tt('Kaldır') });
          kaldir.addEventListener('click', function () { ekler.splice(i, 1); ekCiz(); });
          ekPanel.appendChild(h('span', { sinif: 'as-ek-cip' }, [h('span', { sinif: 'as-ek-ad', metin: e.ad + ' · ' + Math.max(1, Math.round(e.boyut / 1024)) + ' KB' }), kaldir]));
        });
        if (ekDugme) ekDugme.disabled = ekler.length >= 3;
      }
      if (window.MMVeri.sohbetEkAcik && window.MMVeri.sohbetEkAcik()) {
        ekGirdi = h('input', { type: 'file', accept: 'image/jpeg,image/png,application/pdf', multiple: true, hidden: true });
        ekDugme = h('button', { type: 'button', sinif: 'dugme ikincil as-ek-dugme', 'aria-label': Tt('Dosya ekle'), metin: Tt('Dosya ekle') });
        ekDugme.addEventListener('click', function () { if (ekler.length < 3) ekGirdi.click(); });
        ekGirdi.addEventListener('change', async function () {
          var secilen = Array.prototype.slice.call(ekGirdi.files || []); ekGirdi.value = '';
          for (var i = 0; i < secilen.length && ekler.length < 3; i++) {
            try { var e = await window.MMVeri.sohbetEkHazirla(secilen[i]); e.ad = (e.tur === 'pdf' ? 'belge-' : 'foto-') + (ekler.length + 1) + '.' + e.tur; ekler.push(e); }
            catch (err) { ekHata = (err && err.kod === 'bicim' && err.ayrinti) || 'Ek eklenemedi'; }
          }
          ekCiz();
          if (ekHata) { ekPanel.hidden = false; ekPanel.appendChild(h('p', { sinif: 'as-ek-uyari', role: 'alert', metin: Tt(ekHata) })); ekHata = ''; }
        });
      }
      var giris = h('form', { sinif: 'sohbet-giris', onsubmit: function (e) {
        e.preventDefault();
        var soru = giriKutu.value.trim().slice(0, 1000);
        if (!soru || AS.bekleyen) return;
        giriKutu.value = '';
        var gidecek = ekler.slice(); ekler = []; ekCiz();
        asGonder(soru, false, gidecek);
      } }, [ekDugme, ekGirdi, giriKutu, gonderDugme]);
      [akis, ekPanel, giris, h('p', { sinif: 'soluk kucuk', metin: Tt('Sorular ve cevaplar denetim için kayda alınır, 90 gün saklanır.') })].forEach(function (x) { sohbetGovde.appendChild(x); });
      AS.gecmis.forEach(function (o) { akis.appendChild(asBalon(o)); if (o.soru && o.k === 'asistan') akis.appendChild(asEylemSatiri(o)); });   
      if (!AS.gecmis.length) { asDevam(); }
      if (!AS.gecmis.length) {   
        var ORNEK = { siparis: 'Açık siparişlerin durumu nedir?', makineler: 'Bugün hangi makinelerde duruş var?', stok: 'Kritik stok seviyesindeki ürünler hangileri?', eldiven: 'Eldiven konteynerlerinin durumu nedir?' };
        var chipler = erisilen.filter(function (k) { return ORNEK[k[0]]; }).slice(0, 4).map(function (k) {
          var c = h('button', { type: 'button', sinif: 'asistan-ornek', metin: Tt(ORNEK[k[0]]) });
          c.addEventListener('click', function () { giriKutu.value = Tt(ORNEK[k[0]]); giriKutu.focus(); });
          return c;
        });
        ui.bos = h('div', { sinif: 'asistan-bos' }, [h('strong', { metin: Tt('Merhaba, size nasıl yardımcı olabilirim?') }), h('p', { sinif: 'soluk', metin: Tt('Aşağıya sorunuzu yazın; yanıtı yetkiniz olan bölümlerden hazırlarım.') }), chipler.length ? h('div', { sinif: 'asistan-ornekler' }, chipler) : null]);
        akis.appendChild(ui.bos);
      }
      asUiGuncelle();
      if (window.MMVeri.sohbetGecmisi) asGecmisKur(ui)();
    }
    function kapiAc(zorla) {
      sohbetGovde.textContent = '';
      sohbetGovde.appendChild(h('p', { sinif: 'soluk kucuk', metin: Tt('Asistan hazırlanıyor…') }));
      var kapiMail = function () { mailGorunum('Asistan şu an yanıt vermiyor. Sorunuzu mail ile iletin; cevap kendi yetkinize göre verilir.', true); };
      window.MMVeri.sohbetKapi(zorla === true).then(function (k) { if (k && k.acik) acikGorunum(); else kapiMail(); }, kapiMail);
    }
    if (!sohbetDurum.acik) {
      
      mailGorunum('Asistan yazma özelliği kurulunca bu ekrandan soru sorabileceksiniz. Şimdilik sorunuzu mail ile iletin; cevap kendi yetkinize göre verilir.');
    } else {
      
      kapiAc();
    }
    var kaynakSatiri = erisilen.length ? h('p', { sinif: 'asistan-kaynak soluk kucuk', metin: Tt('Erişebildiğin bölümler:') + ' ' + erisilen.map(function (k) { return Tt(k[1]); }).join(', ') }) : null;
    return { govde: sohbetGovde, kaynak: kaynakSatiri };
  };

  MM.moduller.asistan = function (kok) {
    var as = MM.asistanSohbet(), sohbetGovde = as.govde;
     
    var geriHedef = (MM.acik && MM.acik('mesaj')) ? '#mesaj' : '#ana';
    var geri = h('button', { sinif: 'ms-yd ms-yd-ust', type: 'button', 'aria-label': 'Geri' }, [MM.svg('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [MM.svg('path', { d: 'M15 5l-7 7 7 7' })])]);
    geri.addEventListener('click', function () { location.hash = geriHedef; });
    var asAv = h('span', { sinif: 'ms-av ms-av-ust ms-av-asistan', 'aria-hidden': 'true' }, [MM.svg('svg', { viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: '#5b4bd5', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [MM.svg('path', { d: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6' })])]);
    var ustCubuk = h('div', { sinif: 'ms-ust-cubuk ms-sohbet-ust' }, [geri, h('span', { sinif: 'ms-baslik-pill' }, [asAv, h('span', { sinif: 'ms-baslik-kutu' }, [h('strong', { sinif: 'ms-baslik', metin: 'Asistan' }), h('span', { sinif: 'ms-alt-yazi', metin: 'Şirket içi yapay zekâ asistanı' })])])]);
    var asKok = h('div', { sinif: 'ms-kok ms-ekran-sohbet asistan-ms asistan-sayfa' }, [ustCubuk]);
    if (as.kaynak) asKok.appendChild(as.kaynak);
    asKok.appendChild(sohbetGovde);
    kok.appendChild(asKok);   
    function asVv() {
      var v = window.visualViewport; if (!v) return;
      var ml = asKok.querySelector('.sohbet-akis');
      var enAlt = !!ml && (ml.scrollHeight - ml.scrollTop - ml.clientHeight < 40);
      var klavye = v.height > 120 && v.height < window.innerHeight - 80;   
      if (klavye) { asKok.style.setProperty('--ms-vh', Math.round(v.height) + 'px'); asKok.style.setProperty('--ms-ust', Math.round(v.offsetTop) + 'px'); }
      else { asKok.style.removeProperty('--ms-vh'); asKok.style.removeProperty('--ms-ust'); }
      document.body.classList.toggle('ms-klavye', klavye);
      if (ml && enAlt) ml.scrollTop = ml.scrollHeight;
    }
    function asVvGec() { asVv(); setTimeout(asVv, 120); setTimeout(asVv, 450); }   
    asVv(); if (window.visualViewport) { window.visualViewport.addEventListener('resize', asVv); window.visualViewport.addEventListener('scroll', asVv); }
    document.addEventListener('focusin', asVvGec); document.addEventListener('focusout', asVvGec);
    return function () {
      document.removeEventListener('focusin', asVvGec); document.removeEventListener('focusout', asVvGec);
      document.body.classList.remove('ms-tam'); document.body.classList.remove('ms-klavye');
      asKok.style.removeProperty('--ms-vh'); asKok.style.removeProperty('--ms-ust');
      if (window.visualViewport) { window.visualViewport.removeEventListener('resize', asVv); window.visualViewport.removeEventListener('scroll', asVv); }
    };
  };

   
  var hzBankaSirket = 'MY';
  MM.moduller.finans = function (kok) {
    var ESKI_DK = 4 * 24 * 60;   
    var yuk = null, hata = null, canli = true;
    var LOC = window.MM_LOC || 'tr-TR';   
    function tl(n) { return n == null ? '—' : '₺ ' + Math.round(n).toLocaleString(LOC); }
    function mn(n) { return n == null ? '—' : (n !== 0 && Math.abs(n) < 1e5 ? '₺ ' + (n / 1e3).toLocaleString(LOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + (String(LOC).toLowerCase().indexOf('en') === 0 ? ' k' : ' bin') : Math.abs(n) >= 1e9 ?'₺ ' + (n / 1e9).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' mr' : '₺ ' + (n / 1e6).toLocaleString(LOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' mn'); }
    function trT(iso) { var p = String(iso).split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
    function kisaT(iso) { var p = String(iso).split('-'); return p[2] + '.' + p[1]; }
    var AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
     
    function xDugme(ad, kolonlar, satirlar, filtre, excel) {
      var d = gr.excelDugme(function () {
        return {
          ad: 'Finans · ' + ad, filtre: filtre, excel: excel,
          kolonlar: kolonlar.map(function (a, i) { return { ad: a, k: i }; }),
          satirlar: satirlar.map(function (s) {
            return s.map(function (v, i) {
              if (excel && excel.paraKolonlari && excel.paraKolonlari.includes(i)) return v;
              return typeof v === 'number' && isFinite(v) ? v.toLocaleString(excel ? LOC : 'tr-TR', { maximumFractionDigits: 2, useGrouping: false }) : v;
            });
          })
        };
      });
      return d ? h('div', { sinif: 'hz-xl-ust' }, [d]) : null;
    }
    function hzn() { return matchMedia('(max-width: 599px)').matches ? 3 : 10; }    
    function tabloX(ad, o) {
      var HN = o.ilk && matchMedia('(max-width: 599px)').matches ? o.ilk : hzn();    
      var d = gr.excelDugme(function () { return { ad: 'Finans · ' + ad, filtre: o.filtre, kolonlar: o.kolonlar, satirlar: o.satirlar }; }), t0 = gr.tablo(Object.assign({}, o, { sayfa: HN })), t = t0;
       
      if ((o.satirlar || []).length > HN) {
        var say = o.satirlar.length, tumuBtn = h('button', { type: 'button', sinif: 'daha-fazla ilkn-tumu', onclick: function () { var b; while ((b = t0.querySelector(':scope > .daha-fazla'))) b.click(); sync(); } });
        var sar = h('div', { sinif: 'hz-ilkn' }, [t0, tumuBtn]), ara0 = t0.ara;
        var sync = function () { var varMi = !!t0.querySelector(':scope > .daha-fazla'); tumuBtn.hidden = !varMi; tumuBtn.textContent = (MM.t ? MM.t('Tümünü gör') : 'Tümünü gör') + ' (' + say + ')'; };
        if (ara0) t0.ara = function (q) { var r = ara0(q); say = r[0]; sync(); return r; };
        sync(); t = sar;
      }
      return d ? h('div', null, [h('div', { sinif: 'hz-xl-ust' }, [d]), t]) : t;
    }
     
    function acilir(baslik, adet, kart) {
      return h('details', { sinif: 'hz-acilir-kart' }, [h('summary', { metin: baslik + (adet != null ? ' (' + adet + ')' : '') }), kart]);
    }
    function telK(baslik, adet, kart) { return matchMedia('(max-width: 599px)').matches ? acilir(baslik, adet, kart) : kart; }    
    function ayAd(k) { var p = k.split('-'); return AY[+p[1] - 1] + ' ' + p[0]; }
    function ciz() {
      kok.textContent = '';
      kok.appendChild(gr.sayfaBasi({ baslik: 'Finans', alt: 'Borç, teminat ve ödeme takvimi', kirinti: [['Finans']] }));
      var ust = h('div', { sinif: 'fin-ust' }), govde = h('div', { 'aria-live': 'polite' }); kok.appendChild(ust); kok.appendChild(govde);
      if (hata) { govde.appendChild(gr.bos({ tur: hata.kod === 'ayar_bekleniyor' || hata.kod === 'giris_gerekli' ? 'bekle' : 'hata', baslik: 'Finans verisi alınamadı', metin: hata.message, eylem: { ad: 'Yeniden dene', fn: yenile } })); return; }
      if (!yuk) { govde.appendChild(gr.iskelet('kart', 4)); return; }
      var v = yuk.veri, oz = v.ozet || {}, dk = MM.yasDk(v.asof), eski = dk == null || dk > ESKI_DK;
      if (v.ornek === true) ust.appendChild(h('div', { sinif: 'bant ornek', role: 'alert', metin: 'ÖRNEK VERİ — gerçek değil' }));
      ust.appendChild(h('div', { sinif: 'tazelik' }, [gr.tazelik(v.asof, eski ? 'eski' : 'taze'), h('span', { metin: trT((v.kaynak || {}).tarih_itibariyle || oz.tarih) })]));
      if (v.krediler) { govde.appendChild(hazinePanel(v, oz, { ozet: eskiOzet, dmo: dmoKart })); return; }   
      eskiOzet(govde);
      function eskiOzet(govde, hz) {
      var on = v.onceki_gun, yak = (v.kredi_takvim || {}).yaklasan || [], aylik = (v.kredi_takvim || {}).aylik || [], cek = v.cek_takvim || [], seri = v.seri || [];
      var yakTop = yak.reduce(function (t, x) { return t + (x.tl || 0); }, 0);
      var spB = seri.map(function (x) { return x.borc == null ? null : x.borc / 1e6; }).filter(function (x) { return x != null; });
      var ozetBos = oz.borc_tl_karsiligi == null && oz.teminat_toplam == null && (hz || (!yak.length && typeof v.banka_bakiye !== 'number'));    
      if (ozetBos) govde.appendChild(h('p', { sinif: 'veri-yok', metin: 'Özet verisi yok' }));
      else govde.appendChild(gr.ozetSerit([
        gr.kpi({ baslik: 'Banka + leasing borcu', deger: mn(oz.borc_tl_karsiligi), birim: 'TL karşılığı', ikon: 'liste', spark: spB.length > 1 ? spB : null, sparkAd: 'son ' + spB.length + ' gün', deltalar: [gr.delta(oz.borc_tl_karsiligi, on && on.borc_tl_karsiligi, { iyi: 'asagi', etiket: on ? trT(on.tarih) + ' ile' : 'önceki gün' })], alt: 'USD ' + (oz.usd == null ? '—' : String(oz.usd).replace('.', ',')) + ' · EUR ' + (oz.eur == null ? '—' : String(oz.eur).replace('.', ',')) + ' kuruyla (dosyadaki kur)' + uzlastirmaMetni(v.ozet_hazine) }),
        gr.kpi({ baslik: 'Toplam teminat', deger: mn(oz.teminat_toplam), birim: 'TL karşılığı', ikon: 'kilit', deltalar: [gr.delta(oz.teminat_toplam, on && on.teminat_toplam, { iyi: null, etiket: on ? trT(on.tarih) + ' ile' : 'önceki gün' })] }),
        hz ? null : gr.kpi({ baslik: 'Önümüzdeki 30 gün taksit', deger: yak.length ? mn(yakTop) : '—', birim: yak.length ? yak.length + ' taksit' : 'veri yok', ikon: 'saat', durum: yak.length ? null : 'yok', alt: 'Açık kredi/leasing taksitleri, dosyadaki TL karşılığı' })].concat(hz || typeof v.banka_bakiye !== 'number' ? [] : [gr.kpi({ baslik: 'Banka bakiyesi', deger: tl(v.banka_bakiye), ikon: 'belge' })]), { en: 4 }));
      var pB = h('div'), pT = h('div'), pA = h('div'), pD = h('div');
      var tem = [['Çek', oz.cek, 'var(--s1)'], ['Temlik', oz.temlik, 'var(--s2)'], ['Nakit', oz.nakit, 'var(--s3)'], ['Leasing', oz.leasing, 'var(--s4)'], ['Kefalet', oz.kefalet, 'var(--s5)']].filter(function (x) { return x[1]; });
      var cizgiK = seri.length > 1 ? gr.kart({ baslik: 'Borç ve teminat eğilimi', alt: 'Son ' + seri.length + ' gün, milyar ₺', govde: gr.cizgi([{ ad: 'Borç', renk: 'var(--s1)', d: seri.map(function (x) { return x.borc == null ? null : Math.round(x.borc / 1e7) / 100; }) }, { ad: 'Teminat', renk: 'var(--s2)', d: seri.map(function (x) { return x.teminat == null ? null : Math.round(x.teminat / 1e7) / 100; }) }], seri.map(function (x) { return kisaT(x.t); }), { birim: 'mr ₺', yukseklik: 200, sifirdan: false }), tablo: { kolonlar: ['Tarih', 'Borç (mn ₺)', 'Teminat (mn ₺)'], satirlar: seri.slice(-14).reverse().map(function (x) { return [trT(x.t), x.borc == null ? '—' : (x.borc / 1e6).toFixed(1), x.teminat == null ? '—' : (x.teminat / 1e6).toFixed(1)]; }) } }) : null;    
      var temK = gr.kart({ baslik: 'Teminat dağılımı', alt: trT(oz.tarih) + ' itibarıyla, milyon ₺', govde: tem.length ? gr.yatay(tem.map(function (x) { return { e: x[0], d: x[1], renk: x[2], etiketDeger: mn(x[1]) }; })) : gr.bos({ tur: 'bekle', baslik: 'Teminat verisi yok', metin: 'Kaynakta teminat satırı boş.' }) });
      pB.appendChild(h('div', { sinif: (cizgiK ? 'iki-kolon ' : '') + 'ust-bosluk' }, [cizgiK, temK].filter(Boolean)));
      var aylikK = gr.kart({ baslik: 'Aylık kredi/leasing taksit yükü', alt: 'Açık taksitler, dosyadaki TL karşılığı', govde: aylik.length ? gr.yatay(aylik.map(function (x) { return { e: ayAd(x.ay), d: x.tl, renk: 'var(--s1)', etiketDeger: mn(x.tl) + ' · ' + x.adet }; })) : gr.bos({ tur: 'bekle', baslik: 'Taksit verisi yok', metin: 'Krediler sayfasında açık taksit bulunamadı.' }) });
      var cekK = gr.kart({ baslik: 'Çek vade takvimi', alt: 'Önümüzdeki 30 gün, TL karşılığı', govde: cek.length ? gr.tablo({ kolonlar: [{ ad: 'Vade', k: 't', ciz: function (r) { return trT(r.t); } }, { ad: 'Tutar (TL karş.)', k: 'tl', sag: true, ciz: function (r) { return tl(r.tl); } }], satirlar: cek }) : gr.bos({ tur: 'bekle', baslik: 'Önümüzdeki 30 günde çek vadesi yok', metin: 'ÇEK sayfasında bu aralıkta tutar yok.' }) });
      if (!hz) pT.appendChild(h('div', { sinif: 'iki-kolon ust-bosluk' }, [aylikK, cekK]));   
      var YAK = 10, tkKap = h('div', { sinif: 'ust-bosluk' });
      function takCiz() { tkKap.textContent = ''; tkKap.appendChild(gr.kart({ baslik: 'Yaklaşan taksitler', alt: 'Önümüzdeki 30 gün · ilk ' + Math.min(YAK, yak.length) + ' / ' + yak.length, govde: yak.length ? gr.tablo({ kolonlar: [{ ad: 'Tarih', k: 't', ciz: function (r) { return trT(r.t); } }, { ad: 'Tür', k: 'tur' }, { ad: 'Banka', k: 'banka' }, { ad: 'Kredi no', k: 'kredi_no', ciz: function (r) { return r.kredi_no || '—'; } }, { ad: 'Tutar (TL karş.)', k: 'tl', sag: true, ciz: function (r) { return tl(r.tl); } }], satirlar: yak.slice(0, YAK) }) : gr.bos({ tur: 'bekle', baslik: 'Yaklaşan taksit yok', metin: 'Önümüzdeki 30 günde açık taksit bulunamadı.' }), dip: yak.length > YAK ? (yak.length - YAK) + ' taksit daha var; tam liste Krediler sekmesinde.' : '' }));
        if (yak.length > YAK) tkKap.appendChild(h('button', { type: 'button', sinif: 'daha-fazla ilkn-tumu', onclick: function () { YAK = yak.length; takCiz(); } }, ['Tümünü gör (' + yak.length + ')'])); }
      takCiz(); pT.appendChild(tkKap);
      sonKartlar(pA, pD);
      var bol = [['b', 'Borç ve teminat'], ['t', 'Taksitler'], v.alacak || v.borc ? ['a', 'Alacak / borç'] : null, pD.childNodes.length ? ['d', 'DMO ödemesi'] : null].filter(Boolean), pn = { b: pB, t: pT, a: pA, d: pD }, bolKap = h('div', { sinif: 'ust-bosluk' });
      function bolCiz(id) { bolKap.textContent = ''; bolKap.appendChild(pn[id]); }
      if (bol.length > 1) govde.appendChild(gr.segment(bol, 'b', bolCiz, { ad: 'Finans bölümleri' }));
      else { bol.forEach(function (x) { bolKap.appendChild(pn[x[0]]); }); }
      govde.appendChild(bolKap); if (bol.length > 1) bolCiz('b');
      }
      function yasKart(baslik, alt, x, kovaRenk, tur) {
        var cols = (x.sirketler || []).map(function (s) {
          var ek = [];
          if (tur === 'alacak' && s.acik_kredi_tl != null) {
            ek.push(h('p', { sinif: 'kucuk soluk', metin: 'Mahsup bekleyen tahsilat: ' + mn(Math.abs(s.acik_kredi_tl)) + (s.acik_kredi_adet != null ? ' · ' + s.acik_kredi_adet.toLocaleString(LOC) + ' kalem' : '') }));
            ek.push(h('p', { sinif: 'kucuk', metin: 'Net: ' + mn(s.toplam_tl - s.acik_kredi_tl) }));
          }
          if (tur === 'borc' && s.mahsup_bekleyen_tl != null) ek.push(h('p', { sinif: 'kucuk soluk', metin: 'Mahsup bekleyen: ' + mn(s.mahsup_bekleyen_tl) + (s.mahsup_bekleyen_adet != null ? ' · ' + s.mahsup_bekleyen_adet.toLocaleString(LOC) + ' kalem' : '') }));
          return h('div', null, [h('h4', { metin: s.sirket + ' · brüt (açık borç kalemleri) toplam ' + mn(s.toplam_tl) + ' · ' + s.adet.toLocaleString(LOC) + ' kalem' }),
            gr.yatay(s.kovalar.map(function (k, i) { return { e: k.ad, d: k.tl, renk: kovaRenk[i] || 'var(--s1)', etiketDeger: mn(k.tl) + ' · ' + k.adet.toLocaleString(LOC) }; }))].concat(ek));
        });
        return gr.kart({ baslik: baslik, alt: alt + ' · tarih itibarıyla ' + trT(x.tarih_itibariyle), govde: h('div', { sinif: 'iki-kolon' }, cols) });
      }
      function sonKartlar(govde, govdeD) {
      if (v.alacak) govde.appendChild(h('div', { sinif: 'ust-bosluk' }, [yasKart('Alacak yaşlandırma', 'Açık müşteri kalemleri, vadeye göre', v.alacak, ['var(--s3)', 'var(--s2)', 'var(--s1)', 'var(--s1)', 'var(--s5)', 'var(--s5)'], 'alacak')]));
      if (v.borc) govde.appendChild(h('div', { sinif: 'ust-bosluk' }, [yasKart('Tedarikçi borcu', 'Açık satıcı kalemleri, vadeye göre', v.borc, ['var(--s5)', 'var(--s2)', 'var(--s3)', 'var(--s3)', 'var(--s4)'], 'borc')]));
      var dk = dmoKart(); if (dk) govdeD.appendChild(dk);
      }
      function dmoKart() {
      var dm = v.dmo_odeme;
      if (dm && dm.bankalar && dm.bankalar.length) {
        var gunler = dm.bankalar[0].gunler.map(function (g) { return g.t; });
        var kol = [{ ad: 'Banka', k: 'banka' }, { ad: 'Kredi (mn ₺)', k: 'kredi_mn_tl', sag: true, ciz: function (r) { return r.kredi_mn_tl == null ? '—' : r.kredi_mn_tl.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); } }, { ad: 'DMO\'da bekleyen', k: 'dmo_bekleyen', sag: true, ciz: function (r) { return r.dmo_bekleyen == null ? '—' : r.dmo_bekleyen.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); } }];
        gunler.forEach(function (t, i) { kol.push({ ad: String(t).replace(/\s*\(.*\)\s*$/, ''), k: 'g' + i, sag: true, ciz: function (r) { var m = r.gunler[i] && r.gunler[i].mn; return m == null ? '—' : m.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); } }); });
        kol.push({ ad: 'Açık(+)/Fazla(−)', k: 'acik_fazla', sag: true, ciz: function (r) { return r.acik_fazla == null ? '—' : r.acik_fazla.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); } });
        if (dm.bankalar.some(function (r) { return r.kredi_sonrasi_odenen != null; })) kol.push({ ad: MM.t('Ödendi görünen'), k: 'kredi_sonrasi_odenen', sag: true, csv: function (r) { return r.kredi_sonrasi_odenen; }, ciz: function (r) { return r.kredi_sonrasi_odenen == null ? '—' : r.kredi_sonrasi_odenen.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); } });
        kol.push({ ad: 'Sonuç', k: 'sonuc', ciz: function (r) { var s = String(r.sonuc || ''), kisa = s.replace(/\s*\(.*\)\s*$/, ''); return kisa === s ? s : h('span', { title: s, metin: kisa }); } });
        var dmoRaporT = (dm.uretim || '').slice(0, 10);
        var T = MM.t || String, baslik = T('DMO ödemesi → banka kredileri');
        var alt = T('milyon ₺ · ilk ödeme {tarih}').replace('{tarih}', dm.ilk_odeme || '—');
        if (dmoRaporT) alt += ' · ' + T('rapor {tarih}').replace('{tarih}', trT(dmoRaporT));
        if (dm.kismi) alt += ' · ' + T('kısmi');
        return (h('div', { sinif: 'ust-bosluk' }, [gr.kart({ baslik: baslik, alt: alt, govde: tabloX(baslik, { kolonlar: kol, satirlar: dm.bankalar }) }), cezaBolumu()]));
      }
      return null;
      }
    }
     
    var czAcik = false, czVeri, czHata = false, czIstendi = false, czCiz;   
    function cezaGorur() { var V = window.MMVeri; return !!(V && V.ozelErisim && V.ozelErisim('finans')); }
    function para2(n) { return n == null ? 'veri yok' : '₺ ' + n.toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    function cezaBirlestir(c) {
      function dogrula(ok) { if (!ok) throw Error('DMO ceza verisi tutarsız'); }
      function para(x) { return Number.isFinite(x) && Number.isSafeInteger(Math.round(x * 100)) && Math.abs(x * 100 - Math.round(x * 100)) < 0.0001; }
      function adet(n) { return Number.isSafeInteger(n) && n >= 0; }
      function tarih(t) { return typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) && new Date(t).toISOString().slice(0, 10) === t; }
      function aralik(a, b) { return (a === null && b === null) || (tarih(a) && tarih(b) && a <= b); }
      if (!c || c.satirlar === undefined) return null;
      dogrula(c.rol === 'finans' && c.uretim_zamani && Array.isArray(c.satirlar) && Array.isArray(c.uyari));
      var firma = {}, F = ['MY', 'DAY'], diger = c.diger === null ? { MY: null, DAY: null } : c.diger;
      F.forEach(function (k) {
        var t = c.kaynak[k], d = c.donem[k], a = c.dusen[k], o = diger[k];
        if (o !== null) {
          dogrula(tarih(o.tarih) && aralik(o.odeme_bas, o.odeme_son));
          ['fesih', 'iade'].forEach(function (tur) { var n = o[tur + '_tl']; dogrula(adet(o[tur + '_adet']) && (n === null || para(n))); });
        }
        if (t === null) { dogrula(d === null && a === null && c.toplam[k] === null); firma[k] = null; return; }
        dogrula(tarih(t.tarih) && tarih(t.ilk_dokum) && adet(t.dokum_gunu) && Array.isArray(t.eksik_gunler));
        dogrula(aralik(d.bas, d.son) && adet(a.adet) && para(a.tl));
        firma[k] = { kurus: 0, adet: 0, tutarsiz: 0 };
      });
      var satirlar = c.satirlar.map(function (x) {
        var o = firma[x.firma];
        dogrula(F.includes(x.firma) && o && tarih(x.tarih) && typeof x.tip === 'string' && x.siparis != null && x.fatura != null);
        dogrula(x.ceza_tl === null || para(x.ceza_tl));
        o.adet++;
        if (x.ceza_tl === null) o.tutarsiz++; else o.kurus += Math.round(x.ceza_tl * 100);
        return { tarih: x.tarih, siparis: x.siparis, ceza: x.ceza_tl, firma: x.firma, fatura: x.fatura, neden: x.tip };
      });
      F.forEach(function (k) {
        var o = firma[k], t = c.toplam[k];
        if (o) dogrula(t && t.adet === o.adet && t.tutarsiz === o.tutarsiz && para(t.tl) && Math.round(t.tl * 100) === o.kurus);
      });
      satirlar.sort(function (a, b) { return String(b.tarih || '').localeCompare(String(a.tarih || '')) || (b.ceza || 0) - (a.ceza || 0); });
      return { satirlar: satirlar, firma: firma, kaynak: c.kaynak, donem: c.donem, kesinti: diger, dusen: c.dusen };
    }
    function cezaYukle() {
      if (czIstendi) return; czIstendi = true; czHata = false; czVeri = undefined;
      function al() { return window.MMVeri.oku('finans', 'dmo-ceza-birlesik').then(function (r) { return cezaBirlestir(r && r.veri); }); }
      al().catch(al).then(function (d) { czVeri = d; }, function () { czVeri = null; czHata = true; }).then(function () { czIstendi = false; czCiz(); });   
    }
    function cezaBolumu() {
      if (!cezaGorur()) return null;
      var kap = h('div', { id: 'dmo-ceza-kap', 'aria-live': 'polite' }), dg = h('button', { type: 'button', sinif: 'dugme ikincil', 'aria-controls': 'dmo-ceza-kap', onclick: function () { czAcik = !czAcik; if (czAcik && (czVeri === undefined || czVeri === null || czHata)) cezaYukle(); cizCeza(); } });
      function kutu(ad, o) {
        var tam = o && o.adet > o.tutarsiz;
        return gr.kart({ baslik: ad, govde: h('div', null, [h('strong', { sinif: 'dmo-ceza-tl', metin: tam ? para2(o.kurus / 100) : 'veri yok' }), h('p', { sinif: 'kucuk soluk' }, o ? [h('span', { metin: o.adet.toLocaleString(LOC) }), ' ', h('span', { metin: 'kayıt' }), o.tutarsiz ? h('span', null, [' · ' + o.tutarsiz + ' ', h('span', { metin: 'kaydın tutarı yok' })]) : null] : [])]) });
      }
      function cizCeza() {
        dg.textContent = czAcik ? 'Cezaları gizle' : 'Cezaları göster'; dg.setAttribute('aria-expanded', String(czAcik));
        kap.textContent = ''; kap.hidden = !czAcik; if (!czAcik) return;
        if (czIstendi) { kap.appendChild(gr.iskelet('kart', 1)); return; }
        if (czHata) { kap.appendChild(gr.bos({ tur: 'hata', baslik: 'DMO ceza verisi alınamadı', metin: '', eylem: { ad: 'Yeniden dene', fn: function () { cezaYukle(); cizCeza(); } } })); return; }
        if (!czVeri || !czVeri.satirlar.length) { kap.appendChild(gr.bos({ tur: 'bekle', baslik: 'DMO cezaları: veri yok', metin: '' })); return; }
        var d = czVeri, F = ['MY', 'DAY'], var2 = F.every(function (k) { var o = d.firma[k]; return o && o.adet > o.tutarsiz; }), top = null;
        if (var2) top = F.reduce(function (t, k) { var o = d.firma[k]; t.kurus += o.kurus; t.adet += o.adet; t.tutarsiz += o.tutarsiz; return t; }, { kurus: 0, adet: 0, tutarsiz: 0 });
        kap.appendChild(h('div', { sinif: 'dmo-ceza-ozet' }, [kutu(top && top.tutarsiz ? 'Tutarı bilinenlerin toplamı' : 'Toplam gecikme cezası', top)].concat(F.map(function (k) { return kutu(k, d.firma[k]); }))));
        kap.appendChild(h('p', { sinif: 'kucuk soluk dmo-ceza-tarih' }, [h('span', { metin: 'Veri tarihi' }), ': ' + F.map(function (k) { var t = (d.kaynak[k] || {}).tarih; return k + ' ' + (t ? trT(t) : '—'); }).join(' · ') + ' · ', h('span', { metin: 'Fatura dönemi' }), ': ' + F.map(function (k) { var x = d.donem[k] || {}; return k + ' ' + (x.bas && x.son ? trT(x.bas) + '–' + trT(x.son) : '—'); }).join(' · ')]));
        F.forEach(function (k) {
          var donem = d.donem[k];
          if (donem && donem.bas) kap.appendChild(h('p', { sinif: 'kucuk soluk',
            metin: k + ' · ' + MM.t('Fatura tarihi {bas} öncesi cezalar listede yok.').replace('{bas}', trT(donem.bas)) }));
        });
        var dusen = F.reduce(function (t, k) {
          var x = d.dusen[k];
          if (x) { t.adet += x.adet; t.kurus += Math.round(x.tl * 100); }
          return t;
        }, { adet: 0, kurus: 0 });
        if (dusen.adet) kap.appendChild(h('p', { sinif: 'kucuk dmo-dusen' }, [
          h('span', { metin: 'Listeden erken düşen (toplama dahil değil)' }), ': ' + dusen.adet + ' · ' + para2(dusen.kurus / 100)]));
        if (F.some(function (k) { return d.kesinti[k]; })) {
          function satir(tur, ad) {
            return h('div', { style: 'margin-bottom:8px' }, [h('strong', { metin: ad }),
              h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px 16px' }, F.map(function (k) {
                var x = d.kesinti[k] || {}, adet = x[tur + '_adet'];
                return h('span', { sinif: tur + '-' + k, style: 'overflow-wrap:anywhere' }, [
                  k + ' ', h('span', { metin: para2(x[tur + '_tl']) }), adet == null ? '' : ' (' + adet + ')']);
              }))]);
          }
          kap.appendChild(gr.kart({ sinif: 'dmo-kesinti', baslik: 'Diğer DMO kesintileri', alt: 'toplama dahil değil',
            govde: h('div', { sinif: 'kucuk' }, [satir('fesih', 'Ceza ve fesih kesintisi'), satir('iade', 'Ceza iadesi'),
              h('div', { sinif: 'soluk' }, [h('span', { metin: 'Ödeme listesi tarihi' }), ': ' + F.map(function (k) {
                var t = (d.kesinti[k] || {}).tarih; return k + ' ' + (t ? trT(t) : '—');
              }).join(' · ')]),
              h('div', { sinif: 'soluk' }, [h('span', { metin: 'Ödeme dönemi' }), ': ' + F.map(function (k) {
                var o = d.kesinti[k] || {}; return k + ' ' + (o.odeme_bas ? trT(o.odeme_bas) + '–' + trT(o.odeme_son) : '—');
              }).join(' · ')])]) }));
        }
        kap.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Ceza iadeleri düşülmemiştir.' }));
        var kol = [{ ad: 'Fatura tarihi', k: 'tarih', ciz: function (r) { return r.tarih ? trT(r.tarih) : '—'; }, deger: function (r) { return r.tarih; } }, { ad: 'Sipariş no', k: 'siparis' },
          { ad: 'Ceza', k: 'ceza', sag: true, ciz: function (r) { return para2(r.ceza); }, csv: function (r) { return r.ceza; } }, { ad: 'Firma', k: 'firma' }, { ad: 'Fatura no', k: 'fatura' }, { ad: 'Neden', k: 'neden' }];
        var xl = gr.excelDugme(function () { return { ad: 'Finans · DMO cezaları', kolonlar: kol, satirlar: d.satirlar }; });
        kap.appendChild(gr.kart({ baslik: 'DMO ceza kayıtları', govde: h('div', null, [xl ? h('div', { sinif: 'hz-xl-ust' }, [xl]) : null, gr.tablo({ kolonlar: kol, satirlar: d.satirlar, sayfa: 20 })]) }));
      }
      czCiz = cizCeza;
      cizCeza();
      var banka = bankaBolumu();
      return h('div', { sinif: 'dmo-ceza ust-bosluk' }, [dg, banka && banka.dugme, kap, banka && banka.kap]);
    }
    function bankaDogrula(d) {
      function kontrol(ok) { if (!ok) throw Error('Banka verisi tutarsız'); }
      function yazi(x) { return typeof x === 'string'; }
      function tarih(x) { return yazi(x) && /^\d{4}-\d\d-\d\d$/.test(x) && new Date(x).toISOString().slice(0,10) === x; }
      function kr(n) { return Math.round(n * 100); }
      function sayilar(x, alanlar) {
        alanlar.forEach(function (k) {
          var n = x[k];
          kontrol(k.endsWith('_adet') ? Number.isSafeInteger(n) && n >= 0 :
            Number.isFinite(n) && Number.isSafeInteger(kr(n)) && Math.abs(n * 100 - kr(n)) < 0.0001);
        });
      }
      if (!d || d.satirlar === undefined) return null;
      kontrol(d.rol === 'finans' && yazi(d.uretim_zamani) && d.uretim_zamani && Number.isFinite(d.kur) && d.kur > 0);
      kontrol([d.tahmin,d.gerceklesen,d.satirlar,d.notlar,d.vadeler,d.kredisiz].every(Array.isArray));
      kontrol(['dmo_bas','dmo_son','kredi','kur','temlik_listesi'].every(function (k) { return tarih(d.tarihler[k]); }));
      kontrol(d.tarihler.dmo_bas <= d.tarihler.dmo_son);
      function ozet(liste, toplam, alanlar, tahmin) {
        sayilar(toplam, alanlar);
        liste.forEach(function (x) {
          kontrol(yazi(x.banka) && x.banka);
          sayilar(x, alanlar);
          if (tahmin) {
            sayilar(x, ['ceza_tl','bloke_tl']);
            kontrol(Number.isFinite(x.kredi_usd) && yazi(x.not));
            kontrol(kr(x.kredi_tl) - kr(x.gelecek_tl) === kr(x.kalan_tl));
            kontrol(kr(x.kalan_tl) - kr(x.faturasiz_tl) === kr(x.kalan_tam_tl));
          }
        });
        alanlar.forEach(function (k) {
          var tutar = liste.reduce(function (n, x) {
            return n + (tahmin && k.startsWith('kalan_') ? Math.max(0, kr(x[k])) : kr(x[k]));
          }, 0);
          kontrol(tutar === kr(toplam[k]));
        });
      }
      ozet(d.gerceklesen, d.gerceklesen_toplam, ['siparis_adet','fatura_adet','fatura_tl','ceza_tl','mahsup_tl','eksik_tl','aktarilan_tl','kayitsiz_tl'], false);
      var gt = d.gerceklesen_toplam;
      sayilar(gt, ['aciklanamayan_tl','kayitsiz_ceza_tl']);
      kontrol(Math.abs(kr(gt.ceza_tl) + kr(gt.mahsup_tl) - kr(gt.kayitsiz_ceza_tl) - kr(gt.eksik_tl)) <= 2);
      ozet(d.tahmin, d.tahmin_toplam, ['kredi_tl','gelecek_tl','faturasiz_tl','kalan_tl','kalan_tam_tl'], true);
      ['', '_tam'].forEach(function (ek) {
        var alan = 'bloke_dusulmus' + ek + '_tl';
        sayilar(d.tahmin_toplam, [alan]);
        kontrol(kr(d.tahmin_toplam[alan]) === d.tahmin.reduce(function (n,x) {
          return n + Math.max(0, kr(x['kalan' + ek + '_tl']) - kr(x.bloke_tl));
        }, 0));
      });
      kontrol(tarih(d.uretim_zamani.slice(0,10)));
      var usd = new Map();
      d.vadeler.forEach(function (x,i) {
        kontrol(yazi(x.banka) && yazi(x.no) && tarih(x.vade) && yazi(x.not));
        kontrol(['temlik','temlik_disi','bagi_kesin_degil'].includes(x.tur));
        kontrol(!i || d.vadeler[i-1].vade <= x.vade);
        sayilar(x, ['tl']);
        kontrol(x.usd === null || (Number.isFinite(x.usd) && Math.abs(x.usd * d.kur - x.tl) <= 0.005001));
        if (x.tur !== 'temlik') return;
        usd.set(x.banka, (usd.get(x.banka) || 0) + (x.usd === null ? x.tl / d.kur : x.usd));
      });
      d.tahmin.forEach(function (x) {
        kontrol(Math.abs((usd.get(x.banka) || 0) - x.kredi_usd) <= 1.00000001);
      });
      d.kredisiz.forEach(function (x) {
        kontrol(yazi(x.banka) && yazi(x.not));
        sayilar(x, ['gelecek_tl','faturasiz_tl']);
      });
      var a = d.ayri, g = a.gorunmeyen;
      sayilar(a, ['eslesmeyen_tl','eski_kesinti_adet','eski_kesinti_tl']);
      sayilar(g, ['odenen_tl','kayitsiz_tl']);
      kontrol([a.eslesmeyen_satir,g.satir].every(function (n) { return Number.isSafeInteger(n) && n >= 0; }));
      kontrol([a.eslesmeyen_not,g.siparis,g.banka].every(yazi));
      d.notlar.forEach(function (x) { kontrol(yazi(x.banka) && yazi(x.metin)); });
      d.satirlar.forEach(function (x) {
        kontrol([x.banka,x.firma,x.fatura,x.siparis].every(yazi) && tarih(x.odeme_gunu) && typeof x.aktarim === 'boolean');
        sayilar(x, ['fatura_tl','ceza_tl','odenen_tl']);
      });
      return d;
    }

    function bankaIcerik(d) {
      function et(ad) { return h('span', { metin: ad }); }
      function sutun(ad, k) {
        return { ad: ad, k: k, sag: true, ciz: function (x) { return k.startsWith('kalan_') && x[k] < 0 ?
          '0 (' + para2(-x[k]) + ' ' + MM.t('fazla') + ')' : para2(x[k]); }, csv: function (x) { return x[k]; } };
      }
      function satir(ad, deger, sinif) { return h('p', { sinif: sinif }, [h('span', null, [et(ad), ': ']), h('strong', { metin: deger })]); }
      var banka = { ad: 'Banka', k: 'banka' }, fatura = sutun('Fatura tutarı','fatura_tl');
      var notlu = new Set(d.notlar.map(function (x) { return x.banka; }));
      function kart(ad, tur, kol, ana) {
        kol[0] = { ad: 'Banka', k: 'banka', ciz: function (x) {
          return x.banka + (notlu.has(x.banka) ? ' · ' + MM.t('not') : '');
        } };
        var top = d[tur + '_toplam'];
        return gr.kart({ baslik: ad, sinif: 'banka-' + tur, govde: h('div', null, [
          gr.tablo({ kolonlar: kol, satirlar: d[tur], sayfa: 20 }),
          tur === 'tahmin' ? tahminAlt(top) : h('div', null, [
            satir('Toplam', para2(top[ana]), 'banka-toplam'),
            h('p', { metin: MM.t('Nedeni bilinmeyen {tutar}, diğer kesintinin içindedir.').replace('{tutar}', para2(top.aciklanamayan_tl)) }),
            h('p', { metin: MM.t('Aktarım kaydı bulunamayan ödemelerin {tutar} cezası eksiğe katılmadı.').replace('{tutar}', para2(top.kayitsiz_ceza_tl)) })
          ])
        ]) });
      }
      function tahminAlt(top) {
        function ikili(ad, sinif, kalan, tam) {
          return h('div', { sinif: 'banka-ikili' }, [
            et(ad), satir('Bize kalan', para2(kalan), sinif),
            satir('Temlikler tam dolarsa', para2(tam), sinif + '-tam')
          ]);
        }
        return h('div', null, [
          h('div', { sinif: 'banka-ikili' }, [
            satir('Kredi borcu', para2(top.kredi_tl)),
            satir('Kesilmiş faturadan gelecek', para2(top.gelecek_tl)),
            satir('Faturalanmamış temlik', para2(top.faturasiz_tl))
          ]),
          ikili('Toplam', 'banka-toplam', top.kalan_tl, top.kalan_tam_tl),
          ikili('Blokeli para düşülürse', 'banka-bloke', top.bloke_dusulmus_tl, top.bloke_dusulmus_tam_tl),
          h('p', { metin: 'Temliklerin tam dolması kesin değildir, iptal edilen siparişler dolmaz.' }),
          d.kredisiz.length ? h('div', null, [et('Kredi bağı kesinleşmeyen bankalar'),
            gr.tablo({ kolonlar: [banka, sutun('Kesilmiş faturadan gelecek','gelecek_tl'),
              sutun('Faturalanmamış temlik','faturasiz_tl'), { ad: 'Not', k: 'not' }], satirlar: d.kredisiz })]) : null
        ]);
      }
      var simdi = new Date(), uretim = d.uretim_zamani.slice(0,10);
      var bugun = new Date(Date.UTC(simdi.getFullYear(), simdi.getMonth(), simdi.getDate())).toISOString().slice(0,10);
      var yas = (Date.parse(bugun) - Date.parse(uretim)) / 86400000;
      function vadeKarti() {
        var son = new Date(bugun);
        son.setUTCDate(son.getUTCDate() + 60);
        var bitis = son.toISOString().slice(0,10), yakin = [], diger = [], dolar = 0, kurus = 0;
        d.vadeler.forEach(function (x) {
          if (x.tur !== 'temlik') return;
          if (x.vade >= bugun && x.vade <= bitis) {
            yakin.push(x);
            if (x.usd !== null) dolar += x.usd;
            kurus += Math.round(x.tl * 100);
          } else diger.push(x);
        });
        function usd(n) { return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
        var kolonlar = [{ ad: 'Tarih', k: 'vade', ciz: function (x) {
          return trT(x.vade) + (x.vade < bugun ? ' · ' + MM.t('vadesi geçti') : '');
        } }, banka, { ad: 'Kredi no', k: 'no' },
          { ad: 'USD', k: 'usd', sag: true, ciz: function (x) { return x.usd === null ? '—' : usd(x.usd); } }, sutun('TL','tl'), { ad: 'Not', k: 'not' }];
        function ayriVade(tur, ad) {
          var liste = d.vadeler.filter(function (x) { return x.tur === tur; });
          return h('section', null, [
            h('h4', { metin: ad }),
            h('p', { metin: 'Bu vadeler 60 gün toplamına ve bize kalana girmez.' }),
            liste.length ? gr.tablo({ kolonlar: kolonlar, satirlar: liste, sayfa: 20 }) : et('Kayıt yok')
          ]);
        }
        return gr.kart({ baslik: 'Temlik karşılığı kredilerin vadeleri', sinif: 'banka-vade', govde: h('div', null, [
          et('Bugün ve sonraki 60 gün'),
          yakin.length ? gr.tablo({ kolonlar: kolonlar, satirlar: yakin, sayfa: 20 }) : null,
          satir('Toplam', usd(dolar) + ' USD · ' + para2(kurus / 100), 'banka-toplam'),
          diger.length ? h('div', null, [et('Diğer vadeler'),
            gr.tablo({ kolonlar: kolonlar, satirlar: diger, sayfa: 20 })]) : null,
          ayriVade('temlik_disi', 'Temlik dışı, yakın vadeli'),
          ayriVade('bagi_kesin_degil', 'Temlikle bağı kesin değil'),
          h('p', { metin: 'Bankalardaki diğer krediler bu listede yok.' })
        ]) });
      }
      var t = d.tarihler, a = d.ayri, g = a.gorunmeyen;
      var kol = [banka, { ad: 'Ödeme günü', k: 'odeme_gunu', ciz: function (x) { return trT(x.odeme_gunu); } },
        { ad: 'Firma', k: 'firma' }, { ad: 'Fatura no', k: 'fatura' }, { ad: 'Sipariş no', k: 'siparis' },
        fatura, sutun('Ceza','ceza_tl'), sutun('Ödenen','odenen_tl'),
        { ad: 'Aktarım', k: 'aktarim', ciz: function (x) { return x.aktarim ? '—' : MM.t('bankaya aktarım kaydı yok'); } }];
      var alan = h('div'), sec = h('select', { 'aria-label': 'Banka', onchange: yenile }, [h('option', { value: '', metin: 'Tüm bankalar' })]);
      Array.from(new Set(d.satirlar.map(function (x) { return x.banka; }))).sort().forEach(function (ad) {
        sec.appendChild(h('option', { value: ad, metin: ad }));
      });
      function yenile() {
        var liste = d.satirlar.filter(function (x) { return !sec.value || sec.value === x.banka; });
        var xl = gr.excelDugme(function () { return { ad: MM.t('Banka eksikleri'), kolonlar: kol, satirlar: liste }; });
        alan.textContent = '';
        if (xl) alan.appendChild(h('div', { sinif: 'hz-xl-ust' }, [xl]));
        alan.appendChild(gr.tablo({ kolonlar: kol, satirlar: liste, sayfa: 20 }));
      }
      yenile();
      return h('div', { sinif: 'banka-icerik' }, [
        h('p', { sinif: 'kucuk soluk' }, ['DMO ', trT(t.dmo_bas), '–', trT(t.dmo_son), ' · ', et('Kredi'), ' ', trT(t.kredi),
          ' · ', et('Kur'), ' ', trT(t.kur), ' · ', et('Temlik listesi'), ' ', trT(t.temlik_listesi), ' · ', et('Üretim tarihi'), ' ', trT(uretim)]),
        yas > 7 ? h('strong', { sinif: 'banka-eski', metin: MM.t('Bu veri {gun} günlük, yenilenmedi').replace('{gun}', yas) }) : null,
        kart('Kredi için bize kalan (tahmin)', 'tahmin', [banka, sutun('Bize kalan','kalan_tl'), sutun('Kredi borcu','kredi_tl'), sutun('Kesilmiş faturadan gelecek','gelecek_tl'),
          sutun('Faturalanmamış temlik','faturasiz_tl'),
          sutun('Temlikler tam dolarsa','kalan_tam_tl')], 'kalan_tl'),
        h('strong', { metin: 'Bu iki tutar birbirine eklenmez.' }),
        kart('Gerçekleşen eksik (DMO ödedi)', 'gerceklesen', [banka, sutun('Bankaya eksik','eksik_tl'), { ad: 'Fatura adedi', k: 'fatura_adet' }, fatura,
          sutun('Gecikme cezası','ceza_tl'), sutun('Diğer kesinti','mahsup_tl'), sutun('Aktarım kaydı bulunamayan ödeme','kayitsiz_tl')], 'eksik_tl'),
        d.notlar.length ? gr.kart({ baslik: 'Banka notları', govde: h('ul', null, d.notlar.map(function (x) {
          return h('li', null, [h('strong', { metin: x.banka }), ' · ', x.metin]);
        })) }) : null,
        vadeKarti(),
        gr.kart({ baslik: 'Hesaba girmeyenler', govde: h('div', null, [
          satir('Bağlanamayan faturalar', [a.eslesmeyen_satir, para2(a.eslesmeyen_tl), a.eslesmeyen_not].join(' · ')),
          satir('Hesaba katılmayan sipariş', [g.siparis,g.banka,g.satir,
            MM.t('Ödenen') + ' ' + para2(g.odenen_tl), MM.t('bankaya aktarım kaydı yok') + ' ' + para2(g.kayitsiz_tl)].join(' · ')),
          satir('Ceza listesinin başlangıcından önceki faturalardan kesilenler', a.eski_kesinti_adet + ' · ' + para2(a.eski_kesinti_tl))
        ]) }),
        gr.kart({ sinif: 'banka-fatura', baslik: 'Ödeme bazında faturalar', govde: h('div', null, [sec, alan]) })
      ]);
    }

    function bankaBolumu() {
      if (!cezaGorur()) return null;
      var sira = 0, kap = h('div', { id: 'dmo-banka-kap', 'aria-live': 'polite' });
      kap.hidden = true;
      var dugme = h('button', { type: 'button', sinif: 'dugme ikincil banka-dugme', metin: 'Banka eksikleri',
        'aria-controls': kap.id, 'aria-expanded': 'false', onclick: function () {
          kap.hidden = !kap.hidden;
          dugme.setAttribute('aria-expanded', String(!kap.hidden));
          if (!kap.hidden) yukle();
          else { sira++; kap.textContent = ''; }
        } });
      function yukle() {
        var istek = ++sira;
        kap.textContent = '';
        kap.appendChild(gr.iskelet('kart', 1));
        async function al() {
          if (istek !== sira || !cezaGorur()) return null;
          var r = await window.MMVeri.oku('finans', 'dmo-banka-eksik');
          return bankaDogrula(r && r.veri);
        }
        al().catch(al).then(function (d) {
          if (istek !== sira || !cezaGorur()) return;
          kap.textContent = '';
          kap.appendChild(!d || !(d.vadeler.length || d.kredisiz.length || d.notlar.length || d.tahmin.length || d.gerceklesen.length || d.satirlar.length) ?
            gr.bos({ tur: 'bekle', baslik: 'Banka eksikleri: veri yok', metin: '' }) : bankaIcerik(d));
        }).catch(function () {
          if (istek !== sira) return;
          kap.textContent = '';
          kap.appendChild(gr.bos({ tur: 'hata', baslik: 'Banka verisi alınamadı', metin: '', eylem: { ad: 'Yeniden dene', fn: yukle } }));
        });
      }
      return { dugme: dugme, kap: kap };
    }
     
    function uzlastirmaMetni(o) {
      var u = o && o.uzlastirma; if (!u) return '';
       
      return ' · Kredi listesiyle fark ' + mn(u.fark_tl);
    }
    var HZ_SEKME =[['ozet', 'Özet'], ['krediler', 'Krediler'], ['takvim', 'Ödeme takvimi'], ['odeme', 'Aylık ödemeler'], ['sabit', 'Sabit giderler'], ['cekler', 'Çekler'], ['dmo', 'DMO alacakları'], ['teminat', 'Teminat'], ['banka', 'Bankalar'], ['limit', 'Limitler'], ['doviz', 'Döviz'], ['kartlar', 'Kredi kartları'], ['kira', 'Kira artışı'], ['sozlesme', 'Sözleşmeler'], ['sunum', 'Banka sunumu'], ['firma', 'Firma tanıtımı']];
    var hzSek = new URLSearchParams(location.search).get('fsekme') || 'ozet', hzCek = 'verilen', hzTur = '', hzCekK = false, hzAy = null, hzDetay = null, hzOdemeAy = null, hzCekSuz = '';
     
    function odemeGorur() { return !!(window.MMVeri && window.MMVeri.ozelErisim && window.MMVeri.ozelErisim('finans-odeme')); }
    

    var opVeri, opIstendi = false, opYenile = null;
    function opAl() {
      if (opVeri !== undefined || !odemeGorur()) return opVeri;
      if (!opIstendi && window.MMVeri && typeof window.MMVeri.oku === 'function') {
        opIstendi = true;
        window.MMVeri.oku('finans-odeme', 'odeme-plani').then(function (d) { opVeri = (d && d.veri) || null; }, function () { opVeri = null; }).then(function () { if (opYenile) opYenile(); });
      }
      return undefined;
    }
    function hzSekmeler() { return HZ_SEKME.filter(function (s) { return (s[0] !== 'odeme' && s[0] !== 'sabit' && s[0] !== 'firma') || odemeGorur(); }); }
    if (hzSek === 'firma' && !odemeGorur()) hzSek = 'ozet';   
    function f1(n) { return n == null ? '—' : n.toLocaleString(LOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
    function pbS(pb) { return pb === 'USD' ? '$' : (pb === 'EUR' ? '€' : (!pb || pb === 'TL' ? '₺' : pb)); }    
    function dvz(n, pb) { if (n == null) return '—'; return pbS(pb) + ' ' + (Math.abs(n) >= 1e6 ? f1(n / 1e6) + ' mn' : Math.round(n).toLocaleString(LOC)); }
    function tut(n, pb) { return !pb || pb === 'TL' ? tl(n) : (n == null ? '—' : pbS(pb) + ' ' + Math.round(n).toLocaleString(LOC)); }
    function bankaPara(n, pb, bicim) {
      if (n == null) return 'Veri yok';
      return bicim && n !== 0 ? bicim(n) : tut(n, pb);
    }
    function bakiyeTarihMetni(tarih) {
       
      return tarih ? tarih.slice(8, 10) + '.' + tarih.slice(5, 7) + '.' + tarih.slice(0, 4) + (tarih.length >= 16 ? ' ' + tarih.slice(11, 16) : '') : null;
    }
     
    function dvzHucre(n, pb, tlK) {
      if (n == null) return '—';
      if (!pb || pb === 'TL') return tl(n);
      return h('span', { sinif: 'hz-dvz' }, [h('b', { metin: tut(n, pb) }), tlK != null ? h('small', { metin: tl(tlK) }) : null]);
    }
     
     
    function nz(s) {
      return String(s == null ? '' : s).trim().toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/Ş/g, 'S').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/Ç/g, 'C').replace(/\s+/g, ' ');
    }
    function logoAnahtar(ad, anahtar) { return (typeof anahtar === 'string' && /^[a-z0-9]{2,20}$/.test(anahtar)) ? anahtar : null; }
     
    function pc(sayi) { return String(LOC).toLowerCase().indexOf('en') === 0 ? sayi + '%' : '%' + sayi; }
    function bankaLogo(ad, anahtar, boy) {
      var k = logoAnahtar(ad, anahtar), bas = String(ad || '?').trim().charAt(0).toLocaleUpperCase('tr') || '?', i = 0, t = String(ad || '');
      for (var j = 0; j < t.length; j++) i += t.charCodeAt(j);
      var rozet = function () { return h('span', { sinif: 'hz-rozet', style: 'background:' + PAL[i % PAL.length], 'aria-hidden': 'true', metin: bas }); };
      var kap = h('span', { sinif: 'hz-logo' + (boy === 's' ? ' kucuk' : ''), 'aria-hidden': 'true' });
      if (!k || window.MM_WEB === true) { kap.appendChild(rozet()); return kap; }
      var im = h('img', { src: 'marka/banka/' + k + '.png', alt: '', width: 32, height: 32, loading: 'lazy', decoding: 'async' });
      im.addEventListener('error', function () { kap.textContent = ''; kap.appendChild(rozet()); });
      kap.appendChild(im); return kap;
    }
    function bankaAd(ad, anahtar, boy) { return h('span', { sinif: 'hz-bad' }, [bankaLogo(ad, anahtar, boy), h('span', { metin: ad == null ? 'Belirtilmemiş' : ad })]); }
    function yuzde(n) { return n == null ? '—' : pc(n.toLocaleString(LOC, { maximumFractionDigits: 2 })); }
    function gunAy(g) { var s = g ? String(g) : ''; return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(8, 10) + '.' + s.slice(5, 7) : '—'; }
    function kaynakSatir(ad, tarih) { return h('p', { sinif: 'hz-kaynak kucuk soluk', hidden: !tarih, metin: tarih ? 'Tarih itibarıyla ' + trT(String(tarih).slice(0, 10)) : '' }); }   
    function bnk(s) { return s == null ? 'Belirtilmemiş' : String(s).replace(/\(.*?\)/g, '').replace(/[-–].*$/, '').replace(/\d+/g, '').trim().toLocaleUpperCase('tr') || 'Belirtilmemiş'; }
    function gunMetin(g) { return g == null ? '—' : (g < 0 ? Math.abs(g) + ' gün geçti' : (g === 0 ? 'bugün' : g + ' gün kaldı')); }
    var PAL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s7)', 'var(--s8)'];
    function ilerleme(oran) { return h('div', { sinif: 'hz-bar', role: 'img', 'aria-label': 'Ödenen oranı %' + Math.round(oran * 100) }, [h('i', { style: 'width:' + Math.max(0, Math.min(100, oran * 100)) + '%' })]); }
    function mini(baslik, deger, alt, durum) { return gr.kpi({ baslik: baslik, deger: deger, alt: alt, durum: durum || null }); }
    function halka(ogeler, ad) {
      var top = ogeler.reduce(function (t, x) { return t + (x.d || 0); }, 0), R = 48, C = 2 * Math.PI * R, off = 0;
      var svg = gr.s('svg', { viewBox: '0 0 130 130', 'class': 'hz-halka', role: 'group', 'aria-label': ad });
      svg.appendChild(gr.s('circle', { cx: 65, cy: 65, r: R, fill: 'none', stroke: 'var(--yuzey2)', 'stroke-width': 18 }));
      ogeler.forEach(function (x) {
        var len = top ? C * (x.d || 0) / top : 0;
        var c = gr.s('circle', { cx: 65, cy: 65, r: R, fill: 'none', stroke: x.renk, 'stroke-width': 18, 'stroke-dasharray': len + ' ' + (C - len), 'stroke-dashoffset': -off, transform: 'rotate(-90 65 65)' });
        gr.ipucu(c, [x.e + ': ' + (x.yok ? 'tutar kaynakta yok' : mn(x.d)), top ? '%' + (100 * x.d / top).toLocaleString(LOC, { maximumFractionDigits: 1 }) : '']); svg.appendChild(c); off += len;
      });
      svg.appendChild(gr.s('text', { x: 65, y: 62, 'text-anchor': 'middle', 'class': 'hz-halka-b' }, [String(ogeler.length)]));
      svg.appendChild(gr.s('text', { x: 65, y: 78, 'text-anchor': 'middle', 'class': 'g-yazi' }, ['tür']));
      return h('div', { sinif: 'hz-halka-kap' }, [svg, gr.lejant(ogeler.map(function (x) { return [x.e + ' · ' + (x.yok ? 'tutar kaynakta yok' : mn(x.d)), x.renk]; }))]);
    }
    function yiginCubuk(aylar, sec) {
      var W = 640, H = 230, sol = 44, alt = 26, ust = 12, n = aylar.length, yy = H - alt - ust, gen = (W - sol - 8) / Math.max(n, 1), cg = Math.min(gen * 0.7, 44);
       
      var poz = function (x) { return Math.max(0, x || 0); };
       
      var parca = function (a) { var an = a.anapara_tl || 0, fz = (a.faiz_tl || 0) + (a.diger_tl || 0), top = an + fz; return fz < 0 ? [Math.min(poz(an), poz(top)), 0] : [poz(an), poz(fz)]; };
      var mx = Math.max.apply(null, aylar.map(function (a) { var p = parca(a); return p[0] + p[1]; }).concat([1])) * 1.08;
      var svg = gr.s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'grafik', role: 'group', 'aria-label': 'Aylık kredi ödemesi, anapara ve faiz' });
      [0, .5, 1].forEach(function (p) { var y = ust + yy * (1 - p); svg.appendChild(gr.s('line', { x1: sol, x2: W - 4, y1: y, y2: y, 'class': p ? 'g-izgara' : 'g-eksen' })); svg.appendChild(gr.s('text', { x: sol - 6, y: y + 4, 'text-anchor': 'end', 'class': 'g-yazi' }, [gr.kisa(mx * p / 1.08)])); });
      aylar.forEach(function (a, i) {
        var cx = sol + gen * i + (gen - cg) / 2, pc = parca(a), ha = yy * pc[0] / mx, hf = yy * pc[1] / mx, g = gr.s('g', { 'class': 'g-cubuk', 'data-ay': a.ay });
        g.appendChild(gr.s('rect', { x: cx, y: ust + yy - ha, width: cg, height: Math.max(ha, 1), style: 'fill:var(--s1)' }));
        g.appendChild(gr.s('rect', { x: cx, y: ust + yy - ha - hf, width: cg, height: Math.max(hf, 1), rx: 3, style: 'fill:var(--s2)' }));
        g.appendChild(gr.s('rect', { x: sol + gen * i, y: ust, width: gen, height: yy + alt, fill: 'transparent', 'class': 'g-hit' }));
        gr.ipucu(g, [ayAd(a.ay) + ': ' + mn((a.anapara_tl || 0) + (a.faiz_tl || 0) + (a.diger_tl || 0)), (a.faiz_tl < 0 ? 'Toplam ödeme ' + mn((a.anapara_tl || 0) + a.faiz_tl + (a.diger_tl || 0)) + ' · anapara/faiz ayrımı kaynakta düzeltiliyor · ' : 'Anapara ' + mn(a.anapara_tl) + ' · Faiz ' + mn(a.faiz_tl) + (a.diger_tl ? ' · Sigorta/diğer ' + mn(a.diger_tl) : '') + ' · ') + a.adet + ' taksit']); svg.appendChild(g);
        if (sec) g.addEventListener('click', function () { sec(a.ay); });   
        svg.appendChild(gr.s('text', { x: cx + cg / 2, y: H - 8, 'text-anchor': 'middle', 'class': 'g-yazi' }, [AY[+a.ay.split('-')[1] - 1]]));
      });
      return svg;
    }
    function dl(satirlar) { return h('dl', { sinif: 'hz-dl' }, satirlar.filter(function (x) { return !(x[1] == null && x[2] === 'gizle'); }).reduce(function (a, x) { return a.concat([h('dt', { metin: x[0] }), h('dd', { metin: x[1] == null ? 'veri yok' : String(x[1]) })]); }, [])); }
    function hazinePanel(v, oz, eski) {
      var kok = h('div', { sinif: 'hz' }), hz = v.ozet_hazine || {}, kr = v.krediler, cek = v.cekler || {}, tm = v.teminat, bb = v.banka_bakiye, dp = v.doviz_pozisyon;
      var NA = 'Nakit akış tablosu';
       
      var hvDk = v.hazine_veri_saati ? MM.yasDk(v.hazine_veri_saati) : null;
      if (v.hazine_veri_saati && (hvDk == null || hvDk > 45)) {
        var hvSaat = ''; try { hvSaat = new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }).format(new Date(v.hazine_veri_saati)); } catch (e) { hvSaat = '—'; }
        kok.appendChild(h('div', { sinif: 'bant sari', role: 'status' }, [h('strong', { metin: (MM.t || String)('Veri saati: {t} (gecikmeli)').replace('{t}', hvSaat) })]));
      }
       
      var uy = [], ka = kr.toplam && kr.toplam.vadesi_gecmis_acik;
      if (hz.kredi_vadesi_gecmis_acik_tl > 0) uy.push('Vadesi geçmiş, ödeme teyidi bekleyen kredi taksiti: ' + mn(hz.kredi_vadesi_gecmis_acik_tl) + (ka && ka.adet ? ' · ' + ka.adet + ' kredi' : ''));
      if (hz.cek_vadesi_gecen_cikis_tl > 0) uy.push('Vadesi geçen verilen çek, ödeme teyidi bekleniyor: ' + mn(hz.cek_vadesi_gecen_cikis_tl));
      (Array.isArray(v.hazine_uyari) ? v.hazine_uyari : (v.hazine_uyari ? [v.hazine_uyari] : [])).forEach(function (u) { var t = typeof u === 'string' ? u : (u && (u.metin || u.mesaj)); if (t && /zorunlu başlık|kaynak düzeni değişmiş/i.test(t)) { t = /^cekler:/.test(t) ? 'Çek listesi güncellenemedi; son alınan liste gösteriliyor.' : 'Kredi listesi güncellenemedi; son alınan liste gösteriliyor.'; } if (t && uy.indexOf(t) < 0 && !(v.cek_eski_tarih && /^Çek listesi|^cekler:/.test(t)) && !/Errno|No such file|Traceback|Exception|Error\b|\bhata:/i.test(t)) uy.push(t); });    
      if (uy.length) {
        var uyNot = h('p', { sinif: 'hz-teyit-not', metin: 'Banka hareketi bağlı değil: vadesi geçen kalem ödendi mi bilinmiyor; "gecikti" denmez.' }), uyUl = h('ul', { sinif: 'hz-uyari' }, uy.map(function (t) { return h('li', { metin: t }); }));
         
        kok.appendChild(matchMedia('(max-width: 599px)').matches
          ? h('details', { sinif: 'bant sari hz-bant-ac', role: 'status' }, [h('summary', { metin: 'Ödeme teyidi bekleyen kalem var (' + uy.length + ')' }), uyNot, uy.length > 1 ? h('div', null, [h('ul', { sinif: 'hz-uyari' }, [h('li', { metin: uy[0] })]), h('details', { sinif: 'hz-uyari-diger' }, [h('summary', { metin: 'Diğer uyarılar (' + (uy.length - 1) + ')' }), h('ul', { sinif: 'hz-uyari' }, uy.slice(1).map(function (t) { return h('li', { metin: t }); }))])]) : uyUl])
          : h('div', { sinif: 'bant sari', role: 'status' }, [h('strong', { metin: 'Ödeme teyidi bekleyen kalem var' }), uyNot, uyUl]));
      }
       
      function ozetSeridi(banka) {
        var tutar = banka ? function (n) { return bankaPara(n, 'TL', mn); } : mn;
        var ay0 = (v.kredi_odeme_aylik || {}).bu_ay, kalanB = hz.bu_ay_odenecek_kredi_tl, odenenB = hz.bu_ay_odenen_kredi_tl;
        var kAy = gr.kpi({ baslik: 'Bu ay ödenecek kredi', deger: tutar(kalanB), birim: kalanB == null ? (banka ? null : 'veri yok') : 'kalan', ikon: 'saat', durum: kalanB == null ? 'yok' : null, alt: odenenB == null ? null : 'Ödenen ' + tutar(odenenB) + (ay0 && ay0.odenen_adet != null ? ' · ' + ay0.odenen_adet + ' taksit' : '') + ' · kalan ' + (ay0 && ay0.kalan_adet != null ? ay0.kalan_adet + ' taksit' : '') });
        if (kalanB != null && odenenB != null && kalanB + odenenB > 0) kAy.appendChild(ilerleme(odenenB / (kalanB + odenenB)));
        var cc = hz.cek_30gun_cikis_tl, cg = hz.cek_30gun_giris_tl;
        var dUsd = dp && dp.usd;
        var kpiler = [
          gr.kpi({ baslik: banka ? 'Kredi borcu' : 'Toplam kredi borcu', deger: tutar(hz.toplam_kredi_borcu_tl),
            birim: 'kalan anapara', ikon: 'liste', durum: hz.toplam_kredi_borcu_tl == null ? 'yok' : null,
            alt: [hz.kredi_adet != null ? hz.kredi_adet + ' kredi/leasing' : '',
              !banka && v.kur && v.kur.usd != null ? 'güncel kurla (USD ' + String(v.kur.usd).replace('.', ',') + ')' : '',
              !banka && hz.kaynak_toplam_tl != null && hz.toplam_kredi_borcu_tl != null && Math.abs(hz.kaynak_toplam_tl - hz.toplam_kredi_borcu_tl) > 1000
                ? 'kaynak tablo, kullandırım kuruyla ' + tutar(hz.kaynak_toplam_tl) : ''].filter(Boolean).join(' · ') || null }),
          kAy,
          gr.kpi({ baslik: '30 gün çek çıkışı / girişi', deger: tutar(cc), birim: 'çıkış', ikon: 'belge', durum: cc == null ? 'yok' : null, alt: cg == null ? null : 'Giriş ' + tutar(cg) + (cc != null ? ' · net ' + tutar(cg - cc) : '') }),
          gr.kpi({ baslik: 'Nakit', deger: tutar(hz.nakit_toplam_tl), birim: 'mevduat + bakiye', ikon: 'belge', durum: hz.nakit_toplam_tl == null ? 'yok' : null, alt: hz.mevduat_tl == null ? null : 'Mevduat ' + tutar(hz.mevduat_tl) + ' · banka bakiyesi ' + tutar(hz.nakit_bakiye_tl) }),
          gr.kpi({ baslik: 'Net borç', deger: tutar(hz.net_borc_tl), birim: 'kredi borcu − nakit', ikon: 'liste', durum: hz.net_borc_tl == null ? 'yok' : null }),
          gr.kpi({ baslik: banka ? 'Teminat' : 'Teminat toplamı', deger: tutar(tm ? tm.toplam.tl : null), birim: tm ? tm.toplam.adet + ' teminat' : (banka ? null : 'veri yok'), ikon: 'kilit', durum: tm ? null : 'yok' }),
          gr.kpi({ baslik: 'Döviz net pozisyon (USD)', deger: banka && (!dUsd || dUsd.net == null) ? 'Veri yok' : dvz(dUsd && dUsd.net, 'USD'), birim: dUsd ? 'TL karşılığı ' + tutar(dUsd.net_tl_karsiligi) : (banka ? null : 'veri yok'), ikon: 'cubuk', durum: dUsd ? (dUsd.net < 0 ? 'kritik' : 'iyi') : 'yok' })
        ];
        return gr.ozetSerit(kpiler, { en: 4 });
      }
      var sek = h('div', { sinif: 'hz-sekme' }), kut = h('div', { sinif: 'ust-bosluk', 'aria-live': 'polite' });
      var serit;
      opYenile = function () { if (hzSek === 'odeme' || hzSek === 'sabit') tabCiz(); };
      function sekCiz() { sek.textContent = ''; sek.appendChild(gr.sekmeler(hzSekmeler(), hzSek, function (id) { hzSek = id; sekCiz(); tabCiz(); }, { ad: 'Hazine görünümleri', goster: matchMedia('(max-width: 599px)').matches ? 3 : 4 })); }
      function tabCiz() {
        var banka = hzSek === 'banka';
        if (!serit || banka !== kok.classList.contains('hz-bsatir-etkin')) {
          var yeniSerit = ozetSeridi(banka);
          if (serit) serit.replaceWith(yeniSerit);
          else kok.insertBefore(yeniSerit, sek);
          serit = yeniSerit;
        }
        kok.classList.toggle('hz-bsatir-etkin', banka);
        kut.textContent = '';
        var f = { ozet: ozetTab, krediler: krediTab, takvim: takvimTab, odeme: odemeGorur() ? odemeTab : ozetTab, sabit: odemeGorur() ? sabitTab : ozetTab, cekler: cekTab, dmo: dmoTab, teminat: teminatTab, banka: bankaTab, limit: limitTab, doviz: dovizTab, kartlar: kartTab, kira: kiraTab, sozlesme: sozlesmeTab, sunum: function () { var k = h('div'); if (MM.bankaSunum) MM.bankaSunum.ciz(k); return k; }, firma: odemeGorur() ? firmaTab : ozetTab }[hzSek] || ozetTab;
        kut.appendChild(f());
      }
      kok.appendChild(sek); kok.appendChild(kut); sekCiz(); tabCiz();
      function ozetTab() { var k = h('div'); eski.ozet(k, true); return k; }
       
      function kurSatiri() {
        var ku = v.kur; if (!ku || (ku.usd == null && ku.eur == null)) return null;
        return h('p', { sinif: 'hz-kaynak kucuk soluk', metin: 'Kur: ' + [ku.usd != null ? 'USD ' + String(ku.usd).replace('.', ',') : '', ku.eur != null ? 'EUR ' + String(ku.eur).replace('.', ',') : ''].filter(Boolean).join(' · ') + (ku.tarih ? ' · ' + trT(String(ku.tarih).slice(0, 10)) : '') });
      }
      function krediTab() {
        var k = h('div'), L = kr.liste || [], bz = (kr.banka_bazli || []).slice().sort(function (a, b) { return (b.kalan_anapara_tl || 0) - (a.kalan_anapara_tl || 0); });
        function bankaDurumSatiri(r) {
          if (r.banka_durum === undefined) return null;
          var d = r.banka_durum || {}, T = MM.t || String;
          var parcalar = [T('Bakiye') + ' ' + tl(d.bakiye_tl_karsiligi), T('Bloke') + ' ' + tl(d.bloke_tl_karsiligi),
            d.bloke_farkli ? T('bloke farklı') : null,
            bakiyeTarihMetni(d.tarih), d.eski ? T('eski veri') : null,
            d.bloke_kaynakta_yok ? T('bloke: kaynakta yok') : (d.bloke_tl_karsiligi == null ? T('bloke: veri yok') : null)];
          return h('small', { sinif: 'hz-tm hz-kredi-banka-durum', metin: parcalar.filter(Boolean).join(' · ') });
        }
        k.appendChild(kaynakSatir(NA, kr.kaynak && kr.kaynak.tarih_itibariyle));
        var kurS = kurSatiri(); if (kurS) k.appendChild(kurS);
        var ilk = bz.slice(0, 12), rest = bz.slice(12), items = ilk.map(function (b) { return { e: bankaAd(b.banka, b.logo, 's'), d: b.kalan_anapara_tl, renk: 'var(--s1)', etiketDeger: mn(b.kalan_anapara_tl) + ' · ' + b.adet }; });
        if (rest.length) items.push({ e: 'Diğer (' + rest.length + ' banka)', d: rest.reduce(function (t, b) { return t + (b.kalan_anapara_tl || 0); }, 0), renk: 'var(--gri)', etiketDeger: mn(rest.reduce(function (t, b) { return t + (b.kalan_anapara_tl || 0); }, 0)) + ' · ' + rest.reduce(function (t, b) { return t + b.adet; }, 0) });
        var tz = (kr.tur_bazli || []).slice().sort(function (a, b) { return (b.kalan_anapara_tl || 0) - (a.kalan_anapara_tl || 0); }).map(function (t, i) { var yz = L.filter(function (x) { return x.tur === t.tur; }); return { e: t.tur, d: t.kalan_anapara_tl, renk: PAL[i % PAL.length], yok: yz.length > 0 && yz.every(function (x) { return x.kalan_anapara == null; }) }; });
        var bbKart = gr.kart({ baslik: 'Banka bazında kalan anapara', alt: 'TL karşılığı · değerin yanında kredi adedi', govde: items.length ? gr.yatay(items) : gr.bos({ tur: 'bekle', baslik: 'Kredi verisi yok', metin: 'Kaynakta kredi satırı bulunamadı.' }) });
        k.appendChild(h('div', { sinif: 'iki-kolon' }, [matchMedia('(max-width: 599px)').matches ? acilir('Banka bazında kalan anapara', bz.length, bbKart) : bbKart,
          acilir('Kredi türü dağılımı', tz.length, gr.kart({ baslik: 'Kredi türü dağılımı', alt: 'Kalan anapara, TL karşılığı', govde: tz.length ? halka(tz, 'Kredi türü dağılımı') : gr.bos({ tur: 'bekle', baslik: 'Tür verisi yok', metin: '' }) }))]));
        var turler = Array.from(new Set(L.map(function (x) { return x.tur; }))).sort();
        var ckL = L.filter(function (x) { return x.cek_karsiligi === true; });
        var sapPb = {}; L.forEach(function (x) { (sapPb[x.sap_no] = sapPb[x.sap_no] || {})[x.pb || 'TL'] = 1; });    
        var ust3 = kr.toplam || {};
        var liste = (hzTur ? L.filter(function (x) { return x.tur === hzTur; }) : L).filter(function (x) { return !hzCekK || x.cek_karsiligi === true; });
         
        function toplamSatirlari(l) {
          var T = { TL: [0, 0], USD: [0, 0], EUR: [0, 0] }, n = 0;
          l.forEach(function (x) { if (x.kalan_anapara == null) return; var p = x.pb === 'USD' || x.pb === 'EUR' ? x.pb : 'TL'; T[p][0] += x.kalan_anapara; T[p][1] += x.kalan_anapara_tl || 0; n++; });
          return ['TL', 'USD', 'EUR'].filter(function (p) { return T[p][0] > 0; }).map(function (p) { return h('div', { sinif: 'hz-top-s' }, [h('b', { metin: p === 'TL' ? tl(T[p][0]) : tut(T[p][0], p) }), p === 'TL' ? null : h('small', { metin: tl(T[p][1]) })]); });
        }
        var topKutu = h('div', { sinif: 'hz-top' }, [
          h('div', { sinif: 'hz-top-k' }, [h('span', { sinif: 'hz-top-b', metin: (hzCekK ? 'Çek karşılığı' : 'Listedeki') + ' toplam kalan anapara' }), h('div', { sinif: 'hz-top-l' }, toplamSatirlari(liste).concat(liste.length ? [] : [h('small', { metin: 'Kayıt yok' })]))]),
          ust3.bakiye_tl != null ? h('div', { sinif: 'hz-top-k' }, [h('span', { sinif: 'hz-top-b', metin: 'Toplam bakiye' }), h('div', { sinif: 'hz-top-l' }, [h('div', { sinif: 'hz-top-s' }, [h('b', { metin: tl(ust3.bakiye_tl) }), h('small', { metin: 'taksitli: kalan taksit · diğer: kalan anapara' }), ust3.bakiye_yok_adet ? h('small', { metin: ust3.bakiye_yok_adet + ' kredi bakiyesi yok' }) : null])])]) : null,
          ckL.length ? h('div', { sinif: 'hz-top-k ck' }, [h('span', { sinif: 'hz-top-b', metin: 'Çek karşılığı krediler · ' + ckL.length + ' kredi' }), h('div', { sinif: 'hz-top-l' }, toplamSatirlari(ckL))]) : null]);
        var detayKut = h('div', { sinif: 'ust-bosluk' });
        function detayCiz() {
          detayKut.textContent = ''; var r = hzDetay; if (!r) return;
          var st = r.sonraki_taksit || {};
          detayKut.appendChild(gr.kart({ baslik: r.banka + ' · ' + r.tur, alt: (r.sirket || '') + (r.amac ? ' · ' + r.amac : ''), govde: dl([
            ['Kredi no', r.kredi_no || null, 'gizle'], ['Varlık (leasing)', r.varlik || null, 'gizle'], ['Bakiye (' + (r.bakiye_esasi === 'kalan_toplam_taksit' ? 'kalan toplam taksit' : 'kalan anapara') + ')', r.bakiye == null ? null : tut(r.bakiye, r.pb) + ' (' + tl(r.bakiye_tl) + ')', 'gizle'], ['Kalan taksitlerdeki sigorta/diğer', r.kalan_diger_tl ? tl(r.kalan_diger_tl) : null, 'gizle'],
            ['Kullandırım tutarı', tut(r.kullandirim_tutari, r.pb)], ['Kalan anapara', r.kalan_anapara == null ? 'tutar kaynakta yok' : tut(r.kalan_anapara, r.pb) + ' (' + tl(r.kalan_anapara_tl) + ')'], ['Kalan toplam ödeme', r.kalan_odeme_tl == null ? null : tl(r.kalan_odeme_tl)],
            ['Faiz oranı', yuzde(r.faiz_orani)], ['Açılış tarihi', r.acilis ? trT(r.acilis) : null], ['Son vade', r.son_vade ? trT(r.son_vade) : null], ['Kalan taksit sayısı', r.kalan_taksit],
            ['Sonraki taksit', st.tarih ? trT(st.tarih) + ' · ' + tut(st.tutar, r.pb) : null], ['Vadesi geçmiş taksit', r.vadesi_gecmis ? 'ödeme teyidi bekleniyor' : 'yok'], ['Teminat', r.cek_karsiligi ? 'Çek karşılığı' + (r.teminat_metni ? ' — ' + r.teminat_metni : '') : (r.teminat_metni || 'belirtilmemiş')]]),
            eylem: h('span', null, [yukleDugme('kredi', r.kredi_no || null), h('button', { type: 'button', sinif: 'mini-dugme', onclick: function () { hzDetay = null; detayCiz(); } }, ['Kapat'])]) }));
        }
        var tb = tabloX('Krediler', { ilk: 2, filtre: [hzTur ? 'Tür: ' + hzTur : '', hzCekK ? 'Çek karşılığı' : ''].filter(Boolean).join(', '), satirlar: liste, sira: { k: 'kalan_anapara_tl', yon: 'asagi' }, bos: 'Bu türde kredi yok.', satirSinif: function (r) { return r.vadesi_gecmis ? 'hz-gecmis' : ''; },
          satirTikla: function (r) { hzDetay = r; detayCiz(); detayKut.scrollIntoView({ block: 'nearest' }); },
          kolonlar: [{ ad: 'Banka', k: 'banka', ciz: function (r) {
            return h('span', { sinif: 'hz-bh' }, [bankaAd(r.banka, r.logo, 's'),
              r.cek_karsiligi === true ? h('span', { sinif: 'hz-ck', metin: 'Çek karşılığı' }) : null,
              r.teminat_metni ? h('small', { sinif: 'hz-tm', metin: r.teminat_metni }) : null,
              Object.keys(sapPb[r.sap_no] || {}).length > 1 ? h('small', { sinif: 'hz-tm', metin: 'TL ve döviz ayrı satır' }) : null,
              bankaDurumSatiri(r)]);
          } }, { ad: 'Kredi no', k: 'kredi_no', ciz: function (r) { return r.kredi_no || '—'; } }, { ad: 'Tür', k: 'tur', ciz: function (r) { return r.tur === 'Leasing' ? h('span', { sinif: 'hz-bh' }, [h('span', { metin: r.tur }), h('small', { sinif: 'hz-tm', metin: 'Varlık: ' + (r.varlik || '—') })]) : (r.tur || '—'); } },
            { ad: 'Kalan anapara', k: 'kalan_anapara_tl', sag: true, ciz: function (r) { return r.kalan_anapara == null ? 'tutar kaynakta yok' : dvzHucre(r.kalan_anapara, r.pb, r.kalan_anapara_tl); } },
            { ad: 'Bakiye', k: 'bakiye_tl', sag: true, ciz: function (r) { return r.bakiye == null ? '—' : dvzHucre(r.bakiye, r.pb, r.bakiye_tl); } },
            { ad: 'Faiz', k: 'faiz_orani', sag: true, ciz: function (r) { return yuzde(r.faiz_orani); } },
            { ad: 'Son vade', k: 'son_vade', ciz: function (r) { return r.son_vade ? trT(r.son_vade) : '—'; } },
            { ad: 'Sonraki taksit', k: 'sk', deger: function (r) { return r.sonraki_taksit && r.sonraki_taksit.tarih; }, ciz: function (r) { var s = r.sonraki_taksit; if (!(s && s.tarih)) return '—'; var d = r.pb === 'USD' || r.pb === 'EUR'; return h('span', { sinif: 'hz-dvz' }, [h('b', { metin: kisaT(s.tarih) + ' · ' + (d && s.tutar != null ? tut(s.tutar, r.pb) : tl(s.tl)) }), d && s.tl != null ? h('small', { metin: tl(s.tl) }) : null]); } },
            { ad: 'Şirket', k: 'sirket' }, { ad: 'PB', k: 'pb' }] });
        var ckSay = ckL.length;
        k.appendChild(gr.kart({ baslik: 'Kredi listesi (' + liste.length + ')', alt: 'Satıra dokununca ayrıntı açılır', eylem: null,
          govde: h('div', { sinif: 'hz-kredi' }, [gr.cipler([['', 'Tümü', L.length]].concat(turler.map(function (t) { return [t, t, L.filter(function (x) { return x.tur === t; }).length]; })), hzTur, function (t) { hzTur = t; tabCiz(); }, 'Kredi türü'),
            gr.cipler([['', 'Tüm teminatlar'], ['cek', 'Çek karşılığı', ckSay]], hzCekK ? 'cek' : '', function (t) { hzCekK = t === 'cek'; tabCiz(); }, 'Teminat süzgeci'), topKutu, tb]) }));
        k.appendChild(detayKut); detayCiz();
        return k;
      }
       
      function takvimTab() {
        var k = h('div'), ka2 = v.kredi_odeme_aylik, aylar = (ka2 && ka2.aylar) || [];
        k.appendChild(kaynakSatir(NA, ka2 && ka2.kaynak && ka2.kaynak.tarih_itibariyle));
        k.appendChild(teslimsizUyari(true));   
        if (!aylar.length) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Ödeme takvimi verisi yok', metin: 'Kaynakta açık taksit bulunamadı.' })); return k; }
        var xAy = xDugme('Ödeme takvimi · aylık', ['Ay', 'Anapara (TL)', 'Faiz (TL)', 'Sigorta/diğer (TL)', 'Toplam (TL)', 'Taksit'], aylar.map(function (a) { return [ayAd(a.ay), a.anapara_tl, a.faiz_tl, a.diger_tl, (a.anapara_tl || 0) + (a.faiz_tl || 0) + (a.diger_tl || 0), a.adet]; }));
        if (xAy) k.appendChild(xAy);
        var b = ka2.bu_ay;
        var buAy = b ? gr.kart({ baslik: 'Bu ay (' + ayAd(b.ay) + ')', alt: 'Ödenen ve kalan taksit', govde: h('div', null, [ilerleme(b.odenen_tl + b.kalan_tl > 0 ? b.odenen_tl / (b.odenen_tl + b.kalan_tl) : 0),
          dl([['Ödenen', mn(b.odenen_tl) + ' · ' + b.odenen_adet + ' taksit'], ['Kalan', mn(b.kalan_tl) + ' · ' + b.kalan_adet + ' taksit'], ['Vadesi geçmiş, ödeme teyidi bekleyen', b.vadesi_gecmis_acik_tl > 0 ? mn(b.vadesi_gecmis_acik_tl) : 'yok']])]) }) : null;
        var yg = gr.kart({ baslik: 'Önümüzdeki 12 ay kredi ödemesi', alt: 'Anapara + faiz, TL karşılığı', govde: h('div', null, [yiginCubuk(aylar, function (ay) {
          var kaydir = function () { var e = document.getElementById('hz-ay-kirilim'); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
          if (ay !== hzAy) {
            hzAy = ay; tabCiz();   
            var yeni = kut.querySelector('.g-cubuk[data-ay="' + ay + '"] .g-hit'); if (yeni) yeni.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 0, clientY: 0 }));
          }
          setTimeout(kaydir, 1200);   
        }), gr.lejant([['Anapara', 'var(--s1)'], ['Faiz ve sigorta/diğer', 'var(--s2)']])]),
          dip: ka2.sonrasi ? 'Sonraki dönem: anapara ' + mn(ka2.sonrasi.anapara_tl) + ' + faiz ' + mn((ka2.sonrasi.faiz_tl || 0) + (ka2.sonrasi.diger_tl || 0)) + ' · ' + ka2.sonrasi.adet + ' taksit' : '' });
        k.appendChild(h('div', { sinif: 'iki-kolon' }, [yg, buAy ? acilir('Bu ay (' + ayAd(b.ay) + ')', null, buAy) : null]));
        if (!hzAy || !aylar.some(function (a) { return a.ay === hzAy; })) hzAy = aylar[0].ay;
        var sa = aylar.filter(function (a) { return a.ay === hzAy; })[0], bk = (sa.banka || []).slice().sort(function (a, c) { return (c.toplam_tl || 0) - (a.toplam_tl || 0); });
        k.appendChild(h('div', { id: 'hz-ay-kirilim', style: 'scroll-margin-top:72px' }, [gr.kart({ baslik: 'Banka kırılımı · ' + ayAd(hzAy), alt: 'Toplam ' + mn((sa.anapara_tl || 0) + (sa.faiz_tl || 0) + (sa.diger_tl || 0)) + ' · ' + sa.adet + ' taksit',
          govde: h('div', null, [gr.cipler(aylar.map(function (a) { return [a.ay, ayAd(a.ay)]; }), hzAy, function (a) { hzAy = a; tabCiz(); }, 'Ay'),
            tabloX('Ödeme takvimi · ' + ayAd(hzAy), { ilk: 2, satirlar: bk, sira: { k: 'toplam_tl', yon: 'asagi' }, bos: 'Bu ay için banka kırılımı yok.', kolonlar: [{ ad: 'Banka', k: 'banka', ciz: function (r) { return bankaAd(r.banka, r.logo, 's'); } }, { ad: 'Anapara', k: 'anapara_tl', sag: true, ciz: function (r) { return tl(r.anapara_tl); } }, { ad: 'Faiz', k: 'faiz_tl', sag: true, ciz: function (r) { return tl(r.faiz_tl); } }, { ad: 'Sigorta/diğer', k: 'diger_tl', sag: true, ciz: function (r) { return r.diger_tl ? tl(r.diger_tl) : '—'; } }, { ad: 'Toplam', k: 'toplam_tl', sag: true, ciz: function (r) { return tl(r.toplam_tl); } }] })]) })]));
        var on = oneriKart(); if (on) k.appendChild(on);
        return k;
      }
       
      function oneriKart() {
        var o = v.kredi_onerisi; if (!o) return null;
        var kol = [{ ad: 'Banka', k: 'banka' }, { ad: 'Tür', k: 'tur' }, { ad: 'Kredi no', k: 'kredi_no', ciz: function (r) { return r.kredi_no || '—'; } }, { ad: 'Vade', k: 'vade', ciz: function (r) { return trT(r.vade); } },
          { ad: 'Kalan anapara', k: 'kalan_anapara_tl', sag: true, ciz: function (r) { return dvzHucre(r.kalan_anapara, r.pb, r.kalan_anapara_tl); } }, { ad: 'Öneri', k: 'oneri' }];
        var govde = h('div', null, [h('p', { sinif: 'hz-oneri-satir', metin: MM.t(o.kural) }),
          o.giris_30gun_tl == null ? h('p', { sinif: 'hz-kaynak kucuk soluk', metin: MM.t('Önümüzdeki 30 gün beklenen giriş: veri yok') }) : h('p', { sinif: 'hz-kaynak kucuk soluk', metin: MM.t('Önümüzdeki 30 gün beklenen giriş: {tutar}').replace('{tutar}', mn(o.giris_30gun_tl)) + ' · ' + MM.t(o.giris_kaynagi || '') }),
          (o.satirlar || []).length ? tabloX('Kredi önerisi · bu ay vadesi gelenler', { satirlar: o.satirlar, kolonlar: kol, bos: 'Kayıt yok.' }) : gr.bos({ tur: 'bekle', baslik: 'Bu ay vadesi gelen rotatif/iskonto kredisi yok', metin: '' })]);
        var onKart = gr.kart({ baslik: 'Kredi önerisi', eylem: h('span', { sinif: 'hz-etiket', metin: 'Öneri' }), alt: 'Bu ay vadesi gelen rotatif/iskonto krediler · ' + ayAd(o.ay), govde: govde });
        return h('div', { sinif: 'ust-bosluk' }, [matchMedia('(max-width: 599px)').matches ? acilir('Kredi önerisi', (o.satirlar || []).length, onKart) : onKart]);    
      }
       
      function odemeTab() {
        var k = h('div'), op = opAl();
        if (op === undefined) { k.appendChild(h('p', { sinif: 'kucuk soluk', role: 'status', metin: (MM.t || String)('Ödeme planı yükleniyor') })); return k; }
        if (!op || !(op.satirlar || []).length) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Ödeme planı verisi yok', metin: 'Ödeme planı dosyası okunamadı.' })); return k; }
        k.appendChild(kaynakSatir(NA, op.veri_saati));
        var simdi = new Date(), ilkAy = simdi.getFullYear() + '-' + ('0' + (simdi.getMonth() + 1)).slice(-2);
        var T = MM.t || String;
        var aylar = Array.from(new Set((op.aylar || []).concat(op.satirlar, op.plan_disi || []).map(function (r) {
          return typeof r === 'string' ? r : String(r.t || '').slice(0, 7);
        }).filter(function (a) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(a); }))).sort();
        if (!aylar.length) { k.appendChild(gr.bos({ baslik: T('Bu ay için kayıt yok') })); return k; }
        if (aylar.indexOf(hzOdemeAy) < 0) hzOdemeAy = aylar.find(function (a) { return a >= ilkAy; }) || aylar[aylar.length - 1];
        var ay = hzOdemeAy, yil = ay.slice(0, 4);
        function ayda(l) { return l.filter(function (r) { return String(r.t || '').slice(0, 7) === ay; }).sort(function (a, b) { return String(a.t).localeCompare(String(b.t)); }); }
        var satirlar = ayda(op.satirlar), disi = ayda(op.plan_disi || []);
        var yillar = Array.from(new Set(aylar.map(function (a) { return a.slice(0, 4); })));
        k.appendChild(gr.cipler(yillar.map(function (y) { return [y, y]; }), yil, function (y) {
          var hedef = y + ay.slice(4);
          hzOdemeAy = aylar.indexOf(hedef) >= 0 ? hedef : aylar.find(function (a) { return a.slice(0, 4) === y; });
          tabCiz();
        }, T('Yıl')));
        var yilAylari = aylar.filter(function (a) { return a.slice(0, 4) === yil; });
        k.appendChild(gr.cipler(yilAylari.map(function (a) { return [a, ayAd(a)]; }), ay, function (a) { hzOdemeAy = a; tabCiz(); }, T('Ay')));

        function deger(v) { return v == null || /^\s*[-–—]\s*$/.test(v) ? '' : v; }
        var kolonlar = [T('Tarih'), T('Gün'), T('Kime'), 'TL', 'USD', 'Euro', T('Açıklama')];
        var xOp = xDugme(T('Aylık ödemeler') + ' · ' + ayAd(ay), kolonlar, satirlar.map(function (r) {
          var tarih = opTarihParcalari(r.t), tutar = deger(r.tutar);
          return [tarih[0], T(tarih[1]), deger(r.kime), r.pb === 'TL' ? tutar : '', r.pb === 'USD' ? tutar : '',
            r.pb === 'EUR' ? tutar : '', (r.tahmini ? T('tahmini') + ' · ' : '') + deger(r.ack)];
        }), null, { bosHucre: true, paraKolonlari: [3, 4, 5], tahmini: satirlar.map(function (r) { return !!r.tahmini; }) });
        if (xOp) k.appendChild(xOp);
        k.appendChild(opOzet(satirlar, ayAd(ay)));
        k.appendChild(gr.kart({ baslik: 'Aylık ödeme planı · ' + ayAd(ay), alt: 'Her ödeme kendi para biriminde', govde: opListe(satirlar, false) }));
        if (disi.length) k.appendChild(acilir('Plan dışı kayıtlar', disi.length, gr.kart({ baslik: 'Plan dışı kayıtlar · ' + ayAd(ay), alt: 'Ödeme planı dosyasında karşılığı olmayan kredi taksiti ve çek; aylık özete girmez', govde: h('div', null, [opOzet(disi, 'Plan dışı', true), opListe(disi, false)]) })));
        return k;
      }
       
      function opPb() { return [['TL', '₺'], ['USD', '$'], ['EUR', '€']]; }    
      function opTarihParcalari(t) {
        var gunler = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
        var p = String(t).slice(0, 10).split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
        return [p[2] + '.' + p[1] + '.' + p[0], gunler[d.getUTCDay()]];
      }
      function opGunTarih(t) { return t ? opTarihParcalari(t).join(' ') : '—'; }
      function opTut(n) { return n == null ? '—' : n.toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
      function opOzet(l, ad, duz) {    
        if (duz) {    
          var parca = opPb().map(function (p) {
            var s = l.filter(function (r) { return r.pb === p[0] && r.tutar != null; });
            return s.length ? ((p[0] === 'EUR' ? 'Euro' : p[0]) + ' ' + p[1] + ' ' + opTut(s.reduce(function (t, r) { return t + r.tutar; }, 0)) + ' (' + s.length + ')') : null;
          }).filter(Boolean);
          return h('p', { sinif: 'kucuk ust-bosluk', metin: parca.length ? ad + ' · ' + parca.join(' · ') : (MM.t || String)('Bu ay için kayıt yok') });
        }
        var kartlar = opPb().map(function (p) {    
          var s = l.filter(function (r) { return r.pb === p[0] && r.tutar != null; });
          return s.length ? mini(ad + ' · ' + (p[0] === 'EUR' ? 'Euro' : p[0]), p[1] + ' ' + opTut(s.reduce(function (t, r) { return t + r.tutar; }, 0)), s.length + ' kalem') : null;
        }).filter(Boolean);
        if (!kartlar.length) return h('p', { sinif: 'kucuk soluk ust-bosluk', metin: (MM.t || String)('Bu ay için kayıt yok') });
        return h('div', { sinif: 'kpi-izgara ust-bosluk' }, kartlar);
      }
      function opListe(l, sabit) {
        var T = MM.t || String;
        if (!l.length) return gr.bos({ tur: 'bekle', baslik: sabit ? 'Sabit gider kaydı yok' : 'Bu ay için kayıt yok', metin: '' });
        var ust = h('div', { sinif: 'op-sat op-ust', role: 'row' }, ['Tarih', 'Kime', 'TL', 'USD', 'Euro', 'Açıklama'].map(function (a, i) { return h('div', { sinif: 'op-h' + (i > 1 && i < 5 ? ' op-sag' : ''), role: 'columnheader', metin: a }); }));
        var gov = l.map(function (r) {
          var hu = function (ad, ic, ek) { return h('div', { sinif: 'op-h' + (ek || ''), role: 'cell', 'data-et': ad }, [ic]); };
          var tarih = sabit ? 'Her ayın ' + r.gun + '. günü' : opGunTarih(r.t);
          function para(pb) { return hu(pb === 'EUR' ? 'Euro' : pb, r.pb === pb ? opTut(r.tutar) : '—', ' op-sag' + (r.pb === pb ? '' : ' op-bos')); }
          var ack = h('span', null, [r.tahmini ? h('b', { sinif: 'op-rozet', metin: T('tahmini') }) : null, r.tahmini ? ' ' : null, r.ack || '—']);
          return h('div', { sinif: 'op-sat' + (r.tahmini ? ' op-tahmin' : ''), role: 'row' }, [hu('Tarih', tarih, ' op-tarih'), hu('Kime', r.kime || '—', ' op-kime'), para('TL'), para('USD'), para('EUR'), hu('Açıklama', ack, ' op-ack')]);
        });
        return h('div', { sinif: 'op-liste', role: 'table' }, [ust].concat(gov));
      }
       
      function sabitTab() {
        var k = h('div'), op = opAl(), T = MM.t || String;
        if (op === undefined) { k.appendChild(h('p', { sinif: 'kucuk soluk', role: 'status', metin: T('Ödeme planı yükleniyor') })); return k; }
        if (!op || !(op.sabit || []).length) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Sabit gider verisi yok', metin: 'Ödeme planı dosyasında sabit gider sayfası okunamadı.' })); return k; }
        k.appendChild(kaynakSatir(NA, op.veri_saati));
        var l = op.sabit.slice().sort(function (a, b) { return (a.gun || 0) - (b.gun || 0); });
        k.appendChild(h('p', { sinif: 'hz-kaynak kucuk soluk', metin: T('Bu kalemler her ayın planına, yazılı günde kendiliğinden eklenir. Gün ayın uzunluğunu aşarsa ayın son gününe konur. Yeşil kalemler tahminidir.') }));
        k.appendChild(opOzet(l, 'Her ay'));
        k.appendChild(gr.kart({ baslik: 'Sabit giderler', alt: l.length + ' kalem · her ödeme kendi para biriminde', govde: opListe(l, true) }));
        return k;
      }
      

      function firmaSaat(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(iso || '')); return m ? m[3] + '.' + m[2] + '.' + m[1] + ' ' + m[4] + ':' + m[5] : '—'; }
      function firmaEski(m) {
        if (!m || m.tamam === false) return true;
        var t = Date.parse(m.uretim_saati || m.uretim || '');
        return isNaN(t) || Date.now() - t > 864e5;
      }
      function firmaYol(p) { return typeof p === 'string' && /^[A-Za-z0-9._-]+\.pdf$/.test(p) ? 'firma-tanitim/' + p : null; }
      function firmaKart(m, kart) {
        var T = MM.t || String, V = window.MMVeri, mesgul = false;
        var durum = h('p', { sinif: 'kucuk soluk', role: 'status', 'aria-live': 'polite' }), yer = h('div', { sinif: 'ft-baglanti' });
        var yol = firmaYol(kart.pdf), eski = firmaEski(m);
        function ikili(sonra) {
          if (mesgul) return; mesgul = true; durum.textContent = T('PDF hazırlanıyor');
          var soz; try { soz = V.ikiliBlob('finans-odeme', yol, 'pdf'); } catch (e) { soz = Promise.reject(e); }
          soz.then(function (b) { durum.textContent = ''; sonra(URL.createObjectURL(b)); }, function () { durum.textContent = T('PDF açılamadı; lütfen tekrar deneyin'); })
            .then(function () { mesgul = false; });
        }
        var ac = h('button', { type: 'button', sinif: 'mini-dugme ft-dugme', disabled: !yol, 'aria-label': kart.baslik + ' ' + T('PDF aç'), metin: T('Aç') });
        ac.addEventListener('click', function () {
          var w = null; try { w = window.Capacitor ? null : window.open('', '_blank'); } catch (e) { w = null; }    
          ikili(function (u) {
            setTimeout(function () { URL.revokeObjectURL(u); }, 120000);
            if (w && !w.closed) { w.location.href = u; return; }
            yer.textContent = '';
            yer.appendChild(h('a', { href: u, target: '_blank', rel: 'noopener', sinif: 'ft-dugme ft-baglanti-a', metin: T('PDF hazır; açmak için dokunun') }));
          });
        });
        var indir = window.Capacitor ? null : h('button', { type: 'button', sinif: 'mini-dugme ft-dugme', disabled: !yol, 'aria-label': kart.baslik + ' ' + T('PDF indir'), metin: T('İndir') });
        if (indir) indir.addEventListener('click', function () {
          ikili(function (u) {
            var a = window.document.createElement('a'); a.setAttribute('href', u); a.setAttribute('download', String(kart.pdf));
            window.document.body.appendChild(a); a.click(); window.document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
          });
        });
        var surum = kart.surum != null ? kart.surum : m.surum;
        var govde = h('div', { sinif: 'ft-govde' }, [
          eski ? h('p', { sinif: 'bant sari', role: 'status', metin: T('Güncel değil') + ' · ' + T('son üretim') + ' ' + firmaSaat(m.uretim_saati || m.uretim) }) : null,
          h('p', { sinif: 'ft-bilgi' }, [h('span', { metin: T('Sürüm') }), ' ', h('b', { metin: surum != null ? String(surum) : '—' })]),
          h('p', { sinif: 'ft-bilgi' }, [h('span', { metin: T('Veri saati') }), ' ', h('b', { metin: firmaSaat(kart.veri_saati || m.veri_saati) })]),
          h('div', { sinif: 'ft-dugmeler' }, [ac, indir]), yer, durum]);
        return gr.kart({ baslik: kart.baslik, alt: T('Firma tanıtım sunumu · PDF'), govde: govde });
      }
      function firmaTab() {
        var k = h('div'), T = MM.t || String, V = window.MMVeri;
        if (!odemeGorur()) return k;   
        var yuk = h('p', { sinif: 'kucuk soluk', role: 'status', metin: T('Firma tanıtımı yükleniyor') });
        k.appendChild(yuk);
        function bos(m) { k.textContent = ''; k.appendChild(gr.bos({ tur: 'bekle', baslik: m, metin: '' })); }
        if (!V || typeof V.oku !== 'function' || typeof V.ikiliBlob !== 'function') { bos('Firma tanıtımı verisi yok'); return k; }
        V.oku('finans-odeme', 'firma-tanitim/manifest').then(function (r) {
          var m = r && r.veri, l = m && Array.isArray(m.kartlar) ? m.kartlar.filter(function (x) { return x && x.baslik; }) : [];
          if (!l.length) { bos('Firma tanıtımı verisi yok'); return; }
          k.textContent = '';
          k.appendChild(h('div', { sinif: 'ft-izgara' }, l.map(function (x) { return firmaKart(m, x); })));
        }, function (e) { bos(e && e.kod === 'bulunamadi' ? 'Firma tanıtımı verisi yok' : 'Firma tanıtımı şu an açılamadı'); });
        return k;
      }
      function finansYukluMu() { return !!(window.MMVeri && typeof window.MMVeri.finansYukle === 'function'); }
       
      function cekEkleKarti() {
        var V = window.MMVeri, T = MM.t || String, on = null, arka = null;
        var ac = V && typeof V.finansYukleAcik === 'function' ? V.finansYukleAcik('cek').acik : false;
        var msj = h('p', { sinif: 'kucuk soluk', role: 'status', 'aria-live': 'polite' });
         
        var tutar = h('input', { type: 'text', id: 'ce-tutar', inputmode: 'decimal', sinif: 'ce-alan', 'aria-label': 'Tutar', placeholder: 'Tutar', autocomplete: 'off', maxlength: '14' });
        var vade = h('input', { type: 'date', id: 'ce-vade', sinif: 'ce-alan', 'aria-label': 'Vade' });
        var banka = h('input', { type: 'text', id: 'ce-banka', sinif: 'ce-alan', 'aria-label': 'Banka adı', placeholder: 'Banka adı', autocomplete: 'off', maxlength: '40' });
        var cekNo = h('input', { type: 'text', id: 'ce-cekno', inputmode: 'numeric', sinif: 'ce-alan', 'aria-label': 'Çek no', placeholder: 'Çek no', autocomplete: 'off', maxlength: '24' });
        var hesapNo = h('input', { type: 'text', id: 'ce-hesapno', inputmode: 'numeric', sinif: 'ce-alan', 'aria-label': 'Çek hesap no', placeholder: 'Çek hesap no', autocomplete: 'off', maxlength: '24' });
        var firma = '';    
         
        function doldur(o) {
          o = o || {};
          if (o.tutar != null) tutar.value = String(o.tutar);
          if (o.vade != null) vade.value = String(o.vade).slice(0, 10);
          if (o.banka != null) banka.value = String(o.banka);
          if (o.cekNo != null) cekNo.value = String(o.cekNo);
          if (o.hesapNo != null) hesapNo.value = String(o.hesapNo);
          if (o.firma != null) firma = String(o.firma);
        }
        MM.cekEkleDoldur = doldur;
        var kaydet = h('button', { type: 'button', sinif: 'mini-dugme ce-kaydet', disabled: true }, ['Çeki kaydet']);
        function guncelle() { kaydet.disabled = !(on && arka && ac); }
        function yuz(ad, ayarla) {
          var inp = h('input', { type: 'file', accept: 'image/jpeg,image/png', sinif: 'ny-gizli', tabindex: '-1', 'aria-hidden': 'true' });
          var onizle = h('img', { sinif: 'ce-onizle', alt: ad, hidden: true });
          var yer = h('span', { sinif: 'ce-yer soluk', metin: '—' });
          var dugme = h('button', { type: 'button', sinif: 'ce-yuz', 'aria-label': ad + ' fotoğrafı seç', onclick: function () { inp.click(); } }, [yer, onizle, h('b', { metin: ad })]);
          inp.addEventListener('change', function () {
            var f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
            if (onizle.src && onizle.src.indexOf('blob:') === 0) URL.revokeObjectURL(onizle.src);
            onizle.src = URL.createObjectURL(f); onizle.hidden = false; yer.hidden = true; ayarla(f); guncelle();
          });
          return h('div', { sinif: 'ce-yuz-kap' }, [inp, dugme]);
        }
        kaydet.addEventListener('click', function () {
          var ayri = String(vade.value || '').replace(/-/g, ''), sayi = String(tutar.value || '').replace(/[^0-9]/g, '').slice(0, 9);
          var kimlik = (ayri || 'v') + (sayi ? '-' + sayi : ''), temel = kimlik.slice(0, 13) + '-' + Date.now().toString(36).slice(-4);    
          kaydet.disabled = true; msj.textContent = 'Gönderiliyor…';
          var meta = { banka: banka.value.trim(), cekNo: cekNo.value.trim(), hesapNo: hesapNo.value.trim() };
          if (firma) meta.firma = firma;
          V.finansYukle({ tur: 'cek', kayit: temel + '-on', dosya: on, meta: meta })    
            .then(function () { return V.finansYukle({ tur: 'cek', kayit: temel + '-arka', dosya: arka }); })
            .then(function () { msj.textContent = 'Gönderildi'; }).catch(function () { msj.textContent = 'Gönderilemedi'; guncelle(); });
        });
        var govde = h('div', { sinif: 'ce-govde' }, [
          h('div', { sinif: 'ce-yuzler' }, [yuz('Ön yüz', function (f) { on = f; }), yuz('Arka yüz', function (f) { arka = f; })]),
          h('div', { sinif: 'ce-alanlar' }, [tutar, vade, banka, cekNo, hesapNo]), h('div', { sinif: 'ce-alt' }, [kaydet, msj]),
          ac ? null : h('p', { sinif: 'kucuk soluk', metin: T('Çek yükleme yetkisi tanımlandığında kaydet açılır.') })]);
        return acilir('Çek ekle', null, gr.kart({ baslik: 'Elimdeki çekler', alt: 'Ön ve arka yüz fotoğrafı', govde: govde }));
      }
       
      function cekTab() {
        var k = h('div'), c = cek[hzCek], renk = hzCek === 'verilen' ? 'var(--s2)' : 'var(--s3)';
        k.appendChild(kaynakSatir(NA, cek.kaynak && cek.kaynak.tarih_itibariyle));
        if (v.cek_eski_tarih) k.appendChild(h('div', { sinif: 'bant sari', role: 'status', metin: 'Çek verisi ' + trT(String(v.cek_eski_tarih).slice(0, 10)) + ' itibarıyla' }));    
        k.appendChild(gr.cipler([['verilen', 'Verilen çekler'], ['alinan', 'Alınan çekler']], hzCek, function (x) { hzCek = x; hzCekSuz = ''; tabCiz(); }, 'Çek yönü'));
        if (hzCek === 'alinan' && finansYukluMu()) k.appendChild(cekEkleKarti());
        if (!c) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Çek verisi yok', metin: '' })); return k; }
        var t = c.toplam || {}, g = c.vadesi_gecen || {}, o30 = c.onumuzdeki_30_gun || {};
        k.appendChild(h('div', { sinif: 'kpi-izgara ust-bosluk' }, [
          mini('Toplam açık çek', mn(t.tl), (t.adet != null ? t.adet + ' çek' : '') + (t.USD ? ' · $ ' + f1(t.USD / 1e6) + ' mn' : '') + (t.EUR ? ' · € ' + f1(t.EUR / 1e3) + ' b' : '')),
          mini('Vadesi geçen', g.adet ? mn(g.tl) : 'yok', g.adet ? g.adet + ' çek' : '', g.adet && hzCek === 'verilen' ? 'kritik' : null),
          mini('Önümüzdeki 30 gün', mn(o30.tl), o30.adet != null ? o30.adet + ' çek' : '')]));
        var ha = (c.hafta || []).map(function (x) { return { e: kisaT(x.baslangic), d: x.tl, renk: renk, ipucu: [kisaT(x.baslangic) + ' – ' + kisaT(x.bitis) + ': ' + mn(x.tl), x.adet + ' çek'] }; });
        var ay = (c.ay || []).map(function (x) { return { e: ayAd(x.ay), d: x.tl, renk: renk, ipucu: [ayAd(x.ay) + ': ' + mn(x.tl), x.adet + ' çek'] }; });
        k.appendChild(h('div', { sinif: 'iki-kolon ust-bosluk' }, [gr.kart({ baslik: 'Haftalık vade', alt: 'Hafta başlangıcı · TL karşılığı', govde: ha.length ? gr.cubuk(ha, { ad: 'Haftalık çek vadesi', yukseklik: 190 }) : gr.bos({ tur: 'bekle', baslik: 'Vade verisi yok', metin: '' }) }),
          acilir('Aylık vade', ay.length, gr.kart({ baslik: 'Aylık vade', alt: 'TL karşılığı', govde: ay.length ? gr.cubuk(ay, { ad: 'Aylık çek vadesi', yukseklik: 190 }) : gr.bos({ tur: 'bekle', baslik: 'Vade verisi yok', metin: '' }) }))]));
        function top8(l, ad) { return (l || []).filter(function (x) { return x.tl; }).slice(0, 8).map(function (x) { return { e: x[ad] == null ? 'Belirtilmemiş' : (ad === 'banka' ? bankaAd(x[ad], x.logo, 's') : x[ad]), d: x.tl, renk: renk, etiketDeger: mn(x.tl) + ' · ' + x.adet, anahtar: x[ad], tl: x.tl, adet: x.adet }; }); }
         
        function bugunGun(iso) { var p = String(iso).split('-'), t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - t) / 864e5); }
        function cekPanel(o, ad, diger) {
          var rows = (c.liste || []).filter(function (r) { return (r[ad] == null ? null : r[ad]) === (o.anahtar == null ? null : o.anahtar); }).sort(function (a, b) { return String(a.vade || '9999').localeCompare(String(b.vade || '9999')); });
          var en = rows.filter(function (r) { return r.vade; })[0];
          var p = h('div', { sinif: 'hz-acilir', role: 'region' }, [h('p', { sinif: 'hz-ac-ozet', metin: 'Toplam ' + mn(o.tl) + ' · ' + o.adet + ' çek · En yakın vade ' + (en ? trT(en.vade) : '—') })]);
          var tb = h('div', { sinif: 'hz-ac-tablo' }, [h('div', { sinif: 'hz-ac-satir bas' }, [h('span', { metin: 'Vade' }), h('span', { sinif: 'sag', metin: 'Tutar (TL)' }), h('span', { metin: diger === 'banka' ? 'Banka' : 'Muhatap' }), h('span', { sinif: 'sag', metin: 'Kalan gün' })])]);
          rows.forEach(function (r) {
            var g = r.vade ? bugunGun(r.vade) : null, sn = g != null && g < 0 ? ' gecmis' : (g != null && g <= 7 ? ' yakin' : ''), dv = r.pb && r.pb !== 'TL';
            tb.appendChild(h('div', { sinif: 'hz-ac-satir' + sn }, [h('span', { metin: r.vade ? trT(r.vade) : '—' }), h('span', { sinif: 'sag', metin: dv ? tut(r.tutar, r.pb) + ' / ' + tl(r.tl) : tl(r.tl) }), h('span', { sinif: 'ad' }, [diger === 'banka' ? (r.banka ? bankaAd(r.banka, r.logo, 's') : '—') : (r.muhatap || '—')]), h('span', { sinif: 'sag', metin: gunMetin(g) })]));
          });
          p.appendChild(tb); return p;
        }
        function acilirYatay(ogeler, ad, diger) {
          var kap = gr.yatay(ogeler.map(function (o) { var d = o; return Object.assign({}, o, { tikla: function () { return; } }); }));
          kap.setAttribute('role', 'group');
          var btns = Array.prototype.slice.call(kap.querySelectorAll('button.y2-satir'));
          btns.forEach(function (b, i) {
            b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', 'false'); b.classList.add('hz-ac-dugme');
            var panel = null;
            b.addEventListener('click', function () {
              if (panel) { panel.remove(); panel = null; b.setAttribute('aria-expanded', 'false'); b.classList.remove('acik'); return; }
              panel = cekPanel(ogeler[i], ad, diger); b.parentNode.insertBefore(panel, b.nextSibling); b.setAttribute('aria-expanded', 'true'); b.classList.add('acik');
            });
          });
          return kap;
        }
        var mu = top8(c.muhatap_bazli, 'muhatap'), bz = top8(c.banka_bazli, 'banka');
        var muB = hzCek === 'verilen' ? 'Muhatap bazında (ilk 8)' : 'Keşideci bazında (ilk 8)';
        k.appendChild(h('div', { sinif: 'iki-kolon' }, [acilir(muB, mu.length, gr.kart({ baslik: muB, alt: 'TL karşılığı · çek adedi', govde: mu.length ? acilirYatay(mu, 'muhatap', 'banka') : gr.bos({ tur: 'bekle', baslik: 'Veri yok', metin: '' }) })),
          acilir('Banka bazında (ilk 8)', bz.length, gr.kart({ baslik: 'Banka bazında (ilk 8)', alt: 'TL karşılığı · çek adedi', govde: bz.length ? acilirYatay(bz, 'banka', 'muhatap') : gr.bos({ tur: 'bekle', baslik: 'Veri yok', metin: '' }) }))]));
         
        var tumListe = c.liste || [];
        function suzgec(r) { return hzCekSuz === 'yakin' ? (r.gun != null && r.gun >= 0 && r.gun <= 30) : (!hzCekSuz || r.durum === hzCekSuz); }
        var gorunenListe = hzCek === 'alinan' ? tumListe.filter(suzgec) : tumListe;
        if (hzCek === 'alinan') k.appendChild(gr.cipler([['', 'Tümü', tumListe.length], ['Portföyde', 'Portföyde', tumListe.filter(function (r) { return r.durum === 'Portföyde'; }).length],
          ['Tahsilde', 'Tahsilde', tumListe.filter(function (r) { return r.durum === 'Tahsilde'; }).length], ['yakin', 'Vadesi yakın', tumListe.filter(function (r) { return r.gun != null && r.gun >= 0 && r.gun <= 30; }).length]],
          hzCekSuz, function (x) { hzCekSuz = x; tabCiz(); }, 'Çek durumu'));
        k.appendChild(gr.kart({ baslik: 'Çek listesi (' + gorunenListe.length + ')', alt: c.liste_kisaltildi ? 'Liste kısaltılmıştır' : 'Vadeye göre sıralanır', govde: tabloX('Çekler · ' + (hzCek === 'verilen' ? 'verilen' : 'alınan'), { satirlar: gorunenListe, sira: { k: 'vade', yon: 'yukari' }, bos: 'Çek yok.', satirSinif: function (r) { return r.gun != null && r.gun < 0 ? 'hz-gecmis' : ''; },
          kolonlar: [{ ad: 'Vade', k: 'vade', ciz: function (r) { return r.vade ? trT(r.vade) : '—'; } }, { ad: 'Tutar', k: 'tutar', sag: true, ciz: function (r) { return tut(r.tutar, r.pb); } }, { ad: 'TL karşılığı', k: 'tl', sag: true, ciz: function (r) { return tl(r.tl); } },
            { ad: 'Banka', k: 'banka', ciz: function (r) { return r.banka ? bankaAd(r.banka, r.logo, 's') : '—'; } }].concat(hzCek === 'alinan' ? [    
            { ad: 'Şube', k: 'sube', ciz: function (r) { return r.sube || '—'; } }, { ad: 'Verilen banka', k: 'verilen_banka', ciz: function (r) { return r.verilen_banka || '—'; } }] : []).concat([
            { ad: 'Muhatap', k: 'muhatap', ciz: function (r) { return r.muhatap || '—'; } }, { ad: 'Durum', k: 'durum' }, { ad: 'Vadeye', k: 'gun', ciz: function (r) { return gunMetin(r.gun); } }]) }) }));
         
        return k;
      }
       
      function f2(n) { return n == null ? '—' : n.toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
      function teslimsizUyari(kapaliTel) {
        var d = v.dmo_teslimsiz, sat = d && d.satirlar ? d.satirlar : [];
        if (!sat.length) return h('p', { sinif: 'hz-kaynak kucuk soluk', metin: MM.t('DMO teslim edilmemiş sipariş açığı: veri yok') });
        var ac = sat.filter(function (x) { return x.uyari && x.teslimsiz_mn_tl > 0; });
        var kap = h('div');
        var telU = matchMedia('(max-width: 599px)').matches;    
        var bst = h('strong', { metin: 'DMO siparişi teslim edilmedi: kredi vadesinde öz kaynaktan ödenecek açık' });
        if (ac.length) kap.appendChild(h(telU ? 'details' : 'div', { sinif: 'bant kirmizi hz-kirmizi-uyari' + (telU ? ' hz-kirmizi-ac' : ''), role: 'alert' }, [telU ? h('summary', null, [bst]) : bst,
          h('ul', null, ac.map(function (x) { return h('li', { metin: x.banka + ' · ₺ ' + f2(x.teslimsiz_mn_tl) + ' mn' + (x.kredi_vade ? ' · en yakın kredi son vadesi ' + trT(x.kredi_vade) + (x.sonraki_taksit ? ' · sonraki taksit ' + trT(x.sonraki_taksit) : '') : ' · kredi vadesi verisi yok') + ' · şahsi kefalete taşınacak' }); }))]));
        var kol = [{ ad: 'Banka', k: 'banka' }, { ad: 'Teslim edilmemiş sipariş (mn ₺)', k: 'teslimsiz_mn_tl', sag: true, ciz: function (r) { return f2(r.teslimsiz_mn_tl); } },
          { ad: 'En yakın kredi son vadesi', k: 'kredi_vade', ciz: function (r) { return r.kredi_vade ? trT(r.kredi_vade) : 'veri yok'; } },
          { ad: 'Sonraki taksit', k: 'sonraki_taksit', ciz: function (r) { return r.sonraki_taksit ? trT(r.sonraki_taksit) : '—'; } },
          { ad: 'Öz kaynak açığı (mn ₺)', k: 'ozkaynak_acik_mn_tl', sag: true, ciz: function (r) { return f2(r.ozkaynak_acik_mn_tl); } },
          { ad: 'Şahsi kefalete taşınacak (mn ₺)', k: 'sahsi_kefalete_tasinacak_mn_tl', sag: true, ciz: function (r) { return f2(r.sahsi_kefalete_tasinacak_mn_tl); } },
          { ad: 'Kredi no', k: 'kredi_no', ciz: function (r) { return r.kredi_no ? r.kredi_no.join(', ') : '—'; } }];
        var tKart = gr.kart({ baslik: 'Eksik Teslimat Sebebiyle Ödenecek Temlik Teminatlı Krediler', alt: 'mn ₺ · toplam ' + f2(d.toplam_mn_tl), govde: h('div', null, [tabloX('DMO teslimsiz sipariş · öz kaynak açığı', { satirlar: sat, bos: 'Kayıt yok.', kolonlar: kol }),
          h('p', { sinif: 'hz-kaynak kucuk soluk', metin: (d.rapor_zamani ? 'rapor ' + trT(String(d.rapor_zamani).slice(0, 10)) : '') })]) });    
        kap.appendChild(kapaliTel && matchMedia('(max-width: 599px)').matches ? acilir('Eksik Teslimat Sebebiyle Ödenecek Temlik Teminatlı Krediler', sat.length, tKart) : tKart);    
        return kap;
      }
       
      function dmoTab() {
        var k = h('div'), dm = v.dmo_odeme, kt = eski.dmo();
        k.appendChild(kaynakSatir('DMO ödeme raporu', dm && dm.uretim));
        k.appendChild(teslimsizUyari(true));
        if (kt) k.appendChild(kt); else k.appendChild(gr.bos({ tur: 'bekle', baslik: 'DMO ödeme verisi yok', metin: 'Rapor henüz üretilmedi.' }));
        if (dm && dm.sirkete_kalan && dm.sirkete_kalan.length) {
          var gun = (dm.sirkete_kalan[0].degerler || []).map(function (x) { return x.t; });
          k.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.kart({ baslik: 'Şirkete kalan DMO tutarları', alt: 'milyon ₺ · ödeme tarihine göre', govde: tabloX('DMO alacakları · şirkete kalan', { satirlar: dm.sirkete_kalan, bos: 'Kayıt yok.',
            kolonlar: [{ ad: 'Kalem', k: 'kalem' }].concat(gun.map(function (t, i) { return { ad: t, k: 'g' + i, sag: true, ciz: function (r) { var d = r.degerler[i]; return d && d.mn != null ? f1(d.mn) : '—'; } }; })) }) })]));
        }
        return k;
      }
       
      function teminatTab() {
        var k = h('div');
        if (!tm) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Teminat verisi yok', metin: '' })); return k; }
        k.appendChild(kaynakSatir('Verilen teminatlar', tm.kaynak && tm.kaynak.tarih_itibariyle));
        var v60 = tm.vadesi_60_gun_icinde || {}, ib = tm.vadesi_gecmis_iade_bekleyen || {};
        k.appendChild(h('div', { sinif: 'kpi-izgara' }, [mini('Bankalardan alınan teminat toplamı', mn(tm.toplam.tl), tm.toplam.adet + ' teminat'), mini('60 gün içinde vadesi dolan', v60.adet ? mn(v60.tl) : 'yok', v60.adet ? v60.adet + ' teminat' : '', v60.adet ? 'uyari' : null), mini('Vadesi geçmiş, iade bekleyen', ib.adet ? mn(ib.tl) : 'yok', ib.adet ? ib.adet + ' teminat' : '', ib.adet ? 'uyari' : null)]));
        var bt = (tm.banka_bazli || []).slice().sort(function (a, b) { return (b.tl || 0) - (a.tl || 0); }).map(function (b) { return { e: bankaAd(b.banka, b.logo, 's'), d: b.tl, renk: 'var(--s7)', etiketDeger: mn(b.tl) + ' · ' + b.adet }; });
        k.appendChild(h('div', { sinif: 'ust-bosluk' }, [acilir('Banka bazında teminat', bt.length, gr.kart({ baslik: 'Banka bazında teminat', alt: 'TL karşılığı · teminat adedi', govde: bt.length ? gr.yatay(bt) : gr.bos({ tur: 'bekle', baslik: 'Veri yok', metin: '' }) }))]));
        var kol = [{ ad: 'Banka', k: 'banka', ciz: function (r) { return bankaAd(r.banka, r.logo, 's'); } }, { ad: 'Tür', k: 'tur', ciz: function (r) { return (r.tip || '') + (r.tur ? ' · ' + r.tur : ''); } }, { ad: 'Muhatap', k: 'muhatap', ciz: function (r) { return r.muhatap || '—'; } }, { ad: 'Tutar (TL)', k: 'tl', sag: true, ciz: function (r) { return tl(r.tl); } }, { ad: 'Vade', k: 'vade', ciz: function (r) { return r.vade ? trT(r.vade) : (r.suresiz ? 'süresiz' : '—'); } }, { ad: 'Vadeye', k: 'gun', ciz: function (r) { return gunMetin(r.gun); } }];
        if (v60.adet && v60.liste && v60.liste.length) k.appendChild(h('div', { sinif: 'ust-bosluk' }, [telK('60 gün içinde vadesi dolanlar', v60.adet, gr.kart({ baslik: '60 gün içinde vadesi dolanlar', alt: v60.adet + ' teminat', govde: tabloX('Teminat · 60 gün içinde vadesi dolanlar', { satirlar: v60.liste, kolonlar: kol, sira: { k: 'gun', yon: 'yukari' } }) }))]));
        k.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.kart({ baslik: 'Bankalardan Alınan Teminatlar (' + (tm.liste || []).length + ')', alt: 'Bankaların bizim adımıza verdiği teminat mektupları · vadesi geçmiş olanlar işaretli', govde: tabloX('Teminat · verilen', { satirlar: tm.liste || [], kolonlar: kol, sira: { k: 'tl', yon: 'asagi' }, bos: 'Teminat yok.', satirSinif: function (r) { return r.gun != null && r.gun < 0 ? 'hz-gecmis' : ''; } }) })]));
         
        var al = tm.alinan, alKol = [{ ad: 'Tür', k: 'tur', ciz: function (r) { return r.tur || '—'; } }, { ad: 'Firma', k: 'firma', ciz: function (r) { return r.firma || '—'; } }, { ad: 'Tutar', k: 'tutar', sag: true, ciz: function (r) { return tut(r.tutar, r.pb); } }, { ad: 'Alınma', k: 'alinma', ciz: function (r) { return r.alinma ? trT(r.alinma) : '—'; } }, { ad: 'Vade', k: 'vade', ciz: function (r) { return r.vade ? trT(r.vade) : 'süresiz'; } }];
        k.appendChild(h('div', { sinif: 'ust-bosluk' }, [al && al.liste ? telK('Alınan teminatlar', al.liste.length, gr.kart({ baslik: 'Alınan teminatlar (' + al.liste.length + ')', alt: 'Müşteri ve firmalardan aldığımız teminatlar (iade edilenler hariç)', govde: tabloX('Teminat · alınan', { satirlar: al.liste, kolonlar: alKol, sira: { k: 'tutar', yon: 'asagi' }, bos: 'Alınan teminat yok.' }) })) : gr.kart({ baslik: 'Alınan teminatlar', alt: '', govde: gr.bos({ tur: 'bekle', baslik: 'Alınan teminat verisi yok', metin: 'Kaynakta (ALINAN TEMİNAT sayfası) okunamadı.' }) })]));
         
        var bct = cek.banka_cek_teminat;
        if (bct && bct.liste && bct.liste.length) k.appendChild(h('div', { sinif: 'ust-bosluk' }, [telK('Çek karşılığı ve çekle karşılanmayan tutar', bct.liste.length, gr.kart({ baslik: 'Çek karşılığı ve çekle karşılanmayan tutar', alt: 'Banka düzeyi, kısmi', govde: tabloX('Teminat · çek karşılığı', { satirlar: bct.liste, sira: { k: 'cekle_karsilanmayan_tl', yon: 'asagi' }, bos: 'Veri yok.', kolonlar: [{ ad: 'Banka', k: 'banka', ciz: function (r) { return bankaAd(r.banka, r.logo, 's'); } }, { ad: 'Çek karşılıklı kredi', k: 'kredi_cek_karsiligi_tl', sag: true, ciz: function (r) { return tl(r.kredi_cek_karsiligi_tl); } }, { ad: 'Bankaya verilen çek', k: 'cek_teminati_tl', sag: true, ciz: function (r) { return tl(r.cek_teminati_tl); } }, { ad: 'Çekle karşılanmayan', k: 'cekle_karsilanmayan_tl', sag: true, ciz: function (r) { return r.cekle_karsilanmayan_tl > 0 ? tl(r.cekle_karsilanmayan_tl) : '—'; } }] }) }))]));
        return k;
      }
       
      function bankaTab() {
        var k = h('section', { sinif: 'hz-bsatir', 'aria-label': 'Bankalar' });
        var day = (bb && bb.day) || {}, myBankalar = new Map(), dayBankalar = new Map();
        var limitler = new Map(), paraAlanlari = { tl: 'tl_bakiye', usd: 'usd_bakiye', eur: 'eur_bakiye' };
        var T = MM.t || String;
        function ekle(e, alan, deger) {
          if (deger != null) e[alan] = (e[alan] == null ? 0 : e[alan]) + deger;
        }
        function banka(harita, ad) {
          if (!harita.has(ad)) harita.set(ad, { ad: ad });
          return harita.get(ad);
        }
        function bakiye(harita, x, ad) {
          var e = banka(harita, ad);
          e.logo = e.logo || x.logo;
          if (harita === dayBankalar) Object.assign(e, { kaynak: x.kaynak, tarih: x.tarih });
          else if (x.kaynak) {
            if (!e.kaynak) Object.assign(e, { kaynak: x.kaynak, tarih: x.tarih });
            e.eski = e.eski || x.eski;
            e.blokeKaynaktaYok = e.blokeKaynaktaYok || x.bloke_kaynakta_yok;
            e.blokeFarkli = e.blokeFarkli || x.bloke_farkli;
          }
          Object.keys(paraAlanlari).forEach(function (pb) { ekle(e, pb, x[paraAlanlari[pb]]); });
          ekle(e, 'bloke', x.bloke_tl_karsiligi);
          ekle(e, 'karsilik', x.bakiye_tl_karsiligi);
        }
        ((bb && bb.banka_bazli) || []).forEach(function (x) {
          if (x.sirket === 'DAY') {
            if (!bb.day) bakiye(dayBankalar, x, x.banka);
          } else bakiye(myBankalar, x, bnk(x.banka));
        });
        (day.banka_bazli || []).forEach(function (x) { bakiye(dayBankalar, x, x.banka); });
        (day.eksik_banka || []).forEach(function (ad) {
          if (!dayBankalar.has(ad)) banka(dayBankalar, ad).eksik = true;
        });
        (kr.banka_bazli || []).forEach(function (x) {
          var e = banka(myBankalar, bnk(x.banka));
          e.logo = e.logo || x.logo;
          ekle(e, 'kredi', x.kalan_anapara_tl);
          ekle(e, 'krediAdedi', x.adet);
        });
        [[tm, 'teminat'], [cek.verilen, 'cek']].forEach(function (c) {
          ((c[0] && c[0].banka_bazli) || []).forEach(function (x) {
            if (x.banka == null) return;
            var e = banka(myBankalar, bnk(x.banka));
            e.logo = e.logo || x.logo;
            ekle(e, c[1], x.tl);
          });
        });
        var limitListesi = v.banka_limit && v.banka_limit.liste;
        (Array.isArray(limitListesi) ? limitListesi : []).forEach(function (x) {
          limitler.set(nz(x.banka), x);
          if (x.gorunen_ad && !limitler.has(nz(x.gorunen_ad))) limitler.set(nz(x.gorunen_ad), x);
        });
        myBankalar.forEach(function (e) {
          var x = limitler.get(nz(e.ad));
          if (x) Object.assign(e, { limit: x.limit_tl, risk: x.risk_tl, bos: x.bos_tl });
        });
        function karsilik(e) { return e.karsilik == null ? e.tl : e.karsilik; }
        function sirala(harita) {
          return Array.from(harita.values()).sort(function (a, b) {
            return (karsilik(b) ?? -Infinity) - (karsilik(a) ?? -Infinity) || a.ad.localeCompare(b.ad, 'tr');
          });
        }
        var listeler = { MY: sirala(myBankalar), DAY: sirala(dayBankalar) };
         
        ['MY', 'DAY'].forEach(function (s) {
          listeler[s].forEach(function (e) {
            e.kullanilabilir = e.eksik ? null : karsilik(e);
            e.blokede = (e.eksik || e.blokeKaynaktaYok) ? null : e.bloke;
            e.genel = (e.kullanilabilir == null || e.blokede == null) ? null : e.kullanilabilir + e.blokede;
          });
        });
        function tlVeyaCizgi(n) { return n == null ? '—' : tl(n); }
        function eksi(e) { return karsilik(e) < 0 || e.tl < 0; }
        function kritik(e) { return eksi(e) || e.bos < 0; }
        function adGorunumu(e) {
          return h('span', { sinif: 'hz-bsatir-ad' }, [bankaAd(e.ad, e.logo, 's'),
            e.tarih ? h('small', { sinif: 'soluk', metin: bakiyeTarihMetni(e.tarih) }) : null,
            e.eski ? h('small', { metin: 'eski veri' }) : null,
            e.bos < 0 ? h('small', { sinif: 'hz-bsatir-kritik', metin: 'Limit aşımı' }) : null]);
        }
        function tarihMetni(tarih) {
          if (!tarih) return null;
          var tarihSaat = trT(tarih.slice(0, 10)) + (tarih.length >= 16 ? ' ' + tarih.slice(11, 16) : '');
          return T('{tarih} itibarıyla').replace('{tarih}', tarihSaat);
        }
        function ozet(sirket, pb) {
          if (pb === 'mevduat') return bb && bb.mevduat && bb.mevduat.toplam_tl;
          if (pb === 'bloke') return day.toplam && day.toplam.TL && day.toplam.TL.bloke;
          var alt = sirket === 'DAY' ? day.toplam : bb && !(bb.banka_bazli || []).length && bb.toplam;
          if (alt) return alt[pb.toUpperCase()] && alt[pb.toUpperCase()].bakiye;
          return listeler[sirket].reduce(function (t, e) { return e[pb] == null ? t : (t ?? 0) + e[pb]; }, null);
        }
        function ozetKartlari(secim) {
          var alanlar = [['Bakiye TL', 'tl', 'TL'], ['Bakiye USD', 'usd', 'USD'], ['Bakiye EUR', 'eur', 'EUR'],
            [secim === 'MY' ? 'Mevduat' : 'Bloke TL', secim === 'MY' ? 'mevduat' : 'bloke', 'TL']];
          if (secim === 'IKI') alanlar[3] = ['Mevduat / Bloke TL', 'mevduat', 'TL', 'bloke'];
          return gr.kartIzgara(alanlar.map(function (a) {
            if (secim !== 'IKI') {
              var deger = ozet(secim, a[1]);
              return mini(a[0], bankaPara(deger, a[2]), null, deger < 0 ? 'kritik' : null);
            }
            var kart = mini(a[0], '');
            var icerik = kart.querySelector('.kpi-orta');
            icerik.replaceChildren(h('div', { sinif: 'hz-bsatir-karsilastirma' }, ['MY', 'DAY'].map(function (ad) {
              var tutar = ozet(ad, ad === 'DAY' && a[3] ? a[3] : a[1]);
              return h('p', null, [h('span', { metin: ad }), h('b', { sinif: tutar < 0 ? 'hz-bsatir-kritik' : '', metin: bankaPara(tutar, a[2]) })]);
            })));
            return kart;
          }), { en: 4 });
        }
        function blokeNotlari(e) {
          return [e.blokeKaynaktaYok ? h('small', { metin: 'bloke: kaynakta yok' }) : null,
            e.blokeFarkli ? h('small', { metin: 'bloke farklı' }) : null];
        }
        function ayrinti(e, sirket) {
          function satir(ad, deger, alt, sinif) {
            return h('div', { sinif: 'hz-b-satir' + (sinif ? ' ' + sinif : '') }, [
              h('span', { metin: ad }), h('b', { metin: deger }), alt ? h('small', { metin: alt }) : null]);
          }
          var satirlar = [satir('Bakiye USD', bankaPara(e.usd, 'USD')), satir('Bakiye EUR', bankaPara(e.eur, 'EUR'))];
          satirlar.push(satir('Vadesiz kullanılabilir', tlVeyaCizgi(e.kullanilabilir)));
          satirlar.push(h('div', { sinif: 'hz-b-satir' }, [h('span', { metin: 'Blokede' }),
            h('div', { sinif: 'hz-bloke-deger' }, [h('b', { metin: tlVeyaCizgi(e.blokede) })].concat(blokeNotlari(e)))]));
          satirlar.push(satir('Genel', tlVeyaCizgi(e.genel)));
          if (sirket === 'MY') satirlar.push(
            satir('Kredi kalan', bankaPara(e.kredi, 'TL', mn), e.krediAdedi != null ? T('{n} kredi').replace('{n}', e.krediAdedi) : null),
            satir('Teminat', bankaPara(e.teminat, 'TL', mn)), satir('Verilen çek', bankaPara(e.cek, 'TL', mn)),
            satir('Limit', bankaPara(e.limit, 'TL', mn)), satir('Risk', bankaPara(e.risk, 'TL', mn)),
            satir(e.bos < 0 ? 'Aşım' : 'Boş limit', bankaPara(e.bos, 'TL', mn), null,
              'hz-bsatir-bos' + (e.bos < 0 ? ' hz-bsatir-kritik' : '')));
          if (e.tarih) satirlar.push(h('small', { sinif: 'soluk', metin: bakiyeTarihMetni(e.tarih) }));
          return h('div', { sinif: 'hz-bsatir-ayrinti' }, satirlar);
        }
        function mobilSatir(e, sirket) {
          var doviz = e.usd == null && e.eur == null ? 'Veri yok' : bankaPara(e.usd, 'USD') + ' · ' + bankaPara(e.eur, 'EUR');
          var kart = gr.satirKart({ baslik: e.ad, vurgu: kritik(e) ? 'kritik' : null,
            alanlar: [['', bankaPara(karsilik(e))], ['', doviz]] });
          kart.classList.add('hz-bsatir-satir');
          kart.querySelector('.satir-kart-ust').replaceChildren(adGorunumu(e));
          var alan = kart.querySelector('.satir-kart-alanlar');
          alan.querySelectorAll('.satir-kart-etiket').forEach(function (x) { x.remove(); });
          if (eksi(e)) alan.firstElementChild.classList.add('hz-bsatir-kritik');
          if (karsilik(e) == null && e.usd == null && e.eur == null) alan.firstElementChild.remove();
          if (e.eksik) return kart;
          var ac = gr.acilir(e.ad, ayrinti(e, sirket));
          ac.classList.add('hz-bsatir-acilir');
          if (e.eski) ac.classList.add('bk-eski');
          ac.firstElementChild.replaceChildren(...kart.children);
          ac.firstElementChild.className = kart.className;
          return ac;
        }
        function masaTablo(liste) {
          var kolonlar = [{ ad: 'Banka', k: 'ad', ciz: adGorunumu }];
          [['Bakiye TL', 'tl'], ['USD', 'usd', 'USD'], ['EUR', 'eur', 'EUR'], ['Vadesiz kullanılabilir', 'kullanilabilir'], ['Blokede', 'blokede'], ['Genel', 'genel'],
            ['Kredi kalan', 'kredi'], ['Teminat', 'teminat'], ['Verilen çek', 'cek'], ['Boş limit', 'bos']].forEach(function (c) {
            kolonlar.push({ ad: c[0], k: c[1], sag: true, ciz: function (e) {
              if (e.eksik) return c[1] === 'tl' ? h('span', { sinif: 'soluk', metin: 'Veri yok' }) : '';
              var n = e[c[1]], metin = bankaPara(n, c[2], c[1] === 'bos' ? mn : null);
              if (c[1] === 'kullanilabilir' || c[1] === 'genel') return h('span', { sinif: n != null && n < 0 ? 'hz-bsatir-kritik' : '', metin: tlVeyaCizgi(n) });
              if (c[1] === 'blokede') {
                var bm = tlVeyaCizgi(n);
                return (e.blokeKaynaktaYok || e.blokeFarkli) ? h('span', { sinif: 'hz-bloke-deger' }, [bm].concat(blokeNotlari(e))) : bm;
              }
              return n < 0 && (c[1] === 'tl' || c[1] === 'bos') ? h('span', { sinif: 'hz-bsatir-kritik', metin: metin }) : metin;
            } });
          });
           
          var tablo = gr.tablo({ kolonlar: kolonlar, satirlar: liste, sayfa: Math.max(1, liste.length), bos: 'Veri yok',
            satirSinif: function (e) { return (kritik(e) ? 'kirmizi ' : '') + (e.eski ? 'bk-eski' : ''); } });

           
          function satirlariDuzenle() {
            tablo.querySelectorAll('tbody tr.acilir').forEach(function (r) {
              r.classList.remove('acilir');
              r.removeAttribute('tabindex');
            });
          }
          satirlariDuzenle();
          tablo.addEventListener('click', satirlariDuzenle);
          return tablo;
        }
        var aktarimKolonlari = [['Şirket', 'sirket'], ['Banka', 'ad'], ['Bakiye (TL)', 'tl', 'TL'], ['Bakiye (USD)', 'usd', 'USD'],
          ['Bakiye (EUR)', 'eur', 'EUR'], ['Vadesiz kullanılabilir (TL)', 'kullanilabilir', 'TL'], ['Blokede (TL)', 'blokede', 'TL'], ['Genel (TL)', 'genel', 'TL'], ['Kredi kalan (TL)', 'kredi', 'TL'], ['Kredi adedi', 'krediAdedi'],
          ['Teminat (TL)', 'teminat', 'TL'], ['Verilen çek (TL)', 'cek', 'TL'], ['Limit (TL)', 'limit', 'TL'], ['Risk (TL)', 'risk', 'TL'], ['Boş limit (TL)', 'bos', 'TL']];
        function aktarimSatirlari(secim, csv) {
          return (secim === 'IKI' ? ['MY', 'DAY'] : [secim]).flatMap(function (sirket) {
            return listeler[sirket].map(function (e) {
              var satir = aktarimKolonlari.map(function (c) { return c[1] === 'sirket' ? sirket : e[c[1]]; });
              if (csv) {
                var kaynak = e.kaynak === 'bulut' ? 'Bulut' : e.kaynak === 'excel' ? 'Excel' : null;
                satir.push(kaynak, e.tarih);
              }
              return satir;
            });
          });
        }
        function aktar(secim) {
           
          var basliklar = aktarimKolonlari.map(function (c) { return c[0]; }).concat('Kaynak', 'Tarih');
          var satirlar = [basliklar].concat(aktarimSatirlari(secim, true));
          var ad = 'bankalar-' + (secim === 'IKI' ? 'my-day' : secim.toLowerCase()) + '.xlsx';
          var dosya = new File([gr.xlsxBlob(satirlar, 0, true)], ad, { type: gr.XLSX_MIME });
          var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || window.Capacitor;
          if (ios && navigator.share && navigator.canShare && navigator.canShare({ files: [dosya] })) {
            navigator.share({ files: [dosya] }).catch(function () {   });
            return;
          }
          var u = URL.createObjectURL(dosya), a = h('a', { href: u, download: ad });
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        }
        function araclar(secim) {
          function dugme(ad, hedef) {
            return h('button', { type: 'button', sinif: 'mini-dugme excel-dugme', onclick: function () { aktar(hedef); } },
              [gr.ikon('indir', 16), ad]);
          }
          var pdf = gr.pdfDugme(function () {
            return { ad: T('Bankalar'), filtre: secim === 'IKI' ? 'MY + DAY' : secim,
              kolonlar: aktarimKolonlari.map(function (c, i) {
                return { ad: T(c[0]), csv: function (s) {
                  return c[2] ? T(bankaPara(s[i], c[2])) : (s[i] ?? T('Veri yok'));
                } };
              }),
              satirlar: aktarimSatirlari(secim) };
          });
          return h('div', { sinif: 'hz-bsatir-arac' }, [
            dugme("Excel'e aktar", secim), dugme('Excel · MY + DAY', 'IKI'), pdf]);
        }
        var govde = h('div', { sinif: 'hz-bsatir-govde' });
        var secici = gr.segment([['MY', 'MY'], ['DAY', 'DAY'], ['IKI', 'İkisi']], hzBankaSirket, function (secim) {
          hzBankaSirket = secim;
          ciz();
          secici.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
          window.scrollTo(0, 0);
          var icerik = k.closest('#icerik');
          if (icerik) icerik.scrollTop = 0;
        }, { ad: 'Şirket' });
        function ciz() {
          var secim = hzBankaSirket, sirketler = secim === 'IKI' ? ['MY', 'DAY'] : [secim];
          var tarihler = sirketler.map(function (sirket) {
            var tarih = sirket === 'MY' ? bakiyeTarihMetni(bb && bb.tarih) || tarihMetni(bb && bb.tarih_itibariyle) : bakiyeTarihMetni(day.tarih);
            return tarih ? h('span', { metin: (secim === 'IKI' ? sirket + ' · ' : '') + tarih }) : null;
          }).filter(Boolean);
          var bolumler = sirketler.map(function (sirket) {
            var liste = listeler[sirket], kalan = liste.length - 5;
            var telefon = h('div', { sinif: 'hz-bsatir-telefon hz-bsatir-liste' }, [liste.length ?
              gr.ilkNKart(liste, function (e) { return mobilSatir(e, sirket); },
                { n: 5, digerAd: T('Diğer {n} banka').replace('{n}', kalan) }) : h('p', { sinif: 'soluk', metin: 'Veri yok' })]);
             
            return h('div', { sinif: 'hz-bsatir-sirket', role: 'group', 'aria-label': sirket }, [
              secim === 'IKI' ? h('h3', { metin: sirket }) : null, telefon,
              h('div', { sinif: 'hz-bsatir-masa' }, [masaTablo(liste)])]);
          });
          govde.replaceChildren(h('div', { sinif: 'hz-bsatir-tarih soluk' }, tarihler),
            ozetKartlari(secim), araclar(secim), ...bolumler);
        }
        k.append(secici, govde);
        ciz();
        return k;
      }
       
      function findeksLimitler() {
        var k = h('div'), bl = v.banka_limit, L = bl && Array.isArray(bl.liste) ? bl.liste : [];
        if (!L.length) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Limit verisi bekleniyor', metin: 'Banka limitleri finans ekibinden alındığında banka banka burada görünecek.' })); return k; }
        var kay = Array.isArray(bl.kaynak) ? bl.kaynak.join(', ') : (bl.kaynak || 'Banka limit listesi');
        k.appendChild(kaynakSatir(kay, bl.tarih));
        if (bl.uyari) k.appendChild(h('div', { sinif: 'bant sari', role: 'status', metin: typeof bl.uyari === 'string' ? bl.uyari : (bl.uyari.metin || bl.uyari.mesaj || '') }));
        if (bl.findeks_dogrulama && bl.findeks_dogrulama.tutuyor === false) k.appendChild(h('p', { sinif: 'hz-kaynak kucuk soluk', metin: 'Findeks blok toplamı özet toplamıyla tutmuyor; rakamlar kontrol edilmeli.' }));
        function topl(a) { var t = 0, var_ = false; L.forEach(function (x) { if (x[a] != null) { t += x[a]; var_ = true; } }); return var_ ? t : null; }
        var T = bl.toplam || {}, tLim = T.limit_tl != null ? T.limit_tl : topl('limit_tl'), tRisk = T.risk_tl != null ? T.risk_tl : topl('risk_tl'), tBos = T.bos_tl != null ? T.bos_tl : topl('bos_tl');
        var bayatSay = L.filter(function (x) { return x.bayat === true; }).length;
        k.appendChild(h('div', { sinif: 'kpi-izgara hz-lim-kpi' }, [
          gr.kpi({ baslik: 'Toplam limit', deger: mn(tLim), birim: L.length + ' kurum · ' + (T.limitli_kurum_adedi != null ? T.limitli_kurum_adedi : L.filter(function (x) { return x.limit_tl != null; }).length) + ' limitli', ikon: 'liste', durum: tLim == null ? 'yok' : null }),
          gr.kpi({ baslik: 'Toplam risk (kullanılan)', deger: mn(tRisk), birim: tLim && tRisk != null ? yuzde(100 * tRisk / tLim) + ' dolu' : '', ikon: 'cubuk', durum: tRisk == null ? 'yok' : null }),
          gr.kpi({ baslik: 'Toplam boş limit', deger: mn(tBos), birim: tBos != null && tBos < 0 ? 'aşım' : 'kullanılabilir', ikon: 'tik', durum: tBos == null ? 'yok' : (tBos < 0 ? 'kritik' : 'iyi') })]));
         
        (function () {  
          var LZ = L.filter(function (x) { return x.limit_tl == null; }), BI = LZ.filter(function (x) { return x.risk_tl != null; }), nY = LZ.length - BI.length;
          if (!LZ.length) return;
          var tz = 0; BI.forEach(function (x) { tz += x.risk_tl; });
          var c = ['Limitsiz kurum riski (yukarıdaki rakamlar hariç)', ': ' + (BI.length ? mn(tz) + ' · ' + BI.length : '—')];
          if (BI.length) c.push(' kurum');
          if (nY) c.push(' · ' + nY, ' kurumda risk verisi yok');
          k.appendChild(h('p', { sinif: 'hz-kaynak kucuk soluk' }, c));
        })();
        if (bayatSay) k.appendChild(h('div', { sinif: 'bant sari ust-bosluk', role: 'status' }, [h('strong', { metin: 'Güncel olmayan limit var' }), ' — ' + bayatSay + ' bankanın limiti eski revizyondan; boş limit rakamı eski olabilir.']));
        var S = L.slice().sort(function (a, b) { return (b.bos_tl == null ? -Infinity : b.bos_tl) - (a.bos_tl == null ? -Infinity : a.bos_tl); });
        var cub = S.filter(function (x) { return x.bos_tl != null; }).map(function (x) { var neg = x.bos_tl < 0; return { e: bankaAd(x.banka, x.logo, 's'), d: Math.abs(x.bos_tl), renk: neg ? 'var(--kritik)' : 'var(--s1)', etiketDeger: neg ? 'aşım ' + mn(Math.abs(x.bos_tl)) : mn(x.bos_tl), ipucu: [x.banka + ': ' + (neg ? 'aşım ' + mn(Math.abs(x.bos_tl)) : 'boş ' + mn(x.bos_tl)), 'Limit ' + mn(x.limit_tl) + ' · risk ' + mn(x.risk_tl)] }; });
        var neg0 = S.some(function (x) { return x.bos_tl != null && x.bos_tl < 0; });
        var telL = matchMedia('(max-width: 599px)').matches;    
        var sirKart = gr.kart({ baslik: 'Boş limit sıralaması', alt: 'Bankalar boş limite göre · TL karşılığı', govde: cub.length ? h('div', null, [gr.yatay(cub)].concat(neg0 ? [gr.lejant([['Boş limit', 'var(--s1)'], ['Aşım (limit üstü risk)', 'var(--kritik)']])] : [])) : gr.bos({ tur: 'bekle', baslik: 'Boş limit hesaplanamadı', metin: 'Kaynakta risk/limit alanı yok.' }) });
        k.appendChild(h('div', { sinif: 'ust-bosluk' }, [telL && cub.length ? acilir('Boş limit sıralaması', cub.length, sirKart) : sirKart]));
        function ls(a, b, c) { return h('div', { sinif: 'hz-b-satir' }, [h('span', { metin: a }), h('b', { metin: b }), c ? h('small', { metin: c }) : null]); }
        function ikili(o) { return o ? mn(o.risk_tl) + ' / ' + mn(o.limit_tl) : '—'; }
        var xLm = xDugme('Limitler', ['Banka', 'Limit (TL)', 'Risk (TL)', 'Boş limit (TL)', 'Nakdi risk (TL)', 'Nakdi limit (TL)', 'Gayrinakdi risk (TL)', 'Gayrinakdi limit (TL)', 'Bizim kredi (TL)', 'Teminat mektubu (TL)', 'Çek karşılığı (TL)', 'Revize vadesi'], S.map(function (x) { var n = x.nakdi || {}, g = x.gayrinakdi || {}; return [x.gorunen_ad || x.banka, x.limit_tl, x.risk_tl, x.bos_tl, n.risk_tl, n.limit_tl, g.risk_tl, g.limit_tl, x.bizim_kredi_tl, x.bizim_teminat_tl, x.cek_karsiligi_tl, x.revize_vadesi ? trT(x.revize_vadesi) : '']; }));
        if (xLm) k.appendChild(xLm);
        var kartlar = gr.sayfali(S, function (x) {
          var neg = x.bos_tl != null && x.bos_tl < 0, oran = x.limit_tl > 0 && x.risk_tl != null ? 100 * x.risk_tl / x.limit_tl : null;
          var renk = oran == null ? 'var(--gri)' : (oran > 100 ? 'var(--kritik)' : (oran >= 85 ? 'var(--uyari)' : 'var(--s1)'));
          var bar = h('div', { sinif: 'hz-lim-bar', role: 'img', 'aria-label': oran == null ? 'Doluluk bilinmiyor' : 'Doluluk ' + pc(Math.round(oran)) }, [h('i', { style: 'width:' + (oran == null ? 0 : Math.max(0, Math.min(100, oran))) + '%;background:' + renk })]);
          return h('article', { sinif: 'hz-banka hz-lim' + (neg ? ' asim' : '') }, [
            h('div', { sinif: 'hz-lim-ust' }, [bankaLogo(x.banka, x.logo), h('h4', { metin: x.gorunen_ad || x.banka }), x.bayat === true ? h('span', { sinif: 'hz-bayat', metin: x.revize_vadesi && x.revize_vadesi < new Date().toISOString().slice(0, 10) ? 'Limit revize vadesi geçmiş — güncel değil' : 'Eski revize — güncel değil' }) : null]),
            h('div', { sinif: 'hz-lim-bos' + (neg ? ' neg' : '') }, [h('small', { metin: neg ? 'Aşım' : 'Boş limit' }), h('b', { metin: x.bos_tl == null ? '—' : mn(Math.abs(x.bos_tl)) })]),
            bar, h('div', { sinif: 'hz-lim-yuzde kucuk soluk', metin: oran == null ? 'Doluluk bilinmiyor' : 'Doluluk ' + pc(Math.round(oran).toLocaleString(LOC)) + ' · risk ' + mn(x.risk_tl) + ' / limit ' + mn(x.limit_tl) }),
            h('details', { sinif: 'hz-lim-ayr', open: telL ? null : '' }, [h('summary', { metin: 'Ayrıntı' }),
              ls('Nakdi (risk / limit)', ikili(x.nakdi)), ls('Gayrinakdi (risk / limit)', ikili(x.gayrinakdi)),
              ls('Bizim kredi', mn(x.bizim_kredi_tl), x.kredi_usd > 0 ? '$ ' + Math.round(x.kredi_usd).toLocaleString(LOC) + (x.kredi_tl_pb > 0 ? ' + ' + mn(x.kredi_tl_pb) : '') : ''), ls('Teminat mektubu', mn(x.bizim_teminat_tl)), ls('Çek karşılığı', mn(x.cek_karsiligi_tl)),
              h('p', { sinif: 'hz-limit kucuk soluk', metin: [x.limit_kaynak ? 'Limit kaynağı: ' + x.limit_kaynak : '', x.revize_vadesi ? 'Revize vadesi ' + trT(x.revize_vadesi) : '', x.not || ''].filter(Boolean).join(' · ') || 'Limit kaynağı belirtilmemiş' })])]);
        }, { sinif: 'hz-banka-izgara', n: telL ? 3 : 10 });
        k.appendChild(h('div', { sinif: 'ust-bosluk' }, [kartlar]));
        return k;
      }
       
      function limitTab() {
        var k = h('div', { sinif: 'hz-gor' }), bl = v.banka_limit, L = bl && Array.isArray(bl.liste) ? bl.liste : [];
        if (!L.length) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Limit verisi bekleniyor', metin: 'Banka limitleri finans ekibinden alındığında banka banka burada görünecek.' })); return k; }
        var T0 = bl.toplam || {}, ANA = 'mm.finans.limitGorunum', sec = 'borc';
        try { var sk = sessionStorage.getItem(ANA); if (sk === 'borc' || sk === 'limit') sec = sk; } catch (e) {   }
        var gov = h('div', { 'aria-live': 'polite' });
        function ik(n) { return n == null ? '—' : mn(n); }
        function fmtD(iso) { return iso ? trT(String(iso).slice(0, 10)) : ''; }
        function kontrolMetin(c) {
          var M = { limit_toplam: 'Limit toplamı kalemlerin toplamıyla tutmuyor; kontrol edilmeli.', risk_toplam: 'Toplam risk kalemlerin toplamıyla tutmuyor; kontrol edilmeli.', kullanilabilir: 'Kullanılabilir tutar, teminat ile risk farkıyla tutmuyor; kontrol edilmeli.', eksik_hucre: 'Bir tutar boş geldi, hesaplanamadı; kontrol edilmeli.', guncelleme_yok: 'Güncelleme tarihi yok; kontrol edilmeli.', revize_gecmis: 'Limit revize tarihi geçmiş.' };
          if (c.kod === 'bayat') return 'Güncelleme ' + (c.gun != null ? c.gun + ' gün önce' : 'eski') + ' yapılmış.';
          return M[c.kod] || 'Kontrol edilmeli.';
        }
         
        function borcGor() {
          var d = h('div'), B = L.filter(function (x) { return x.borc && x.borc.tl_karsiligi != null; }).sort(function (a, b) { return b.borc.tl_karsiligi - a.borc.tl_karsiligi; });
          if (!B.length) { d.appendChild(gr.bos({ tur: 'bekle', baslik: 'Bağlı veri yok', metin: 'Kredi bilgisi bağlanınca bankaya borcumuz burada görünecek.' })); return d; }
          var tpl = T0.borc_tl_karsiligi != null ? T0.borc_tl_karsiligi : B.reduce(function (a, x) { return a + x.borc.tl_karsiligi; }, 0);
          d.appendChild(kaynakSatir('', v.kaynak && v.kaynak.tarih_itibariyle));
          d.appendChild(h('div', { sinif: 'kpi-izgara hz-lim-kpi' }, [gr.kpi({ baslik: 'Bankaya toplam borcumuz', deger: mn(tpl), birim: B.length + ' banka · ' + (T0.borc_adet != null ? T0.borc_adet : B.reduce(function (a, x) { return a + (x.borc.adet || 0); }, 0)) + ' kredi', ikon: 'liste' })]));
          d.appendChild(xDugme('Bankaya borcumuz', ['Banka', 'Borç TL karşılığı', 'TL borç', 'USD borç', 'Kredi adedi'], B.map(function (x) { return [x.gorunen_ad || x.banka, x.borc.tl_karsiligi, x.borc.tl, x.borc.usd, x.borc.adet]; })) || document.createComment(''));
          d.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.sayfali(B, function (x) {
            var b = x.borc;
            return h('article', { sinif: 'hz-banka hz-lim' }, [
              h('div', { sinif: 'hz-lim-ust' }, [bankaLogo(x.banka, x.logo), h('h4', { metin: x.gorunen_ad || x.banka })]),
              h('div', { sinif: 'hz-lim-bos' }, [h('small', { metin: 'Borcumuz (TL karşılığı)' }), h('b', { metin: mn(b.tl_karsiligi) })]),
              ls2('TL borç', b.tl ? mn(b.tl) : '—'), ls2('USD borç', b.usd ? dvz(b.usd, 'USD') : '—'), ls2('Kredi', b.adet != null ? b.adet + ' adet' : '—')]);
          }, { sinif: 'hz-banka-izgara', n: hzn() })]));
          d.appendChild(h('p', { sinif: 'hz-kaynak kucuk soluk ust-bosluk', metin: 'Taksitli kredide kalan anapara + faiz, diğerlerinde kalan anapara.' }));
          return d;
        }
        function ls2(a, b) { return h('div', { sinif: 'hz-b-satir' }, [h('span', { metin: a }), h('b', { metin: b })]); }
         
        function limitGor() {
          var d = h('div'), U = L.filter(function (x) { return x.kullanim; }), Y = L.filter(function (x) { return !x.kullanim && x.limit_tl != null; });
          if (!U.length) { d.appendChild(gr.bos({ tur: 'bekle', baslik: 'Bağlı veri yok', metin: 'Limit ve risk tablosu bağlanınca kullanılabilir limit burada görünecek.' })); return d; }
          if (bl.kullanim_bayat) { d.appendChild(h('div', { sinif: 'bant sari', role: 'status', metin: 'Güncel limit tablosu okunamadı (dosya şu an açık). Son okunabilen tablo ' + fmtD(bl.kullanim_tarih) + ' tarihli olduğu için rakamlar gösterilmiyor.' })); return d; }    
          d.appendChild(kaynakSatir('', bl.kullanim_tarih));
          (Array.isArray(bl.kullanim_uyari) ? bl.kullanim_uyari : []).forEach(function (u) { d.appendChild(h('div', { sinif: 'bant sari', role: 'status', metin: u.metin || '' })); });
          var bay = U.filter(function (x) { return (x.kullanim.kontrol || []).some(function (c) { return c.kod === 'bayat'; }); }).length;
          if (bay) d.appendChild(h('div', { sinif: 'bant sari', role: 'status' }, [h('strong', { metin: 'Güncel olmayan limit var' }), ' — ' + bay + ' bankanın tablosu 7 günden eski; kullanılabilir tutar eski olabilir.']));
          var kul = T0.kullanim_kullanilabilir_tl;
          if (T0.kullanim_guncel_degil_adet) d.appendChild(h('div', { sinif: 'bant sari', role: 'status' }, [h('strong', { metin: 'Toplam eksik olabilir' }), ' — ' + T0.kullanim_guncel_degil_adet + ' banka güncel değil, toplamlara girmedi: ' + (T0.kullanim_guncel_degil_banka || []).join(', ') + '.']));
          d.appendChild(h('div', { sinif: 'kpi-izgara hz-lim-kpi' }, [
            gr.kpi({ baslik: 'Toplam kullanılabilir limit', deger: ik(kul), birim: T0.kullanim_kullanilabilir_usd != null ? dvz(T0.kullanim_kullanilabilir_usd, 'USD') : '', ikon: 'tik', durum: kul == null ? 'yok' : (kul < 0 ? 'kritik' : 'iyi') }),
            gr.kpi({ baslik: 'Toplam limit', deger: ik(T0.kullanim_limit_toplam_tl), birim: (T0.kullanim_banka_adet != null ? T0.kullanim_banka_adet : U.length) + ' banka', ikon: 'liste' }),
            gr.kpi({ baslik: 'Toplam risk', deger: ik(T0.kullanim_risk_toplam_tl), birim: T0.kullanim_asim_banka_adet ? T0.kullanim_asim_banka_adet + ' bankada limit aşımı' : '', ikon: 'cubuk' })]));
          var S = U.slice().sort(function (a, b) { return (a.kullanim.kullanilabilir_tl == null ? Infinity : a.kullanim.kullanilabilir_tl) - (b.kullanim.kullanilabilir_tl == null ? Infinity : b.kullanim.kullanilabilir_tl); });
          d.appendChild(xDugme('Kullanılabilir limit', ['Banka', 'Limit (TL)', 'Teminat (TL)', 'Risk (TL)', 'Kullanılabilir (TL)', 'Kullanılabilir (USD)', 'Güncelleme', 'Revize'], S.map(function (x) { var u = x.kullanim; return [x.gorunen_ad || x.banka, u.limit_toplam_tl, u.teminat_toplam_tl, u.risk_toplam_tl, u.kullanilabilir_tl, u.kullanilabilir_usd, fmtD(u.guncelleme), fmtD(u.revize)]; })) || document.createComment(''));
          function hucre(a, b, c, kr_) { return h('div', { sinif: 'hz-lim-h' + (kr_ ? ' neg' : '') }, [h('small', { metin: a }), h('b', { metin: b }), c ? h('small', { metin: c }) : null]); }
          d.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.sayfali(S, function (x) {
            var u = x.kullanim, neg = !u.guncel_degil && u.kullanilabilir_tl != null && u.kullanilabilir_tl < 0, ks = (u.kontrol || []).filter(function (c) { return c.ekran === false ? false : true; }), bayat = ks.some(function (c) { return c.kod === 'bayat'; }), ac = false;
            var det = h('div', { sinif: 'hz-lim-detay', hidden: true });
            function liste(bs, kal, f) { return kal && kal.length ? h('div', { sinif: 'hz-lim-liste' }, [h('strong', { metin: bs })].concat(kal.map(function (z) { return ls2(z.ad, f(z)); }))) : null; }
            [liste('Limit kalemleri', u.limit_kalemleri, function (z) { return z.pb && z.pb !== 'TL' ? dvz(z.tutar, z.pb) : mn(z.tutar); }), liste('Teminat kalemleri', u.teminat_kalemleri, function (z) { return mn(z.tl); }), liste('Risk kalemleri', u.risk_kalemleri, function (z) { return mn(z.tl) + (z.usd ? ' · ' + dvz(z.usd, 'USD') : ''); })].forEach(function (e) { if (e) det.appendChild(e); });
            det.appendChild(h('p', { sinif: 'hz-limit kucuk soluk', metin: 'Revize ' + (u.revize ? fmtD(u.revize) : '—') + ' · Güncelleme ' + (u.guncelleme ? fmtD(u.guncelleme) : '—') }));
            if (x.fark_tl != null) det.appendChild(h('p', { sinif: 'hz-limit', metin: 'Bankanın saydığı risk, borcumuzdan ' + mn(Math.abs(x.fark_tl)) + (x.fark_tl >= 0 ? ' fazla (faiz/marj ya da tarih farkı olabilir).' : ' az (faiz/marj ya da tarih farkı olabilir).') }));
            if (bayat) det.appendChild(h('div', { sinif: 'bant sari', role: 'status', metin: 'Bu bankanın tablosu güncel değil; kullanılabilir tutar eski olabilir.' }));
            ks.filter(function (c) { return c.kod !== 'bayat'; }).forEach(function (c) { det.appendChild(h('p', { sinif: 'hz-limit kucuk soluk hz-kontrol', metin: kontrolMetin(c) })); });
            if (x.limit_tl != null) det.appendChild(h('p', { sinif: 'hz-limit kucuk soluk', metin: 'Findeks gözüyle: limit ' + mn(x.limit_tl) + ' / risk ' + mn(x.risk_tl) }));
            var dug = h('button', { type: 'button', sinif: 'hz-lim-satir', 'aria-expanded': 'false', onclick: function () { ac = !ac; det.hidden = !ac; dug.setAttribute('aria-expanded', ac ? 'true' : 'false'); dug.classList.toggle('acik', ac); } }, [
              h('span', { sinif: 'hz-lim-ust' }, [bankaLogo(x.banka, x.logo), h('span', { sinif: 'hz-lim-ad', metin: x.gorunen_ad || x.banka }), neg ? h('span', { sinif: 'hz-asim', metin: 'Limit aşımı' }) : null, u.guncel_degil ? h('span', { sinif: 'hz-bayat', metin: 'güncel değil (' + gunAy(u.guncelleme) + ')' }) : (bayat ? h('span', { sinif: 'hz-bayat', metin: 'Güncel değil' }) : null)]),
              h('span', { sinif: 'hz-lim-izgara' }, [hucre('Limit', ik(u.limit_toplam_tl)), hucre('Teminat', ik(u.teminat_toplam_tl)), hucre('Risk', ik(u.risk_toplam_tl)), hucre('Kullanılabilir', u.kullanilabilir_tl == null ? 'Bağlı veri yok' : ik(u.kullanilabilir_tl), u.guncel_degil && u.kullanilabilir_tl != null ? 'güncel değil (' + gunAy(u.guncelleme) + '), toplama girmedi' : (u.kullanilabilir_usd != null ? dvz(u.kullanilabilir_usd, 'USD') : ''), neg)])]);
            return h('article', { sinif: 'hz-banka hz-lim' + (neg ? ' asim' : '') }, [dug, det]);
          }, { sinif: 'hz-banka-izgara hz-lim-liste-kap', n: hzn() })]));
          if (Y.length) d.appendChild(h('p', { sinif: 'hz-kaynak kucuk soluk ust-bosluk', metin: 'Bağlı veri yok: ' + Y.map(function (x) { return x.gorunen_ad || x.banka; }).join(', ') }));
          return d;
        }
        function goster() { gov.textContent = ''; gov.appendChild(sec === 'limit' ? limitGor() : borcGor()); }
        k.appendChild(gr.segment([['borc', 'Bankaya borcumuz'], ['limit', 'Kullanılabilir limit']], sec, function (id) { sec = id; try { sessionStorage.setItem(ANA, id); } catch (e) {   } goster(); }, { ad: 'Banka limitleri görünümü' }));
        k.appendChild(h('div', { sinif: 'ust-bosluk' }, [gov])); goster();
        k.appendChild(h('section', { sinif: 'ust-bosluk hz-findeks' }, [h('h3', { metin: 'Banka limitleri (kredi kaydı)' }), findeksLimitler()]));
        return k;
      }
       
      function dovizTab() {
        var k = h('div');
        if (!dp) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Döviz pozisyonu verisi yok', metin: '' })); return k; }
        k.appendChild(kaynakSatir('Açık kalemler ve ' + NA.toLowerCase(), dp.kaynak && dp.kaynak.tarih_itibariyle));
        var kurS = kurSatiri(); if (kurS) k.appendChild(kurS);
        var AD = { banka_bakiye: 'Banka bakiyesi', mevduat: 'Mevduat', doviz_alacak: 'Döviz alacak', alinan_cek: 'Alınan çek', doviz_kredi_anapara: 'Döviz kredi anaparası', verilen_cek: 'Verilen çek', doviz_borc: 'Döviz borç' };
        var kartlar = ['usd', 'eur'].map(function (p) {
          var x = dp[p]; if (!x) return null; var PB = x.pb;
          var bar = gr.yatay([{ e: 'Varlık', d: Math.abs(x.varlik.toplam), renk: 'var(--s3)', etiketDeger: dvz(x.varlik.toplam, PB) }, { e: 'Yükümlülük', d: Math.abs(x.yukumluluk.toplam), renk: 'var(--s2)', etiketDeger: dvz(x.yukumluluk.toplam, PB) }, { e: 'Net', d: Math.abs(x.net), renk: x.net < 0 ? 'var(--kritik)' : 'var(--iyi)', etiketDeger: dvz(x.net, PB) }]);
          var sat = []; Object.keys(x.varlik).forEach(function (a) { if (a !== 'toplam' && !(a === 'doviz_alacak' && x.varlik[a] < 0)) sat.push({ kalem: 'Varlık · ' + (AD[a] || a), tutar: x.varlik[a] }); });   
          Object.keys(x.yukumluluk).forEach(function (a) { if (a !== 'toplam') sat.push({ kalem: 'Yükümlülük · ' + (AD[a] || a), tutar: x.yukumluluk[a] }); });
          return gr.kart({ baslik: PB + ' pozisyonu', alt: 'Kur ' + String(x.kur).replace('.', ',') + ' · net TL karşılığı ' + mn(x.net_tl_karsiligi), govde: h('div', null, [bar, tabloX('Döviz · ' + PB + ' pozisyonu', { satirlar: sat, bos: 'Kalem yok.', sayfa: 20, kolonlar: [{ ad: 'Kalem', k: 'kalem' }, { ad: 'Tutar (' + PB + ')', k: 'tutar', sag: true, ciz: function (r) { return r.tutar == null ? 'veri yok' : dvz(r.tutar, PB); } }] })]) });
        }).filter(Boolean);
        k.appendChild(h('div', { sinif: 'iki-kolon' }, kartlar.map(function (c, i) { var b = c.querySelector('h3'); return i ? acilir(b ? b.textContent : 'Pozisyon', null, c) : c; })));
         
        var db = v.doviz_borc_tcmb, kt = v.kur_tcmb;
        if (db && db.satirlar && db.satirlar.length) {
          k.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.kart({ baslik: 'Döviz borçları · güncel kur (TCMB)', alt: 'Kur tarihi ' + (db.kur_tarihi ? trT(db.kur_tarihi) : '—') + (db.canli ? '' : ' · son alınan kur') + ' · döviz satış',
            govde: h('div', null, [tabloX('Döviz borçları · TCMB kuru', { satirlar: db.satirlar, bos: 'Kayıt yok.', kolonlar: [{ ad: 'Para birimi', k: 'pb' }, { ad: 'Borç / net alacak (döviz)', k: 'tutar', sag: true, ciz: function (r) { return r.tutar < 0 ? 'Net alacak ' + tut(Math.abs(r.tutar), r.pb) : tut(r.tutar, r.pb); } },
              { ad: 'Kur (TCMB satış)', k: 'kur', sag: true, ciz: function (r) { return r.kur == null ? '—' : String(r.kur).replace('.', ','); } }, { ad: 'TL karşılığı', k: 'tl', sag: true, ciz: function (r) { return r.tutar < 0 ? 'Net alacak ' + tl(Math.abs(r.tl)) : tl(r.tl); } }, { ad: 'Kur tarihi', k: 'kt', ciz: function () { return db.kur_tarihi ? trT(db.kur_tarihi) : '—'; } }] }),
              db.not ? h('p', { sinif: 'hz-kaynak kucuk soluk', metin: db.not }) : null]) })]));
        } else {
          k.appendChild(h('p', { sinif: 'hz-kaynak kucuk soluk', metin: 'Döviz borçları güncel kur (TCMB): kur verisi yok' + (kt && kt.not ? ' · ' + kt.not : '') }));
        }
        return k;
      }
       
      function yukleDugme(tur, kayit, yuklendi) {
        var V = window.MMVeri;
        if (!V || typeof V.finansYukle !== 'function' || typeof V.finansYukleAcik !== 'function' || !V.finansYukleAcik(tur).acik) return null;
        var inp = h('input', { type: 'file', accept: 'application/pdf,image/*', sinif: 'ny-gizli', tabindex: '-1', 'aria-hidden': 'true' });
        var msj = h('span', { sinif: 'kucuk soluk', role: 'status' });
         
        if (tur === 'sozlesme') inp.multiple = true;
        inp.addEventListener('change', function () {
          if (tur === 'sozlesme' && inp.files && inp.files.length > 1) {
            var L = Array.prototype.slice.call(inp.files, 0, 10), fazla = inp.files.length - L.length, ok = 0, hatali = 0;
            inp.value = '';
            var sira = Promise.resolve();
            L.forEach(function (fd, i) {
              sira = sira.then(function () {
                msj.textContent = 'Gönderiliyor… ' + (i + 1) + '/' + L.length;
                return V.finansYukle({ tur: tur, kayit: kayit || null, dosya: fd }).then(function () { ok++; }, function () { hatali++; });
              });
            });
            sira.then(function () {
              msj.textContent = ok + ' dosya yüklendi' + (hatali ? ' · ' + hatali + ' dosya gönderilemedi' : '') + (fazla > 0 ? ' · ' + fazla + ' dosya alınmadı (en çok 10)' : '');
              if (ok && yuklendi) yuklendi();
            });
            return;
          }
          var f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
          msj.textContent = 'Gönderiliyor…';
          V.finansYukle({ tur: tur, kayit: kayit || null, dosya: f }).then(function () {
            msj.textContent = tur === 'sozlesme' ? Tt('Yüklendi') : 'Gönderildi';
            if (yuklendi) yuklendi();
          }, function () { msj.textContent = 'Gönderilemedi'; });
        });
        return h('span', null, [inp, h('button', { type: 'button', sinif: 'mini-dugme', onclick: function () { inp.click(); } }, ['PDF/fotoğraf ekle']), msj, h('small', { sinif: 'kucuk soluk', metin: ' Yalnız çek ve sözleşme. Kimlik, bordro, sağlık belgesi yüklemeyin.' })]);
      }
       
      function kartTab() {
        var k = h('div'), d = v.kredi_kartlari, L = d && d.kartlar ? d.kartlar : [];
        if (!L.length) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Kredi kartı verisi yok', metin: 'Kart limiti, hesap kesim ve son ödeme günleri girildiğinde burada görünür.' })); return k; }
        if (d.oneri_acik) {
          var o = d.oneri;
          k.appendChild(h('div', { sinif: 'bant gri hz-oneri-satir', role: 'status' }, o
            ? [h('span', { sinif: 'hz-etiket', metin: d.etiket || 'Asistan önerisi' }), ' Bugünkü harcama için ', h('b', { metin: (o.ad || 'Kart') + (o.banka ? ' · ' + o.banka : '') }), ' kartı: son ödeme ' + trT(o.odeme_tarihi) + ' (' + o.odemeye_gun + ' gün sonra). Kendiliğinden işlem yapılmaz.']
            : [h('span', { sinif: 'hz-etiket', metin: d.etiket || 'Asistan önerisi' }), ' Öneri için kart tarihleri eksik.']));
          if (d.kural) k.appendChild(h('p', { sinif: 'hz-kaynak kucuk soluk', metin: d.kural }));
        }
        var kol = [{ ad: 'Kart', k: 'ad' }, { ad: 'Banka', k: 'banka' }, { ad: 'Limit', k: 'limit', sag: true, ciz: function (r) { return r.limit == null ? 'veri yok' : tut(r.limit, r.pb); } },
          { ad: 'Hesap kesim günü', k: 'hesap_kesim_gunu', sag: true, ciz: function (r) { return r.hesap_kesim_gunu == null ? '—' : String(r.hesap_kesim_gunu); } },
          { ad: 'Son ödeme günü', k: 'son_odeme_gunu', sag: true, ciz: function (r) { return r.son_odeme_gunu == null ? '—' : String(r.son_odeme_gunu); } },
          { ad: 'Sonraki kesim', k: 'sonraki_kesim', ciz: function (r) { return r.sonraki_kesim ? trT(r.sonraki_kesim) : '—'; } },
          { ad: 'Son ödeme (sonraki ekstre)', k: 'odeme_tarihi', ciz: function (r) { return r.odeme_tarihi ? trT(r.odeme_tarihi) : '—'; } },
          { ad: 'Ödemeye kalan gün', k: 'odemeye_gun', sag: true, ciz: function (r) { return r.odemeye_gun == null ? '—' : String(r.odemeye_gun); } }];
        k.appendChild(gr.kart({ baslik: 'Kredi kartları (' + L.length + ')', alt: 'Limit, hesap kesim ve son ödeme günü', govde: tabloX('Kredi kartları', { satirlar: L, kolonlar: kol, bos: 'Kayıt yok.' }) }));
        return k;
      }
       
      function kiraTab() {
        var k = h('div'), d = v.kira_artis, L = d && d.satirlar ? d.satirlar : [];
        if (!L.length) { k.appendChild(gr.bos({ tur: 'bekle', baslik: 'Kira sözleşmesi verisi yok', metin: 'Artış tarihleri sözleşmelerden girildiğinde burada görünür.' })); return k; }
        var yak = L.filter(function (x) { return x.yaklasan; });
        if (yak.length) k.appendChild(h('div', { sinif: 'bant sari', role: 'status' }, [h('strong', { metin: yak.length + ' sözleşmede ' + (d.uyari_gun || 30) + ' gün içinde kira artışı var' }), h('p', { sinif: 'hz-teyit-not', metin: (d.soru || 'Tutar değişiyor mu (TÜFE vb.)?') })]));
        var kol = [{ ad: 'Sözleşme', k: 'ad' }, { ad: 'Artış tarihi', k: 'artis_tarihi', ciz: function (r) { return r.artis_tarihi ? trT(r.artis_tarihi) : '—'; } },
          { ad: 'Kalan gün', k: 'kalan_gun', sag: true, ciz: function (r) { return r.kalan_gun == null ? '—' : String(r.kalan_gun); } }, { ad: 'Not', k: 'artis_notu', ciz: function (r) { return r.artis_notu || '—'; } }];
        k.appendChild(gr.kart({ baslik: 'Yaklaşan kira artışları', alt: 'Tarihe göre; ' + (d.uyari_gun || 30) + ' gün içindekiler vurgulu', govde: tabloX('Kira artış tarihleri', { satirlar: L, kolonlar: kol, bos: 'Kayıt yok.', satirSinif: function (r) { return r.yaklasan ? 'hz-vurgulu' : ''; } }) }));
        return k;
      }
       
      function sozlesmeTab() {
        var k = h('div'), d = v.sozlesmeler, istek = 0;
        function birlestir(dosyalar) {
          var yollar = new Set();
          function benzersiz(r) {
            if (!r.yol) return true;
            if (yollar.has(r.yol)) return false;
            yollar.add(r.yol);
            return true;
          }
          
          var kayitlar = (d && d.kayitlar || []).filter(benzersiz).map(function (r) {
            return Object.assign({}, r, { surucu: false });
          });
          return dosyalar.filter(benzersiz).map(function (x) {
            var ad = String(x.ad || '').replace(/-[a-z0-9]{6,14}(\.[A-Za-z0-9]+)$/, '$1');
            return { ad: ad, tur: Tt('Yüklenen'), tarih: x.tarih, yol: x.yol, id: x.id, surucu: true };
          }).concat(kayitlar);
        }
        var L = birlestir([]);
        var yd = yukleDugme('sozlesme', null, function () { ara.value = ''; listeCiz(); oku(); });
        if (yd) k.appendChild(h('div', { sinif: 'hz-xl-ust' }, [yd]));
        var norm = (window.MM && MM.aramaNorm) || function (x) { return String(x).toLowerCase(); };
        var kap = h('div'), ara = h('input', { type: 'search', 'aria-label': 'Sözleşme ara', placeholder: 'Ad veya tür' });
        function dokunma(el) {
          Object.assign(el.style, { display: 'inline-flex', alignItems: 'center', minHeight: '44px', minWidth: '44px' });
          return el;
        }
        function islem(r) {
          if (!r.surucu || !r.id) return '';
          var alan = h('span', { 'aria-live': 'polite' });
          function dugme(ad, tikla) {
            return dokunma(h('button', { type: 'button', metin: Tt(ad), onclick: tikla }));
          }
          function baslat() { alan.replaceChildren(dugme('Sil', sor)); }
          function sor() {
            var evet = dugme('Evet', async function () {
              evet.disabled = vazgec.disabled = true;
              try {
                await window.MMVeri.finansSil('sozlesme', r.id);
                await oku();
              } catch (e) { alan.textContent = Tt('Silinemedi'); }
            });
            var vazgec = dugme('Vazgeç', baslat);
            alan.replaceChildren(Tt('Emin misiniz?') + ' ', evet, ' ', vazgec);
          }
          baslat();
          return alan;
        }
        var kol = [{ ad: 'Sözleşme', k: 'ad' }, { ad: 'Tür', k: 'tur' }, { ad: 'Tarih', k: 'tarih', ciz: function (r) { return r.tarih ? trT(String(r.tarih).slice(0, 10)) : '—'; } },
          { ad: 'İndir', k: 'yol', ciz: function (r) {
            if (!/^https:\/\//.test(r.yol)) return '—';
            function bag(ad, yol) {
              return dokunma(h('a', { href: yol, sinif: 'hz-indir', target: '_blank', rel: 'noopener noreferrer', metin: Tt(ad) }));
            }
            if (!r.surucu) return bag('indir', r.yol);
            var indir = r.yol + (r.yol.includes('?') ? '&' : '?') + 'download=1';
            return h('span', null, [bag('Görüntüle', r.yol), ' ', bag('İndir', indir)]);
          }, csv: function () { return ''; } },
          { ad: 'İşlem', k: 'islem', ciz: islem, csv: function () { return ''; } }];
        var etiket = h('label', { sinif: 'hz-ara' }, ['Ara', ara]);
        var uyari = h('div', { sinif: 'kucuk soluk', role: 'status' });
        function listeCiz() {
          kap.textContent = '';
          if (!L.length) {
            etiket.remove();
            kap.appendChild(gr.bos({ tur: 'bekle', baslik: 'Sözleşme kaydı yok', metin: Tt('Yüklediğiniz sözleşmeler burada listelenir.') }));
            return;
          }
          if (!etiket.parentNode) k.insertBefore(etiket, kap);
          var q = norm(ara.value || '').trim();
          var sat = q ? L.filter(function (x) { return norm((x.ad || '') + ' ' + (x.tur || '')).indexOf(q) >= 0; }) : L;
          kap.appendChild(tabloX('Sözleşmeler', { filtre: q ? 'Arama: ' + ara.value : '', satirlar: sat, kolonlar: kol, bos: 'Aramaya uyan sözleşme yok.' }));
        }
        async function oku() {
          var V = window.MMVeri, sira = ++istek;
          if (!V || typeof V.finansListele !== 'function') return;
          try {
            var dosyalar = await V.finansListele('sozlesme');
            if (sira !== istek || !canli) return;
            L = birlestir(dosyalar);
            uyari.textContent = '';
            listeCiz();
          } catch (e) {
            if (sira === istek && canli) uyari.textContent = Tt('Yüklenen sözleşmeler şu an okunamadı.');
          }
        }
        ara.addEventListener('input', listeCiz);
        k.appendChild(kap);
        k.appendChild(uyari);
        listeCiz();
        oku();
        return k;
      }
      return kok;
    }
    function yenile() { hata = null; yuk = null; ciz(); window.MMVeri.oku('finans', 'finans').then(function (r) { yuk = r; hata = null; }).catch(function (e) { hata = e; }).then(function () { if (canli) ciz(); }).catch(function () { }); }
    yenile();
    return function () { canli = false; };
  };

  



  MM.moduller.toplanti = function (kok) {
    var KONULAR = ['Genel', 'Satış', 'Üretim ve fabrika', 'DMO ve ihale', 'Tedarik ve ithalat', 'Finans', 'Kalite', 'Nakliye', 'App geliştirme'];
    var SURELER = [15, 30, 45, 60, 90];
    var z2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var simdi = new Date(), ilk = new Date(simdi.getTime() + 30 * 60000);
    ilk.setMinutes(ilk.getMinutes() < 30 ? 30 : 60, 0, 0);
    var saatler = []; for (var s = 8; s <= 19; s++) { saatler.push(z2(s) + ':00'); if (s < 19) saatler.push(z2(s) + ':30'); }
    var ilkSaat = z2(ilk.getHours()) + ':' + z2(ilk.getMinutes()); if (saatler.indexOf(ilkSaat) < 0) ilkSaat = '09:00';
    var ilkGun = ilk.getFullYear() + '-' + z2(ilk.getMonth() + 1) + '-' + z2(ilk.getDate());
    function secim(ad, liste, deger) {
      var sel = h('select', { 'aria-label': ad });
      liste.forEach(function (x) { var o = h('option', { value: String(x[0]), metin: x[1] }); if (String(x[0]) === String(deger)) o.selected = true; sel.appendChild(o); });
      return sel;
    }
    var konuS = secim('Konu', KONULAR.map(function (k) { return [k, k]; }), 'Genel');
    var gunI = h('input', { type: 'date', 'aria-label': 'Tarih', value: ilkGun, min: simdi.getFullYear() + '-' + z2(simdi.getMonth() + 1) + '-' + z2(simdi.getDate()) });
    var saatS = secim('Saat', saatler.map(function (x) { return [x, x]; }), ilkSaat);
    var sureS = secim('Süre', SURELER.map(function (x) { return [x, x + ' dk']; }), 30);
    var dugme = h('a', { sinif: 'dugme tam', role: 'button' }, [gr.ikon('gonder', 18), h('span', { metin: 'Toplantı isteğini hazırla' })]);
    var durum = h('p', { sinif: 'soluk', role: 'status', 'aria-live': 'polite' });
    function trTarih(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : ''; }
    function guncelle() {
      var p = window.MM.talimatPosta || '', t = trTarih(gunI.value);
      if (!p || !t) { dugme.removeAttribute('href'); dugme.setAttribute('aria-disabled', 'true'); dugme.classList.add('pasif'); durum.textContent = !p ? 'Toplantı isteği hazırlanamıyor; biraz sonra yeniden deneyin.' : 'Tarih seçin.'; return; }
      var konu = '[Toplantı] ' + konuS.value + ' · ' + t + ' ' + saatS.value + ' · ' + sureS.value + ' dk';
      var govde = 'Merhaba,\n\nAşağıdaki toplantı için Google Meet daveti oluşturulmasını rica ederim.\n\n' +
        'Konu: ' + konuS.value + '\nTarih: ' + t + '\nSaat: ' + saatS.value + '\nSüre: ' + sureS.value + ' dk\n' +
        'Katılımcılar: bu mailin CC satırındaki kişiler\nGündem: \n\n(MY Medikal App · Toplantı)';
      dugme.setAttribute('href', 'mailto:' + p + '?subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent(govde));
      dugme.removeAttribute('aria-disabled'); dugme.classList.remove('pasif'); durum.textContent = '';
    }
    [konuS, gunI, saatS, sureS].forEach(function (el) { el.addEventListener('change', guncelle); el.addEventListener('input', guncelle); });
    function alan(ad, el) { return h('label', { sinif: 'alan' }, [h('span', { metin: ad }), el]); }
    kok.appendChild(gr.sayfaBasi({ baslik: 'Mumu Meet', alt: 'Mumu Meet ile toplantı', kirinti: [['Mumu Meet']] }));
     
    

    var meetDugme = h('a', { sinif: 'dugme ikincil', role: 'button', href: 'meet/' }, [h('span', { metin: 'Lobiyi aç' })]);
    var meetAlan = h('div', null, [meetDugme]);
    var meetCerceve = null;
    function meetKabuk() { var M = MM.mesaj; return (M && M.kabukMu && M.kabukMu()) ? M : null; }
    function meetIcKapat() { if (meetCerceve) { try { meetCerceve.parentNode.removeChild(meetCerceve); } catch (e0) {   } meetCerceve = null; } meetDugme.style.display = ''; }
    function meetIcAc() {
      if (meetCerceve) return;
      meetDugme.style.display = 'none';
      meetCerceve = h('iframe', { title: 'Mumu Meet', src: 'meet/index.html', allow: 'camera; microphone; autoplay; display-capture' });
      meetCerceve.setAttribute('style', 'width:100%;height:calc(100vh - 230px);height:calc(100dvh - 230px);min-height:460px;border:0;border-radius:12px;background:#0b1424');
      meetAlan.appendChild(meetCerceve);
    }
    function meetIletiDinle(e) {
      if (e.origin !== location.origin || !meetCerceve || e.source !== meetCerceve.contentWindow) return;
      if (e.data && e.data.tur === 'meet-kapat') meetIcKapat();
    }
    window.addEventListener('message', meetIletiDinle);
    meetDugme.addEventListener('click', function (e) {   
      e.preventDefault();
      var M = meetKabuk();
      if (M) { if (M.meetCerceveAc) M.meetCerceveAc('meet/'); else M.disAc(M.meetTamAdres('meet/')); }
      else meetIcAc();
    });
    kok.appendChild(h('div', { sinif: 'ust-bosluk' }, [meetAlan]));
    setTimeout(function () { if (!kok.isConnected) return; var M = meetKabuk(); if (M) { if (M.meetCerceveAc) M.meetCerceveAc('meet/'); else meetIcAc(); } else meetIcAc(); }, 0);   
    var form = h('div', { sinif: 'yeni-izgara' }, [alan('Konu', konuS), alan('Tarih', gunI), alan('Saat', saatS), alan('Süre', sureS)]);
    var yedek = h('details', { sinif: 'ust-bosluk' }, [h('summary', { metin: 'Dış katılımcılı toplantı (Google Meet)' })]);   
    kok.appendChild(yedek);
    yedek.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.kart({ baslik: 'Elle not', govde: h('div', null, [form, h('div', { sinif: 'ust-bosluk' }, [dugme]), durum]) })]));
    yedek.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.kart({ baslik: 'Nasıl çalışır?', govde: h('ol', { sinif: 'ozellik-liste' }, [
      h('li', { metin: 'Formu doldurup “Toplantı isteğini hazırla”ya dokunun; posta programınızda hazır bir mail açılır.' }),
      h('li', { metin: 'Katılacak kişileri mailin CC satırına ekleyin, gündemi yazın ve gönderin.' }),
      h('li', { metin: 'Google Meet daveti ve bağlantısı sizin ve katılımcıların e-postasına gelir; toplantı saatinde bağlantıyı açın.' }),
      h('li', { metin: 'Toplantılar bilgisayardan da, telefondan da yapılabilir.' })
    ]) })]));
    if (MM.acik && MM.acik('mesaj')) {
      kok.appendChild(h('div', { sinif: 'ust-bosluk' }, [gr.kart({ baslik: 'Hemen görüşme', govde: h('div', null, [
        h('p', { sinif: 'soluk', metin: 'Kısa bir görüşme için Mumu Talk bölümünü kullanabilirsiniz.' }),
        h('a', { sinif: 'dugme ikincil', href: '#mesaj' }, [h('span', { metin: 'Mumu Talk’a git' })])]) })]));
    }
    guncelle();
    var bekle = window.MM.acikHazir && window.MM.acikHazir.then ? window.MM.acikHazir.then(guncelle, guncelle) : null;
    var t = setTimeout(guncelle, 4000);
    return function () { clearTimeout(t); bekle = null; window.removeEventListener('message', meetIletiDinle); meetIcKapat(); };
  };
})();
