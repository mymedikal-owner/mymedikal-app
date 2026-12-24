 
(function () {
  'use strict';
  var MM = window.MM = window.MM || {}, GUN = 86400000;
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], VARD = { A: '08–16', B: '16–24', C: '00–08' }, KUMAS_BAS = '2026-11-04';
  function t(x) { return MM.t ? MM.t(x) : x; }
  function sayiMi(v) { return typeof v === 'number' && isFinite(v); }
  function say(n) { return sayiMi(n) ? Math.round(n).toLocaleString('tr-TR') : '—'; }
  function yuzde(n) { return sayiMi(n) ? '%' + n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '—'; }
  function saatYaz(dk) { if (!sayiMi(dk)) return '—'; var d = Math.round(dk), s = Math.floor(d / 60); return s ? say(s) + ' ' + t('sa') + (s < 100 && d % 60 ? ' ' + d % 60 + ' ' + t('dk') : '') : d + ' ' + t('dk'); }
  function utc(g) { return new Date(g + 'T00:00:00Z'); }
  function kaydir(g, n) { return new Date(utc(g).getTime() + n * GUN).toISOString().slice(0, 10); }
  function gercekGun() { return new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10); }    
  function gunAd(g) { return GUNLER[utc(g).getUTCDay()]; }
  function kisa(g) { return +g.slice(8) + ' ' + t(AYLAR[+g.slice(5, 7) - 1]); }

   
  function kur(V) {
    var I = { V: V, sira: {}, no: {}, bugun: V.gunler[V.gunler.length - 1], ilk: V.gunler[0], esik: V.esik };
    V.gunler.forEach(function (g, i) { I.sira[g] = i; });
    V.tezgah.forEach(function (x) { var g = {}; x.g.forEach(function (r) { g[r[0]] = r; }); I.no[x.no] = { x: x, g: g }; });
    return I;
  }
  function donem(tur, g, bugun) {
    var a = g, b = g;
    if (tur === 'hafta') { a = kaydir(g, -((utc(g).getUTCDay() + 6) % 7)); b = kaydir(a, 6); }
    if (tur === 'ay') { a = g.slice(0, 8) + '01'; b = kaydir(kaydir(a, 32).slice(0, 8) + '01', -1); }
    var l = [], x = a, son = b > bugun ? bugun : b;
    while (x <= son) { l.push(x); x = kaydir(x, 1); }
    return { tur: tur, bas: a, bit: b, gunler: l };
  }
  function bos() { return { m2: 0, metre: 0, atki: 0, c: 0, d: 0, vc: 0, vd: 0, ud: 0, olcum: 0, metreYok: 0, uretimGun: 0, eksik: 0, tam: 0, yok: 0, kesinsiz: 0, suphe: 0, kapali: 0, suren: false }; }
  function ekle(T, r, en) {    
    if (!r || r[5] === 'X') { T.yok++; return; }
    if (sayiMi(r[1])) { T.metre += r[1]; T.m2 += r[1] * en / 100; T.olcum++; } else T.metreYok++;
    if (r[7]) T.suphe++;
    T.atki += r[2] || 0; T.c += r[3] || 0; T.d += r[4] || 0;
    if (r[1] > 0) T.ud += r[4] || 0;    
    if (r[3] >= 30) { T.uretimGun++; T.vc += r[3]; T.vd += r[4] || 0; }
    if (r[5] === 'S') T.suren = true; else if (r[5] === 'K') { T.kesinsiz++; T.eksik++; } else if (r[5] === 'E') T.eksik++; else T.tam++;
  }
  function bitir(T) { T.verim = T.vc ? T.vc / (T.vc + T.vd) * 100 : null; if (!T.olcum) { T.m2 = null; T.metre = null; } return T; }
  function kapaliMi(I, g) { var o = I.V.gun[I.sira[g]]; return !!(o && o[3]); }
  function makineGun(I, no, g) {
    var m = I.no[no], r = m.g[I.sira[g]], T = bos(); ekle(T, r, m.x.en); bitir(T);
    T.g = g; T.kapali = kapaliMi(I, g);
    if (T.yok && g === I.bugun && !I.eski) T.isaret = 'henüz kayıt yok';
    else if (T.yok) T.isaret = T.kapali ? 'kapalı gün' : 'kayıt yok';
    else if (r[5] === 'S') T.isaret = 'sürüyor';
    else if (r[5] === 'K') T.isaret = 'henüz kesinleşmedi';
    else if (r[5] === 'E') { T.isaret = 'eksik kayıt'; T.oran = (r[3] + r[4]) / 14.4; }
    else if (T.metreYok) T.isaret = 'metre yok';
    else if (r[3] < 30) T.isaret = T.kapali ? 'kapalı gün' : r[1] > 0 ? '' : 'çalışmadı';
    else T.isaret = '';
    T.uyari = !!T.yok && !T.kapali && T.isaret !== 'henüz kayıt yok' || (!T.yok && (r[5] === 'E' || r[5] === 'K' || T.metreYok > 0));
    if (T.isaret === 'sürüyor' && I.eski) { T.isaret = 'gün yarım kaldı'; T.suren = false; T.uyari = true; }
    if (T.eksik && !T.metre) { T.m2 = null; T.metre = null; }    
    return T;
  }
  function toplamGun(I, g, salon) {
    var T = bos(), o = I.V.gun[I.sira[g]], cal = 0, ureten = 0, bek = 0, dolu = 0;
    I.V.tezgah.forEach(function (x) {
      if (salon && x.salon !== salon) return;
      var r = I.no[x.no].g[I.sira[g]]; if (x.ilk > I.sira[g]) return;
      bek++; if (r && r[5] !== 'X') dolu += Math.min((r[3] || 0) + (r[4] || 0), 1440);
      ekle(T, r, x.en); if (r && r[3] >= 30) cal++; if (r && r[1] > 0) ureten++;
    });
    bitir(T); T.g = g; T.calisan = ureten; T.beklenen = bek; T.kapsam = bek ? Math.round(dolu * 100) / (bek * 1440) : 0;    
    T.kapali = !!(o && o[3]); T.rapor = o ? o[4] : null; T.fark = o ? o[5] : null;
    var dusuk = g !== I.bugun && T.kapsam < I.esik.kapsam;
    T.uyari = false; T.isaret = '';
    if (g === I.bugun) { T.isaret = I.eski ? 'gün yarım kaldı' : T.olcum ? 'sürüyor' : 'henüz kayıt yok'; T.uyari = !!I.eski; if (I.eski) T.suren = false; }
    else if (!T.kapsam && !T.metre) { T.isaret = T.kapali ? 'kapalı gün' : 'kayıt yok'; T.uyari = !T.kapali; T.m2 = T.metre = null; }
    else if (dusuk) {
      T.uyari = !T.kapali || cal > 0 || T.kapsam < 90; T.isaret = T.uyari ? 'eksik kayıt' : 'kapalı gün'; T.oran = T.uyari ? T.kapsam : null;
      if (!T.metre && T.uyari) { T.m2 = T.metre = null; T.isaret = 'kayıt eksik'; }
      if (T.m2 == null) { T.c = T.d = T.vc = T.vd = 0; T.verim = null; }
    } else if (T.yok && !T.kapali) { T.isaret = 'eksik kayıt'; T.uyari = true; }
    else if (!cal && !(T.metre > 0 && !T.kapali)) T.isaret = T.kapali ? 'kapalı gün' : 'çalışmadı';
    if ((T.isaret === 'eksik kayıt' || T.isaret === 'kayıt eksik') && T.yok) T.kayitsiz = T.yok;
    if (T.kesinsiz && g !== I.bugun && (!T.isaret || T.isaret === 'çalışmadı')) { T.isaret = 'henüz kesinleşmedi'; T.uyari = true; }
    T.raporFark = !salon && g !== I.bugun && sayiMi(T.rapor) && (sayiMi(T.fark) ? Math.abs(T.fark) > I.esik.rapor + 1e-9 : T.rapor > 0 ? !sayiMi(T.m2) : T.m2 > 0);
    if (T.raporFark) T.uyari = true;
    return T;
  }
  function birlestir(l) {    
    var T = bos(), olc = 0;
    T.gecen = 0; T.tamGun = 0; T.sorunlu = 0; T.kapaliGun = 0; T.raporGun = 0; T.supheGun = 0; T.calisan = 0; T.rakamsiz = 0;
    l.forEach(function (x) {
      T.atki += x.atki; T.beklenen = Math.max(T.beklenen || 0, x.beklenen || 0);
      if (sayiMi(x.m2)) {    
        ['c', 'd', 'vc', 'vd', 'ud', 'uretimGun'].forEach(function (k) { T[k] += x[k]; }); T.m2 += x.m2; T.metre += x.metre; olc++; }
      if (x.metreYok) T.metreYok += x.metreYok;
      if (x.suphe) T.supheGun++;
      T.calisan = Math.max(T.calisan, x.calisan || 0);
      if (x.suren || x.isaret === 'sürüyor' || x.isaret === 'henüz kayıt yok') { if (x.isaret !== 'henüz kayıt yok') T.suren = true; return; }
      if (x.raporFark) T.raporGun++;
      if (x.kapali) { T.kapaliGun++; return; }
      T.gecen++; if (!sayiMi(x.m2)) T.rakamsiz++;
      if (x.isaret === '' || x.isaret === 'çalışmadı') T.tamGun++; else T.sorunlu++;
    });
    T.olcum = olc; return bitir(T);
  }
  var TATIL = ['01-01', '04-23', '05-01', '05-19', '07-15', '08-30', '10-29'];
  function veriMs(s) { var ms = Date.parse(s); return !isNaN(ms) && new Date(ms + 3 * 3600000).toISOString().slice(0, 16) === String(s).slice(0, 16) ? ms : NaN; }
  function calismaGunu(I, g) {
    var k = I.V.takvim;
    if (k && g >= k.bas && g <= k.son) return k.kapali.indexOf(g) < 0;
    return (I.sira[g] != null ? !kapaliMi(I, g) : utc(g).getUTCDay() !== 0) && TATIL.indexOf(g.slice(5)) < 0;
  }
   
  function tahmin(I, g, salon, bitti, n) {
    var d = donem('ay', g, I.bugun), son = bitti ? g : kaydir(g, -1), l = [], cal = null, ilk = true, x = son, i, T, R = { neden: null, gunler: l, kalan: 0, rakamsiz: 0, eksik: 0 };
    n = n || 6;
    if (!bitti && calismaGunu(I, g) && !sayiMi(toplamGun(I, g, salon).m2)) { R.neden = 'Bugünün verisi henüz gelmedi, tahmin yapılmadı.'; return R; }
    for (i = 0; i < 24 && l.length < n && x >= I.ilk; i++, x = kaydir(x, -1)) {
      if (!calismaGunu(I, x)) continue;
      T = toplamGun(I, x, salon);
      if (ilk && (!sayiMi(T.m2) || T.metreYok)) { R.neden = 'Son iş gününün üretimi tam bilinmiyor, tahmin yapılmadı.'; return R; }
      if (ilk && (!T.calisan || !(T.m2 > 0))) { R.neden = 'Son iş gününde üretim yok, tahmin yapılmadı.'; return R; }
      ilk = false;
      if (T.isaret !== '' || T.metreYok || !sayiMi(T.m2)) continue;
      if (cal === null) cal = T.calisan; else if (Math.abs(T.calisan - cal) > cal * 0.15) break;
      l.push(T);
    }
    if (l.length < 3) { R.neden = 'Tahmin için, benzer sayıda tezgâhın çalıştığı ve kaydı tam olan en az 3 iş günü gerekli.'; return R; }
    R.hiz = l.reduce(function (a, y) { return a + y.m2; }, 0) / l.length;
    R.hizM = l.reduce(function (a, y) { return a + y.metre; }, 0) / l.length;
    R.gercek = 0; R.m2 = 0; R.metre = 0;
    for (x = d.bas; x <= d.bit; x = kaydir(x, 1)) {
      if (x <= g) {
        T = toplamGun(I, x, salon);
        if (x <= son && calismaGunu(I, x)) { if (!sayiMi(T.m2)) R.rakamsiz++; else if (T.isaret === 'eksik kayıt' || T.isaret === 'henüz kesinleşmedi' || T.metreYok) R.eksik++; }
        R.gercek += T.m2 || 0;
        if (x > son && calismaGunu(I, x)) { R.kalan++; R.m2 += Math.max(T.m2 || 0, R.hiz); R.metre += Math.max(T.metre || 0, R.hizM); }
        else { R.m2 += T.m2 || 0; R.metre += T.metre || 0; }
      } else if (calismaGunu(I, x)) { R.kalan++; R.m2 += R.hiz; R.metre += R.hizM; }
    }
    return R;
  }
  var H = { veriMs: veriMs, tahmin: tahmin, calismaGunu: calismaGunu, kur: kur, donem: donem, makineGun: makineGun, toplamGun: toplamGun, birlestir: birlestir, kaydir: kaydir,
    makine: function (I, no, d) { return d.gunler.map(function (g) { return makineGun(I, no, g); }); },
    toplam: function (I, d, salon) { return d.gunler.map(function (g) { return toplamGun(I, g, salon); }); } };

   
  var ORTAK = { I: null, ms: 0, tur: 'gun', g: null, salon: 't', sira: 'no', ayAcik: false, mkAcik: false };    
  function ekran(o) {
    var h = MM.h, G = MM.gr, I = null, sabit = o.tezgah != null, bitti = false, okunuyor = false, yer = 0;
    var S = Object.assign({}, ORTAK, { no: sabit ? String(o.tezgah) : null }), ozette = !sabit;
    var kok = h('div', { sinif: 'dd' + (sabit ? ' dd-ic' : '') }); o.kok.appendChild(kok);
    function dug(sinif, metin, fn, ek) { var o = { type: 'button', sinif: sinif, onclick: fn }; Object.keys(ek || {}).forEach(function (k) { o[k] = ek[k]; }); return h('button', o, metin == null ? null : [].concat(metin)); }
    function donemAd(d) {
      if (d.tur === 'gun') return (d.bas === gercekGun() ? t('Bugün') + ' · ' : d.bas === kaydir(gercekGun(), -1) ? t('Dün') + ' · ' : '') + kisa(d.bas) + ' ' + t(gunAd(d.bas));
      if (d.tur === 'hafta') return kisa(d.bas) + ' – ' + kisa(d.bit);
      return t(AYLAR[+d.bas.slice(5, 7) - 1]) + ' ' + d.bas.slice(0, 4);
    }
    function gunleri(d) { return S.no ? H.makine(I, S.no, d) : H.toplam(I, d, S.salon === 't' ? null : S.salon); }
    function git(o) { Object.keys(o).forEach(function (k) { S[k] = o[k]; if (k !== 'no') ORTAK[k] = o[k]; }); if (S.g > I.bugun) S.g = I.bugun; if (S.g < I.ilk) S.g = I.ilk; ciz(); }
    function eksikYaz(x) { var y = x.kayitsiz ? t('{n} tezgâhın kaydı yok').replace('{n}', x.kayitsiz) : ''; if (y && !sayiMi(x.oran)) return y; return t(x.isaret) + (sayiMi(x.oran) ? ': ' + t('%{n} var').replace('{n}', Math.round(x.oran)) : '') + (y ? ' · ' + y : ''); }
    function supheYaz(x) { return !x.suphe ? '' : S.no ? t('metre atkıyla tutmuyor') : t('{n} tezgâhta metre atkıyla tutmuyor').replace('{n}', x.suphe); }
    function kapsamYaz(T) {
      var p = [];
      if (T.rakamsiz && sayiMi(T.m2)) p.push(t('{n} iş gününün üretimi bilinmiyor, toplamda yok').replace('{n}', T.rakamsiz));
      if (T.gecen) p.push(T.tamGun === T.gecen ? t('{n} iş gününün hepsinde tam kayıt var').replace('{n}', T.gecen) : t('{n} iş gününün {m} gününde tam kayıt var').replace('{n}', T.gecen).replace('{m}', T.tamGun));
      if (T.supheGun) p.push(t('{n} günde metre atkıyla tutmuyor').replace('{n}', T.supheGun));
      if (T.raporGun) p.push(t('{n} günde günlük raporla fark var, buradaki rakam makine sayacından').replace('{n}', T.raporGun));
      return p.join(' · ');
    }
    function ozetUc() {
      return h('div', { sinif: 'dd-uc' }, [['gun', I.eski ? 'Son veri günü' : 'Bugün'], ['hafta', 'Bu hafta'], ['ay', 'Bu ay']].map(function (x) {
        var d = donem(x[0], I.bugun, I.bugun), T = birlestir(gunleri(d)), sec = S.tur === x[0];
        return dug('dd-kutu' + (sec ? ' secili' : ''), [h('span', { metin: t(x[1]) + ' · m²' }), h('b', { metin: sayiMi(T.m2) ? say(T.m2) : t('kayıt yok') }), h('span', { metin: sayiMi(T.metre) ? say(T.metre) + ' m' : '' }),
          T.sorunlu ? h('span', { sinif: 'dd-uyari', metin: T.sorunlu + ' ' + t('iş günü eksik kayıt') }) : null], function () { git({ tur: x[0], g: I.bugun }); }, { 'aria-pressed': sec ? 'true' : 'false' });
      }));
    }
    function secici(d) {
      var tar = h('input', { type: 'date', sinif: 'dd-tarih', 'aria-label': t('Tarih seç'), min: I.ilk, max: I.bugun, value: S.g });
      tar.addEventListener('change', function () { if (tar.value) git({ g: tar.value }); });
      return h('div', { sinif: 'dd-secici' }, [
        dug('dd-ok', '‹', function () { git({ g: kaydir(d.bas, -1) }); }, { 'aria-label': t('Önceki dönem'), disabled: d.bas <= I.ilk ? 'disabled' : null }),
        h('strong', { 'aria-live': 'polite', metin: donemAd(d) }),
        dug('dd-ok', '›', function () { git({ g: kaydir(d.bit, 1) }); }, { 'aria-label': t('Sonraki dönem'), disabled: d.bit >= I.bugun ? 'disabled' : null }), tar]);
    }
    function olcu(ad, deger) { return h('div', null, [h('dt', { metin: t(ad) }), h('dd', { metin: deger })]); }
    function buyuk(l, d) {
      var T = birlestir(l), tek = d.tur === 'gun' ? l[0] : null, not = [];
      if (tek) {
        if (tek.isaret && tek.isaret !== 'sürüyor') not.push(eksikYaz(tek));
        if (tek.suphe) not.push(supheYaz(tek));
        if (tek.raporFark) not.push(!sayiMi(tek.m2) ? t('günlük raporda {n} m²').replace('{n}', say(tek.rapor)) : t('Günlük raporda {n} m² yazıyor; buradaki rakam makine sayacından').replace('{n}', say(tek.rapor)));
      }
      var uyar = tek ? tek.uyari : T.sorunlu > 0 || T.raporGun > 0, alt = tek ? not.join(' · ') : kapsamYaz(T);
      return h('div', { sinif: 'dd-toplam' }, [
        h('p', { sinif: 'dd-sayi' }, sayiMi(T.m2) ? [h('b', { metin: say(T.m2) }), ' m²', T.suren ? h('span', { sinif: 'dd-suren', metin: t(d.tur === 'gun' ? 'sürüyor' : 'bugün sürüyor') }) : null] : [h('b', { sinif: 'dd-yok', metin: T.metreYok ? t('metre yok') : t('kayıt yok') })]),
        h('dl', { sinif: 'dd-olcu' }, [olcu('Metre', say(T.metre)), S.no ? olcu('Atkı', T.atki ? say(T.atki) : '—') : olcu(tek ? 'Üreten tezgâh' : 'Üreten tezgâh (en çok)', say(T.calisan) + ' / ' + say(T.beklenen)), olcu('Verim', yuzde(T.verim)),
          S.no ? olcu('Çalışma', T.c + T.d ? saatYaz(T.c) : '—') : null, S.no ? olcu('Duruş', T.c + T.d ? saatYaz(T.d) : '—') : olcu('Duruş (üreten tezgâhlar)', T.calisan ? saatYaz(T.ud) : '—')]),
        d.bas < KUMAS_BAS && sayiMi(T.m2) ? h('p', { sinif: 'dd-not', metin: t('m² tahmini: 4 Kasım öncesinde kumaş kaydı yok, bugünkü ene göre hesaplandı.') }) : null,
        alt ? h('p', { sinif: uyar ? 'dd-uyari' : 'dd-not', metin: alt }) : null]);
    }
    function dokum(l) {
      var enCok = l.reduce(function (a, x) { return Math.max(a, x.m2 || 0); }, 0) || 1;
      return h('div', { sinif: 'dd-dokum' }, [h('div', { sinif: 'dd-satir dd-bas', 'aria-hidden': 'true' }, ['Gün', 'm²', 'Metre', 'Verim'].map(function (x) { return h('span', { metin: t(x) }); }))].concat(l.slice().reverse().map(function (x) {
        var isr = [x.isaret ? eksikYaz(x) : '', supheYaz(x), x.raporFark ? t('günlük raporda {n} m²').replace('{n}', say(x.rapor)) : ''].filter(Boolean).join(' · '), v = sayiMi(x.m2);
        return dug('dd-satir' + (S.tur === 'gun' && x.g === S.g ? ' secili' : ''), [
          h('span', { sinif: 'dd-gun' }, [h('b', { metin: kisa(x.g) }), ' ' + t(gunAd(x.g))]),
          h('span', { metin: v ? say(x.m2) : '—' }), h('span', { metin: v ? say(x.metre) : '—' }), h('span', { metin: yuzde(x.verim) }),
          h('i', { sinif: 'dd-cubuk', 'aria-hidden': 'true' }, [h('i', { sinif: x.isaret === 'eksik kayıt' ? 'kismi' : '', style: 'width:' + (v ? x.m2 / enCok * 100 : 0).toFixed(1) + '%' })]),
          isr ? h('span', { sinif: 'dd-isr' + (x.uyari ? ' dd-uyari' : ''), metin: isr }) : null], function () { git({ tur: 'gun', g: x.g }); });
      })));
    }
    function dokumKarti(d) {
      if (d.tur !== 'gun') return G.kart({ baslik: t('Gün gün'), govde: dokum(gunleri(d)) });
      var ay = donem('ay', S.g, I.bugun), k = h('details', { sinif: 'acilir-bolum dd-ac' }, [h('summary', { metin: t('Gün gün') + ' · ' + donemAd(ay) })]);
      if (S.ayAcik) k.setAttribute('open', '');
      k.addEventListener('toggle', function () { S.ayAcik = ORTAK.ayAcik = k.open; });
      k.appendChild(dokum(gunleri(ay))); return k;
    }
    function makineler(d) {
      var l = I.V.tezgah.filter(function (x) { return S.salon === 't' || x.salon === S.salon; }).map(function (x) { var gl = H.makine(I, x.no, d); return { no: x.no, T: birlestir(gl), tek: d.tur === 'gun' ? gl[0] : null }; });
      if (S.sira !== 'no') l.sort(function (a, b) { var x = a.T.m2, y = b.T.m2; if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1; return S.sira === 'cok' ? y - x : x - y; });
      var sirala = h('select', { 'aria-label': t('Sıralama') }, [['no', 'Numaraya göre'], ['cok', 'En çok üreten'], ['az', 'En az üreten']].map(function (x) { return h('option', { value: x[0], metin: t(x[1]) }); }));
      sirala.value = S.sira; sirala.addEventListener('change', function () { git({ sira: sirala.value }); });
      var ac_ = h('details', { sinif: 'acilir-bolum dd-ac' }, [h('summary', { metin: t('Tezgâh tezgâh üretim') + ' · ' + donemAd(d) + ' (' + l.length + ')' })]);
      if (S.mkAcik) ac_.setAttribute('open', '');
      ac_.addEventListener('toggle', function () { S.mkAcik = ORTAK.mkAcik = ac_.open; });
      ac_.appendChild(h('div', { sinif: 'dd-sirala' }, [h('span', { sinif: 'dd-not', metin: donemAd(d) + ' · ' + t('büyük rakam m²') }), sirala]));
      ac_.appendChild(h('div', { sinif: 'dd-izgara' }, l.map(function (x) {
        var T = x.T, isr = x.tek ? (x.tek.isaret === 'sürüyor' ? '' : x.tek.isaret) : (T.sorunlu ? T.sorunlu + ' ' + t('iş günü eksik kayıt') : ''), uy = x.tek ? x.tek.uyari : T.sorunlu > 0;
        if (x.tek ? x.tek.suphe : T.supheGun) { isr = (isr ? t(isr) + ' · ' : '') + (x.tek ? t('metre atkıyla tutmuyor') : t('{n} günde metre atkıyla tutmuyor').replace('{n}', T.supheGun)); uy = true; }
        return dug('dd-makine', [h('span', { sinif: 'dd-no', metin: x.no }), h('b', { metin: sayiMi(T.m2) ? say(T.m2) : '—' }),
          h('span', { sinif: 'dd-alt', metin: (sayiMi(T.metre) ? say(T.metre) + ' m' : '') + (T.verim != null ? ' · ' + yuzde(T.verim) : '') }),
          isr ? h('span', { sinif: 'dd-isr' + (uy ? ' dd-uyari' : ''), metin: t(isr) }) : null], function () { ac(x.no); }, { 'aria-label': t('Tezgâh') + ' ' + x.no + ', ' + (sayiMi(T.m2) ? say(T.m2) + ' m²' : t('kayıt yok')) + (isr ? ', ' + t(isr) : '') });
      })));
      return ac_;
    }
    function salonSec() {
      var b = h('select', { 'aria-label': t('Salon') }, [['t', t('Tüm salonlar')]].concat(['1', '2', '3'].map(function (s) { return [s, t('Salon') + ' ' + s]; })).map(function (x) { return h('option', { value: x[0], metin: x[1] }); }));
      b.value = S.salon; b.addEventListener('change', function () { git({ salon: b.value }); });
      return b;
    }
    function ayrinti(d) {
      if (d.tur !== 'gun') return null;
      var x = I.no[S.no].x, i = String(I.sira[S.g]), v = x.v[i], n = x.n[i], kok_ = h('div', { sinif: 'dd-ikili' });
      kok_.appendChild(G.kart({ baslik: t('Vardiyalar'), govde: v && v.length ? h('table', { sinif: 'dd-tablo', 'data-disa': '1' }, [h('thead', null, [h('tr', null, ['Vardiya', 'm²', 'Metre', 'Verim', 'Devir'].map(function (c) { return h('th', { scope: 'col', metin: t(c) }); }))]),
        h('tbody', null, ['A', 'B', 'C'].map(function (k) {
          var r = v.filter(function (y) { return y[0] === k; })[0], suan = Date.parse(S.g + 'T08:00:00+03:00') + 'ABC'.indexOf(k) * 8 * 3600000 > Date.parse(I.V.veri_saati);
          var c = r ? [say(r[1] * x.en / 100), say(r[1]), r[2] >= 30 ? yuzde(r[2] / (r[2] + r[3]) * 100) : '—', r[4] ? say(r[4]) : '—'] : [t(suan ? 'başlamadı' : 'kayıt yok'), '', '', ''];
          return h('tr', null, [h('th', { scope: 'row', metin: k + ' ' + VARD[k] })].concat(c.map(function (y) { return h('td', { metin: y }); })));
        }))]) : h('p', { sinif: 'dd-not', metin: t('Bu gün için vardiya ayrıntısı yok') }) }));
      kok_.appendChild(G.kart({ baslik: t('Duruş nedenleri'), govde: n && n.length ? h('table', { sinif: 'dd-tablo', 'data-disa': '1' }, [h('thead', null, [h('tr', null, ['Neden', 'Adet', 'Süre'].map(function (c) { return h('th', { scope: 'col', metin: t(c) }); }))]),
        h('tbody', null, n.map(function (r) { return h('tr', null, [h('th', { scope: 'row', metin: t(I.V.neden[r[0]]) }), h('td', { metin: say(r[1]) }), h('td', { metin: saatYaz(r[2]) })]); }))]) : h('p', { sinif: 'dd-not', metin: t(S.g === I.bugun ? 'Duruş nedenleri gün bitince gelir' : 'Bu gün için duruş nedeni kaydı yok') }) }));
      return kok_;
    }
    function makineUst(d) {
      var l = I.V.tezgah.map(function (x) { return x.no; }), i = l.indexOf(S.no), x = I.no[S.no].x, kumas = null, bak = d.gunler.length - 1;
      for (; bak >= 0 && !kumas; bak--) { var r = I.no[S.no].g[I.sira[d.gunler[bak]]]; if (r && r[6] != null) kumas = I.V.kumas[r[6]]; }
      var bilgi = h('p', { sinif: 'dd-not', metin: t('Salon') + ' ' + x.salon + ' · ' + t('en') + ' ' + x.en + ' cm' + (kumas ? ' · ' + kumas : '') });
      if (sabit) return bilgi;
      return h('div', { sinif: 'dd-must' }, [h('div', { sinif: 'dd-mgez' }, [dug('dd-geri', '‹ ' + t('Tüm tezgâhlar'), geri),
        h('span', null, [dug('dd-ok', '‹', function () { git({ no: l[i - 1] }); }, { 'aria-label': t('Önceki makine'), disabled: i <= 0 ? 'disabled' : null }), dug('dd-ok', '›', function () { git({ no: l[i + 1] }); }, { 'aria-label': t('Sonraki makine'), disabled: i >= l.length - 1 ? 'disabled' : null })])]),
        h('h3', { tabindex: '-1', metin: t('Tezgâh') + ' ' + S.no }), bilgi]);
    }
    function gorunum() { if (typeof o.gorunum === 'function') o.gorunum(ozette); }
    function iceri(tur, liste) { ozette = false; if (liste) ORTAK.mkAcik = S.mkAcik = true; git({ tur: tur, g: I.bugun, no: null, salon: 't' }); basaGit('.dd-geri'); }
    function ozeteDon() { ozette = true; S.no = null; ciz(); basaGit('.dd-gir'); }
    function basaGit(sec) { kok.scrollIntoView({ block: 'start' }); var b = kok.querySelector(sec); if (b) b.focus({ preventScroll: true }); }
    function ozetKart(ad, T, satir, uyari, git_, fn) {
      return dug('dd-ozk', [h('span', { sinif: 'dd-ozb' }, [h('span', { metin: ad }), h('span', { sinif: 'dd-ozg', metin: t(git_) + ' ›' })]),
        h('span', { sinif: 'dd-ozs' }, sayiMi(T.m2) ? [h('b', { metin: say(T.m2) }), ' m²', T.suren ? h('span', { sinif: 'dd-suren', metin: t('sürüyor') }) : null] : [h('b', { sinif: 'dd-yok', metin: t(T.isaret === 'henüz kayıt yok' ? 'henüz kayıt yok' : 'kayıt yok') })])]
        .concat(satir.filter(Boolean).map(function (x) { return h('span', { sinif: 'dd-oza', metin: x }); }), uyari ? [h('span', { sinif: 'dd-uyari', metin: uyari })] : []), fn);
    }
    function tahminKart(R, ay) {
      var bas = h('span', { sinif: 'dd-ozb' }, [h('span', { metin: t('Ay sonu tahmini') + ' · ' + kisa(ay.bit) })]), bin = function (n) { return say(Math.round(n / 1000) * 1000); };
      if (R.neden) return h('div', { sinif: 'dd-ozk dd-tah' }, [bas, h('span', { sinif: 'dd-ozs' }, [h('b', { sinif: 'dd-yok', metin: t('Henüz tahmin yok') })]), h('span', { sinif: 'dd-oza', metin: t(R.neden) })]);
      var oran = Math.min(100, R.gercek / R.m2 * 100);
      return h('div', { sinif: 'dd-ozk dd-tah' }, [bas, h('span', { sinif: 'dd-ozs' }, [h('b', { metin: '≈ ' + bin(R.m2) }), ' m²']),
        h('span', { sinif: 'dd-cubuk', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + oran.toFixed(1) + '%' })]),
        h('span', { sinif: 'dd-oza', metin: '≈ ' + bin(R.metre) + ' m · ' + t('gerçekleşen') + ': %' + Math.round(oran) }),
        h('span', { sinif: 'dd-oza', metin: t('Kaydı tam son {n} iş gününün ortalaması günde ≈ {h} m². Ayın kalanı {k} iş günü{b}. Tezgâhlar böyle çalışmayı sürdürürse bu rakama ulaşılır.').replace('{n}', R.gunler.length).replace('{h}', bin(R.hiz)).replace('{k}', R.kalan).replace('{b}', calismaGunu(I, I.bugun) ? ' ' + t('(bugün dahil)') : '') })]);
    }
    function ozetCiz() {
      var g = toplamGun(I, I.bugun, null), dn = toplamGun(I, kaydir(I.bugun, -1), null), ay = donem('ay', I.bugun, I.bugun), gl = H.toplam(I, ay, null), A = birlestir(gl), gecen = gl.filter(function (x) { return x.g < I.bugun && calismaGunu(I, x.g); }).length, metresiz = gl.filter(function (x) { return x.g < I.bugun && x.metreYok && !x.isaret; }).length, ms = veriMs(I.V.veri_saati), taze = Date.now() - ms < 45 * 60000 && Date.now() - ms > -5 * 60000, not = [], buAy = ay.bas.slice(0, 7) === gercekGun().slice(0, 7);
      var R = I.eski || !(ms >= Date.parse(I.bugun + 'T08:00:00+03:00')) ? { neden: 'Bugünün verisi henüz gelmedi, tahmin yapılmadı.' } : !taze ? { neden: ms > Date.now() ? 'Veri saati ileride görünüyor, tahmin yapılmadı.' : 'Makine verisi gecikmeli, tahmin yapılmadı.' } : tahmin(I, I.bugun, null);
      var saat = g.suren && ms >= Date.parse(I.bugun + 'T08:00:00+03:00') ? '08:00–' + new Date(ms + 3 * 3600000).toISOString().slice(11, 16) + ' · ' : '';
      if (!taze) kok.appendChild(saatCiz());
      kok.appendChild(h('div', { sinif: 'dd-oz' }, [
        ozetKart((I.eski ? t('Son veri günü') : t('Bugün')) + ' · ' + kisa(I.bugun) + ' ' + t(gunAd(I.bugun)), g, [sayiMi(g.metre) ? saat + say(g.metre) + ' m · ' + t('{a} / {b} tezgâh').replace('{a}', say(g.calisan)).replace('{b}', say(g.beklenen)) : g.kapali ? t('kapalı gün') : '',
          I.eski ? '' : t(dn.isaret === '' && !dn.metreYok ? 'Dün (tam gün)' : 'Dün') + ': ' + (sayiMi(dn.m2) && !(dn.kapali && !dn.calisan) ? say(dn.m2) + ' m²' + (dn.isaret || dn.metreYok ? ' · ' + t(dn.isaret || 'eksik kayıt') : '') : t(dn.isaret || 'kayıt yok'))], g.isaret && g.isaret !== 'sürüyor' && g.uyari ? eksikYaz(g) : '', 'Günü gör', function () { iceri('gun'); }),
        ozetKart(t(buAy ? 'Bu ay' : 'Son veri ayı') + ' · ' + t(AYLAR[+ay.bas.slice(5, 7) - 1]) + ' ' + ay.bas.slice(0, 4), A, [[sayiMi(A.metre) ? say(A.metre) + ' m' : '', gecen ? t('{n} iş günü geçti').replace('{n}', gecen) : ''].filter(Boolean).join(' · ')], '', 'Ayı gör', function () { iceri('ay'); }),
        tahminKart(R, ay)]));
      if (A.rakamsiz) not.push(t(R.neden ? '{n} iş gününün üretimi bilinmiyor; ay toplamında yok.' : '{n} iş gününün üretimi bilinmiyor; ay toplamında ve tahminde yok.').replace('{n}', A.rakamsiz));
      if (A.sorunlu + metresiz > A.rakamsiz) not.push(t(R.neden ? '{n} iş gününün kaydı eksik; ay toplamı düşük kalabilir.' : '{n} iş gününün kaydı eksik; ay toplamı ve tahmin düşük kalabilir.').replace('{n}', A.sorunlu + metresiz - A.rakamsiz));
      if (A.raporGun) not.push(t('{n} günde günlük raporla fark var; buradaki rakam makine sayacından.').replace('{n}', A.raporGun));
      if (not.length) kok.appendChild(h('p', { sinif: 'dd-uyari', metin: not.join(' ') }));
      kok.appendChild(dug('dd-gir', [h('span', { metin: t('Makine makine detay') }), h('span', { 'aria-hidden': 'true', metin: '›' })], function () { iceri('gun', true); }));
      if (taze) kok.appendChild(saatCiz());
      kok.appendChild(h('p', { sinif: 'dd-not dd-dip', metin: t('Gün 08:00’de başlar; gece vardiyası başladığı güne yazılır.') }));
    }
    function dip() { return h('p', { sinif: 'dd-not dd-dip', metin: t('Gün 08:00’de başlar; gece vardiyası başladığı güne yazılır.') + ' ' + t('Makinelerin çalışma ve duruş kaydı en az %98 ise gün tam sayılır.') }); }
    function saatCiz() {
      var ms = Date.parse(I.V.veri_saati), eski = !(Date.now() - ms < 45 * 60000);
      return h('p', { sinif: eski ? 'dd-uyari' : 'dd-not', metin: t('Veri') + ': ' + (isNaN(ms) ? '—' : kisa(new Date(ms + 3 * 3600000).toISOString().slice(0, 10)) + ' ' + new Date(ms + 3 * 3600000).toISOString().slice(11, 16)) + (eski ? ' · ' + t('gecikmeli') : '') + (I.V.vardiya_canli === false ? ' · ' + t('vardiya kaydı eski') : '') });
    }
    function ciz() {
      if (bitti || !I) return;
      I.eski = I.bugun < gercekGun();
      var odak = document.activeElement, iz = odak && kok.contains(odak) ? odak.getAttribute('aria-label') || odak.textContent : null, d = donem(S.tur, S.g, I.bugun);
      kok.textContent = ''; gorunum();
      if (ozette) { ozetCiz(); if (iz) odakla(iz); return; }
      if (!sabit && !S.no) kok.appendChild(dug('dd-geri', '‹ ' + t('Dokuma özeti'), ozeteDon));
      if (S.no) kok.appendChild(makineUst(d));
      kok.appendChild(h('div', { sinif: 'dd-ust' }, [S.no ? null : salonSec(), saatCiz()]));
      kok.appendChild(ozetUc()); kok.appendChild(secici(d));
      kok.appendChild(buyuk(gunleri(d), d));
      if (S.no) { var a = ayrinti(d); if (a) kok.appendChild(a); }
      kok.appendChild(dokumKarti(d));
      if (!S.no) kok.appendChild(makineler(d));
      kok.appendChild(dip(d));
      if (iz) odakla(iz);
    }
    function odakla(iz) { var b = [].slice.call(kok.querySelectorAll('button,select,input')).filter(function (x) { return (x.getAttribute('aria-label') || x.textContent) === iz; })[0]; if (b) b.focus({ preventScroll: true }); }
    function ac(no) {
      no = String(no); ozette = false; if (!I) { S.no = no; return; } if (!I.no[no]) return;
      if (!S.no) yer = window.pageYOffset; git({ no: no }); kok.scrollIntoView({ block: 'start' }); var b = kok.querySelector('h3'); if (b) b.focus({ preventScroll: true });
    }
    function geri() { git({ no: null }); window.scrollTo(0, yer); }
    function kullan(Y) {
      if (sabit && !Y.no[S.no]) throw new Error('bos');
      var once = I && I.bugun; I = Y; if (!S.g || S.g === once) S.g = I.bugun;
      if (S.no && !I.no[S.no]) S.no = null;
      ciz();
    }
    async function oku(yeniden) {    
      if (okunuyor || bitti) return; okunuyor = true;
      try {
        if (!yeniden && ORTAK.I && ORTAK.I !== I && Date.now() - ORTAK.ms < 4 * 60000) { kullan(ORTAK.I); return; }
        var r = await window.MMVeri.oku('fabrika', 'dokuma-detay'), v = r && r.veri;
        if (!v || v.surum !== 1 || !v.gunler || !v.gunler.length) throw new Error('bos');
        ORTAK.I = kur(v); ORTAK.ms = Date.now(); if (!bitti) kullan(ORTAK.I);
      } catch (e) { if (!I && !bitti) { kok.textContent = ''; if (typeof o.gorunum === 'function') o.gorunum(false); kok.appendChild(h('p', { sinif: 'dd-not', metin: t('Dokuma detayı') + ': ' + t('Kayıt yok') })); kok.appendChild(dug('dd-geri', t('Yeniden dene'), oku)); } else if (I) ciz(); }
      finally { okunuyor = false; }
    }
    kok.appendChild(G.iskelet('kart', 3)); oku();
    var tmr = setInterval(function () { if (!kok.isConnected) { kapat(); return; } if (!document.hidden && kok.offsetParent) oku(); }, 5 * 60000);
    function kapat() { bitti = true; clearInterval(tmr); }
    return { ac: ac, yenile: function () { return oku(); }, kapat: kapat };
  }
  MM.dokumaDetay = ekran; MM.dokumaDetay.hesap = H;
})();
