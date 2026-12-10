



(function () {
  'use strict';
  var MM = window.MM, h = MM.h, G = MM.gr, NS = 'http://www.w3.org/2000/svg', ESKI_DK = 14 * 24 * 60;
  var AY_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  var AY_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DOSYALAR = ['ozet', 'operasyon', 'fatura', 'fizibilite', 'gunluk', 'ariza', 'kayip', 'anlik'];

  function en() { return window.MM_LOC === 'en-GB'; }
  function t(tr, eng) { return en() ? eng : tr; }   
  function ayEt(ay) {   
    var p = String(ay || '').split('-'); if (p.length < 2) return '—';
    return (en() ? AY_EN : AY_TR)[Math.max(0, Math.min(11, parseInt(p[1], 10) - 1))] + ' ' + String(p[0]).slice(2);
  }
  function kapsamEt(s) {   
    if (!s) return null; if (!en()) return s;
    return String(s).replace(/[A-Za-zÇĞİÖŞÜçğıöşü]+/g, function (w) { var i = AY_TR.indexOf(w); return i >= 0 ? AY_EN[i] : w; });
  }
  function tarihEt(s) {   
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '.' + m[2] + '.' + m[1] : '—';
  }
  function tabanEt(x) { if (!x) return '—'; return en() ? ({ 'KDV hariç': 'excl. VAT', 'yaklaşık': 'approx.' }[x] || x) : x; }
  function ok(n) { return n != null && isFinite(n); }
  function sayi(n, o) { return ok(n) ? G.say(n, o) : '—'; }
  function mn(n, o) { return ok(n) ? G.say(n / 1e6, o == null ? 2 : o) : '—'; }
  function yuz(n, o) { return ok(n) ? G.say(n, o == null ? 1 : o) + ' %' : '—'; }
  function svg(tag, a, metin) {
    var e = document.createElementNS(NS, tag);
    if (a) Object.keys(a).forEach(function (k) { if (a[k] != null) e.setAttribute(k, a[k]); });
    if (metin != null) e.textContent = metin;
    return e;
  }
  function satir(etiket, deger, yok) {
    return h('div', { sinif: 'ges-satir' }, [h('span', { metin: etiket }), h('strong', { sinif: yok ? 'yok' : '', metin: deger })]);
  }
  function lejant(ogeler) {
    return h('div', { sinif: 'ges-lejant', role: 'list' }, ogeler.map(function (o) { return h('span', { role: 'listitem' }, [h('i', { sinif: o[1], 'aria-hidden': 'true' }), h('span', { metin: o[0] })]); }));
  }
  function dizi(v) { return Array.isArray(v) ? v : []; }
  function sureEt(bas, bit) {   
    var b = Date.parse(bas), e = bit ? Date.parse(bit) : Date.now();
    if (isNaN(b) || isNaN(e) || e < b) return '—';
    var sa = (e - b) / 36e5;
    return sa >= 48 ? Math.round(sa / 24) + t(' gün', ' d') : Math.max(1, Math.round(sa)) + t(' sa', ' h');
  }

   
  function kombi(o) {
    var W = 640, H = o.yukseklik || 230, sol = 46, alt = 26, ust = 12, n = o.etiketler.length, yy = H - alt - ust, gen = (W - sol - 8) / Math.max(n, 1);
    var tum = [].concat(o.cubuk || [], o.cizgi || [], o.cizgi2 || []).filter(ok);
    var mx = Math.max.apply(null, tum.concat([1])) * 1.08;
    var X = function (i) { return sol + gen * i + gen / 2; }, Y = function (v) { return ust + yy * (1 - v / mx); };
    var eksen = o.eksenFn || function (v) { return mn(v, 2); };
    var k = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'grafik ges-kombi', role: 'img', 'aria-label': o.ad });
    [0, 0.5, 1].forEach(function (p) {
      var y = ust + yy * (1 - p);
      k.appendChild(svg('line', { x1: sol, x2: W - 4, y1: y, y2: y, class: p ? 'g-izgara' : 'g-eksen' }));
      k.appendChild(svg('text', { x: sol - 6, y: y + 4, 'text-anchor': 'end', class: 'g-yazi' }, eksen(mx * p / 1.08)));
    });
    var adim = n > 12 ? Math.ceil(n / 8) : (n > 7 ? 2 : 1);
    var cg = Math.max(4, Math.min(gen * 0.62, 44));
    (o.cubuk || []).forEach(function (v, i) {
      if (!ok(v)) { if (o.bosCizgi === false) return; k.appendChild(svg('line', { x1: X(i) - cg / 2, x2: X(i) + cg / 2, y1: ust + yy - 1, y2: ust + yy - 1, class: 'g-bos' })); return; }
      k.appendChild(svg('rect', { x: X(i) - cg / 2, y: Y(v), width: cg, height: Math.max(ust + yy - Y(v), 1), rx: Math.min(4, cg / 2), class: 'ges-cubuk' + (o.kismi && o.kismi[i] ? ' kismi' : '') }));
    });
    function cizgi(d, sinif, nokta) {
      if (!d) return; var yol = '', on = false;
      d.forEach(function (v, i) { if (!ok(v)) { on = false; return; } yol += (on ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); on = true; });
      if (yol) k.appendChild(svg('path', { d: yol, class: sinif }));
      if (nokta && n <= 24) d.forEach(function (v, i) { if (ok(v)) k.appendChild(svg('circle', { cx: X(i), cy: Y(v), r: 3, class: 'ges-nokta' })); });
    }
    cizgi(o.cizgi2, 'ges-gecen', false);
    cizgi(o.cizgi, 'ges-beklenen', true);
    o.etiketler.forEach(function (e, i) {
      if (i % adim === 0 || i === n - 1) k.appendChild(svg('text', { x: X(i), y: H - 7, 'text-anchor': 'middle', class: 'g-yazi' }, e));
      var hit = svg('rect', { x: sol + gen * i, y: ust, width: gen, height: yy + alt, fill: 'transparent', class: 'g-hit', tabindex: '0' });
      var satirlar = [e];
      if (o.ipucuEk && o.ipucuEk[i]) satirlar.push(o.ipucuEk[i]);
      if (o.isaret && o.isaret[i]) {   
        var tip = o.isaret[i], ar = tip === 'yok' ? t('veri yok', 'no data') : t('eksik veri', 'incomplete data');
        k.appendChild(svg('text', { x: X(i), y: ok(o.cubuk && o.cubuk[i]) ? Y(o.cubuk[i]) - 4 : ust + yy - 4, 'text-anchor': 'middle', class: 'g-yazi', role: 'img', 'aria-label': e + ': ' + ar }, tip === 'yok' ? '∅' : 'ⓘ'));
      }
      (o.ipucu || []).forEach(function (ip) { var v = ip.d[i]; if (ok(v)) satirlar.push(ip.ad + ': ' + (o.mwh ? sayi(v / 1000, 1) + ' MWh' : sayi(v) + ' kWh')); });
      hit.appendChild(svg('title', null, satirlar.join(' · ')));
      k.appendChild(hit);
    });
    return k;
  }

   
  function egriGrafik(noktalar) {
    var W = 640, H = 200, sol = 46, alt = 24, ust = 12, yy = H - alt - ust;
    var d = noktalar.filter(function (p) { return Array.isArray(p) && ok(p[0]) && ok(p[1]); });
    if (d.length < 2) return null;
    var mx = Math.max.apply(null, d.map(function (p) { return p[1]; }).concat([1])) * 1.08, x0 = Math.min(d[0][0], 6), x1 = Math.max(d[d.length - 1][0], 20);
    var X = function (s) { return sol + (W - sol - 8) * (s - x0) / Math.max(x1 - x0, 1); }, Y = function (v) { return ust + yy * (1 - v / mx); };
    var k = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'grafik ges-kombi', role: 'img', 'aria-label': t('Gün eğrisi', 'Day curve') });
    [0, 0.5, 1].forEach(function (p) {
      var y = ust + yy * (1 - p);
      k.appendChild(svg('line', { x1: sol, x2: W - 4, y1: y, y2: y, class: p ? 'g-izgara' : 'g-eksen' }));
      k.appendChild(svg('text', { x: sol - 6, y: y + 4, 'text-anchor': 'end', class: 'g-yazi' }, G.kisa(mx * p / 1.08)));
    });
    var yol = d.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('');
    k.appendChild(svg('path', { d: yol + 'L' + X(d[d.length - 1][0]).toFixed(1) + ' ' + (ust + yy) + 'L' + X(d[0][0]).toFixed(1) + ' ' + (ust + yy) + 'Z', class: 'ges-bant' }));
    k.appendChild(svg('path', { d: yol, class: 'ges-beklenen' }));
    for (var s = Math.ceil(x0); s <= x1; s += 2) k.appendChild(svg('text', { x: X(s), y: H - 7, 'text-anchor': 'middle', class: 'g-yazi' }, String(s) + ':00'));
    return k;
  }

  MM.moduller.ges = function (kok) {
    var yuk = null, hata = null, canli = true, sekme = 'ozet';
    kok.appendChild(G.sayfaBasi({ baslik: 'GES', alt: 'Güneş enerji santrali' }));
    var ust = h('div'), govde = h('div', { 'aria-live': 'polite' });
    kok.appendChild(ust); kok.appendChild(govde);

    function sutun(ad, k, ciz, sag) { return { ad: ad, k: k, tur: sag === false ? 'metin' : 'sayi', ciz: ciz, sag: sag !== false }; }
    function blok(n) { return h('div', { sinif: 'ges-blok' }, [n]); }
    function bosKart(baslik, metin) { return blok(G.bos({ baslik: baslik, metin: metin })); }
     
    function bagla(baslik, ad) {   
      if (yuk && ad && yuk.__hatalar && yuk.__hatalar[ad]) return bosKart(t('Görünüm şu an açılamadı', 'This view could not be opened right now'), t('Lütfen sayfayı yenileyin', 'Please refresh the page'));
      return blok(G.kart({ baslik: baslik, govde: h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') }) }));
    }
    function durumSinif(oran) { return oran == null ? 'yok' : (oran >= 95 ? 'iyi' : (oran >= 85 ? 'uyari' : 'kritik')); }
    function sonDolu(a, alan) { for (var i = a.length - 1; i >= 0; i--) if (a[i] && ok(a[i][alan])) return a[i]; return null; }
     
    function kazancSon(a) { var s = sonDolu(dizi(a), 'gelir_tl'); return s ? { tl: s.gelir_tl, ay: ayEt(s.ay) } : null; }
    function veriSaatiNot(v) {
      return v && v.veri_saati ? h('p', { sinif: 'ges-not', metin: t('Veri saati', 'Data time') + ' ' + tarihEt(v.veri_saati) }) : null;
    }
     
    function anlikEskiIsaret(v) {
      var dk = v && v.veri_saati ? MM.yasDk(v.veri_saati) : null;
      if (dk != null && dk < 0) return h('p', { sinif: 'ges-eski', role: 'status', metin: '⚠ ' + t('Güncel değil', 'Not current') + ' · ' + t('veri saati ileri tarihli', 'data time is in the future') });
      if (dk != null && dk >= 0 && dk <= 60) return null;   
      return h('p', { sinif: 'ges-eski', role: 'status', metin: '⚠ ' + t('Güncel değil', 'Not current') + (dk != null ? ' · ' + t('veri ', 'data is ') + (dk >= 120 ? Math.round(dk / 60) + t(' sa önce', ' h old') : Math.round(dk) + t(' dk önce', ' min old')) : ' · ' + t('veri saati yok', 'no data time')) });
    }
    function aylikGrafik(a, gecen) {
      var g = a.filter(function (x) { return ok(x.uretim_kwh) || ok(x.beklenen_kwh); });
      if (!g.length) return h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') });
      var gy = gecen ? g.map(function (x) {
        var p = String(x.ay || '').split('-'); if (p.length < 2) return null;
        var an = (parseInt(p[0], 10) - 1) + '-' + p[1], b = gecen.filter(function (z) { return z && z.ay === an; })[0]; return b ? b.uretim_kwh : null;
      }) : null;
      var gyVar = gy && gy.some(ok);
      return h('div', null, [
        lejant([[t('Gerçekleşen', 'Actual'), ''], [t('Beklenen', 'Expected'), 'cizgi']].concat(gyVar ? [[t('Geçen yıl', 'Last year'), 'kesik']] : [])),
        kombi({ ad: t('Aylık üretim ve beklenti', 'Monthly production and expectation'), mwh: true, eksenFn: function (v) { return G.say(v / 1000, 0); }, etiketler: g.map(function (x) { return ayEt(x.ay); }), cubuk: g.map(function (x) { return x.uretim_kwh; }), cizgi: g.map(function (x) { return x.beklenen_kwh; }),
          cizgi2: gyVar ? gy : null, kismi: g.map(function (x) { return x.kismi_ay === true; }),
          ipucu: [{ ad: t('Gerçekleşen', 'Actual'), d: g.map(function (x) { return x.uretim_kwh; }) }, { ad: t('Beklenen', 'Expected'), d: g.map(function (x) { return x.beklenen_kwh; }) }].concat(gyVar ? [{ ad: t('Geçen yıl', 'Last year'), d: gy }] : []) })]);
    }
     
    function araziAyAd(s) {   
      var AY_TAM_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
        AY_TAM_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      var ix = s && s.donem ? parseInt(String(s.donem).slice(5, 7), 10) - 1 : -1;
      return ix >= 0 && ix < 12 ? (en() ? AY_TAM_EN : AY_TAM_TR)[ix] : null;
    }
    function araziAylarFarkli(sl) {
      var ay = sl.map(araziAyAd).filter(function (a) { return a; });
      return ay.some(function (a) { return a !== ay[0]; });
    }
    function araziAlt(sl) {
      var d = sl.map(araziAyAd).filter(function (a) { return a; });
      var kismi = sl.some(function (s) { return s.kismi === true; }) ? ' (' + t('kısmi', 'partial') + ')' : '';
      if (!d.length) return 'GES-1 · GES-2 · GES-3';
      var ay = araziAylarFarkli(sl) ? t('aylar farklı', 'months differ') : d[0];
      return ay + ' · ' + t('dolu günler', 'filled days') + kismi + ' · ' + t('gün başı ortalama kWh', 'average kWh per day');
    }
     
    function gunSon(gn) { var g = dizi(gn && gn.gunler).filter(function (x) { return x && x.tarih && ok(x.uretim_kwh); }); return g.length ? g[g.length - 1] : null; }
    function gunlukGrafik(gn) {
      var kayit = {}, son = gunSon(gn);
      dizi(gn.gunler).forEach(function (x) { if (x && x.tarih) kayit[String(x.tarih).slice(0, 10)] = x; });
      if (!son) return h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') });
      var b = new Date(String(son.tarih).slice(0, 10) + 'T12:00:00Z'), gun = [], i, d, k;
      for (i = 29; i >= 0; i--) {
        d = new Date(b.getTime() - i * 864e5); k = d.toISOString().slice(0, 10);
        gun.push({ tarih: k, x: kayit[k] || null });
      }
      var kayitli = gun.some(function (g) { return g.x && ok(g.x.uretim_kwh); }), eksikVar = gun.some(function (g) { return g.x && g.x.eksik === true; });
      var ilk = -1, sonI = -1;
      gun.forEach(function (g, j) { if (g.x && ok(g.x.uretim_kwh)) { if (ilk < 0) ilk = j; sonI = j; } });
      var yokVar = gun.some(function (g, j) { return !g.x && j >= ilk && j <= sonI; });
      var ad = t('Günlük üretim', 'Daily production');
      return h('div', null, [
        lejant([[t('Gerçekleşen', 'Actual'), ''], [t('Beklenen', 'Expected'), 'cizgi']].concat(eksikVar ? [['ⓘ ' + t('eksik veri', 'incomplete data'), 'bant']] : []).concat(yokVar ? [['∅ ' + t('veri yok', 'no data'), 'bant']] : [])),
        veriSaatiNot(gn),
        kayitli ? kombi({ ad: ad, eksenFn: G.kisa,
          etiketler: gun.map(function (g) { return g.tarih.slice(8, 10) + '.' + g.tarih.slice(5, 7); }),
          cubuk: gun.map(function (g) { return g.x && ok(g.x.uretim_kwh) ? g.x.uretim_kwh : null; }),
          cizgi: gun.map(function (g) { return g.x && ok(g.x.beklenen_kwh) ? g.x.beklenen_kwh : null; }),
          kismi: gun.map(function (g) { return !!(g.x && g.x.eksik === true); }),
          bosCizgi: false,
          isaret: gun.map(function (g, i) { return g.x && g.x.eksik === true ? 'eksik' : (!g.x && i >= ilk && i <= sonI ? 'yok' : null); }),
          ipucuEk: gun.map(function (g, i) { return g.x && g.x.eksik === true ? t('eksik veri', 'incomplete data') : (!g.x && i >= ilk && i <= sonI ? t('veri yok', 'no data') : null); }),
          ipucu: [{ ad: t('Gerçekleşen', 'Actual'), d: gun.map(function (g) { return g.x ? g.x.uretim_kwh : null; }) }, { ad: t('Beklenen', 'Expected'), d: gun.map(function (g) { return g.x ? g.x.beklenen_kwh : null; }) }] })
          : h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') })]);
    }
     
    function dunSatir(gn) {
      var son = gunSon(gn); if (!son) return null;
      var dn = new Date(Date.now() - 864e5), dunStr = dn.getFullYear() + '-' + ('0' + (dn.getMonth() + 1)).slice(-2) + '-' + ('0' + dn.getDate()).slice(-2);
      var etiket = String(son.tarih).slice(0, 10) === dunStr ? t('Dün', 'Yesterday') : t('Son kayıtlı gün', 'Latest recorded day') + ' ' + tarihEt(son.tarih);
      var oran = ok(son.beklenen_kwh) && son.beklenen_kwh ? son.uretim_kwh / son.beklenen_kwh * 100 : null;
      var deger = sayi(son.uretim_kwh, 0) + ' kWh' + (ok(oran) ? ' (' + t('beklenenin %' + sayi(oran, 0), 'of expected ' + sayi(oran, 0) + '%') + ')' : '');
      var s = satir(etiket, deger, false);
      if (son.eksik === true) s.lastChild.appendChild(h('span', { sinif: 'ges-not', role: 'img', 'aria-label': t('eksik veri', 'incomplete data'), metin: ' ⓘ ' + t('eksik veri', 'incomplete data') }));
      return blok(h('div', null, [s, veriSaatiNot(gn)]));
    }
     
    function kalanLimit() {
      var a = (yuk.ozet || {}).limit || null, b = (yuk.fatura || {}).limit || null, v = [];
      [a, b].forEach(function (l) { if (l) v.push(l); });
      if (!v.length) return { durum: 'yok' };
      if (v.some(function (l) { return l.celiskili === true; }) || v.some(function (l) { return !ok(l.kalan_kwh); })) return { durum: 'dogrulaniyor', limit: v[0] };
      if (v.length === 2 && Math.abs(v[0].kalan_kwh - v[1].kalan_kwh) > 1) return { durum: 'dogrulaniyor', limit: v[0] };
      return { durum: 'tamam', kalan: v[0].kalan_kwh, limit: v[0] };
    }

     
    function ozet() {
      var v = yuk.ozet;
      if (!v) return bagla(t('Özet', 'Summary'), 'ozet');   
      var kok2 = h('div'), aylik = dizi(v.aylik), oran = v.gerceklesen_beklenen_yuzde, ar = yuk.ariza;
      if (v.ornek === true) kok2.appendChild(h('p', { sinif: 'ges-not', metin: 'ÖRNEK VERİ' }));
      var durum = { yesil: 'iyi', sari: 'uyari', kirmizi: 'kritik' }[v.durum] || durumSinif(oran);
      var acik = ar && Array.isArray(ar.acik) ? dizi(ar.acik).filter(function (x) { return x && !x.bitis; }).length : null;
      var dc = window.MM_LOC === 'en-GB' ? null : v.durum_cumle;
      var cumle = dc || (ok(oran)
        ? t('Bu yıl gerçekleşen üretim beklenenin %' + sayi(oran, 1) + ' düzeyinde', 'Production this year is at ' + sayi(oran, 1) + '% of expected')
        : t('Beklenen üretim karşılaştırması hazırlanıyor', 'Expected-production comparison is being prepared'));
      if (!dc && acik != null) cumle += acik ? t(' · ' + acik + ' açık arıza', ' · ' + acik + ' open fault(s)') : t(' · açık arıza yok', ' · no open faults');
      kok2.appendChild(h('div', { sinif: 'ges-serit d-' + durum, role: 'status' }, [h('i', { 'aria-hidden': 'true' }), h('strong', { metin: cumle })]));
      var son = sonDolu(aylik, 'uretim_kwh'), sonOran = son && ok(son.beklenen_kwh) && son.beklenen_kwh ? son.uretim_kwh / son.beklenen_kwh * 100 : null;
      var yilU = ok(v.yil_uretim_mwh) ? v.yil_uretim_mwh : v.uretim_mwh, yilB = ok(v.yil_beklenen_mwh) ? v.yil_beklenen_mwh : v.beklenen_mwh;
      var yilOran = ok(yilU) && ok(yilB) && yilB ? yilU / yilB * 100 : null;
      var ks = kazancSon((yuk.fatura || {}).aylar);
      var tl = ks ? ks.tl : (ok(v.bu_ay_tasarruf_tl) ? v.bu_ay_tasarruf_tl : (function () { var f = sonDolu(dizi((yuk.fatura || {}).aylar), 'tasarruf_tl'); return f ? f.tasarruf_tl : null; })());
      var kul = ok(v.kullanilabilirlik_yuzde) ? v.kullanilabilirlik_yuzde : (ar && dizi(ar.aylik_kullanilabilirlik).length ? dizi(ar.aylik_kullanilabilirlik).slice(-1)[0].yuzde : null);
      kok2.appendChild(G.ozetSerit([
        { baslik: son ? t('Son ay üretimi', 'Last month production') : t('Ay üretimi', 'Month production'), deger: son ? sayi(son.uretim_kwh / 1000, 1) : '—', birim: son ? 'MWh' : '', ikon: 'cubuk', durum: son ? durumSinif(sonOran) : null,
          alt: son ? ayEt(son.ay) + (ok(sonOran) ? ' · ' + t('beklenenin %' + sayi(sonOran, 0), 'of expected ' + sayi(sonOran, 0) + '%') : '') : null },
        { baslik: t('Bu yılın üretimi', 'Production this year'), deger: sayi(yilU, 1), birim: ok(yilU) ? 'MWh' : '', ikon: 'saat', durum: ok(yilOran) ? durumSinif(yilOran) : null,
          alt: ok(yilOran) ? t('beklenenin %' + sayi(yilOran, 1), 'of expected ' + sayi(yilOran, 1) + '%') : null },
        { baslik: t('Son ay GES geliri', 'Latest month plant income'), deger: ok(tl) ? sayi(tl, 0) : '—', birim: ok(tl) ? 'TL' : '', ikon: 'para', alt: ok(tl) ? (ks ? ks.ay : null) : t('bağlanıyor', 'connecting') },
        (function () { var fy = yuk.fatura || {}, c = fy.uretim_degeri_toplam_tl; return { baslik: t('Bu yılın cirosu', 'Revenue this year'), deger: mn(c, 2), birim: ok(c) ? t('mn TL', 'm TRY') : '', ikon: 'para', alt: ok(c) ? [t('Tahmin', 'Estimate'), kapsamEt(fy.uretim_degeri_kapsam)].filter(Boolean).join(' · ') : t('bağlanıyor', 'connecting') }; })(),
        { baslik: t('Kullanılabilirlik', 'Availability'), deger: ok(kul) ? sayi(kul, 1) : '—', birim: ok(kul) ? '%' : '', ikon: 'tik', durum: ok(kul) ? durumSinif(kul) : null, alt: ok(kul) ? null : t('bağlanıyor', 'connecting') }
      ], { en: 5 }));
      var dun = dunSatir(yuk.gunluk);
      if (dun) kok2.appendChild(dun);
      else kok2.appendChild(bagla(t('Dün', 'Yesterday'), 'gunluk'));
      var an = yuk.anlik;
      var ikili = h('div', { sinif: 'ges-ikili' });
      if (an && (ok(an.guc_kw) || ok(an.bugun_kwh))) {
        ikili.appendChild(h('div', { sinif: 'ges-an' }, [blok(G.kart({ baslik: t('Şu an', 'Right now'), govde: h('div', null, [
          satir(t('Anlık güç', 'Power now'), ok(an.guc_kw) ? sayi(an.guc_kw, 0) + ' kW' : '—', !ok(an.guc_kw)),
          satir(t('Bugün üretilen', 'Produced today'), ok(an.bugun_kwh) ? sayi(an.bugun_kwh, 0) + ' kWh' : '—', !ok(an.bugun_kwh)), veriSaatiNot(an), anlikEskiIsaret(an)]) }))]));
      } else ikili.appendChild(h('div', { sinif: 'ges-an' }, [bagla(t('Şu an', 'Right now'), 'anlik')]));
      var g12 = blok(G.kart({ baslik: t('Son 12 ay', 'Last 12 months'), alt: t('MWh · çubuk gerçekleşen, çizgi beklenen', 'MWh · bars actual, line expected'), govde: aylikGrafik(aylik.slice(-12), v.gecen_yil) }));
      if (window.matchMedia && window.matchMedia('(max-width: 599px)').matches) g12 = G.acilir(t('Son 12 ay', 'Last 12 months'), g12, { say: t('MWh', 'MWh') });
      ikili.appendChild(h('div', { sinif: 'ges-grafik' }, [g12]));
      kok2.appendChild(ikili);
      return kok2;
    }

     
    function uretim() {
      var v = yuk.operasyon;
      if (!v) return bagla(t('Aylık üretim', 'Monthly production'), 'operasyon');
      var kok2 = h('div'), a = dizi(v.aylik), gecen = (yuk.ozet || {}).gecen_yil;
      kok2.appendChild(blok(G.kart({ baslik: t('Aylık üretim', 'Monthly production'), alt: t('MWh · çubuk gerçekleşen, çizgi beklenen', 'MWh · bars actual, line expected'), govde: aylikGrafik(a, gecen),
        tablo: { kolonlar: [t('Ay', 'Month'), t('Gerçekleşen (kWh)', 'Actual (kWh)'), t('Beklenen (kWh)', 'Expected (kWh)')], satirlar: a.map(function (x) { return [ayEt(x.ay), sayi(x.uretim_kwh), sayi(x.beklenen_kwh)]; }) } })));
      var verim = a.map(function (x) { return { e: ayEt(x.ay), d: x.ozgul_verim_kwh_kwp, ipucu: [ayEt(x.ay) + ': ' + (ok(x.ozgul_verim_kwh_kwp) ? sayi(x.ozgul_verim_kwh_kwp, 1) + ' kWh/kWp' : '—'), ''] }; });
      kok2.appendChild(blok(G.kart({ baslik: t('Özgül verim', 'Specific yield'), alt: 'kWh/kWp', govde: verim.some(function (x) { return ok(x.d); })
        ? G.cubuk(verim, { ad: t('Özgül verim', 'Specific yield') }) : h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') }) })));
      kok2.appendChild(blok(G.kart({ baslik: t('Aylık göstergeler', 'Monthly indicators'), govde: G.tablo({ sayfa: 12, kolonlar: [
        sutun(t('Ay', 'Month'), 'ay', function (r) { return ayEt(r.ay) + (r.kismi_ay ? ' *' : ''); }, false),
        sutun(t('Gerçekleşen / beklenen (%)', 'Actual / expected (%)'), 'gerceklesen_beklenen_yuzde', function (r) { return sayi(r.gerceklesen_beklenen_yuzde, 1); }),
        sutun(t('Özgül verim (kWh/kWp)', 'Specific yield (kWh/kWp)'), 'ozgul_verim_kwh_kwp', function (r) { return sayi(r.ozgul_verim_kwh_kwp, 1); }),
        sutun(t('Kapasite faktörü (%)', 'Capacity factor (%)'), 'kapasite_faktoru_yuzde', function (r) { return sayi(r.kapasite_faktoru_yuzde, 1); })], satirlar: a }) })));
      var sl = dizi(v.santraller).filter(function (s) { return ok(s.uretim_kwh); }),
        gunBasi = function (s) { return ok(s.dolu_gun) && s.dolu_gun > 0 ? s.uretim_kwh / s.dolu_gun : null; },   
        mx = Math.max.apply(null, sl.map(gunBasi).filter(ok).concat([1])), aylarFarkli = araziAylarFarkli(sl);
      kok2.appendChild(sl.length ? blok(G.kart({ baslik: t('Araziler', 'Sites'), alt: araziAlt(sl), govde: h('div', null, sl.map(function (s) {
        var gb = gunBasi(s), ay = aylarFarkli ? araziAyAd(s) : null;
        var donem = t('Dönem toplamı ', 'Period total ') + sayi(s.uretim_kwh) + ' kWh';
        return h('div', null, [h('div', { sinif: 'ges-cubuk-satir', title: donem }, [h('span', { metin: s.ad + (ay ? ' · ' + ay : '') }),
          h('div', { sinif: 'ges-iz' }, [h('div', { style: 'width:' + (gb == null ? 0 : Math.max(2, gb / mx * 100)).toFixed(1) + '%' })]),
          h('strong', { metin: gb == null ? '—' : sayi(gb, 0) + ' kWh' + t('/gün', '/day') + (ok(s.dolu_gun) ? ' · ' + s.dolu_gun + t(' gün', ' d') : '') })]),
          h('p', { sinif: 'ges-not', metin: donem })]);
      })) })) : bagla(t('Araziler', 'Sites'), 'operasyon'));
      var gn = yuk.gunluk;
      if (!gn) { kok2.appendChild(bagla(t('Son 30 gün', 'Last 30 days'), 'gunluk')); return kok2; }
      var egri = gn.egri && dizi(gn.egri.noktalar).length ? egriGrafik(gn.egri.noktalar) : null;
      kok2.appendChild(blok(G.kart({ baslik: t('Son 30 gün', 'Last 30 days'), alt: 'kWh', govde: gunlukGrafik(gn) })));
      if (egri) kok2.appendChild(blok(G.kart({ baslik: t('Gün eğrisi', 'Day curve'), alt: 'kW · ' + tarihEt(gn.egri.tarih), govde: egri })));
      return kok2;
    }

     
    function kayiplar() {
      var v = yuk.kayip;
      if (!v || !ok(v.beklenen_kwh) || !v.beklenen_kwh) return bagla(t('Beklenenden gerçeğe', 'Expected to actual'), 'kayip');
      var kok2 = h('div'), bk = v.beklenen_kwh, cum = bk, satirlar = [];
      function cubukSatir(ad, sol, gen, deger, sinif) {
        return h('div', { sinif: 'ges-sel' }, [h('span', { sinif: 'ges-sel-ad', metin: ad }), h('div', { sinif: 'ges-iz' }, [h('div', { sinif: sinif || '', style: 'margin-left:' + Math.max(0, sol * 100).toFixed(2) + '%;width:' + Math.max(0.8, gen * 100).toFixed(2) + '%' })]), h('strong', { sinif: sinif === 'yok' ? 'yok' : '', metin: deger })]);
      }
      satirlar.push(cubukSatir(t('Beklenen', 'Expected'), 0, 1, sayi(bk) + ' kWh', 'beklenen'));
      dizi(v.kalemler).forEach(function (k) {
        if (k.olculuyor && ok(k.kwh)) {
          cum -= k.kwh;
          satirlar.push(cubukSatir(k.ad, Math.max(cum, 0) / bk, k.kwh / bk, '−' + sayi(k.kwh) + ' kWh' + (ok(k.tl) ? ' · ' + sayi(k.tl) + ' TL' : ''), 'kayip'));
        } else satirlar.push(cubukSatir(k.ad, 0, 1, t('ölçülmüyor', 'not measured'), 'yok'));
      });
      satirlar.push(cubukSatir(t('Gerçekleşen', 'Actual'), 0, ok(v.gerceklesen_kwh) ? v.gerceklesen_kwh / bk : 0, ok(v.gerceklesen_kwh) ? sayi(v.gerceklesen_kwh) + ' kWh' : '—', ok(v.gerceklesen_kwh) ? 'gercek' : 'yok'));
      kok2.appendChild(blok(G.kart({ baslik: t('Beklenenden gerçeğe', 'Expected to actual'), alt: (v.ay ? ayEt(v.ay) + ' · ' : '') + 'kWh', govde: h('div', { sinif: 'ges-selale' }, satirlar) })));
      var tpl = dizi(v.kalemler).reduce(function (s, k) { return s + (k.olculuyor && ok(k.tl) ? k.tl : 0); }, 0);
      if (tpl) kok2.appendChild(blok(G.kart({ baslik: t('Ölçülen kayıpların değeri', 'Value of measured losses'), govde: satir(t('Toplam', 'Total'), sayi(tpl) + ' TL', false) })));
      return kok2;
    }

     
    function ariza() {
      var v = yuk.ariza;
      if (!v) return h('div', null, [bagla(t('Açık arızalar', 'Open faults'), 'ariza'), bagla(t('Aylık kullanılabilirlik', 'Monthly availability'), 'ariza')]);   
      var kok2 = h('div'), acik = dizi(v.acik).filter(function (x) { return x && !x.bitis; }), tum = dizi(v.acik);
      var son30 = tum.filter(function (x) { var b = Date.parse(x.baslangic); return !isNaN(b) && Date.now() - b <= 30 * 864e5; });
      var kayip30 = son30.reduce(function (s, x) { return s + (ok(x.kayip_kwh) ? x.kayip_kwh : 0); }, 0);
      kok2.appendChild(G.ozetSerit([
        { baslik: t('Açık arıza', 'Open faults'), deger: Array.isArray(v.acik) ? String(acik.length) : '—', ikon: 'uyari', durum: Array.isArray(v.acik) ? (acik.length ? 'kritik' : 'iyi') : null },
        { baslik: t('Son 30 gün', 'Last 30 days'), deger: Array.isArray(v.acik) ? String(son30.length) : '—', birim: Array.isArray(v.acik) ? t('kayıt', 'records') : null, ikon: 'takvim', alt: kayip30 ? t('tahmini kayıp ', 'estimated loss ') + sayi(kayip30) + ' kWh' : null }
      ], { en: 2 }));
      kok2.appendChild(blok(G.kart({ baslik: t('Açık arızalar', 'Open faults'), govde: acik.length ? G.tablo({ sayfa: 10, kolonlar: [
        sutun(t('Başlangıç', 'Start'), 'baslangic', function (r) { return tarihEt(r.baslangic); }, false),
        sutun(t('Yer', 'Location'), 'yer', function (r) { return r.yer || '—'; }, false),
        sutun(t('Açıklama', 'Description'), 'metin', function (r) { return r.metin || '—'; }, false),
        sutun(t('Süre', 'Duration'), 'sure', function (r) { return sureEt(r.baslangic, r.bitis); }, false),
        sutun(t('Kayıp (kWh)', 'Loss (kWh)'), 'kayip_kwh', function (r) { return sayi(r.kayip_kwh); })], satirlar: acik })
        : h('p', { sinif: 'ges-bagla', metin: t('Açık arıza kaydı yok', 'No open fault records') }) })));
      var ku = dizi(v.aylik_kullanilabilirlik).map(function (x) { return { e: ayEt(x.ay), d: x.yuzde, ipucu: [ayEt(x.ay) + ': ' + (ok(x.yuzde) ? sayi(x.yuzde, 1) + ' %' : '—'), ''] }; });
      kok2.appendChild(ku.some(function (x) { return ok(x.d); }) ? blok(G.kart({ baslik: t('Aylık kullanılabilirlik', 'Monthly availability'), alt: '%', govde: G.cubuk(ku, { ad: t('Aylık kullanılabilirlik', 'Monthly availability') }) })) : bagla(t('Aylık kullanılabilirlik', 'Monthly availability')));
      return kok2;
    }

     
    function kazanc() {
      var f = yuk.fatura, o = yuk.ozet || {}, fz = yuk.fizibilite || {};
      if (!f) return bagla(t('Kazanç ve fatura', 'Earnings and invoice'), 'fatura');
      var kok2 = h('div'), a = dizi(f.aylar), net = ok(f.gerceklesen_net_fayda_tl) ? f.gerceklesen_net_fayda_tl : o.gerceklesen_net_fayda_tl;
      var ks = kazancSon(a);
      var tl = ks ? ks.tl : (ok(o.bu_ay_tasarruf_tl) ? o.bu_ay_tasarruf_tl : (function () { var s = sonDolu(a, 'tasarruf_tl'); return s ? s.tasarruf_tl : null; })());
      var lim = kalanLimit();
      var netAlt = kapsamEt(f.gerceklesen_net_fayda_kapsam);
      kok2.appendChild(G.ozetSerit([
        { baslik: t('Son ay GES geliri', 'Latest month plant income'), deger: ok(tl) ? sayi(tl, 0) : '—', birim: ok(tl) ? 'TL' : '', ikon: 'para', alt: ok(tl) ? (ks ? ks.ay : null) : t('bağlanıyor', 'connecting') },
        { baslik: t('Gerçekleşen net fayda', 'Realised net benefit'), deger: mn(net, 2), birim: ok(net) ? t('mn TL', 'm TRY') : '', ikon: 'tik', alt: netAlt },
        { baslik: t('Kalan mahsup limiti', 'Remaining offset limit'), deger: lim.durum === 'tamam' ? sayi(lim.kalan, 0) : '—', birim: lim.durum === 'tamam' ? 'kWh' : '', ikon: 'belge', alt: lim.durum === 'tamam' ? null : t('doğrulanıyor', 'being verified') },
        { baslik: t('Önlenen CO₂', 'CO₂ avoided'), deger: sayi(o.co2_ton, 0), birim: ok(o.co2_ton) ? 'ton' : '', ikon: 'harita' },
        { baslik: t('Toplam ciro', 'Total revenue'), deger: mn(f.uretim_degeri_toplam_tl, 2), birim: ok(f.uretim_degeri_toplam_tl) ? t('mn TL', 'm TRY') : '', ikon: 'para', alt: ok(f.uretim_degeri_toplam_tl) ? [t('Tahmin', 'Estimate'), kapsamEt(f.uretim_degeri_kapsam)].filter(Boolean).join(' · ') : null },
        { baslik: t('Faturalanmayan', 'Not yet invoiced'), deger: mn(f.faturalanmayan_tl, 2), birim: ok(f.faturalanmayan_tl) ? t('mn TL', 'm TRY') : '', ikon: 'belge', alt: ok(f.faturalanmayan_tl) ? [t('Tahmin', 'Estimate'), kapsamEt(f.faturalanmayan_kapsam)].filter(Boolean).join(' · ') : null }
      ], { en: 6 }));
      kok2.appendChild(h('p', { sinif: 'ges-not', metin: t('Tablodaki fatura fabrikanın toplam elektrik tüketimini kapsar. Toplam ciro ve üretim değeri tahmindir.', 'The bill in the table covers the whole plant electricity consumption. Total revenue and production value are estimates.') }));
      kok2.appendChild(blok(G.kart({ baslik: t('Aylık mahsup ve fatura', 'Monthly offset and invoice'), govde: a.length ? G.tablo({ sayfa: 12, kolonlar: [
        sutun(t('Ay', 'Month'), 'ay', function (r) { return ayEt(r.ay); }, false),
        sutun(t('Üretim (kWh)', 'Production (kWh)'), 'ges_uretim_kwh', function (r) { return sayi(r.ges_uretim_kwh); }),
        sutun(t('Fabrika çekişi (kWh)', 'Plant draw (kWh)'), 'fabrika_cekis_kwh', function (r) { return sayi(r.fabrika_cekis_kwh); }),
        sutun(t('Mahsup (kWh)', 'Offset (kWh)'), 'mahsup_kwh', function (r) { return sayi(r.mahsup_kwh); }),
        sutun(t('Veriş (kWh)', 'Export (kWh)'), 'veris_kwh', function (r) { return sayi(r.veris_kwh); }),
        sutun(t('Birim fiyat (TL/kWh)', 'Unit price (TRY/kWh)'), 'birim_fiyat_tl_kwh', function (r) { return sayi(r.birim_fiyat_tl_kwh, 3); }),
        sutun(t('Üretim değeri (tahmin, TL)', 'Production value (estimate, TRY)'), 'uretim_degeri_tl', function (r) { return sayi(r.uretim_degeri_tl); }),
        sutun(t('Gelir (TL)', 'Income (TRY)'), 'gelir_tl', function (r) { return sayi(r.gelir_tl); }),
        sutun(t('Elektrik faturası (TL)', 'Electricity bill (TRY)'), 'fatura_tutar_tl', function (r) { return sayi(r.fatura_tutar_tl); }),
        sutun(t('Fatura sonrası (TL)', 'After bill (TRY)'), 'net_kalan_tl', function (r) { return ok(r.net_kalan_tl) ? sayi(Math.abs(r.net_kalan_tl)) + ' ' + (r.net_kalan_tl >= 0 ? t('fazla', 'surplus') : t('ödenecek', 'payable')) : '—'; }),
        sutun(t('GES olmasaydı (TL)', 'Without the plant (TRY)'), 'ges_olmasaydi_tl', function (r) { return sayi(r.ges_olmasaydi_tl); })], satirlar: a })
        : h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') }) })));
       
      var lg = h('div');
      if (lim.durum === 'yok') lg.appendChild(h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') }));
      else {
        var l = lim.limit, kul = ok(l.kullanilan_kwh) ? l.kullanilan_kwh : null, yz = ok(l.limit_kwh) && l.limit_kwh && kul != null ? kul / l.limit_kwh * 100 : null;
        lg.appendChild(satir(t('Yıllık limit', 'Annual limit'), ok(l.limit_kwh) ? sayi(l.limit_kwh, 0) + ' kWh' : '—', !ok(l.limit_kwh)));
        lg.appendChild(satir(t('Kullanılan', 'Used'), kul != null ? sayi(kul, 0) + ' kWh' + (l.kullanim_etiket === 'tahmin' ? ' (' + t('tahmin', 'estimate') + ')' : '') : '—', kul == null));
        if (yz != null) lg.appendChild(h('div', { sinif: 'ges-ilerleme', role: 'img', 'aria-label': t('Limit kullanımı', 'Limit usage') }, [h('div', { sinif: yz > 90 ? 'kritik' : (yz > 75 ? 'uyari' : ''), style: 'width:' + Math.min(100, yz).toFixed(1) + '%' })]));
        lg.appendChild(satir(t('Kalan', 'Remaining'), lim.durum === 'tamam' ? sayi(lim.kalan, 0) + ' kWh' : t('doğrulanıyor', 'being verified'), lim.durum !== 'tamam'));
      }
      kok2.appendChild(blok(G.kart({ baslik: t('Yıllık mahsup limiti', 'Annual offset limit'), govde: lg })));
       
      var gb = h('div'), fin = fz.gercek_finansman_tl, yzd = ok(fin) && fin > 0 && ok(net) ? net / fin * 100 : null;
      if (yzd != null) {
        gb.appendChild(satir(t('Birikmiş net fayda', 'Accumulated net benefit'), mn(net, 2) + t(' mn TL', ' m TRY'), false));
        gb.appendChild(h('div', { sinif: 'ges-ilerleme', role: 'img', 'aria-label': t('Geri ödeme ilerlemesi', 'Payback progress') }, [h('div', { style: 'width:' + Math.min(100, yzd).toFixed(1) + '%' })]));
        gb.appendChild(satir(t('Yatırımın geri dönen payı', 'Share of investment returned'), '% ' + sayi(yzd, 1), false));
      } else gb.appendChild(h('p', { sinif: 'ges-bagla', metin: t('Veri bağlantısı kuruluyor', 'Data connection is being set up') + ' · ' + t('yatırım tutarı', 'investment amount') }));
      if (ok(fz.basit_geri_odeme_yil)) gb.appendChild(satir(t('Basit geri ödeme (tahmin)', 'Simple payback (estimate)'), sayi(fz.basit_geri_odeme_yil, 1) + t(' yıl', ' years'), false));
      kok2.appendChild(blok(G.kart({ baslik: t('Geri ödeme ilerlemesi', 'Payback progress'), govde: gb })));
      var it = dizi(f.itiraz_tutarlar);
      if (ok(f.itiraz_eksik_kwh) || it.length) kok2.appendChild(blok(G.kart({ baslik: t('Faturalanmayan enerji', 'Unbilled energy'), alt: ok(f.itiraz_eksik_kwh) ? sayi(f.itiraz_eksik_kwh, 0) + ' kWh' : null,
        govde: it.length ? G.ilkN(it, function (x) { return satir(ayEt(x.ay) + ' (' + tabanEt(x.taban) + ')', sayi(x.tutar_tl, 0) + ' TL', !ok(x.tutar_tl)); }, { n: 6 }) : h('p', { sinif: 'ges-bagla', metin: '—' }) })));
      return kok2;
    }

    function ciz() {
      ust.textContent = ''; govde.textContent = '';
      if (hata) { govde.appendChild(G.bos({ tur: /^ayar_bekle/.test(hata.kod || '') || hata.kod === 'giris_gerekli' ? 'bekle' : 'hata', baslik: 'GES alınamadı', metin: hata.message, eylem: { ad: 'Yeniden dene', fn: yenile } })); return; }
      if (!yuk) { govde.appendChild(G.iskelet('kart', 4)); return; }
      var o = yuk.ozet, saat = o && o.veri_saati, dk = saat ? MM.yasDk(saat) : null;
      if (saat) ust.appendChild(G.tazelik(saat, dk == null || dk < 0 || dk > ESKI_DK ? 'eski' : 'taze'));
      var sek = [['ozet', t('Özet', 'Summary')], ['uretim', t('Üretim', 'Production')], ['kayip', t('Kayıplar', 'Losses')], ['ariza', t('Arıza ve Duruş', 'Faults and downtime')], ['kazanc', t('Kazanç ve Fatura', 'Earnings and invoice')]];
      ust.appendChild(G.segment(sek, sekme, function (id) { sekme = id; ciz(); }, { ad: 'GES görünümleri' }));
      var f = { ozet: ozet, uretim: uretim, kayip: kayiplar, ariza: ariza, kazanc: kazanc }[sekme];
      try { govde.appendChild(f()); } catch (e) { govde.appendChild(bosKart(t('Görünüm şu an açılamadı', 'This view could not be opened right now'), t('Lütfen sayfayı yenileyin', 'Please refresh the page'))); }
    }
    function yenile() {
      hata = null; yuk = null; ciz();
      var sonuc = { __hatalar: {} }, ilkHata = null;
      Promise.all(DOSYALAR.map(function (d) {
        return window.MMVeri.oku('ges', d).then(function (r) { sonuc[d] = r.veri; }, function (e) { sonuc[d] = null; if (!(e && e.kod === 'bulunamadi')) { sonuc.__hatalar[d] = e || true; if (d === 'ozet') ilkHata = e; } });
      })).then(function () { if (sonuc.ozet == null && ilkHata) { hata = ilkHata; yuk = null; } else { yuk = sonuc; hata = null; } })
        .catch(function (e) { hata = e; }).then(function () { if (canli) ciz(); });
    }
    yenile();
    return function () { canli = false; };
  };
})();
