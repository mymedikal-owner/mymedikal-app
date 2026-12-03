



(function () {
  'use strict';
  var MM = window.MM, h = MM.h;
  var AY_K = { tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  var AY_U = { tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };

  function en() { return window.MM_LOC === 'en-GB'; }
  function t(tr, e) { return en() ? e : tr; }
  function ay(i, uzun) { return (uzun ? AY_U : AY_K)[en() ? 'en' : 'tr'][Math.max(0, Math.min(11, i))]; }
  function ok(n) { return n != null && isFinite(n); }
  function nf(n, d) { return ok(n) ? new Intl.NumberFormat(en() ? 'en-GB' : 'tr-TR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(Math.abs(n)) : '—'; }
  function onek(n) { return ok(n) && n < 0 ? '▼ ' : ''; }
  function tl(n) {    
    if (!ok(n)) return '—';
    var a = Math.abs(n), s = a >= 1e9 ? nf(a / 1e9, 2) + ' ' + t('milyar', 'bn') : (a >= 1e6 ? nf(a / 1e6, 1) + ' ' + t('mn', 'm') : nf(a, 0));
    return onek(n) + '₺' + s;
  }
  function mn(n) { return ok(n) ? onek(n) + nf(n / 1e6, 1) : '—'; }
  function pct(v, d) { return ok(v) ? onek(v) + (en() ? nf(v, d == null ? 1 : d) + '%' : '%' + nf(v, d == null ? 1 : d)) : '—'; }
  function yon(v) { return ok(v) ? (v < 0 ? '▼ ' : '▲ ') + (en() ? nf(v, 1) + '%' : '%' + nf(v, 1)) : '—'; }
  function sayi(n, d) { return ok(n) ? onek(n) + nf(n, d == null ? 2 : d) : '—'; }
  function tarih(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '.' + m[2] + '.' + m[1] : '—'; }
  function saatMetni(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(iso || '')); return m ? m[3] + '.' + m[2] + '.' + m[1] + ' ' + m[4] + ':' + m[5] : '—'; }
  function gunAy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? parseInt(m[3], 10) + ' ' + ay(parseInt(m[2], 10) - 1, true) : '—'; }
  function ayNo(s) { return parseInt(s, 10) - 1; }
  function say(a) { return a.reduce(function (x, y) { return x + (ok(y) ? Math.abs(y) : 0); }, 0); }

   
  function kutu(et, de, al, renk) {
    return h('div', { sinif: 'bs-kutu' }, [h('span', { sinif: 'bs-kutu-et', metin: et }), h('span', { sinif: 'bs-kutu-de' + (renk ? ' ' + renk : ''), metin: de }), al ? h('span', { sinif: 'bs-kutu-al', metin: al }) : null]);
  }
  function izgara(liste) { return h('div', { sinif: 'bs-izgara' }, liste); }
  function bol(m) { return h('p', { sinif: 'bs-bol', metin: m }); }
  function lejant(liste) { return h('div', { sinif: 'bs-lejant' }, liste.map(function (o) { return h('span', {}, [h('i', { sinif: o[1] }), o[0]]); })); }
  function cubuk(deger, mx, sinif, sol) {
    var w = ok(deger) && mx > 0 ? Math.max(Math.abs(deger) / mx * 100, 1.5) : 0;
    return h('span', { sinif: 'bs-cubuk' + (sinif ? ' ' + sinif : ''), style: (sol ? 'margin-left:' + sol.toFixed(1) + '%;' : '') + 'width:' + w.toFixed(1) + '%' });
  }
   
  function satir(et, seriler, mx, deger, o) {
    o = o || {};
    return h('div', { sinif: 'bs-satir' + (o.dar ? ' dar' : '') }, [
      h('span', { sinif: 'bs-et', metin: et }),
      h('div', { sinif: 'bs-cubuklar' }, seriler.map(function (s) { return cubuk(s.d, mx, s.sinif, s.sol); })),
      h('span', { sinif: 'bs-de' + (o.neg ? ' t' : ''), metin: deger })
    ]);
  }
  function tablo(basliklar, satirlar, sonSatir) {
    return h('table', { sinif: 'bs-tablo' }, [
      h('thead', {}, [h('tr', {}, basliklar.map(function (b) { return h('th', { scope: 'col', metin: b }); }))]),
      h('tbody', {}, satirlar.map(function (r, i) { return h('tr', { sinif: sonSatir && i === satirlar.length - 1 ? 'son' : '' }, r.map(function (c) { return h('td', { metin: c }); })); }))
    ]);
  }
  function yonSpan(v) { return h('span', { sinif: 'bs-yon ' + (ok(v) && v < 0 ? 'az' : 'art'), metin: yon(v) }); }
  function madde(n, m) { return h('div', { sinif: 'bs-madde' }, [h('b', { metin: String(n) }), h('span', { metin: m })]); }

   
  function build(d) {
    var yil = d.donem.yil, n = d.donem.ay_sayisi, ayN = [];
    for (var i = 0; i < n; i++) ayN.push(ay(i));
    var dnm = ay(0, true) + '–' + ay(n - 1, true) + ' ' + yil;
    var dnmK = ay(0) + '–' + ay(n - 1) + ' ' + yil;
    var uret = /^(\d{4})-(\d{2})/.exec(d.uretim || d.veri_saati || '');
    var kapAy = uret ? ay(parseInt(uret[2], 10) - 1, true) + ' ' + uret[1] : '';
    var as = d.aylik_satis, gc = d.guncel_ciro, fv = d.favok, mj = d.marj, cq = d.ceyrek, kp = d.ciro_kopru, na = d.nakit_akis, bl = d.bilanco, or = d.oranlar, kr = d.krediler;
    var gcEt = gunAy(gc.bas) + ' – ' + gunAy(gc.bit);
    var FV = t('FAVÖK', 'EBITDA'), cqEt = cq.yil + ' ' + t('Ç', 'Q') + cq.ceyrek_no;
    var gcSaat = gc.ciro_zamani ? t('Veri saati: ', 'Data time: ') + saatMetni(gc.ciro_zamani) : '';
     
    var bc = gc.bos_ciro, ayniDonem = (yil - 1) + ' ' + t('aynı dönem ', 'same period ');
    function ciroKutular() {
      var k = [kutu(t('Güncel ciro', 'Current revenue') + ' ' + gcEt, tl(gc.net), ayniDonem + tl(gc.gecen_yil_net) + ' · ' + yon(gc.degisim_yuzde) + (gcSaat ? ' · ' + gcSaat : ''), '')];
      if (bc) {
        k.push(kutu(t('Boş ciro', 'Empty-invoice revenue'), tl(bc.bu_yil.bos), ayniDonem + tl(bc.gecen_yil.bos), 'turuncu'));
        k.push(kutu(t('Boş ciro hariç ciro', 'Revenue excl. empty-invoice'), tl(bc.bu_yil.haric), ayniDonem + tl(bc.gecen_yil.haric) + ' · ' + yon(bc.haric_degisim_yuzde), 'mavi'));
      }
      return k;
    }
    var slaytlar = [];
    function sl(baslik, alt, govde, ozel) { slaytlar.push({ baslik: baslik, alt: alt, govde: govde, ozel: ozel }); }

     
    sl(null, null, [
      h('p', { metin: 'MY Medikal' }),
      h('h3', { metin: yil + ' ' + ay(0, true) + '–' + ay(n - 1, true) + ' ' + t('Finansal Görünüm', 'Financial Overview') }),
      h('p', { metin: kapAy }),
      h('p', { metin: t('Dönem: ', 'Period: ') + '01.01.' + yil + ' – ' + tarih(d.donem.bilanco_tarihi) })
    ], 'kapak');

     
    var ozetK = [
      kutu(t('Net satış', 'Net sales') + ' (' + dnmK + ')', tl(as.toplam.net_2026), yil - 1 + ': ' + tl(as.toplam.net_2025) + ' · ' + yon(as.toplam.degisim_yuzde), 'mavi'),
      kutu(FV, tl(fv.toplam), t('FAVÖK marjı ', 'EBITDA margin ') + pct(mj.favok_2026), 'turuncu'),
      kutu(t('Brüt marj', 'Gross margin'), pct(mj.brut_2026), (yil - 1) + ' ' + t('aynı dönem ', 'same period ') + pct(mj.brut_2025), 'mavi'),
      kutu(t('Varlık büyüklüğü', 'Total assets'), tl(bl.toplam), tarih(d.donem.bilanco_tarihi), 'mavi'),
    ].concat(ciroKutular());
    var degisimYon = as.toplam.degisim_yuzde < 0 ? t('altında', 'below') : t('üzerinde', 'above');
    sl(t('Özet', 'Overview'), dnm, [izgara(ozetK),
      madde(1, t(dnm + ' net satış ' + tl(as.toplam.net_2026) + '; ' + (yil - 1) + ' aynı dönemin ' + pct(Math.abs(as.toplam.degisim_yuzde)) + ' ' + degisimYon + ' (' + tl(as.toplam.net_2025) + ').',
        'Net sales for ' + dnm + ' were ' + tl(as.toplam.net_2026) + ', ' + pct(Math.abs(as.toplam.degisim_yuzde)) + ' ' + degisimYon + ' the same period of ' + (yil - 1) + ' (' + tl(as.toplam.net_2025) + ').')),
      madde(2, t(cqEt + ' net satış ' + tl(cq.net_satis) + ', FAVÖK ' + tl(cq.favok) + ' (FAVÖK marjı ' + pct(cq.favok_marj) + '); önceki çeyrek FAVÖK marjı ' + pct(cq.onceki_favok_marj) + '.',
        cqEt + ' net sales ' + tl(cq.net_satis) + ', EBITDA ' + tl(cq.favok) + ' (EBITDA margin ' + pct(cq.favok_marj) + '); previous quarter EBITDA margin ' + pct(cq.onceki_favok_marj) + '.')),
      madde(3, t(tarih(d.donem.bilanco_tarihi) + ' cari oran ' + sayi(or.cari_oran) + ', borç/özkaynak ' + sayi(or.borc_ozkaynak) + '; kredi portföyü kalan anapara ' + tl(kr.kalan_anapara) + ' (' + tarih(d.donem.kredi_tarihi) + ', ' + kr.adet + ' kredi).',
        tarih(d.donem.bilanco_tarihi) + ' current ratio ' + sayi(or.cari_oran) + ', debt/equity ' + sayi(or.borc_ozkaynak) + '; loan portfolio outstanding principal ' + tl(kr.kalan_anapara) + ' (' + tarih(d.donem.kredi_tarihi) + ', ' + kr.adet + ' loans).'))
    ]);

     
    var mxS = Math.max.apply(null, as.aylar.map(function (a) { return Math.max(a.net_2026 || 0, a.net_2025 || 0); }));
    sl(t('Aylık net satış', 'Monthly net sales'), t('2025 aynı aylarla', 'vs the same months of 2025'), [
      izgara([kutu(dnmK, tl(as.toplam.net_2026), '', 'mavi'), kutu((yil - 1) + ' ' + t('aynı dönem', 'same period'), tl(as.toplam.net_2025), ''), kutu(t('Değişim', 'Change'), yon(as.toplam.degisim_yuzde), '')]),
      lejant([[String(yil - 1), 's'], [String(yil), '']]),
      h('div', {}, as.aylar.map(function (a) { return satir(ay(ayNo(a.ay)), [{ d: a.net_2025, sinif: 's' }, { d: a.net_2026 }], mxS, mn(a.net_2026) + ' ' + t('mn', 'm')); }))
    ]);

     
    var mxG = Math.max.apply(null, gc.aylar.map(function (a) { return a.net || 0; }));
    sl(t('Güncel ciro', 'Current revenue'), gcEt + ' ' + yil + t(', ' + (yil - 1) + ' aynı dönemle', ', vs same period of ' + (yil - 1)), [
      izgara(ciroKutular()),
      bol(t('Aylık net satış, ', 'Monthly net sales, ') + ay(ayNo(gc.aylar[0].ay), true) + '–' + ay(ayNo(gc.aylar[gc.aylar.length - 1].ay), true) + ' (₺ ' + t('mn', 'm') + ')'),
      h('div', {}, gc.aylar.map(function (a) {
        var son = /^\d{4}-\d{2}-(\d{2})$/.exec(a.bit || ''), kismi = son && son[1] !== '30' && son[1] !== '31' && son[1] !== '28' && son[1] !== '29';
        return satir(ay(ayNo(a.ay)) + (kismi ? ' (1–' + parseInt(son[1], 10) + ')' : ''), [{ d: a.net }], mxG, mn(a.net) + ' ' + t('mn', 'm'));
      }))
    ]);

     
    var vf = fv.aylar.map(function (a) { return a.favok; }), mxF = Math.max.apply(null, vf.map(Math.abs));
    sl(t('FAVÖK ve marj eğilimi', 'EBITDA and margin trend'), dnm, [
      bol(t('Aylık FAVÖK (₺ mn)', 'Monthly EBITDA (₺ m)')),
      h('div', {}, fv.aylar.map(function (a) { return satir(ay(ayNo(a.ay)), [{ d: a.favok, sinif: a.favok < 0 ? 't' : '' }], mxF, mn(a.favok), { neg: a.favok < 0 }); })),
      bol(t('Marj eğilimi (%)', 'Margin trend (%)')),
      tablo([t('Ay', 'Month'), t('Brüt marj', 'Gross margin'), t('FAVÖK marjı', 'EBITDA margin')], mj.aylar.map(function (a) { return [ay(ayNo(a.ay)), sayi(a.brut, 1), sayi(a.favok, 1)]; }))
    ]);

     
    var qk = [[t('Ciro (net satış)', 'Revenue (net sales)'), 'net_satis', 'mavi'], [t('Brüt kâr', 'Gross profit'), 'brut_kar', 'mavi'], [FV, 'favok', 'turuncu']];
    var mxQ = Math.max.apply(null, cq.seri.map(function (s) { return Math.abs(s.favok || 0); }));
    sl(t('Çeyreklik performans', 'Quarterly performance'), cqEt + t(' (Temmuz–Eylül)', ' (July–September)'), [
      h('div', { sinif: 'bs-izgara' }, qk.map(function (q) {
        return h('div', { sinif: 'bs-kutu' }, [h('span', { sinif: 'bs-kutu-et', metin: cqEt + ' · ' + q[0] }), h('span', { sinif: 'bs-kutu-de ' + q[2], metin: tl(cq[q[1]]) }),
          h('span', { sinif: 'bs-kutu-al' }, [t('Önceki çeyreğe göre ', 'vs previous quarter '), yonSpan(cq.onceki[q[1]])]),
          h('span', { sinif: 'bs-kutu-al' }, [t('Geçen yıl aynı çeyreğe göre ', 'vs same quarter last year '), yonSpan(cq.gecen_yil[q[1]])])]);
      })),
      bol(t('Çeyreklik FAVÖK (₺ mn)', 'Quarterly EBITDA (₺ m)')),
      h('div', {}, cq.seri.map(function (s, i) { return satir(String(s.ceyrek).replace('-C', ' ' + t('Ç', 'Q')), [{ d: s.favok, sinif: i === cq.seri.length - 1 ? 't' : 's' }], mxQ, mn(s.favok), { dar: true }); }))
    ]);

     
    var cum = kp.baslangic, satK = [{ et: (yil - 1) + ' ' + dnmK.replace(' ' + yil, '') + ' ' + t('net satış', 'net sales'), a: 0, b: kp.baslangic, tur: 'top', de: tl(kp.baslangic) }];
    kp.adimlar.forEach(function (s) {
      var ad = {
        'Fiyat etkisi': t('Fiyat etkisi', 'Price effect'), 'Hacim ve ürün karması': t('Hacim ve ürün karması', 'Volume and product mix'), 'Yeni ürünler': t('Yeni ürünler', 'New products'),
        'Biten ürünler': t('Biten ürünler', 'Discontinued products'), 'İade etkisi': t('İade etkisi', 'Returns effect'), 'Döviz cinsi satışlar': t('Döviz cinsi satışlar', 'Foreign currency sales'), 'Diğer satış kayıtları': t('Diğer satış kayıtları', 'Other sales records')
      }[s.ad] || s.ad;
      satK.push({ et: ad, a: cum, b: cum + s.deger, tur: s.deger >= 0 ? 'art' : 'az', de: (s.deger >= 0 ? '+₺' : '▼ ₺') + (Math.abs(s.deger) >= 1e9 ? nf(Math.abs(s.deger) / 1e9, 2) + ' ' + t('milyar', 'bn') : nf(Math.abs(s.deger) / 1e6, 1) + ' ' + t('mn', 'm')) });
      cum += s.deger;
    });
    satK.push({ et: yil + ' ' + dnmK.replace(' ' + yil, '') + ' ' + t('net satış', 'net sales'), a: 0, b: kp.bitis, tur: 'top', de: tl(kp.bitis) });
    var mxK = Math.max.apply(null, satK.map(function (s) { return Math.max(s.a, s.b); }));
    sl(t('Ciro köprüsü', 'Revenue bridge'), (yil - 1) + ' → ' + yil + ' ' + t('net satış', 'net sales'), [
      lejant([[t('Artış', 'Increase'), 'b'], [t('Azalış', 'Decrease'), 't'], [t('Dönem net satışı', 'Period net sales'), '']]),
      h('div', {}, satK.map(function (s) {
        var lo = Math.min(s.a, s.b), hi = Math.max(s.a, s.b);
        return h('div', { sinif: 'bs-satir' }, [h('span', { sinif: 'bs-et', metin: s.et }),
          h('div', { sinif: 'bs-cubuklar' }, [cubuk(hi - lo, mxK, s.tur === 'top' ? '' : (s.tur === 'art' ? 'b' : 't'), lo / mxK * 100)]),
          h('span', { sinif: 'bs-de' + (s.tur === 'az' ? ' t' : ''), metin: s.de })]);
      }))
    ]);

     
    var nr = function (et, o) { return [et, mn(o.faaliyet), mn(o.yatirim), mn(o.finansman), mn(o.net)]; };
    var nSat = na.aylar.map(function (a) { return [ay(ayNo(a.ay)), mn(a.faaliyet), mn(a.yatirim), mn(a.finansman), '']; });
    nSat.push(nr(t('Ç3', 'Q3'), na.ceyrek)); nSat.push(nr(dnmK.replace(' ' + yil, ''), na.toplam));
    sl(t('Nakit akışı', 'Cash flow'), dnm, [
      izgara([kutu(t('Faaliyet', 'Operating') + ' (' + dnmK.replace(' ' + yil, '') + ')', tl(na.toplam.faaliyet), '', 'mavi'), kutu(t('Yatırım', 'Investing'), tl(na.toplam.yatirim), ''),
        kutu(t('Finansman', 'Financing'), tl(na.toplam.finansman), '', 'turuncu'), kutu(t('Net nakit değişimi', 'Net change in cash'), tl(na.toplam.net), '')]),
      bol(t('Aylık nakit akışı (₺ mn)', 'Monthly cash flow (₺ m)')),
      tablo([t('Ay', 'Month'), t('Faaliyet', 'Operating'), t('Yatırım', 'Investing'), t('Finansman', 'Financing'), t('Net', 'Net')], nSat)
    ]);

     
    function panel(baslik, liste, renk) {
      var mx = Math.max.apply(null, liste.map(function (x) { return Math.abs(x.deger); }));
      return h('div', {}, [bol(baslik + ' · ' + tl(bl.toplam)), h('div', {}, liste.map(function (x) {
        return satir(x.ad, [{ d: x.deger, sinif: renk }], mx, tl(x.deger) + ' · ' + pct(x.deger / bl.toplam * 100));
      }))]);
    }
    var bAd = { 'Nakit ve benzeri': t('Nakit ve benzeri', 'Cash and equivalents'), 'Ticari alacaklar': t('Ticari alacaklar', 'Trade receivables'), 'Diğer alacaklar': t('Diğer alacaklar', 'Other receivables'), 'Stoklar': t('Stoklar', 'Inventories'),
      'Diğer dönen varlıklar': t('Diğer dönen varlıklar', 'Other current assets'), 'Duran varlıklar': t('Duran varlıklar', 'Non-current assets'), 'Ticari borçlar': t('Ticari borçlar', 'Trade payables'),
      'Diğer kısa vadeli borçlar': t('Diğer kısa vadeli borçlar', 'Other short-term liabilities'), 'Uzun vadeli borçlar': t('Uzun vadeli borçlar', 'Long-term liabilities'), 'Özkaynak': t('Özkaynak', 'Equity') };
    var ad2 = function (l) { return l.map(function (x) { return { ad: bAd[x.ad] || x.ad, deger: x.deger }; }); };
    sl(t('Bilanço özeti', 'Balance sheet'), tarih(d.donem.bilanco_tarihi), [h('div', { sinif: 'bs-iki' }, [panel(t('Varlıklar', 'Assets'), ad2(bl.varliklar), ''), panel(t('Kaynaklar', 'Liabilities and equity'), ad2(bl.kaynaklar), 't')])]);

     
    var gun = t(' gün', ' days');
    var ok8 = [[t('Cari oran', 'Current ratio'), sayi(or.cari_oran), ''], [t('Likidite oranı', 'Quick ratio'), sayi(or.likidite_orani), ''], [t('Nakit oranı', 'Cash ratio'), sayi(or.nakit_orani), ''], [t('Borç / özkaynak', 'Debt / equity'), sayi(or.borc_ozkaynak), ''],
      [t('Alacak süresi (DSO)', 'Receivable days (DSO)'), sayi(or.alacak_gun_dso, 1) + gun, 'turuncu'], [t('Stok süresi (DIO)', 'Inventory days (DIO)'), sayi(or.stok_gun_dio, 1) + gun, 'turuncu'],
      [t('Borç süresi (DPO)', 'Payable days (DPO)'), sayi(or.borc_gun_dpo, 1) + gun, 'turuncu'], [t('Nakit döngüsü', 'Cash cycle'), sayi(or.nakit_dongusu_gun, 1) + gun, 'turuncu']];
    sl(t('Finansal oranlar', 'Financial ratios'), tarih(d.donem.bilanco_tarihi), [izgara(ok8.map(function (x) { return kutu(x[0], x[1], '', x[2]); }))]);

     
    var tmAd = { 'Alacağın temliği karşılığı': t('Alacağın temliği karşılığı', 'Backed by assigned receivables'), 'Çek karşılığı': t('Çek karşılığı', 'Backed by cheques'), 'Finansal kiralama': t('Finansal kiralama', 'Financial leasing'),
      'Kefalet': t('Kefalet', 'Guarantee'), 'Diğer teminat': t('Diğer teminat', 'Other collateral'), 'Nakit karşılığı': t('Nakit karşılığı', 'Backed by cash'), 'KGF kefaleti': t('KGF kefaleti', 'KGF guarantee'), 'Karma teminat': t('Karma teminat', 'Mixed collateral') };
    var turAd = { 'Rotatif': t('Rotatif', 'Revolving'), 'Taksitli': t('Taksitli', 'Instalment'), 'Leasing': t('Leasing', 'Leasing'), 'Spot': t('Spot', 'Spot'), 'İskonto': t('İskonto', 'Discount') };
    var tmS = kr.teminat.map(function (x) { return [tmAd[x.tur] || x.tur, String(x.adet), x.tutar ? mn(x.tutar) : '—', x.tutar ? pct(x.pay) : '—']; });
    tmS.push([t('Tümü', 'All'), String(kr.teminat.reduce(function (a, b) { return a + b.adet; }, 0)), mn(kr.teminat.reduce(function (a, b) { return a + b.tutar; }, 0)), pct(100)]);
    var trS = kr.tur.map(function (x) { return [turAd[x.tur] || x.tur, String(x.adet), x.tutar ? mn(x.tutar) : '—']; });
    trS.push([t('Tümü', 'All'), String(kr.tur.reduce(function (a, b) { return a + b.adet; }, 0)), mn(kr.tur.reduce(function (a, b) { return a + b.tutar; }, 0))]);
    sl(t('Kredi portföyü: teminat ve tür', 'Loan portfolio: collateral and type'), tarih(d.donem.kredi_tarihi), [
      izgara([kutu(t('Kalan anapara', 'Outstanding principal'), tl(kr.kalan_anapara), kr.adet + t(' kredi', ' loans'), 'mavi')]),
      bol(t('Teminat türüne göre', 'By collateral type')),
      tablo([t('Teminat türü', 'Collateral type'), t('Adet', 'Count'), t('Anapara (₺ mn)', 'Principal (₺ m)'), t('Pay', 'Share')], tmS, true),
      bol(t('Kredi türüne göre', 'By loan type')),
      tablo([t('Kredi türü', 'Loan type'), t('Adet', 'Count'), t('Anapara (₺ mn)', 'Principal (₺ m)')], trS, true)
    ]);

     
    var mxT = Math.max.apply(null, kr.takvim.map(function (x) { return x.anapara || 0; }));
    var takEt = function (a) { var p = String(a).split('-'); return ay(parseInt(p[1], 10) - 1) + ' ' + p[0].slice(2); };
    sl(t('Kredi portföyü: 12 aylık ödeme takvimi', 'Loan portfolio: 12-month payment schedule'), takEt(kr.takvim[0].ay) + ' – ' + takEt(kr.takvim[kr.takvim.length - 1].ay), [
      izgara([kutu(t('12 ay sonrası vadeli anapara', 'Principal due after 12 months'), tl(kr.sonrasi_12_ay), '', 'mavi')]),
      bol(t('Aylık anapara ödemesi (₺ mn)', 'Monthly principal payment (₺ m)')),
      h('div', {}, kr.takvim.map(function (x) { return satir(takEt(x.ay), [{ d: x.anapara }], mxT, mn(x.anapara), { dar: true }); })),
      tablo([t('Ay', 'Month'), t('Anapara', 'Principal'), t('Faiz', 'Interest'), t('Ödeme', 'Payment')], kr.takvim.map(function (x) { return [takEt(x.ay), mn(x.anapara), mn(x.faiz), mn(x.toplam)]; }))
    ]);
    return slaytlar;
  }

   
  function slaytDugumu(s, no, toplam) {
    var ic = [];
    if (s.baslik) ic.push(h('div', { sinif: 'bs-bas' }, [h('img', { src: 'marka/logo-isaret.svg', alt: '', width: 28, height: 28 }), h('div', {}, [h('h3', { metin: s.baslik }), s.alt ? h('p', { sinif: 'bs-alt', metin: s.alt }) : null])]));
    s.govde.forEach(function (g) { ic.push(g); });
    ic.push(h('div', { sinif: 'bs-altlik' }, [h('span', { metin: 'MY Medikal' }), h('span', { metin: no + ' / ' + toplam })]));
    return h('section', { sinif: 'bs-slayt' + (s.ozel ? ' bs-' + s.ozel : ''), 'aria-label': (s.baslik || t('Kapak', 'Cover')) + ' ' + no + '/' + toplam }, ic);
  }

   
  var PDF_CSS = '@page{size:A4 landscape;margin:12mm}html,body{background:#fff;color:#111;margin:0}'
    + '.sy-sayfa{break-after:page;page-break-after:always;break-inside:avoid;background:#fff}.sy-sayfa:last-child{break-after:auto;page-break-after:auto}'
    + '.sy-ust{display:flex;align-items:center;gap:8px;margin-bottom:6px;font:700 13px Arial,sans-serif}.sy-ust img{inline-size:24px;block-size:24px}'
    + '.sy-sayfa .bs-slayt{flex:none;inline-size:auto;border:0;box-shadow:none;background:#fff;padding:0}.sy-sayfa .bs-bas img{display:none}'
    + '.sy-sayfa .bs-izgara,.sy-sayfa .bs-satir,.sy-sayfa table{break-inside:avoid}';
  function pdfCssTopla(doc) {
    var s = '';
    try { for (var i = 0; i < doc.styleSheets.length; i++) { try { var r = doc.styleSheets[i].cssRules; for (var j = 0; j < r.length; j++) s += r[j].cssText + '\n'; } catch (e) {   } } } catch (e2) {   }
    return s;
  }
  function pdfIndir(iz, baslik) {
    var doc = window.document; if (!doc || !doc.body || !doc.createElement) return;
    var fr = doc.createElement('iframe'); fr.setAttribute('aria-hidden', 'true'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    doc.body.appendChild(fr);
    var cw = fr.contentWindow, d = cw.document; d.open();
    d.write('<!doctype html><meta charset="utf-8"><title></title><style>' + pdfCssTopla(doc) + '\n' + PDF_CSS + '</style>'); d.close();
    d.title = baslik;
    if (d.documentElement && d.documentElement.setAttribute) d.documentElement.setAttribute('data-tema', 'acik');
    var govde = d.body;
    Array.prototype.forEach.call(iz.children, function (s) {
      var sayfa = d.createElement('div'); sayfa.className = 'sy-sayfa';
      var ust = d.createElement('div'); ust.className = 'sy-ust';
      var img = d.createElement('img'); img.setAttribute('src', 'marka/logo-isaret.svg'); img.setAttribute('alt', ''); img.setAttribute('width', '24'); img.setAttribute('height', '24');
      var ad = d.createElement('span'); ad.textContent = 'MY Medikal';
      ust.appendChild(img); ust.appendChild(ad); sayfa.appendChild(ust);
      sayfa.appendChild(s.cloneNode(true)); govde.appendChild(sayfa);
    });
    var temizle = function () { setTimeout(function () { if (fr.parentNode) fr.parentNode.removeChild(fr); }, 1500); };
    setTimeout(function () {
      try { cw.onafterprint = temizle; cw.focus(); cw.print(); } catch (e) {   }
    }, 400);
    setTimeout(temizle, 60000);
  }
   
  function pdfDugme(iz, baslik) {
    if (window.Capacitor || typeof window.print !== 'function') return null;
    var b = h('button', { type: 'button', sinif: 'bs-dugme bs-pdf', 'aria-label': t('Sunumu PDF olarak indir', 'Download the presentation as PDF'), metin: t('PDF indir', 'Download PDF') });
    b.addEventListener('click', function () { pdfIndir(iz, baslik); });
    return b;
  }

  function ciz(kok, d) {
    var slaytlar = build(d), top = slaytlar.length, idx = 0;
    var sayac = h('span', { sinif: 'bs-sayac', 'aria-live': 'polite', metin: '1 / ' + top });
    var geri = h('button', { type: 'button', sinif: 'bs-dugme', 'aria-label': t('Önceki slayt', 'Previous slide'), metin: '‹' });
    var ileri = h('button', { type: 'button', sinif: 'bs-dugme', 'aria-label': t('Sonraki slayt', 'Next slide'), metin: '›' });
    var noktalar = h('div', { sinif: 'bs-noktalar', 'aria-hidden': 'true' }, slaytlar.map(function () { return h('span', { sinif: 'bs-nokta' }); }));
    var iz = h('div', { sinif: 'bs-iz', tabindex: '0', role: 'region', 'aria-label': t('Banka sunumu slaytları', 'Bank presentation slides') }, slaytlar.map(function (s, i) { return slaytDugumu(s, i + 1, top); }));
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
    kok.appendChild(h('div', { sinif: 'bs' }, [
      h('div', { sinif: 'bs-ust' }, [d.veri_saati ? h('p', { sinif: 'bs-saat', metin: t('Veri saati: ', 'Data time: ') + saatMetni(d.veri_saati) }) : null, h('div', { sinif: 'bs-gezin' }, [geri, sayac, ileri, pdfDugme(iz, 'MY Medikal ' + d.donem.yil + ' ' + t('Finansal Görünüm', 'Financial Overview'))])]),
      iz, noktalar
    ]));
    guncelle();
  }

  function bosKutu(kok, m) { kok.appendChild(h('div', { sinif: 'bs-bos', role: 'status', metin: m })); }

   
  MM.bankaSunum = {
    ciz: function (kok) {
      var canli = true;
      kok.appendChild(h('p', { sinif: 'soluk', role: 'status', metin: t('Sunum yükleniyor', 'Loading presentation') }));
      window.MMVeri.oku('finans', 'banka-sunum').then(function (r) {
        if (!canli) return;
        kok.textContent = '';
        var d = r && r.veri;
        try { if (!d || !d.aylik_satis || !d.krediler) throw new Error('eksik'); ciz(kok, d); }
        catch (e) { kok.textContent = ''; bosKutu(kok, t('Sunum verisi hazırlanıyor', 'Presentation data is being prepared')); }
      }, function () { if (!canli) return; kok.textContent = ''; bosKutu(kok, t('Sunum şu an açılamadı; lütfen sayfayı yenileyin', 'The presentation could not be opened right now; please refresh the page')); });
      return function () { canli = false; };
    },
    build: build    
  };
})();
