





(function () {
  'use strict';
  var MM = window.MM, h = MM.h;
  var KLASOR = 'finans', ALT = 'banka-sunum-birebir';

  function en() { return window.MM_LOC === 'en-GB'; }
  function t(tr, e) { return en() ? e : tr; }
  function saatMetni(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(iso || '')); return m ? m[3] + '.' + m[2] + '.' + m[1] + ' ' + m[4] + ':' + m[5] : '—'; }
  function demoMu() { return !!(window.MMVeri && typeof window.MMVeri.demo === 'function' && window.MMVeri.demo()); }
  function metinMi(x) { return typeof x === 'string' && x.length > 0; }

   
  function yolGuvenli(p) {
    if (!metinMi(p) || /^[\\/]/.test(p) || /:/.test(p) || /(^|[\\/])\.\.?([\\/]|$)/.test(p)) return null;
    return ALT + '/' + p;
  }
  function sekmeEt(s) {
    if (s.kod === '2026') return t('2026 Ocak–Eylül', '2026 January–September');
    if (s.kod === '2027') return t('2027 İş Planı', '2027 Business Plan');
    return String(s.baslik || s.kod);
  }
  function gecerli(m) {
    if (!m || !Array.isArray(m.sunumlar)) return [];
    return m.sunumlar.filter(function (s) { return s && metinMi(String(s.kod || '')) && Array.isArray(s.sayfalar); });
  }
  function bosKutu(kok, m) { kok.appendChild(h('div', { sinif: 'bs-bos', role: 'status', metin: m })); }

   
  function sunumGovdesi(s, durum) {
    var sayfalar = s.sayfalar, top = sayfalar.length, idx = 0, canli = true, urls = [], pdfMesgul = false;
    var ad = sekmeEt(s);
    if (!top) return { dugum: h('div', {}, [h('div', { sinif: 'bs-bos', role: 'status', metin: t('Sunum hazırlanıyor', 'Presentation is being prepared') })]), bitir: function () { } };
    var sayac = h('span', { sinif: 'bs-sayac', 'aria-live': 'polite', metin: '1 / ' + top });
    var geri = h('button', { type: 'button', sinif: 'bs-dugme bs-geri', 'aria-label': t('Önceki sayfa', 'Previous page'), metin: '‹' });
    var ileri = h('button', { type: 'button', sinif: 'bs-dugme bs-ileri', 'aria-label': t('Sonraki sayfa', 'Next page'), metin: '›' });
    var pdfB = null;
     
    if (metinMi(s.pdf) && !window.Capacitor) {
      pdfB = h('button', { type: 'button', sinif: 'bs-dugme bs-pdf', 'aria-label': t('Sunumu PDF olarak indir', 'Download the presentation as PDF'), metin: t('PDF indir', 'Download PDF') });
    }
    var noktalar = h('div', { sinif: 'bs-noktalar', 'aria-hidden': 'true' }, sayfalar.map(function () { return h('span', { sinif: 'bs-nokta' }); }));
    var bilgi = h('p', { sinif: 'bs-durum', role: 'status', 'aria-live': 'polite' });
    var yer = sayfalar.map(function (p, i) {
      var no = (i + 1) + '/' + top;
      var kap = h('div', { sinif: 'bs-sayfa-kap' }, [h('p', { sinif: 'soluk', metin: t('Sayfa yükleniyor', 'Loading page') })]);
      return { kap: kap, dugum: h('section', { sinif: 'bs-slayt', 'aria-label': ad + ' ' + no }, [kap]), no: no, yol: yolGuvenli(p) };
    });
    var iz = h('div', { sinif: 'bs-iz', tabindex: '0', role: 'region', 'aria-label': t('Banka sunumu sayfaları', 'Bank presentation pages') }, yer.map(function (y) { return y.dugum; }));

    function guncelle() {
      sayac.textContent = (idx + 1) + ' / ' + top;
      if (geri.setAttribute) { if (idx === 0) geri.setAttribute('disabled', ''); else geri.removeAttribute('disabled'); if (idx === top - 1) ileri.setAttribute('disabled', ''); else ileri.removeAttribute('disabled'); }
      if (noktalar.children) for (var i = 0; i < noktalar.children.length; i++) noktalar.children[i].className = 'bs-nokta' + (i === idx ? ' secili' : '');
    }
    function git(i) {
      idx = Math.max(0, Math.min(top - 1, i));
      var w = iz.clientWidth || 0;
      if (iz.scrollTo) { try { iz.scrollTo({ left: idx * (w + 12), behavior: 'smooth' }); } catch (e) { iz.scrollLeft = idx * (w + 12); } } else iz.scrollLeft = idx * (w + 12);
      guncelle();
    }
    geri.addEventListener('click', function () { git(idx - 1); });
    ileri.addEventListener('click', function () { git(idx + 1); });
    iz.addEventListener('scroll', function () {
      var w = (iz.clientWidth || 1) + 12, i = Math.round((iz.scrollLeft || 0) / w);
      if (i !== idx && i >= 0 && i < top) { idx = i; guncelle(); }
    });
    iz.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); git(idx - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); git(idx + 1); } });

     
    function sayfaHata(y) { y.kap.textContent = ''; y.kap.appendChild(h('p', { sinif: 'bs-sayfa-hata', role: 'status', metin: demoMu() ? t('Örnek veri yok', 'No sample data') : t('Sayfa açılamadı', 'The page could not be opened') })); }
    function yukle(i) {
      if (!canli || i >= top) return;
      var y = yer[i];
      if (!y.yol) { sayfaHata(y); yukle(i + 1); return; }
      var soz;
      try { soz = window.MMVeri.ikiliBlob(KLASOR, y.yol, 'gorsel'); } catch (e) { soz = Promise.reject(e); }
      soz.then(function (b) {
        if (!canli) return;
        var u = URL.createObjectURL(b); urls.push(u);
        y.kap.textContent = '';
        y.kap.appendChild(h('img', { sinif: 'bs-sayfa', src: u, alt: ad + ' — ' + t('sayfa ', 'page ') + y.no }));
      }, function () { if (canli) sayfaHata(y); }).then(function () { yukle(i + 1); });
    }

    if (pdfB) pdfB.addEventListener('click', function () {
      if (pdfMesgul) return;
      var yol = yolGuvenli(s.pdf); if (!yol) { bilgi.textContent = t('PDF indirilemedi', 'The PDF could not be downloaded'); return; }
      pdfMesgul = true; bilgi.textContent = t('PDF hazırlanıyor', 'Preparing PDF');
      var soz;
      try { soz = window.MMVeri.ikiliBlob(KLASOR, yol, 'pdf'); } catch (e) { soz = Promise.reject(e); }
      soz.then(function (b) {
        var u = URL.createObjectURL(b), doc = window.document;
        var a = doc.createElement('a'); a.setAttribute('href', u); a.setAttribute('download', 'MY-Medikal-' + String(s.kod).replace(/[^A-Za-z0-9-]/g, '') + '-sunum.pdf');
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        bilgi.textContent = '';
      }, function () { bilgi.textContent = t('PDF indirilemedi; lütfen tekrar deneyin', 'The PDF could not be downloaded; please try again'); })
        .then(function () { pdfMesgul = false; });
    });

    var dugum = h('div', {}, [
      h('div', { sinif: 'bs-gezin' }, [geri, sayac, ileri, pdfB]),
      iz, noktalar, bilgi
    ]);
    guncelle(); yukle(0);
    return { dugum: dugum, bitir: function () { canli = false; urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; } };
  }

  function ciz(kok, m, sunumlar) {
    var uyariM = metinMi(m.uyari) ? m.uyari : '', govde = h('div', { sinif: 'bs-govde' }), aktif = null, secili = 0;
    var sekmeler = h('div', { sinif: 'bs-sekmeler', role: 'tablist', 'aria-label': t('Sunum seçimi', 'Presentation selection') }, sunumlar.map(function (s, i) {
      var b = h('button', { type: 'button', role: 'tab', sinif: 'bs-sekme', 'aria-selected': 'false', metin: sekmeEt(s) });
      b.addEventListener('click', function () { sec(i); });
      return b;
    }));
    var ust = h('div', { sinif: 'bs-ust' }, [h('p', { sinif: 'bs-guncelleme', metin: t('Güncelleme: ', 'Updated: ') + saatMetni(m.uretim) })]);
    var uyariYer = h('div', { sinif: 'bs-uyari-yer' });
    function sec(i) {
      secili = i;
      if (aktif) aktif.bitir();
      var s = sunumlar[i], g = sunumGovdesi(s, {});
      aktif = g;
      Array.prototype.forEach.call(sekmeler.children, function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.className = 'bs-sekme' + (j === i ? ' secili' : ''); });
      var u = metinMi(s.uyari) ? s.uyari : uyariM;
      uyariYer.textContent = '';
      if (u) uyariYer.appendChild(h('p', { sinif: 'bs-uyari', role: 'status', metin: u }));
      govde.textContent = ''; govde.appendChild(g.dugum);
    }
    kok.appendChild(h('div', { sinif: 'bs' }, [ust, uyariYer, sekmeler, govde]));
    sec(0);
    return function () { if (aktif) aktif.bitir(); };
  }

   
  MM.bankaSunum = {
    ciz: function (kok) {
      var canli = true, bitir = null;
      kok.appendChild(h('p', { sinif: 'soluk', role: 'status', metin: t('Sunum yükleniyor', 'Loading presentation') }));
      window.MMVeri.oku(KLASOR, ALT + '/manifest').then(function (r) {
        if (!canli) return;
        kok.textContent = '';
        var m = r && r.veri, sunumlar = gecerli(m);
        if (!sunumlar.length) { bosKutu(kok, t('Sunum hazırlanıyor', 'Presentation is being prepared')); return; }
        try { bitir = ciz(kok, m, sunumlar); }
        catch (e) { kok.textContent = ''; bosKutu(kok, t('Sunum hazırlanıyor', 'Presentation is being prepared')); }
      }, function (e) {
        if (!canli) return;
        kok.textContent = '';
        if (e && e.kod === 'bulunamadi') bosKutu(kok, demoMu() ? t('Örnek veri yok', 'No sample data') : t('Sunum hazırlanıyor', 'Presentation is being prepared'));
        else bosKutu(kok, t('Sunum şu an açılamadı; lütfen sayfayı yenileyin', 'The presentation could not be opened right now; please refresh the page'));
      });
      return function () { canli = false; if (bitir) bitir(); };
    }
  };
})();
