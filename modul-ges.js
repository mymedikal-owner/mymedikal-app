



(function () {
  'use strict';
  var MM = window.MM, h = MM.h, G = MM.gr, NS = 'http://www.w3.org/2000/svg', ESKI_DK = 14 * 24 * 60;
  var YOK = 'kaynak bağlı değil', BEKLE = 'görünüm hazır değil';
  var AY_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  var AY_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DOSYALAR = ['ozet', 'operasyon', 'fatura', 'tahmin', 'fizibilite'];

  function en() { return window.MM_LOC === 'en-GB'; }
  function ayEt(ay) {   
    var p = String(ay || '').split('-'); if (p.length < 2) return '—';
    return (en() ? AY_EN : AY_TR)[Math.max(0, Math.min(11, parseInt(p[1], 10) - 1))] + ' ' + String(p[0]).slice(2);
  }
  function tabanEt(t) {   
    if (!t) return en() ? 'view pending' : BEKLE;
    if (!en()) return t;
    return { 'KDV hariç': 'excl. VAT', 'yaklaşık': 'approx.' }[t] || t;
  }
  function sayi(n, o) { return n == null || !isFinite(n) ? '—' : G.say(n, o); }
  function mn(n, o) { return n == null || !isFinite(n) ? '—' : G.say(n / 1e6, o == null ? 2 : o); }   
  function yuz(n, o) { return n == null || !isFinite(n) ? '—' : G.say(n, o == null ? 1 : o) + ' %'; }
  function yilTR(n) { return n == null || !isFinite(n) ? '—' : G.say(n, 1); }
  function svg(t, a, metin) {
    var e = document.createElementNS(NS, t);
    if (a) Object.keys(a).forEach(function (k) { if (a[k] != null) e.setAttribute(k, a[k]); });
    if (metin != null) e.textContent = metin;
    return e;
  }
  function satir(etiket, deger, yok) {
    return h('div', { sinif: 'ges-satir' }, [h('span', { metin: etiket }), h('strong', { sinif: yok ? 'yok' : '', metin: deger })]);
  }
  function yokSatir(etiket) { return satir(etiket, YOK, true); }
  function lejant(ogeler) {
    return h('div', { sinif: 'ges-lejant', role: 'list' }, ogeler.map(function (o) { return h('span', { role: 'listitem' }, [h('i', { sinif: o[1], 'aria-hidden': 'true' }), h('span', { metin: o[0] })]); }));
  }

   
  function kombi(o) {
    var W = 640, H = o.yukseklik || 230, sol = 46, alt = 26, ust = 12, n = o.etiketler.length, yy = H - alt - ust, gen = (W - sol - 8) / Math.max(n, 1);
    var tum = [].concat(o.cubuk || [], o.cizgi || [], o.cizgi2 || [], o.bantAlt || [], o.bantUst || []).filter(function (v) { return v != null && isFinite(v); });
    var mx = Math.max.apply(null, tum.concat([1])) * 1.08;
    var X = function (i) { return sol + gen * i + gen / 2; }, Y = function (v) { return ust + yy * (1 - v / mx); };
    var k = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'grafik ges-kombi', role: 'img', 'aria-label': o.ad });
    [0, 0.5, 1].forEach(function (p) {
      var y = ust + yy * (1 - p);
      k.appendChild(svg('line', { x1: sol, x2: W - 4, y1: y, y2: y, class: p ? 'g-izgara' : 'g-eksen' }));
      k.appendChild(svg('text', { x: sol - 6, y: y + 4, 'text-anchor': 'end', class: 'g-yazi' }, mn(mx * p / 1.08, 2)));
    });
    var adim = n > 12 ? 3 : (n > 7 ? 2 : 1);
    if (o.bantAlt && o.bantUst) {
      var ustYol = '', altYol = '', basladi = false;
      for (var i = 0; i < n; i++) if (o.bantUst[i] != null && o.bantAlt[i] != null) { ustYol += (basladi ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(o.bantUst[i]).toFixed(1); basladi = true; }
      for (var j = n - 1; j >= 0; j--) if (o.bantUst[j] != null && o.bantAlt[j] != null) altYol += 'L' + X(j).toFixed(1) + ' ' + Y(o.bantAlt[j]).toFixed(1);
      if (basladi) k.appendChild(svg('path', { d: ustYol + altYol + 'Z', class: 'ges-bant' }));
    }
    var cg = Math.max(6, Math.min(gen * 0.62, 44));
    (o.cubuk || []).forEach(function (v, i) {
      if (v == null) { k.appendChild(svg('line', { x1: X(i) - cg / 2, x2: X(i) + cg / 2, y1: ust + yy - 1, y2: ust + yy - 1, class: 'g-bos' })); return; }
      k.appendChild(svg('rect', { x: X(i) - cg / 2, y: Y(v), width: cg, height: Math.max(ust + yy - Y(v), 1), rx: Math.min(4, cg / 2), class: 'ges-cubuk' + (o.kismi && o.kismi[i] ? ' kismi' : '') }));
    });
    function cizgi(d, sinif, nokta) {
      if (!d) return; var yol = '', on = false;
      d.forEach(function (v, i) { if (v == null) { on = false; return; } yol += (on ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); on = true; });
      if (yol) k.appendChild(svg('path', { d: yol, class: sinif }));
      if (nokta) d.forEach(function (v, i) { if (v != null) k.appendChild(svg('circle', { cx: X(i), cy: Y(v), r: 3, class: 'ges-nokta' })); });
    }
    cizgi(o.cizgi2, 'ges-pvgis', false);
    cizgi(o.cizgi, o.tahminCizgi ? 'ges-tahmin' : 'ges-beklenen', !o.tahminCizgi);
    o.etiketler.forEach(function (e, i) {
      if (i % adim === 0 || i === n - 1) k.appendChild(svg('text', { x: X(i), y: H - 7, 'text-anchor': 'middle', class: 'g-yazi' }, e));
      var hit = svg('rect', { x: sol + gen * i, y: ust, width: gen, height: yy + alt, fill: 'transparent', class: 'g-hit', tabindex: '0' });
      var satirlar = [e];
      (o.ipucu || []).forEach(function (ip) { var v = ip.d[i]; if (v != null) satirlar.push(ip.ad + ': ' + sayi(v) + ' kWh'); });
      hit.appendChild(svg('title', null, satirlar.join(' · ')));
      k.appendChild(hit);
    });
    return k;
  }

  MM.moduller.ges = function (kok) {
    var yuk = null, hata = null, canli = true, sekme = 'ozet';
    kok.appendChild(G.sayfaBasi({ baslik: 'GES', alt: 'Güneş enerji santrali', kirinti: [['GES']] }));
    var ust = h('div'), govde = h('div', { 'aria-live': 'polite' });
    kok.appendChild(ust); kok.appendChild(govde);

    function sutun(ad, k, ciz, sag) { return { ad: ad, k: k, tur: sag === false ? 'metin' : 'sayi', ciz: ciz, sag: sag !== false }; }
    function blok(n) { return h('div', { sinif: 'ges-blok' }, [n]); }
    function bosKart(baslik, metin) { return blok(G.bos({ baslik: baslik, metin: metin })); }
    function durumYuzde(v, iyiEsik, uyariEsik) { return v == null ? 'yok' : (v >= iyiEsik ? null : (v >= uyariEsik ? 'uyari' : 'kritik')); }

     
    function ozet(v) {
      if (!v) return bosKart('Yönetici özeti alınamadı', BEKLE);
      var l = v.limit || {}, kok2 = h('div');
      if (v.ornek === true) kok2.appendChild(h('p', { sinif: 'ges-not', metin: 'ÖRNEK VERİ — gerçek değil' }));
      var oran = v.gerceklesen_beklenen_yuzde;
      kok2.appendChild(G.ozetSerit([
        { baslik: 'Bu yılın üretimi', deger: sayi(v.uretim_mwh, 1), birim: v.uretim_mwh == null ? '' : 'MWh', ikon: 'cubuk', alt: v.son_ay_etiket ? (en() ? 'last month: ' : 'son ay: ') +ayEt(v.son_gerceklesen_ay) : null },
        { baslik: 'Özgül verim', deger: sayi(v.ozgul_verim_kwh_kwp, 0), birim: v.ozgul_verim_kwh_kwp == null ? '' : 'kWh/kWp', ikon: 'saat', alt: (en() ? 'installed capacity: ' : 'kurulu güç: ') + sayi(v.kapasite_kwp, 0) + ' kWp' },
        { baslik: 'Gerçekleşen / beklenen', deger: sayi(oran, 1), birim: oran == null ? '' : '%', ikon: 'tik', durum: durumYuzde(oran, 95, 85) },
        { baslik: 'Önlenen CO₂', deger: sayi(v.co2_ton, 0), birim: v.co2_ton == null ? '' : 'ton', ikon: 'harita' },
        { baslik: 'Limit kullanımı', deger: '—', ikon: 'belge', etiket: { tur: 'uyari', metin: BEKLE } },
        { baslik: 'Bu ayın tasarrufu', deger: '—', ikon: 'para', etiket: { metin: YOK } }
      ], { en: 6 }));
      kok2.appendChild(blok(G.kart({ baslik: 'Aylık üretim ve beklenti', alt: 'kWh · çubuk gerçekleşen, çizgi beklenen', govde: h('div', null, [
        lejant([['Gerçekleşen', ''], ['Beklenen', 'cizgi']]), aylikGrafik(v.aylik || [])]) })));
      var lim = h('div');
      lim.appendChild(satir('Üretim limiti', sayi(l.limit_kwh, 0) + ' kWh', l.limit_kwh == null));
      lim.appendChild(satir((en() ? 'Production total (' : 'Üretim toplamı (') + (l.kapsam_ay || '—') + ')', sayi(l.kullanilan_kwh, 0) + ' kWh', l.kullanilan_kwh == null));
      lim.appendChild(satir('Kullanım oranı', BEKLE, true));
      if (l.kalan_kwh == null) lim.appendChild(satir('Kalan', BEKLE, true));
      else {
        lim.appendChild(satir('Kalan', sayi(l.kalan_kwh, 0) + ' kWh', false));
        if (l.kalan_etiket) lim.appendChild(h('p', { sinif: 'ges-not', metin: en() ? 'estimate' : 'tahmin' }));
      }
      kok2.appendChild(blok(G.kart({ baslik: 'Bedelli üretim limiti', alt: 'önceki yıl tüketiminin iki katı', govde: lim })));
      var co = h('div');
      co.appendChild(satir('Emisyon faktörü', sayi(v.co2_faktor, 3) + ' t/MWh (' + (v.co2_faktor_yil || '—') + ')', v.co2_faktor == null));
      co.appendChild(satir('Kapasite faktörü', yuz(v.kapasite_faktoru_yuzde), v.kapasite_faktoru_yuzde == null));
      co.appendChild(satir('Gerçekleşen net fayda', v.gerceklesen_net_fayda_tl == null ? YOK : mn(v.gerceklesen_net_fayda_tl, 2) + ' mn TL', v.gerceklesen_net_fayda_tl == null));
      kok2.appendChild(blok(G.kart({ baslik: 'Dayanak rakamlar', govde: co })));
      return kok2;
    }
    function aylikGrafik(a) {
      var g = a.filter(function (x) { return x.uretim_kwh != null || x.beklenen_kwh != null; });
      if (!g.length) return h('p', { sinif: 'ny-ipucu', metin: BEKLE });
      return kombi({ ad: 'Aylık üretim ve beklenti', etiketler: g.map(function (x) { return ayEt(x.ay); }), cubuk: g.map(function (x) { return x.uretim_kwh; }), cizgi: g.map(function (x) { return x.beklenen_kwh; }),
        kismi: g.map(function (x) { return x.kismi_ay === true; }), ipucu: [{ ad: en() ? 'Actual' : 'Gerçekleşen', d: g.map(function (x) { return x.uretim_kwh; }) }, { ad: en() ? 'Expected' : 'Beklenen', d: g.map(function (x) { return x.beklenen_kwh; }) }] });
    }

     
    function operasyon(v) {
      if (!v) return bosKart('Operasyon alınamadı', BEKLE);
      var kok2 = h('div'), a = v.aylik || [];
      kok2.appendChild(blok(G.kart({ baslik: 'Aylık gerçekleşen ve beklenen üretim', alt: 'kWh', govde: h('div', null, [lejant([['Gerçekleşen', ''], ['Beklenen', 'cizgi']]), aylikGrafik(a)]),
        tablo: { kolonlar: ['Ay', 'Gerçekleşen (kWh)', 'Beklenen (kWh)'], satirlar: a.map(function (x) { return [ayEt(x.ay), sayi(x.uretim_kwh), sayi(x.beklenen_kwh)]; }) } })));
      kok2.appendChild(blok(G.kart({ baslik: 'Aylık göstergeler', govde: G.tablo({ sayfa: 12, kolonlar: [
        sutun('Ay', 'ay', function (r) { return ayEt(r.ay) + (r.kismi_ay ? ' *' : ''); }, false),
        sutun('Gerçekleşen / beklenen (%)', 'gerceklesen_beklenen_yuzde', function (r) { return sayi(r.gerceklesen_beklenen_yuzde, 1); }),
        sutun('Özgül verim (kWh/kWp)', 'ozgul_verim_kwh_kwp', function (r) { return sayi(r.ozgul_verim_kwh_kwp, 1); }),
        sutun('Kapasite faktörü (%)', 'kapasite_faktoru_yuzde', function (r) { return sayi(r.kapasite_faktoru_yuzde, 1); }),
        sutun('Kesinti kaybı (kWh)', 'kayip_kwh', function (r) { return sayi(r.kayip_kwh); })], satirlar: a }) })));
      var sl = v.santraller || [];
      kok2.appendChild(blok(G.kart({ baslik: 'Santral bazında', alt: 'GES-1 · GES-2 · GES-3', govde: sl.length
        ? G.ilkN(sl, function (s) { return satir(s.ad, s.uretim_kwh == null ? YOK : sayi(s.uretim_kwh) + ' kWh', s.uretim_kwh == null); }, { n: 10 })
        : h('p', { sinif: 'ny-ipucu', metin: YOK }) })));
      var os = v.osf_alosbi || {};
      var fark = a.filter(function (x) { return x.osf_alosbi_fark_kwh != null; });
      kok2.appendChild(blok(G.kart({ baslik: 'Üretim farkı', govde: fark.length ? h('div', null, [G.tablo({ sayfa: 12, kolonlar: [
        sutun('Ay', 'ay', function (r) { return ayEt(r.ay); }, false),
        sutun('Üretim (kWh)', 'uretim_kwh', function (r) { return sayi(r.uretim_kwh); }),
        sutun('Karşılaştırma (kWh)', 'alosbi_kwh', function (r) { return sayi(r.alosbi_kwh); }),
        sutun('Fark (kWh)', 'osf_alosbi_fark_kwh', function (r) { return sayi(r.osf_alosbi_fark_kwh); }),
        sutun('Fark (%)', 'osf_alosbi_fark_yuzde', function (r) { return sayi(r.osf_alosbi_fark_yuzde, 2); })], satirlar: fark }),
        h('div', { sinif: 'ust-bosluk' }, [satir('Dönem farkı', os.fark_kwh == null ? '—' : sayi(os.fark_kwh) + ' kWh (' + sayi(os.fark_yuzde, 2) + ' %)', os.fark_kwh == null)])])
        : h('p', { sinif: 'ny-ipucu', metin: YOK }) })));
      return kok2;
    }

     
    function fatura(v) {
      if (!v) return bosKart('Fatura karşılaştırma alınamadı', BEKLE);
      var kok2 = h('div'), a = v.aylar || [];
      kok2.appendChild(G.ozetSerit([
        { baslik: 'Gerçekleşen net fayda', deger: mn(v.gerceklesen_net_fayda_tl, 2), birim: v.gerceklesen_net_fayda_tl == null ? '' : 'mn TL', ikon: 'para', alt: v.gerceklesen_net_fayda_kapsam || null },
        { baslik: 'Faturalanmayan enerji', deger: sayi(v.itiraz_eksik_kwh, 0), birim: v.itiraz_eksik_kwh == null ? '' : 'kWh', ikon: 'belge', durum: v.itiraz_eksik_kwh ? 'uyari' : null }
      ], { en: 2 }));
      var it = v.itiraz_tutarlar || [];
      kok2.appendChild(blok(G.kart({ baslik: 'Faturalanmayan tutar', alt: 'ay ay', govde: it.length
        ? G.ilkN(it, function (x) { return satir(ayEt(x.ay) + ' (' + tabanEt(x.taban) + ')',sayi(x.tutar_tl, 0) + ' TL', x.tutar_tl == null); }, { n: 6 })
        : h('p', { sinif: 'ny-ipucu', metin: YOK }) })));
      var cub = a.map(function (x) { return { e: ayEt(x.ay), d: x.fatura_tutar_tl, ipucu: [ayEt(x.ay) + ': ' + (x.fatura_tutar_tl == null ? '—' : sayi(x.fatura_tutar_tl) + ' TL'), ''] }; });
      var var1 = cub.some(function (x) { return x.d != null; });
      kok2.appendChild(blok(G.kart({ baslik: 'Aylık fatura tutarı', alt: 'TL', govde: var1 ? G.cubuk(cub, { ad: 'Aylık fatura tutarı' }) : h('p', { sinif: 'ny-ipucu', metin: BEKLE }) })));
      kok2.appendChild(blok(G.kart({ baslik: 'Aylık net kalan ve tasarruf', alt: 'GES olmasaydı ödenecek tutar ile gerçek fark', govde: h('div', null, [G.tablo({ sayfa: 12, kolonlar: [
        sutun('Ay', 'ay', function (r) { return ayEt(r.ay); }, false),
        sutun('Fatura (TL)', 'fatura_tutar_tl', function (r) { return sayi(r.fatura_tutar_tl); }),
        sutun('Mahsup (kWh)', 'mahsup_kwh', function (r) { return sayi(r.mahsup_kwh); }),
        sutun('Birim fiyat (TL/kWh)', 'birim_fiyat_tl_kwh', function (r) { return sayi(r.birim_fiyat_tl_kwh, 3); }),
        sutun('Net kalan (TL)', 'net_kalan_tl', function (r) { return sayi(r.net_kalan_tl); }),
        sutun('GES olmasaydı (TL)', 'ges_olmasaydi_tl', function (r) { return sayi(r.ges_olmasaydi_tl); }),
        sutun('Tasarruf (TL)', 'tasarruf_tl', function (r) { return sayi(r.tasarruf_tl); })], satirlar: a }),
        h('p', { sinif: 'ges-not', metin: 'GES olmasaydı hesabı: ' + YOK })]) })));
      var d = h('div');
      d.appendChild(v.dagitim_bedeli_tl == null ? yokSatir('Dağıtım bedeli') : satir('Dağıtım bedeli', sayi(v.dagitim_bedeli_tl) + ' TL', false));
      d.appendChild(v.dagitim_bedeli_net_tl == null ? yokSatir('Ödenecek net (KDV dahil)') : satir('Ödenecek net (KDV dahil)', sayi(v.dagitim_bedeli_net_tl) + ' TL', false));
      kok2.appendChild(blok(G.kart({ baslik: 'Dağıtım bedeli', govde: d })));
      return kok2;
    }

     
    function tahmin(v) {
      if (!v) return bosKart('Tahmin alınamadı', BEKLE);
      var kok2 = h('div'), a = v.aylar || [];
      kok2.appendChild(G.ozetSerit([
        { baslik: 'Önümüzdeki 12 ay', deger: mn(v.toplam_tahmin_kwh, 2), birim: v.toplam_tahmin_kwh == null ? '' : 'GWh', ikon: 'cubuk', alt: v.toplam_alt_kwh == null ? null : (en() ? 'range: ' : 'aralık: ') + mn(v.toplam_alt_kwh, 1) + ' – ' + mn(v.toplam_ust_kwh, 1) + ' GWh' },
        { baslik: 'Gerçekleşen / beklenen oranı', deger: v.kalibrasyon_kullanilan == null ? '—' : sayi(v.kalibrasyon_kullanilan * 100, 1), birim: v.kalibrasyon_kullanilan == null ? '' : '%', ikon: 'tik', etiket: v.on_tahmin ? { tur: 'uyari', metin: 'ön tahmin' } : null },
        { baslik: 'Oranın dayandığı ay', deger: sayi(v.kalibrasyon_ay_sayisi, 0), birim: 'ay', ikon: 'takvim' }
      ], { en: 3 }));
      kok2.appendChild(blok(G.kart({ baslik: 'Aylık üretim tahmini ve bandı', alt: 'kWh · %80 güven aralığı', govde: h('div', null, [
        lejant([['Tahmin', 'cizgi'], ['Beklenti', 'kesik'], ['Güven aralığı', 'bant']]),
        kombi({ ad: 'Aylık üretim tahmini', tahminCizgi: true, etiketler: a.map(function (x) { return ayEt(x.ay); }), cizgi: a.map(function (x) { return x.tahmin_kwh; }), cizgi2: a.map(function (x) { return x.pvgis_kwh; }),
          bantAlt: a.map(function (x) { return x.alt_kwh; }), bantUst: a.map(function (x) { return x.ust_kwh; }),
          ipucu: [{ ad: en() ? 'Forecast' : 'Tahmin', d: a.map(function (x) { return x.tahmin_kwh; }) }, { ad: en() ? 'Lower' : 'Alt', d: a.map(function (x) { return x.alt_kwh; }) }, { ad: en() ? 'Upper' : 'Üst', d: a.map(function (x) { return x.ust_kwh; }) }] })]) })));
      kok2.appendChild(blok(G.kart({ baslik: 'Aylık tahmin tablosu', govde: G.tablo({ sayfa: 12, kolonlar: [
        sutun('Ay', 'ay', function (r) { return ayEt(r.ay); }, false),
        sutun('Tahmin (kWh)', 'tahmin_kwh', function (r) { return sayi(r.tahmin_kwh); }),
        sutun('Alt sınır (kWh)', 'alt_kwh', function (r) { return sayi(r.alt_kwh); }),
        sutun('Üst sınır (kWh)', 'ust_kwh', function (r) { return sayi(r.ust_kwh); }),
        sutun('Beklenti (kWh)', 'pvgis_kwh', function (r) { return sayi(r.pvgis_kwh); })], satirlar: a }) })));
      var bk = v.veri_bekleyen_aylar || [];
      if (bk.length) kok2.appendChild(h('p', { sinif: 'ges-not', metin: (en() ? 'Actual view pending: ' : 'Gerçekleşen görünüm hazır değil: ') + bk.map(function (x) { return ayEt(x.ay); }).join(', ') }));
      return kok2;
    }

     
    function fizibilite(v) {
      if (!v) return bosKart('Fizibilite alınamadı', BEKLE);
      var kok2 = h('div'), p = v.planlar || [], g = v.gerceklesen || {};
      kok2.appendChild(G.ozetSerit([
        { baslik: 'Planlanan yatırım', deger: mn(v.plan_yatirim_toplam_tl, 1), birim: v.plan_yatirim_toplam_tl == null ? '' : 'mn TL', ikon: 'para', alt: (en() ? 'three plans combined: ' : 'üç plan birlikte: ') + sayi(v.plan_kwp_toplam, 0) + ' kWp' },
        { baslik: 'Gerçekleşen net fayda', deger: mn(g.net_fayda_tl, 2), birim: g.net_fayda_tl == null ? '' : 'mn TL', ikon: 'tik', alt: g.kapsam || null },
        { baslik: 'Basit geri ödeme', deger: v.basit_geri_odeme_yil == null ? '—' : yilTR(v.basit_geri_odeme_yil), birim: v.basit_geri_odeme_yil == null ? '' : (en() ? 'years' : 'yıl'), ikon: 'saat', etiket: { tur: 'tahmin', metin: v.basit_geri_odeme_yil == null ? BEKLE : 'tahmin' } }
      ], { en: 3 }));
      kok2.appendChild(blok(G.kart({ baslik: 'Fizibilite raporları', govde: p.length ? G.tablo({ sayfa: 12, kolonlar: [
        sutun('Rapor', 'rapor', function (r) { return r.rapor; }, false),
        sutun('Güç (kWp)', 'kwp', function (r) { return sayi(r.kwp, 2); }),
        sutun('Yatırım (TL)', 'yatirim_tl', function (r) { return sayi(r.yatirim_tl); }),
        sutun('TL / kWp', 'tl_kwp', function (r) { return sayi(r.tl_kwp); }),
        sutun('Elektrik zammı', 'elektrik_zammi', function (r) { return r.elektrik_zammi || '—'; }, false),
        sutun('Sistem kullanım bedeli', 'sistem_kullanim_bedeli', function (r) { return r.sistem_kullanim_bedeli || '—'; }, false)], satirlar: p })
        : h('p', { sinif: 'ny-ipucu', metin: YOK }) })));
      var k = h('div');
      k.appendChild(v.plan_yillik_uretim_kwh != null ? satir('Planlanan yıllık üretim (planların toplamı)', sayi(v.plan_yillik_uretim_kwh) + ' kWh', false) : yokSatir('Planlanan yıllık üretim'));
      k.appendChild(satir('Gerçekleşen yıllık üretim (tahmin)', v.yillik_uretim_kalibre_kwh == null ? '—' : sayi(v.yillik_uretim_kalibre_kwh) + ' kWh', v.yillik_uretim_kalibre_kwh == null));
      k.appendChild(satir('Gerçekleşen birim fayda', g.birim_fayda_tl_kwh == null ? '—' : sayi(g.birim_fayda_tl_kwh, 2) + ' TL/kWh', g.birim_fayda_tl_kwh == null));
      k.appendChild(satir('Yıllık fayda (tahmin)', v.yillik_fayda_tl == null ? '—' : mn(v.yillik_fayda_tl, 1) + ' mn TL', v.yillik_fayda_tl == null));
      k.appendChild(v.gercek_finansman_tl == null ? yokSatir('Gerçek finansman') : satir('Gerçek finansman', mn(v.gercek_finansman_tl, 1) + ' mn TL', false));
      k.appendChild(satir('Basit geri ödeme', v.basit_geri_odeme_yil == null ? BEKLE : yilTR(v.basit_geri_odeme_yil) + (en() ? ' years' : ' yıl'), v.basit_geri_odeme_yil == null));
      kok2.appendChild(blok(G.kart({ baslik: 'Plan ve gerçekleşen', govde: k })));
      return kok2;
    }

    function ciz() {
      ust.textContent = ''; govde.textContent = '';
      if (hata) { govde.appendChild(G.bos({ tur: /^ayar_bekle/.test(hata.kod || '') || hata.kod === 'giris_gerekli' ? 'bekle' : 'hata', baslik: 'GES alınamadı', metin: hata.message, eylem: { ad: 'Yeniden dene', fn: yenile } })); return; }
      if (!yuk) { govde.appendChild(G.iskelet('kart', 4)); return; }
      var o = yuk.ozet, saat = o && o.veri_saati, dk = saat ? MM.yasDk(saat) : null;
      if (saat) ust.appendChild(G.tazelik(saat, dk == null || dk > ESKI_DK ? 'eski' : 'taze'));
      var sek = [['ozet', 'Yönetici özeti'], ['operasyon', 'Operasyon'], ['fatura', 'Fatura'], ['tahmin', 'Tahmin'], ['fizibilite', 'Fizibilite']];
      ust.appendChild(G.segment(sek, sekme, function (id) { sekme = id; ciz(); }, { ad: 'GES görünümleri' }));
      var f = { ozet: ozet, operasyon: operasyon, fatura: fatura, tahmin: tahmin, fizibilite: fizibilite }[sekme];
      govde.appendChild(f(yuk[sekme]));
    }
    function yenile() {
      hata = null; yuk = null; ciz();
      var sonuc = {}, ilkHata = null;
      Promise.all(DOSYALAR.map(function (d) {
        return window.MMVeri.oku('ges', d).then(function (r) { sonuc[d] = r.veri; }, function (e) { sonuc[d] = null; if (d === 'ozet') ilkHata = e; });
      })).then(function () { if (sonuc.ozet == null && ilkHata) { hata = ilkHata; yuk = null; } else { yuk = sonuc; hata = null; } })
        .catch(function (e) { hata = e; }).then(function () { if (canli) ciz(); });
    }
    yenile();
    return function () { canli = false; };
  };
})();
