



(function () {
  'use strict';
  var MM = window.MM, h = MM.h, G = MM.gr;
  var YENILE_MS = 30000, EK_MS = 5 * 60000;   
  function say(n) { return n == null ? '—' : Math.round(n).toLocaleString('tr-TR'); }
  function bekleniyor(ad) { return h('p', { sinif: 'me-soluk', metin: ad + ': Kayıt yok' }); }

  var ESKI_MS = 3 * 60000;   
  

  function panoVerisi(html) {
    var a = '/*VERI:mabotex*/', b = '/*/VERI:mabotex*/', i = html.indexOf(a), j = html.indexOf(b);
    if (i < 0 || j < i) return null;
    try { return JSON.parse(html.slice(i + a.length, j)); } catch (e) { return null; }
  }
  function canliListe(p) {   
    var akis = {}, F = MM.fabrika, m = F.rozetMantik(p, Date.now()), j = 0;
    (((p.akis || {}).hatlar) || []).forEach(function (x) { akis[x.hat] = x.ornekler || []; });
    return (p.hatlar || []).map(function (hh) {
      var o = akis[hh.hat] || [], son = o.length ? o[o.length - 1] : {}, hiz = hh.hiz_dk || 0, adet = hh.vardiya_uretilen;
      var cal = hh.durum === 'calisiyor' && hiz > 0 && (!son.durum || son.durum === 'calisiyor') && adet != null;
      var taze = hh.kapali === true ? false : !!(m.hatlar[j] && m.hatlar[j++].taze);
      return { hat: hh.hat, adet: adet, hiz_dk: cal ? hiz : 0, hiz: mSayi(hh.hiz_dk) ? hh.hiz_dk : null, calisiyor: !!cal, adet_tahmin: !!hh.uretilen_tahmin, veri_yas_sn: hh.veri_yas_sn || 0,
        sinif: hh.kapali === true ? 'kapali' : F.hatSinifi(hh.durum, taze), gecikmeli: hh.kapali !== true && !taze && hh.durum !== 'no_data', neden: hh.neden, sure: hh.durus_sure_dk, enAz: hh.durus_sure_en_az,
        gun: hh.gun_uretilen, kismi: hh.kismi === true, supheli: F.supheliMi(hh) };
    });
  }
  function yedekListe(d) {   
    var gun = {}, asof = Date.parse(d.pano_asof || d.asof);    
    (d.tahmin || []).forEach(function (x) { if (x && x.hat != null) gun[x.hat] = x.gun_uretilen; });
    return (d.canli || []).map(function (c) {
      var taze = mSayi(c.veri_yas_sn) && (Date.now() - asof) / 1000 + c.veri_yas_sn <= 900, cal = c.calisiyor === true && c.durum === 'calisiyor' && taze;
      return Object.assign({}, c, { calisiyor: cal, hiz: mSayi(c.hiz_dk) ? c.hiz_dk : null, sinif: MM.fabrika.hatSinifi(c.durum || 'unknown', taze), gecikmeli: !taze, gun: gun[c.hat], supheli: true });    
    });
  }
   
  function adimSonuc(o, simdi) {
    var eskidi = !o.veriMs || (simdi - o.veriMs + (o.c.veri_yas_sn || 0) * 1000) > ESKI_MS;
    if (eskidi || !o.artar || o.c.adet == null) return { eskidi: eskidi, deger: null };
    return { eskidi: false, deger: o.c.adet + o.c.hiz_dk * (simdi - o.t0) / 60000 };
  }
   
  var DK_ILK = 20;
  var UD = null;   
  function mSayi(v) { return typeof v === 'number' && isFinite(v); }
  function m2Yaz(n) { return n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  var DV = null;   
  function dokumaYeni(dv) {    
    if (!dv || !Array.isArray(dv.tezgahlar) || !dv.ozet) return null;
    var oz = dv.ozet;
    if (!dv.tezgahlar.some(function (x) { return x && 'm2_vardiya' in x; }) && !('m2_vardiya' in oz)) return null;
    var l = dv.tezgahlar.filter(function (x) { return x && x.no != null && x.salon != null; }).map(function (x) { return { no: x.no, salon: x.salon, m2: mSayi(x.m2_vardiya) ? x.m2_vardiya : null, en: mSayi(x.en_cm) ? x.en_cm : null }; });
    if (!l.length) return null;
    var sm = {}; (dv.salonlar || []).forEach(function (s) { if (s && s.salon != null) sm[String(s.salon)] = s; });
    return { ad: '', zaman: dv.veri_zamani || dv.asof || '', liste: l, yeni: true, salonM2: sm,
      vardiya: mSayi(oz.m2_vardiya) ? oz.m2_vardiya : null, bugun: mSayi(oz.m2_bugun) ? oz.m2_bugun : null, tanimsizTezgah: mSayi(oz.m2_tanimsiz_tezgah) ? oz.m2_tanimsiz_tezgah : 0,
      bugunKaynak: (typeof oz.m2_bugun_kaynak === 'string' && /(\d+\/\d+)\s*tezg/i.test(oz.m2_bugun_kaynak)) ? oz.m2_bugun_kaynak.match(/(\d+\/\d+)\s*tezg/i)[1] : '',
      enYok: mSayi(oz.m2_en_yok) ? oz.m2_en_yok : null, olcumYok: mSayi(oz.m2_olcum_yok) ? oz.m2_olcum_yok : null };
  }
  function dokumaGecerli(d) {    
    var yn = dokumaYeni(DV); if (yn) return yn;
    var m = d && d.dokuma_m2;
    if (!m || typeof m !== 'object' || !Array.isArray(m.liste)) return null;
    var l = m.liste.filter(function (x) { return x && x.no != null && x.salon != null; });
    return l.length ? { ad: (m.donem && typeof m.donem.ad === 'string') ? m.donem.ad : '', zaman: (m.donem && m.donem.veri_zamani) || '', liste: l } : null;
  }
  function dokumaSalonlar(l) {    
    var o = {}, sira = [];
    l.forEach(function (x) { var s = String(x.salon); if (!o[s]) { o[s] = { salon: s, toplam: 0, sayi: 0, tanimsiz: 0 }; sira.push(s); } if (mSayi(x.m2)) { o[s].toplam += x.m2; o[s].sayi++; } else o[s].tanimsiz++; });
    return sira.sort(function (a, b) { return (parseFloat(a) - parseFloat(b)) || (a < b ? -1 : 1); }).map(function (s) { return o[s]; });
  }
  function dokumaSirala(l, salon) {    
    return l.filter(function (x) { return salon === 't' || String(x.salon) === salon; }).slice().sort(function (a, b) {
      var A = mSayi(a.m2), B = mSayi(b.m2);
      if (A && B) return (b.m2 - a.m2) || (String(a.no) < String(b.no) ? -1 : 1);
      if (A !== B) return A ? -1 : 1;
      return String(a.no) < String(b.no) ? -1 : 1;
    });
  }
  function dokumaToplam(l) { return l.reduce(function (t, x) { return mSayi(x.m2) ? t + x.m2 : t; }, 0); }
  var saatTr = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hour12: false });
  function saatYaz(iso) { var t = Date.parse(iso); return isNaN(t) ? '' : saatTr.format(new Date(t)); }
  MM.makineEkSinama = { adimSonuc: adimSonuc, ESKI_MS: ESKI_MS, dokumaGecerli: dokumaGecerli, dokumaSalonlar: dokumaSalonlar, dokumaSirala: dokumaSirala, dokumaToplam: dokumaToplam, m2Yaz: m2Yaz };
   
   
  var acikDurum = { canli: false, tahmin: !(window.matchMedia && window.matchMedia('(max-width: 599px)').matches) };   
  function acilir(anahtar, ozet, icerik) {
    var ac = h('details', { sinif: 'acilir-bolum me-ac' }, [ozet, icerik]);
    if (acikDurum[anahtar]) ac.setAttribute('open', '');
    ac.addEventListener('toggle', function () { acikDurum[anahtar] = ac.open; });
    return ac;
  }
  var SIRA = { duran: 0, veri: 1, calisan: 2, kapali: 3 };
  function altMetin(c, adet, eski) {   
    var t = window.MM.t || function (x) { return x; };
    var canli = !eski && c.sinif === 'calisan';   
    var v = t('Vardiya') + ' ' + (adet == null ? t('veri yok') : (canli && c.calisiyor ? '≈ ' : c.adet_tahmin ? '~' : '') + say(adet));
    if (eski) return v + ' · ' + t('artmıyor');
    return v + (canli && c.hiz != null ? ' · ' + say(c.hiz) + '/' + t('dk') : '');
  }
  function canliCiz(kutu, liste, veriMs, durum) {
    kutu.textContent = '';
    var ogeler = [], simdi = Date.now(), t = window.MM.t || function (x) { return x; }, F = MM.fabrika;
    liste.slice().sort(function (a, b) { return SIRA[a.sinif] - SIRA[b.sinif]; }).forEach(function (c) {
      var eski = (simdi - veriMs + (c.veri_yas_sn || 0) * 1000) > ESKI_MS, artar = c.calisiyor && !eski && c.sinif === 'calisan';
      var durumYazi = c.sinif === 'duran' ? t('Duruyor') + ' · ' + F.sureYaz(c.sure, c.enAz) : c.sinif === 'kapali' ? t('Kapalı') : c.sinif === 'veri' ? t(c.gecikmeli ? 'Veri gecikmeli' : 'Veri yok') : (eski ? t('veri gecikmeli') : '');
      var alt = h('div', { sinif: 'me-canli-alt', metin: altMetin(c, c.adet, eski) });
      var gunVar = mSayi(c.gun);
      var k = h('div', { sinif: 'me-canli-kutu' + (c.sinif === 'calisan' ? ' ok' : c.sinif === 'duran' ? ' dur dus' : ' dur yok') }, [
        h('div', { sinif: 'me-canli-hat', metin: F.hatAdi(c.hat) }),
        h('div', { sinif: 'me-canli-durum', metin: durumYazi }),
        c.neden && c.sinif === 'duran' ? h('div', { sinif: 'me-canli-neden', title: c.neden, metin: c.neden }) : null,
        h('div', { sinif: 'me-canli-gun' }, [h('span', { sinif: 'me-canli-sayi' + (gunVar ? '' : ' bos'), metin: gunVar ? (c.kismi ? '≥ ' : '') + say(c.gun) : t('veri yok') }),
          h('span', { sinif: 'me-canli-bugun' + (c.supheli ? ' tahmin' : ''), metin: c.supheli && gunVar ? t('Bugün · tahmin') : t('Bugün') })]),
        alt]);
      kutu.appendChild(k);
      ogeler.push({ c: c, alt: alt, k: k, t0: simdi, artar: artar, veriMs: veriMs, eskiydi: eski });
    });
    durum.canli = ogeler;
  }
  function vardiyaSatirlari(kutu, liste) {   
    kutu.textContent = '';
    liste.forEach(function (c) { kutu.appendChild(h('div', { sinif: 'me-vo-satir' }, [h('b', { metin: MM.fabrika.hatAdi(c.hat) }), h('div', { sinif: 'me-canli-vard', 'data-hat': c.hat })])); });
  }

   
  var saatBicim = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', hour12: false });
  function vardiyaAdi(sure, saat) {
    if (sure === 12) return VARDIYALAR[saat >= 8 && saat < 20 ? 0 : 2];
    if (sure === 8) return VARDIYALAR[saat < 8 ? 2 : saat < 16 ? 0 : 1];
    return null;
  }
  function vardiyaMetin(bilgi, saat) {
    var t = window.MM.t || String, ad = vardiyaAdi(bilgi && bilgi.saat, saat);
    if (ad) {
      var aralik = bilgi.saat === 12 ? ['08:00–20:00', '', '20:00–08:00'] : ['08:00–16:00', '16:00–24:00', '00:00–08:00'];
      return t('Vardiya') + ': ' + bilgi.sistem + ' · ' + t(ad) + ' ' + aralik[VARDIYALAR.indexOf(ad)];
    }
    return t('Vardiya') + ': ' + t('veri yok');
  }
   
  function vardiyaYaz(kutu, vardMap, opMap) {
    var saat = parseInt(saatBicim.format(new Date()), 10) % 24, t = window.MM.t || function (x) { return x };
    var bas = kutu.querySelector('summary'); if (bas) bas.textContent = t(opMap ? 'Vardiya ve operatör' : 'Vardiya');
    Array.prototype.forEach.call(kutu.querySelectorAll('.me-canli-vard'), function (e) {
      var hat = e.getAttribute('data-hat');
      e.textContent = vardiyaMetin(vardMap[hat], saat);
      if (opMap) {
        var ad = opMap[hat];
        e.appendChild(h('div', { metin: t('Operatör') + ': ' + (ad ? ad : t('Bağlı veri yok')) }));
      }
    });
  }

  function paretoBolum(p) {
    if (!p || !p.liste || !p.liste.length) return bekleniyor('Duruş nedeni');
    var mx = Math.max.apply(null, p.liste.map(function (x) { return x.dk; }).concat([1]));
    var og = p.liste.map(function (x) { return { e: x.ad, d: x.dk, etiketDeger: say(x.dk) + ' dk', renk: x.girilmedi ? 'var(--gri)' : 'var(--s1)' }; });
    var pay = p.toplam_dk ? Math.round(100 * p.girilmedi_dk / p.toplam_dk) : 0;
    return h('div', null, [G.yatay(og, { maks: mx }), h('p', { sinif: 'me-soluk', metin: 'Vardiya: ' + p.vardiya + ' · toplam ' + say(p.toplam_dk) + ' dk · %' + pay + ' neden girilmedi (gri). Neden girilmedi satırı sıfır değil, kayıt eksiğidir.' })]);
  }

  function seritBolum(s) {
    if (!s || !s.length) return bekleniyor('Zaman şeridi');
    var k = h('div', { sinif: 'me-serit' });
    s.forEach(function (x) {
      var yol = h('div', { sinif: 'me-serit-yol', role: 'img', 'aria-label': 'Hat ' + x.hat + ' durum şeridi' });
      (x.durumlar || '').split('').forEach(function (c) { yol.appendChild(h('i', { sinif: 'me-d-' + (c === 'n' ? 'n' : c === 's' ? 's' : c === 'd' ? 'd' : 'x') })); });
      k.appendChild(h('div', { sinif: 'me-serit-satir' }, [h('span', { sinif: 'me-serit-hat', metin: x.hat }), yol]));
    });
    k.appendChild(G.lejant([['Çalıştı', 'var(--yesil)'], ['Yavaş', 'var(--sari)'], ['Durdu', 'var(--kirmizi)'], ['Veri yok', 'var(--gri)']]));
    k.appendChild(h('p', { sinif: 'me-soluk', metin: 'Her dilim 15 dakika' }));
    return k;
  }

  function oeeBolum(o) {
    if (!o || !o.length) return bekleniyor('OEE');
    var f = function (v) { return v == null ? '—' : v.toFixed(1).replace('.', ','); };
    var t = h('table', { sinif: 'me-oee-tablo' }, [h('thead', null, [h('tr', null, ['Hat', 'OEE %', 'Kullanılabilirlik', 'Performans', 'Kalite'].map(function (c) { return h('th', { scope: 'col', metin: c }); }))]),
      h('tbody', null, o.map(function (x) { return h('tr', null, [h('td', { metin: x.hat + (x.gecici ? ' (geçici)' : '') }), h('td', { metin: x.oee == null ? '—' : f(x.oee) }), h('td', { metin: f(x.kullanilabilirlik) }), h('td', { metin: f(x.performans) }), h('td', { metin: f(x.kalite) })]); }))]);
    return h('div', null, [h('div', { sinif: 'me-tablo-kaydir' }, [t])]);
  }

  function alarmDisi(x) { return !x || x.alarm === 'bizim-taraf' || /\bAPI\b/i.test(String(x.hat || '')); }   
  function alarmToplam(a) {   
    if (!a || typeof a.toplam !== 'number') return null;
    return Math.max(0, a.toplam - (a.son || []).filter(alarmDisi).length);
  }
  function alarmBolum(a) {
    if (!a || !a.vardiyalar) return bekleniyor('Alarm geçmişi');
    var v = h('div', { sinif: 'me-vardiya' }, a.vardiyalar.map(function (x) {
      return h('div', null, [h('span', { metin: x.ad + ' · ' + x.saat }), h('b', { metin: say(x.adet) + ' alarm' }), h('span', { metin: say(x.dk) + ' dk toplam' }), h('span', { sinif: 'me-soluk', metin: x.neden_girildi + ' / ' + x.adet + ' kayıtta neden girilmiş' })]);
    }));
    var ALARM_AD = { 'hat-durus': 'Hat durdu', 'dusuk-uretim': 'Düşük üretim' };   
    var alarmAd = function (k) { return ALARM_AD[k] || (k ? String(k).replace(/-/g, ' ').replace(/^./, function (c) { return c.toLocaleUpperCase('tr-TR'); }) : 'Alarm'); };
    var sonMakine = (a.son || []).filter(function (x) { return !alarmDisi(x); });   
    var l = G.ilkN(sonMakine, function (x) { return h('div', { sinif: 'me-alarm-satir' }, [h('span', { metin: x.bas + ' · ' + x.hat }), h('span', { metin: alarmAd(x.alarm) + ' · ' + say(x.dk) + ' dk · ' + x.vardiya })]); }, { n: 10, sinif: 'me-alarm-liste' });
    return h('div', null, [v, l, h('p', { sinif: 'me-soluk', metin: 'Son 24 saatte ' + say(alarmToplam(a)) + ' alarm (kapananlar dahil); kişi adı yok.' })]);
  }

  function tahminBolum(t) {
    var s = (t || []).filter(function (x) { return x.tahmin != null; });
    if (!s.length) return bekleniyor('Gün sonu tahmini');
    var og = s.map(function (x) { return { e: 'Hat ' + x.hat, d: x.tahmin, alt: x.gun_hedef ? 'hedef ' + say(x.gun_hedef) : '', etiketDeger: say(x.tahmin) + ' (tahmin)', renk: 'var(--tahmin)' }; });
    var trt = window.MM.t || function (x) { return x };   
    return h('div', null, [acilir('tahmin', h('summary', { metin: trt('Hat bazında tahmin') + ' (' + s.length + ')' }), G.yatay(og, {})), h('p', { sinif: 'me-soluk', metin: 'Tahmin: bugünkü üretim + bugünkü ortalama hız × kalan planlı süre. Ölçüm değildir.' })]);
  }

   
  function dokumaKart(v, durum, yeniden) {
    var tr = window.MM.t || function (x) { return x };
    var sal = dokumaSalonlar(v.liste), toplam = dokumaToplam(v.liste), tanim = v.liste.filter(function (x) { return !mSayi(x.m2); }).length;
    var udSay = UD ? v.liste.filter(function (x) { return UD[String(x.no)]; }).length : 0;
    var sifirHepsi = !v.liste.some(function (x) { return mSayi(x.m2) && x.m2 > 0; });   
    var dkEski = Date.now() - Date.parse(v.zaman) > ESKI_MS * 5;   
    var alt = [v.ad, dkEski ? tr('(gecikmeli)') : ''].filter(Boolean).join(' · ');
    var m2Metin = function (n) { return mSayi(n) ? m2Yaz(n) + ' m²' : '—'; };
    var ozet = v.yeni
      ? h('div', { sinif: 'me-dk-ozet me-dk-ikili' }, [
        h('div', { sinif: 'me-dk-kutu me-dk-toplam' }, [h('span', { sinif: 'me-soluk', metin: tr('Bu vardiya m²') }), h('b', { metin: m2Metin(v.vardiya) })]),
        h('div', { sinif: 'me-dk-kutu me-dk-toplam' }, [h('span', { sinif: 'me-soluk', metin: tr('Bugün m²') }), h('b', { metin: m2Metin(v.bugun) })].concat(v.bugunKaynak && mSayi(v.bugun) ? [h('span', { sinif: 'me-soluk', metin: v.bugunKaynak + ' ' + tr('tezgâh') })] : []))])
      : h('div', { sinif: 'me-dk-ozet' }, [h('div', { sinif: 'me-dk-kutu me-dk-toplam' }, [h('span', { sinif: 'me-soluk', metin: tr('Toplam') }), h('b', { metin: sifirHepsi ? '—' : m2Yaz(toplam) + ' m²' })])]);
    var salonlar = h('div', { sinif: 'me-dk-salonlar', style: 'grid-template-columns:repeat(' + Math.max(sal.length, 1) + ',minmax(0,1fr))' }, sal.map(function (s) {
      var sy = v.yeni ? (v.salonM2[s.salon] || {}).m2_vardiya : null;
      return h('div', { sinif: 'me-dk-kutu' }, [h('span', { sinif: 'me-soluk', metin: salonAdi(s.salon) }), h('b', { metin: v.yeni ? (mSayi(sy) ? m2Yaz(sy) + ' m²' : '—') : (s.sayi && !sifirHepsi ? m2Yaz(s.toplam) : '—') })]);
    }));
    var govde = h('div', null, [ozet, salonlar]);
    if (v.yeni) tanim = v.tanimsizTezgah;
    if (sifirHepsi && !v.yeni) govde.appendChild(h('p', { sinif: 'me-soluk me-uyari', metin: udSay >= v.liste.length - tanim ? tr('Planlı üretim dışı') + ' · ' + say(udSay) : tr('Tüm tezgâhlar 0 bildiriyor; ölçüm gelmedi sayıldı, toplam yazılmadı') }));
    var ayriNot = v.yeni && (v.enYok != null || v.olcumYok != null);
    if (ayriNot) {
      if (v.olcumYok > 0) govde.appendChild(h('p', { sinif: 'me-soluk', metin: tr('Ölçüm gelmeyen {n} tezgâh m²\'ye girmedi').replace('{n}', say(v.olcumYok)) }));
      if (v.enYok > 0) govde.appendChild(h('p', { sinif: 'me-soluk', metin: tr('En bilgisi olmayan {n} tezgâh m²\'ye girmedi').replace('{n}', say(v.enYok)) }));
    } else if (tanim) govde.appendChild(h('p', { sinif: 'me-soluk', metin: v.yeni ? tr('{n} tezgâh m²\'ye girmedi (ölçüm ya da en bilgisi yok)').replace('{n}', say(tanim)) : tr('{n} tezgahta m² bilgisi tanımsız (toplama katılmadı)').replace('{n}', say(tanim)) }));
    var ac = h('details', { sinif: 'acilir-bolum me-dk-ac' }, [h('summary', { metin: tr('Tezgah bazında') })]);
    if (durum.acik) ac.setAttribute('open', '');
    ac.addEventListener('toggle', function () { durum.acik = ac.open; });
    var liste = h('div');
    function listeCiz() {
      liste.textContent = '';
      var tum = dokumaSirala(v.liste, durum.salon), gor = tum.slice(0, durum.n);
      liste.appendChild(G.cipler([['t', tr('Tümü')]].concat(sal.map(function (s) { return [s.salon, salonAdi(s.salon)]; })), durum.salon, function (id) { durum.salon = id; durum.n = DK_ILK; listeCiz(); }, tr('Salon süzgeci')));
      liste.appendChild(h('div', { sinif: 'me-dk-izgara' }, gor.map(function (x) {
        var sayi = mSayi(x.m2), disi = !!(UD && UD[String(x.no)]);
        return h('div', { sinif: 'me-dk-hucre' + (disi ? ' tanimsiz' : (sayi && x.m2 === 0 ? ' sifir' : '') + (sayi ? '' : ' tanimsiz')) }, [h('span', { metin: String(x.no) + (v.yeni ? ' · ' + (mSayi(x.en) ? say(x.en) + ' cm' : '—') : '') }), h('b', { metin: disi ? tr('üretim dışı') : (sayi ? m2Yaz(x.m2) + (v.yeni ? ' m²' : '') : (v.yeni ? '—' : tr('tanımsız'))) })]);
      })));
      if (tum.length > gor.length) liste.appendChild(h('button', { type: 'button', sinif: 'mini-dugme', metin: tr('Daha fazla göster'), onclick: function () { durum.n += DK_ILK; listeCiz(); } }));
    }
    listeCiz();
    ac.appendChild(liste); govde.appendChild(ac);
    return G.kart({ baslik: tr('Dokuma m²'), alt: alt, govde: govde });
  }

   
   
  function salonAdi(s) { var t = window.MM.t || function (x) { return x; }; return /^salon /i.test(String(s)) ? String(s) : t('Salon') + ' ' + s; }
  function tezgahSatiri(x) {
    var t = window.MM.t || function (x) { return x; }, duran = x.durum === 'durdu' || x.durum === 'sorunlu', cal = x.durum === 'calisiyor';
    var durumY = cal ? t('Çalışıyor') : duran ? t('Duruyor') + ' · ' + MM.fabrika.sureYaz(x.durus_sure_dk, x.durus_sure_en_az) + (x.durus_neden ? ' · ' + x.durus_neden : '') : t('Veri yok') + (x.veri_yok_neden ? ' · ' + x.veri_yok_neden : '');
    var detayVar = typeof MM.dokumaDetay === 'function';
    var ic = [
      h('span', { sinif: 'me-tz-ust' }, [h('b', { metin: String(x.no) }), h('span', { sinif: 'me-soluk', metin: (x.salon != null ? salonAdi(x.salon) : t('Salon') + ': ' + t('veri yok')) + ' · ' + (x.urun || t('Ürün') + ': ' + t('veri yok')) })]),
      h('span', { sinif: 'me-tz-durum ' + (cal ? 'cal' : duran ? 'dur' : 'yok'), metin: durumY }),
      h('span', { sinif: 'me-tz-sayi' }, [
        h('span', { metin: t('Vardiya') + ': ' + (mSayi(x.metre_vardiya) ? say(x.metre_vardiya) + '\u00a0m' : t('veri yok')) + (mSayi(x.m2_vardiya) ? ' · ' + x.m2_vardiya.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + '\u00a0m²' : '') + ' · ' }),
        h('span', { sinif: cal && x.verim === 0 ? 'me-uyari' : '', metin: t('Verim') + ': ' + (mSayi(x.verim) ? '%' + say(x.verim) : t('veri yok')) })])];
    if (!detayVar) return h('div', { sinif: 'me-tz' }, ic);
    var sar = h('div', { sinif: 'me-tz-sar' });
    var d = h('button', { type: 'button', sinif: 'me-tz tikla', 'aria-expanded': 'false' }, ic);
    d.addEventListener('click', function () {
      var eski = sar.querySelector('.me-dokuma-detay-satir');
      if (eski) { sar.removeChild(eski); sar.classList.remove('acik'); d.setAttribute('aria-expanded', 'false'); return; }
      var k = h('div', { sinif: 'me-dokuma-detay-satir' }); sar.appendChild(k); sar.classList.add('acik'); d.setAttribute('aria-expanded', 'true');
      try { MM.dokumaDetay({ kok: k, tezgah: x.no }); } catch (e) { sar.removeChild(k); sar.classList.remove('acik'); d.setAttribute('aria-expanded', 'false'); }
    });
    sar.appendChild(d); return sar;
  }
  function dokumaSekme(kok, d, durum) {
    var t = window.MM.t || function (x) { return x; }, oz = (DV && DV.ozet) || {}, l = (DV && Array.isArray(DV.tezgahlar) ? DV.tezgahlar : []).filter(function (x) { return x && x.no != null; });
    var zaman = DV ? (DV.veri_zamani || DV.asof) : null, eski = !!zaman && !(Date.now() - Date.parse(zaman) <= ESKI_MS * 5);
    var saatMetin = t('Veri saati') + ': ' + (saatYaz(zaman) || t('veri yok')) + (eski ? ' ' + t('(gecikmeli)') : '') + (mSayi(oz.veri_yok) && oz.veri_yok > 0 ? ' · ' + say(oz.veri_yok) + ' ' + t('tezgâhta veri yok') : '');
    function saatIsaretle(k) { var p = eski && k.querySelector('.kart2-alt'); if (p) p.classList.add('me-uyari'); return k; }
    var m2Karti = function () {
    var m2 = dokumaGecerli(d);
    return m2 ? dokumaKart(m2, durum) : G.kart({ baslik: t('Dokuma m²'), govde: h('p', { sinif: 'me-soluk', metin: t('Bu vardiya m²') + ': ' + t('veri yok') + ' · ' + t('Bugün m²') + ': ' + t('veri yok') }) });
    };
    if (!l.length) { kok.appendChild(saatIsaretle(G.kart({ baslik: t('Tezgâhlar'), alt: saatMetin, govde: h('p', { sinif: 'me-soluk', metin: t('Tezgâh listesi: veri yok') }) }))); kok.appendChild(m2Karti()); return; }
    var sure = function (x) { return mSayi(x.durus_sure_dk) ? x.durus_sure_dk : -1; };
    var duran = l.filter(function (x) { return x.durum === 'durdu' || x.durum === 'sorunlu'; }).sort(function (a, b) { return sure(b) - sure(a); });
    kok.appendChild(saatIsaretle(G.kart({ sinif: 'me-duran-kart', baslik: t('Duran tezgâhlar') + ' (' + duran.length + ')', alt: t('En uzun duran önce') + ' · ' + saatMetin,
      govde: duran.length ? h('div', { sinif: 'me-tz-liste me-tz-duranlar' }, duran.map(tezgahSatiri)) : h('p', { sinif: 'me-soluk', metin: t('Duran tezgâh bildirilmiyor') }) })));
    kok.appendChild(m2Karti());
    var liste = h('div', { sinif: 'me-tz-liste me-tz-hepsi', 'aria-live': 'polite' });
    var sirali = l.slice().sort(function (a, b) { return String(a.no).localeCompare(String(b.no), 'tr', { numeric: true }); });
    var oteki = sirali.filter(function (x) { return duran.indexOf(x) < 0; });
    function listeCiz() {   
      var q = durum.ara.trim().toLocaleLowerCase('tr-TR');
      var g = q ? sirali.filter(function (x) { return String(x.no).toLocaleLowerCase('tr-TR').indexOf(q) >= 0; }) : oteki;
      liste.textContent = '';
      g.forEach(function (x) { liste.appendChild(tezgahSatiri(x)); });
      if (!g.length) liste.appendChild(h('p', { sinif: 'me-soluk', metin: t('Bu numarada tezgâh yok') }));
    }
    var ara = h('input', { type: 'search', sinif: 'me-tz-ara', inputmode: 'numeric', placeholder: t('Tezgâh no ara'), 'aria-label': t('Tezgâh no ara') });
    ara.value = durum.ara; ara.addEventListener('input', function () { durum.ara = ara.value; listeCiz(); });
    listeCiz();
    kok.appendChild(G.kart({ baslik: t('Öteki tezgâhlar') + ' (' + oteki.length + ')', govde: h('div', null, [ara, liste]) }));
  }

   
  function fireBolum(f) {
    var s = (f || []).filter(function (x) { return x.fire_yuzde != null; });
    if (!s.length) return bekleniyor('Fire');
    var mx = Math.max.apply(null, s.map(function (x) { return x.fire_yuzde; }).concat([1]));
    var og = s.filter(function (x) { return x.uretilen !== 0; }).map(function (x) { return { e: 'Hat ' + x.hat, d: x.fire_yuzde, alt: x.uretilen != null ? say(x.uretilen) + ' adet üretim' : '', etiketDeger: x.uretilen === 0 ? '—' : '%' + x.fire_yuzde.toFixed(1).replace('.', ','), renk: x.fire_yuzde >= 3 ? 'var(--kirmizi)' : 'var(--sari)' }; });
    var yok = (f || []).filter(function (x) { return x.fire_yuzde == null; }).map(function (x) { return 'Hat ' + x.hat; });
    return h('div', null, [og.length ? G.yatay(og, { maks: mx }) : null,
      h('p', { sinif: 'me-soluk', metin: 'Fire oranı makinenin bildirdiği değerdir (üretim adedi üzerinden %). Adet ya da m² olarak fire miktarı henüz yok (Kısmi).' + (yok.length ? ' Fire verisi yok: ' + yok.join(', ') + '. Dokuma tezgâhlarında fire verisi yok.' : ' Dokuma tezgâhlarında fire verisi yok.') })]);
  }

   
  function donemBolum(kayit) {
    if (!kayit || !kayit.liste) return bekleniyor('Dönem raporu');
    var bugun = new Date(), gunYaz = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    var bas = h('input', { type: 'date', 'aria-label': 'Başlangıç tarihi' }), son = h('input', { type: 'date', 'aria-label': 'Bitiş tarihi' });
    var bilgi = h('p', { sinif: 'me-soluk' });
    function ayarla(gun) { var a = new Date(); a.setDate(a.getDate() - gun); bas.value = gunYaz(a); son.value = gunYaz(bugun); guncelle(); }
    function secili() { return kayit.liste.filter(function (x) { return (!bas.value || x.gun >= bas.value) && (!son.value || x.gun <= son.value); }); }
    function guncelle() {
      var s = secili(), dk = s.reduce(function (t, x) { return t + (x.dk || 0); }, 0), y = s.filter(function (x) { return x.yorum; }).length;
      bilgi.textContent = say(s.length) + ' duruş · ' + say(dk) + ' dk toplam · ' + say(y) + ' kayıtta yorum var.';   
    }
    bas.addEventListener('change', guncelle); son.addEventListener('change', guncelle);
    var kolonlar = [{ ad: 'Tarih', k: 0 }, { ad: 'Makine', k: 1 }, { ad: 'Vardiya', k: 2 }, { ad: 'Duruş türü', k: 3 }, { ad: 'Başlangıç', k: 4 }, { ad: 'Bitiş', k: 5 }, { ad: 'Süre (dk)', k: 6 }, { ad: 'Duruş yorumu', k: 7 }];
    var dg = G.excelDugme(function () {
      var s = secili();
      return { ad: 'Makineler · duruşlar', filtre: (bas.value || '…') + ' – ' + (son.value || '…') + ' · bütün makineler (Mabotex, dokuma)' + (s.length ? '' : ' · bu dönemde kayıt yok'),
        kolonlar: kolonlar, satirlar: s.map(function (x) { return [x.gun, x.makine, x.vardiya, x.tur, x.bas, x.bit, x.dk == null ? '' : x.dk, x.yorum || '']; }) };
    });
    var secenek = [['Son 7 gün', 7], ['Son 30 gün', 30], ['Son ' + kayit.gun + ' gün', kayit.gun]].map(function (x) { return h('button', { type: 'button', sinif: 'mini-dugme', metin: x[0], onclick: function () { ayarla(x[1]); } }); });
    ayarla(7);
    return h('div', null, [h('div', { sinif: 'me-donem' }, [h('label', null, ['Başlangıç ', bas]), h('label', null, ['Bitiş ', son])].concat(secenek).concat([dg])), bilgi]);
  }

  

  var HAT_SIRA = ['A', 'B1', 'B2', 'C', 'D', 'E1', 'F'];
  var DONEMLER = [['bugun', 'Bugün'], ['dun', 'Dün'], ['tarih', 'Tarih seç'], ['hafta', 'Bu hafta'], ['gecenhafta', 'Geçen hafta'], ['ay', 'Bu ay'], ['gecenay', 'Geçen ay'], ['ozel', 'Özel aralık']];
  var VARDIYALAR = ['Gündüz', 'Akşam', 'Gece'];
  function pad2(n) { return ('0' + n).slice(-2); }
  function isoGun(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function gunDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function gunKay(s, n) { var d = gunDate(s); d.setDate(d.getDate() + n); return isoGun(d); }
  function gunFark(a, b) { return Math.round((gunDate(b) - gunDate(a)) / 86400000); }
  function gunKisa(s) { return s.slice(8) + '.' + s.slice(5, 7); }
  function gunTam(s) { return s.slice(8) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4); }
  function yuz(v) { return v == null || !isFinite(v) ? '—' : '%' + v.toFixed(1).replace('.', ','); }
  function donemAralik(id, bugun, t1, t2) {
    var d = gunDate(bugun), wd = (d.getDay() + 6) % 7, bas, bit, ob;
    if (id === 'bugun') { bas = bit = bugun; }
    else if (id === 'dun') { bas = bit = gunKay(bugun, -1); }
    else if (id === 'tarih') { bas = bit = t1 || bugun; }
    else if (id === 'hafta') { bas = gunKay(bugun, -wd); bit = bugun; }
    else if (id === 'gecenhafta') { bas = gunKay(bugun, -wd - 7); bit = gunKay(bugun, -wd - 1); }
    else if (id === 'ay') { bas = bugun.slice(0, 8) + '01'; bit = bugun; }
    else if (id === 'gecenay') { bas = isoGun(new Date(d.getFullYear(), d.getMonth() - 1, 1, 12)); bit = isoGun(new Date(d.getFullYear(), d.getMonth(), 0, 12)); }
    else { bas = t1 || bugun; bit = t2 || bas; if (bit < bas) { var x = bas; bas = bit; bit = x; } }
    var n = gunFark(bas, bit) + 1;
    if (id === 'ay') ob = isoGun(new Date(d.getFullYear(), d.getMonth() - 1, 1, 12));
    else if (id === 'hafta') ob = gunKay(bas, -7);
    else ob = gunKay(bas, -n);
    return { bas: bas, bit: bit, ob: ob, oit: gunKay(ob, n - 1), n: n };
  }
  function gecmisIndeks(D) {
    var o = { hat: {}, vard: {}, kapali: {}, hatlar: [], son: null }, set = {};
    (D.kapali || []).forEach(function (g) { o.kapali[g] = 1; });
    (D.hat || []).forEach(function (r) { (o.hat[r[0]] = o.hat[r[0]] || []).push(r); set[r[1]] = 1; if (r[2] != null && (!o.son || r[0] > o.son)) o.son = r[0]; });
    (D.vardiya || []).forEach(function (r) { (o.vard[r[0]] = o.vard[r[0]] || []).push(r); });
    o.hatlar = HAT_SIRA.filter(function (x) { return set[x]; }).concat(Object.keys(set).filter(function (x) { return HAT_SIRA.indexOf(x) < 0; }).sort());
    return o;
  }
   
  

  var VARD_SIRA = { 'Gündüz': 0, 'Akşam': 1, 'Gece': 2 };
  function vardOran(v, saat) { var i = VARD_SIRA[v]; return i == null ? 0 : Math.max(0, Math.min(1, (saat - 8 * i) / 8)); }
  function kesitSatirlari(I, g, hatF, vardF, saat) {
    var out = [], vs = I.vard[g] || [];
    if (vardF) {
      vs.forEach(function (r) {
        if (r[1] !== vardF || r[3] == null) return;
        var f = vardOran(r[1], saat);
        out.push({ hat: r[2], u: r[3] * f, h: r[4] == null ? null : r[4] * f, d: (r[5] || 0) * f, c: (r[6] || 0) * f, v: r[1], k: r[7] === 0 ? 0 : 1 });
      });
    } else {
      (I.hat[g] || []).forEach(function (r) {
        if (r[2] == null) return;
        var m = vs.filter(function (x) { return x[2] === r[1] && x[3] != null; });
        if (!m.length) return;
        var pay = function (alan, tam) {   
          var top = 0, kes = 0; m.forEach(function (x) { top += x[alan] || 0; kes += (x[alan] || 0) * vardOran(x[1], saat); });
          return top > 0 ? tam * kes / top : 0;
        };
        out.push({ hat: r[1], u: pay(3, r[2]), h: r[3] == null ? null : pay(4, r[3]), d: r[4] == null ? 0 : pay(5, r[4]), c: r[5] == null ? 0 : pay(6, r[5]), v: '', k: r[6] === 0 ? 0 : 1 });
      });
    }
    return out.filter(function (x) { return !hatF || x.hat === hatF; });
  }
  function gunSatirlari(I, g, hatF, vardF, kes) {
    var out = [];
    if (kes && kes.g === g && kes.saat < 24) return kesitSatirlari(I, g, hatF, vardF, kes.saat);
    if (!vardF) {
      var hs = I.hat[g] || [];
      if (I.canli && I.canli.g === g && !hs.some(function (r) { return r[2] != null; })) {   
        Object.keys(I.canli.map).forEach(function (k) { out.push({ hat: k, u: I.canli.map[k], h: null, d: null, c: null, v: '', k: 0 }); });
      } else hs.forEach(function (r) { out.push({ hat: r[1], u: r[2], h: r[3], d: r[4], c: r[5], v: '', k: r[6] === 0 ? 0 : 1 }); });
    }
    else (I.vard[g] || []).forEach(function (r) { if (r[1] === vardF) out.push({ hat: r[2], u: r[3], h: r[4], d: r[5], c: r[6], v: r[1], k: r[7] === 0 ? 0 : 1 }); });
    return out.filter(function (x) { return !hatF || x.hat === hatF; });
  }
  function gunToplam(I, g, hatF, vardF, kes) {
    var rows = gunSatirlari(I, g, hatF, vardF, kes), kap = !!I.kapali[g], t = { g: g, kap: kap, var: false, kesin: true, u: 0, h: 0, uh: 0, d: 0, c: 0, dYok: false };
    rows.forEach(function (x) {
      if (x.u == null) return;
      t.var = true; t.u += x.u; t.d += x.d || 0; t.c += x.c || 0;
      if (x.d == null) t.dYok = true;   
      if (x.k === 0) t.kesin = false;   
      else if (!kap && x.h != null) { t.h += x.h; t.uh += x.u; }
    });
    return t;
  }
  function donemToplam(I, bas, bit, hatF, vardF, kes) {
    var n = gunFark(bas, bit) + 1, T = { u: 0, h: 0, uh: 0, d: 0, c: 0, veri: 0, suren: 0, kveri: 0, kd: 0, gunler: [], hat: {}, dYok: false };
    for (var i = 0; i < n; i++) {
      var g = gunKay(bas, i), t = gunToplam(I, g, hatF, vardF, kes);
      T.gunler.push(t);
      if (!t.var) continue;
      if (t.dYok) T.dYok = true;
      T.veri++; T.u += t.u; T.h += t.h; T.uh += t.uh; T.d += t.d; T.c += t.c;
      if (!t.kesin) T.suren++; else { T.kveri++; T.kd += t.d; }   
      gunSatirlari(I, g, hatF, vardF, kes).forEach(function (x) {
        if (x.u == null) return;
        var a = T.hat[x.hat] = T.hat[x.hat] || { u: 0, h: 0, uh: 0, d: 0, c: 0, gun: 0, ku: 0, kd: 0 };
        a.u += x.u; a.d += x.d || 0; a.c += x.c || 0;
        if (!I.kapali[g] && x.k !== 0) { a.gun++; a.ku += x.u; a.kd += x.d || 0; }
        if (x.d == null) a.dYok = true;
        if (!I.kapali[g]) { if (x.h != null && x.k !== 0) { a.h += x.h; a.uh += x.u; } }
      });
    }
    T.oran = T.h > 0 ? T.uh / T.h * 100 : null;
    T.durusOran = (T.d + T.c) > 0 ? T.d / (T.d + T.c) * 100 : null;
    return T;
  }
   
  function gunOrtDurus(T) {
    var top = 0, var_ = false;
    Object.keys(T.hat || {}).forEach(function (k) { var a = T.hat[k]; if (a && a.gun) { top += a.kd / a.gun; var_ = true; } });
    return var_ ? say(top) : '—';
  }
   
  var KIYAS_ETIKET = { bugun: 'dünün aynı saatine göre', dun: 'önceki güne göre', hafta: 'geçen haftanın aynı gün ve saatine göre', gecenhafta: 'önceki haftaya göre', ay: 'geçen ayın aynı gün ve saatine göre', gecenay: 'önceki aya göre' };
  function planla(I, id, c) {
    var r = donemAralik(id, c.bugun, c.t1, c.t2), kes = null, etiket = KIYAS_ETIKET[id] || 'önceki döneme göre';
    if (c.canli) { var cm = {}; Object.keys(c.canli).forEach(function (k) { if (c.canli[k] != null && isFinite(c.canli[k])) cm[k] = c.canli[k]; }); I.canli = { g: c.bugun, map: cm }; } else I.canli = null;
    if (id === 'gecenay') {   
      var d0 = gunDate(c.bugun);
      r.ob = isoGun(new Date(d0.getFullYear(), d0.getMonth() - 2, 1, 12)); r.oit = isoGun(new Date(d0.getFullYear(), d0.getMonth() - 1, 0, 12));
    } else if (id === 'ay') {   
      var son = isoGun(new Date(gunDate(r.ob).getFullYear(), gunDate(r.ob).getMonth() + 1, 0, 12));
      if (r.oit > son) r.oit = son;
    }
    if (r.bit === c.bugun && c.saat != null && c.saat < 24 && (id !== 'ay' || r.oit === gunKay(r.ob, r.n - 1))) kes = { g: r.oit, saat: c.saat };   
    return { r: r, T: donemToplam(I, r.bas, r.bit, c.hat, c.vard), P: donemToplam(I, r.ob, r.oit, c.hat, c.vard, kes), kes: kes, etiket: kes || id === 'dun' || id === 'gecenhafta' || id === 'gecenay' ? etiket : 'önceki döneme göre' };
  }
  MM.makineEkSinama.gecmis = { gecmisIndeks: gecmisIndeks, planla: planla };
  function kart(baslik, alt, govde) { return G.kart({ baslik: baslik, alt: alt, govde: govde }); }
  function opAralik(ilk, son, gun, bas, bit) {
    if (!son) return { bas: '', bit: '' };
    if (gun !== 'ozel') { bas = gunKay(son, 1 - gun); bit = son; }
    function sinir(x) { return x < ilk ? ilk : x > son ? son : x; }
    bas = sinir(bas || ilk); bit = sinir(bit || son);
    return bas > bit ? { bas: bit, bit: bas } : { bas: bas, bit: bit };
  }
  function opSuz(hepsi, r, hat, vard, harita) {
    var L = hepsi.filter(function (x) { return x.gun >= r.bas && x.gun <= r.bit && (!hat || x.hat === hat); });
    function ad(x) {
      var bilgi = harita && harita[x.hat];
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.bas)) return null;
      var sure = x.hat === 'B2' ? 12 : bilgi && bilgi.saat;
      if (sure !== 8 && sure !== 12) return null;
      var dakika = +x.bas.slice(0, 2) * 60 + +x.bas.slice(3);
      var saat = 8 + Math.round((dakika - 8 * 60) / (sure * 60)) * sure;
      return vardiyaAdi(sure, (saat + 24) % 24);
    }
    var belirsiz = !!vard && L.some(function (x) { return !ad(x); });
    if (vard && !belirsiz) L = L.filter(function (x) { return ad(x) === vard; });
    return { liste: L, belirsiz: belirsiz };
  }
  function opTopla(L) {
    var m = Object.create(null);
    L.forEach(function (x) {
      var k = x.operator || '', o = m[k] || (m[k] = { ad: k, n: 0, a: 0, say: 0, yok: 0 });
      o.n++;
      if (x.adet == null) o.yok++;
      else { o.a += x.adet; o.say++; }
    });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.a - a.a; });
  }
  var OP_HATA = 'Operatör üretim adetleri şu an alınamıyor.';
  function opGecmis(kutu, ek, r, S) {
    if (ek.op) opTablolar(kutu, ek.op, r, S.hat, S.vard, ek.vardiyalar());
    else kutu.appendChild(h('p', { sinif: 'me-soluk', metin: MM.t(ek.opHata ? OP_HATA : 'Bağlı veri yok · kart okuma kaydı gelince dolacak') }));
  }
  MM.makineEkSinama.operator = { aralik: opAralik, suz: opSuz, topla: opTopla, vardiyalar: VARDIYALAR.slice(), gecmis: opGecmis };

  function opTablolar(govde, veri, r, hat, vard, harita) {
    var hepsi = (veri && veri.satirlar) || [];
    var T = MM.t || String, sonuc = opSuz(hepsi, r, hat, vard, harita), L = sonuc.liste, O = opTopla(L);
    var b2Notu = "B2 canlı kayıttan hesaplanır, 24.12.2026'dan önce kaydı yoktur";
    if ((!hat || hat === 'B2') && veri && Array.isArray(veri.eksik_hat) && veri.eksik_hat.indexOf('B2') !== -1)
      govde.appendChild(h('p', { sinif: 'me-soluk', metin: T('B2 canlı kaydı okunamadı, bu listede B2 eksik.') }));
    if (!L.length && hat === 'B2') govde.appendChild(h('p', { sinif: 'me-soluk', metin: T(b2Notu) }));
    if (sonuc.belirsiz) govde.appendChild(h('p', { sinif: 'me-soluk', metin: T('Vardiya düzeni bilinmediği için vardiya süzgeci uygulanmadı.') }));
    if (!L.length) { govde.appendChild(h('p', { sinif: 'me-soluk', metin: T('Bağlı veri yok') })); return; }
    govde.appendChild(tabloYap([T('Operatör'), T('Vardiya'), T('Toplam adet'), T('Vardiya başına')], O.map(function (o) { return [o.ad || T('Ad girilmemiş'), say(o.n), o.say ? say(o.a) + (o.yok ? ' *' : '') : T('Hesaplanamadı'), o.say ? say(o.a / o.say) : '—']; })));
    if (O.some(function (o) { return o.yok && o.say; })) govde.appendChild(h('p', { sinif: 'me-soluk', metin: T('* Bazı vardiyaların adedi hesaplanamadı, toplama katılmadı.') }));
    var dn = L.filter(function (x) { return x.hat !== 'B2' && x.adet_kaynak === 'sayaç, denetlenemedi'; }).length;
    var hs = L.filter(function (x) { return x.hat !== 'B2' && x.adet_kaynak === 'hesap'; }).length;
    if (hs) govde.appendChild(h('p', { sinif: 'me-soluk' }, [h('span', { metin: 'Adedi çevrim sayısından hesaplanan vardiya' }), h('span', { metin: ': ' + hs })]));
    if (dn) govde.appendChild(h('p', { sinif: 'me-soluk' }, [h('span', { metin: 'Sayacı ayrıca denetlenemeyen vardiya' }), h('span', { metin: ': ' + dn })]));
    govde.appendChild(G.acilir(T('Vardiya vardiya'), tabloYap([T('Gün'), T('Saat'), T('Hat'), T('Operatör'), T('Adet')], L.slice().reverse().map(function (x) { return [x.gun.slice(8, 10) + '.' + x.gun.slice(5, 7), x.bas + '–' + x.bit, x.hat, x.operator || T('Ad girilmemiş'), (x.adet == null ? T('Hesaplanamadı') : say(x.adet)) + (x.hat === 'B2' ? ' · ' + T('canlı kayıt') : '')]; })), { say: L.length }));
    var b2 = L.filter(function (x) { return x.hat === 'B2'; }).length;
    if (b2) govde.appendChild(h('p', { sinif: 'me-soluk', metin: T(b2Notu) + ' · ' + T('Vardiya sayısı') + ': ' + say(b2) }));
  }

  function operatorAdetBolum(v) {
    var S = { gun: 7, hat: '' }, kok = h('div'), T = window.MM.t || function (x) { return x };
    var hepsi = (v && v.satirlar) || [], son = hepsi.reduce(function (m, x) { return x.gun > m ? x.gun : m; }, '');
    var ilk = hepsi.reduce(function (m, x) { return x.gun < m ? x.gun : m; }, son);
    var varsayilan = opAralik(ilk, son, 30);
    function tarih(ad, deger) {
      var e = h('input', { type: 'date', 'aria-label': T(ad), min: ilk, max: son, value: deger });
      e.addEventListener('change', ciz); return e;
    }
    var t1 = tarih('Başlangıç tarihi', varsayilan.bas), t2 = tarih('Bitiş tarihi', son);
    var secim = h('div', { sinif: 'me-donem me-gp-ust' }), govde = h('div');
    function sec(ad, liste, deger, fn) {
      var s = h('select', { 'aria-label': T(ad) }); liste.forEach(function (o) { var e = h('option', { value: String(o[0]), metin: T(o[1]) }); if (String(o[0]) === String(deger)) e.selected = true; s.appendChild(e); });
      s.addEventListener('change', function () { fn(s.value); ciz(); }); return s;
    }
    function ciz() {
      govde.textContent = '';
      t1.hidden = t2.hidden = S.gun !== 'ozel';
      var r = opAralik(ilk, son, S.gun, t1.value, t2.value);
      if (!t1.hidden) { t1.value = r.bas; t2.value = r.bit; }
      opTablolar(govde, v, r, S.hat);
    }
    secim.appendChild(sec('Dönem', [[1, 'Son gün (kapanan vardiyalar)'], [7, 'Son 7 gün'], [30, 'Son 30 gün'], ['ozel', 'Tarih seç']], S.gun, function (x) { S.gun = x; }));
    secim.appendChild(sec('Hat', [['', 'Tüm hatlar']].concat(HAT_SIRA.map(function (x) { return [x, T('Hat') + ' ' + x]; })), S.hat, function (x) { S.hat = x; }));
    secim.appendChild(t1); secim.appendChild(t2);
    kok.appendChild(secim); kok.appendChild(govde);
    kok.appendChild(h('p', { sinif: 'me-soluk', metin: T('Kaynak Mabotex, kapanan vardiyalar. Yalnız büyük/küçük harf, boşluk, noktalama ya da Türkçe harf farkı olan adlar birleştirilir. Harfi farklı yazılan ad ayrı satırda, aynı adı yazan iki kişi tek satırda görünür. İki ad birlikte yazılmışsa adet kişilere bölünmez. Bazı cumartesi vardiyaları eksik olabilir.') }));
    if (v && v.asof) kok.appendChild(h('p', { sinif: 'me-soluk' }, [h('span', { metin: 'Veri saati' }), h('span', { metin: ': ' + v.asof.slice(8, 10) + '.' + v.asof.slice(5, 7) + ' ' + v.asof.slice(11, 16) })]));
    ciz(); return kok;
  }

  function tabloYap(kolonlar, satirlar) {
    return h('div', { sinif: 'me-tablo-kaydir' }, [h('table', { sinif: 'me-oee-tablo me-gp-tablo' }, [
      h('thead', null, [h('tr', null, kolonlar.map(function (c) { return h('th', { scope: 'col', metin: c }); }))]),
      h('tbody', null, satirlar.map(function (r) { return h('tr', null, r.map(function (c) { return h('td', { metin: c == null ? '—' : String(c) }); })); }))])]);
  }
  function farkKutu(simdi, onceki, etiket) {
    var f = onceki ? (simdi - onceki) / onceki * 100 : null, T_ = window.MM.t || String;
    return { deger: f == null ? '—' : '%' + Math.abs(f).toFixed(1).replace('.', ',') + (f > 0 ? ' ' + T_('artış') : (f < 0 ? ' ' + T_('düşüş') : '')), alt: onceki ? T_(etiket || 'önceki döneme göre') + ': ' + say(onceki) : 'Kıyas için önceki dönem verisi yok' };
  }
   
  function trSimdi(ms) {
    var m = (ms == null ? Date.now() : ms) + 3 * 3600e3, d = new Date(m), sg = d.getUTCHours() + d.getUTCMinutes() / 60, pd = new Date(m - 8 * 3600e3);
    return { bugun: pd.getUTCFullYear() + '-' + pad2(pd.getUTCMonth() + 1) + '-' + pad2(pd.getUTCDate()), saat: sg >= 8 ? sg - 8 : sg + 16 };
  }
  function gecmisPanel(D, K, mod, ek) {
    var I = gecmisIndeks(D), bugun = trSimdi().bugun, yetkili = !!K;
    var S = { donem: mod === 'hatlar' ? 'bugun' : 'hafta', t1: bugun, t2: bugun, hat: '', vard: '', alt: 'hat' };
    var kok = h('div', { sinif: 'me-gp' }), ust = h('div', { sinif: 'me-donem me-gp-ust' }), govde = h('div', { sinif: 'me-ek' }), altSek = h('div');
    function sec(etiket, secenekler, deger, fn) {
      var s = h('select', { 'aria-label': etiket }, secenekler.map(function (x) { return h('option', { value: x[0], metin: x[1] }); }));
      s.value = deger; s.addEventListener('change', function () { fn(s.value); });
      return h('label', null, [etiket + ' ', s]);
    }
    var t1 = h('input', { type: 'date', 'aria-label': 'Başlangıç tarihi', value: S.t1 }), t2 = h('input', { type: 'date', 'aria-label': 'Bitiş tarihi', value: S.t2 });
    var t1L = h('label', null, ['Başlangıç ', t1]), t2L = h('label', null, ['Bitiş ', t2]);
    t1.addEventListener('change', function () { S.t1 = t1.value || bugun; if (S.donem === 'tarih') S.t2 = S.t1; ciz(); });
    t2.addEventListener('change', function () { S.t2 = t2.value || S.t1; ciz(); });
    function tarihGoster() { t1L.hidden = !(S.donem === 'tarih' || S.donem === 'ozel'); t2L.hidden = S.donem !== 'ozel'; }
    var cipDugme = [];
    function cipGuncelle() { cipDugme.forEach(function (c) { var a = c.d === S.donem; c.b.classList.toggle('secili', a); c.b.setAttribute('aria-pressed', a ? 'true' : 'false'); }); }
    ust.appendChild(h('div', { sinif: 'me-cipler', role: 'group', 'aria-label': 'Dönem' }, DONEMLER.map(function (x) {
      var b = h('button', { type: 'button', sinif: 'me-cip', metin: x[1] });
      b.addEventListener('click', function () { S.donem = x[0]; cipGuncelle(); tarihGoster(); ciz(); });
      cipDugme.push({ d: x[0], b: b });
      return b;
    })));
    cipGuncelle();
    ust.appendChild(t1L); ust.appendChild(t2L);
    ust.appendChild(sec('Hat', [['', 'Tümü']].concat(I.hatlar.map(function (x) { return [x, 'Hat ' + x]; })), S.hat, function (v) { S.hat = v; ciz(); }));
    ust.appendChild(sec('Vardiya', [['', 'Tümü']].concat(VARDIYALAR.map(function (x) { return [x, x]; })), S.vard, function (v) { S.vard = v; ciz(); }));
    var saat = D.veri_saati ? String(D.veri_saati) : '';
    var saatEski = saat && (Date.now() - Date.parse(saat) > ESKI_MS * 5);   
    ust.appendChild(h('span', { sinif: 'me-soluk', metin: saatEski ? window.MM.t('(gecikmeli)') : '' }));
    tarihGoster();
    kok.appendChild(ust);
    if (mod === 'gecmis' && yetkili) {
      kok.appendChild(G.segment([['hat', MM.t('Hat / makine')], ['amir', MM.t('Vardiya amiri')], ['op', MM.t('Operatör')]], 'hat', function (id) { S.alt = id; ciz(); }, { ad: MM.t('Geçmiş görünümü') }));
    }
    kok.appendChild(govde);
     
    function farkSayilari(T, P, birim) { return birim === 'durus' ? (T.dYok ? [null, null] : [T.d, P.d]) : [T.u, P.u]; }
    function kutular(T, P, plan, birim) {
      var fs = farkSayilari(T, P, birim), fk = fs[0] == null ? { deger: '—', alt: 'Duruş kıyası gün bitince' } : farkKutu(fs[0], fs[1], plan.etiket), suren = T.suren ? MM.t('sürüyor') : '';
      if (birim === 'durus') {
        var fy = ek && ek.fire ? ek.fire() : null;
        return [
          { baslik: 'Duruş (dk)', deger: T.dYok ? '—' : say(T.d), birim: 'dk', alt: suren },
          { baslik: 'Duruş oranı', deger: yuz(T.durusOran), alt: T.c ? 'Çalışma ' + say(T.c) + ' dk' : '' },
          fy != null ? { baslik: 'Fire (bugün)', deger: yuz(fy) } : { baslik: 'Günlük ort. duruş', deger: gunOrtDurus(T), birim: 'dk', alt: T.suren ? 'Süren gün sayılmadı' : '' },
          { baslik: 'Karşılaştırma', deger: fk.deger, alt: fk.alt }];
      }
      return [
        { baslik: 'Üretim', deger: say(T.u), birim: 'adet', alt: suren },
        { baslik: 'Hedefe oran', deger: yuz(T.oran), alt: T.h ? 'Hedef ' + say(T.h) + ' adet' : '' },
        { baslik: 'Duruş (dk)', deger: T.dYok ? '—' : say(T.d), birim: 'dk', alt: T.dYok ? suren : (T.durusOran != null ? yuz(T.durusOran) : '') + (suren ? (T.durusOran != null ? ' · ' : '') + suren : '') },
        { baslik: 'Karşılaştırma', deger: fk.deger, alt: fk.alt }];
    }
    function hatTablosu(T, r, vardF) {
      var kol = ['Hat', 'Üretim', 'Hedef', '%', 'Duruş dk', 'Günlük ort.', 'Kümüle'], satir = [], kumBas = r.bit.slice(0, 8) + '01';
      var kumT = donemToplam(I, kumBas > r.bas ? kumBas : r.bas, r.bit, S.hat, vardF);
      I.hatlar.forEach(function (ht) {
        if (S.hat && S.hat !== ht) return;
        var a = T.hat[ht];
        if (!a) { satir.push(['Hat ' + ht, 'veri yok', '—', '—', '—', '—', '—']); return; }
        var k = kumT.hat[ht];
        satir.push(['Hat ' + ht, say(a.u), a.h ? say(a.h) : '—', a.h ? yuz(a.uh / a.h * 100) : '—', a.dYok ? '—' : say(a.d), a.gun ? say(a.ku / a.gun) : '—', k ? say(k.u) : '—']);
      });
      if (!S.hat) { satir.push(['Batın, spanç', 'Bağlı veri yok', '—', '—', '—', '—', '—']); }
      return { kol: kol, satir: satir };
    }
    function grafikler(T, P, r, birim, tekGun, kes) {
      var n = T.gunler.length, grup = n > 45 ? 7 : 1, ogeler = [], cu = [], ch = [], etik = [], cum = 0, cumH = 0, hedefTop = 0, hedefAdet = 0;
      var al = function (t) { return birim === 'durus' ? t.d : t.u; };
      for (var i = 0; i < n; i += grup) {
        var u = 0, hv = false, hh = 0, kap = true, ilk = T.gunler[i].g, son = T.gunler[Math.min(i + grup, n) - 1].g;
        var sr = false;
        for (var j = i; j < Math.min(i + grup, n); j++) { var t = T.gunler[j]; if (t.var) { hv = true; u += al(t); if (!t.kesin) sr = true; } if (!t.kap) kap = false; hh += t.h; }
        var gelecek = ilk > bugun;
        if (!gelecek) { if (hv) cum += u; cumH += hh; }
        cu.push(gelecek ? null : cum); ch.push(gelecek ? null : cumH); etik.push(gunKisa(ilk));
        if (hh > 0) { hedefTop += hh; hedefAdet++; }
        ogeler.push({ e: gunKisa(ilk), d: hv ? u : null, ipucu: [(grup > 1 ? gunKisa(ilk) + '–' + gunKisa(son) : gunTam(ilk)) + ': ' + (hv ? say(u) + (birim === 'durus' ? ' dk' : ' adet') : (kap ? 'kapalı' : 'veri yok')), kap && !hv ? 'hedefe sayılmaz' : (sr ? 'Gün sürüyor · gün bitince hedefle karşılaştırılır' : '')] });
      }
      var kartlar = [], hedefOrt = hedefAdet ? hedefTop / hedefAdet : 0;
      var c1 = G.cubuk(ogeler, { yukseklik: 200, hedef: birim === 'durus' || !hedefOrt ? null : { d: hedefOrt, ad: 'hedef' }, ad: birim === 'durus' ? 'Günlük duruş' : 'Günlük üretim' });
      kartlar.push(kart(birim === 'durus' ? 'Günlük duruş (dk)' : 'Günlük üretim ve hedef', null, c1));
      if (tekGun) return kartlar;   
      var kumSer = birim === 'durus' ? [{ ad: 'Duruş', renk: 'var(--s1)', d: cu }] : [{ ad: 'Üretim', renk: 'var(--s1)', d: cu }, { ad: 'Hedef', renk: 'var(--s2)', d: ch, kesik: true }];
      kartlar.push(kart(birim === 'durus' ? 'Kümüle duruş (dk)' : 'Kümüle ve hedef kümüle', null, h('div', null, [G.cizgi(kumSer, etik, { yukseklik: 200, ad: birim === 'durus' ? 'Kümüle duruş' : 'Kümüle üretim' }), G.lejant(birim === 'durus' ? [['Duruş', 'var(--s1)']] : [['Üretim', 'var(--s1)'], ['Hedef', 'var(--s2)']])])));
      var bu = [], once = [], et2 = [];
      for (var k = 0; k < n; k++) {
        var t0 = T.gunler[k], t1_ = gunToplam(I, gunKay(r.ob, k), S.hat, S.vard, kes);
        bu.push(t0.var && t0.g <= bugun ? al(t0) : null); once.push(t1_.var ? al(t1_) : null); et2.push(String(k + 1));
      }
      kartlar.push(kart('Bu dönem ve geçen dönem', null, h('div', null, [G.cizgi([{ ad: 'Bu dönem', renk: 'var(--s1)', d: bu }, { ad: 'Geçen dönem', renk: 'var(--gri)', d: once }], et2, { yukseklik: 200, ad: 'Bu dönem ve geçen dönem' }), G.lejant([['Bu dönem', 'var(--s1)'], ['Geçen dönem', 'var(--gri)']])])));
      return kartlar;
    }
    function excelEk(baslik, ad, filtre, kol, satir) {
      if (!yetkili) return null;
      return G.excelDugme(function () { return { ad: ad, filtre: filtre, kolonlar: kol.map(function (c, i) { return { ad: c, k: i }; }), satirlar: satir }; });
    }
     
    function hatDetay(r, vardF) {
      var n = gunFark(r.bas, r.bit) + 1, grup = n > 10 ? 7 : 1, kol = [grup > 1 ? 'Hafta' : 'Gün', 'Üretim', 'Hedef', '%', 'Duruş dk', 'Kümüle'], liste = h('div');
      I.hatlar.forEach(function (ht) {
        if (S.hat && S.hat !== ht) return;
        var cum = 0, satir = [], var_ = false;
        for (var i = 0; i < n; i += grup) {
          var u = 0, hd = 0, uh = 0, d = 0, hv = false, kapHepsi = true, ilk = gunKay(r.bas, i), son = gunKay(r.bas, Math.min(i + grup, n) - 1);
          for (var j = i; j < Math.min(i + grup, n); j++) {
            var t = gunToplam(I, gunKay(r.bas, j), ht, vardF);
            if (!t.kap) kapHepsi = false;
            if (t.var) { hv = true; u += t.u; d += t.d; hd += t.h; uh += t.uh; }
          }
          if (hv) { cum += u; var_ = true; }
          var et = grup > 1 ? gunKisa(ilk) + '–' + gunKisa(son) : gunKisa(ilk);
          if (kapHepsi) et += ' · ' + MM.t('kapalı');
          satir.push([et, hv ? say(u) : MM.t('veri yok'), hd ? say(hd) : '—', hd ? yuz(uh / hd * 100) : '—', hv ? say(d) : '—', hv ? say(cum) : '—']);
        }
        if (!var_) return;
        var ac = h('details', { sinif: 'acilir-bolum me-ac' }, [h('summary', { metin: 'Hat ' + ht + ' · ' + say(cum) }), tabloYap(kol, satir)]);
        liste.appendChild(ac);
      });
      return G.kart({ baslik: MM.t('Hat bazında dönem seyri'), alt: grup > 1 ? MM.t('hafta hafta') : MM.t('gün gün'), govde: liste });
    }
    function ciz() {
      govde.textContent = '';
      var zm = trSimdi(), canli = ek && ek.canli ? ek.canli() : null, vardF = S.vard;
      var plan = planla(I, S.donem, { mod: mod, bugun: zm.bugun, saat: zm.saat, canli: canli, t1: S.t1, t2: S.t2, hat: S.hat, vard: vardF });
      var r = plan.r, T = plan.T, P = plan.P;
      var baslik = r.bas === r.bit ? gunTam(r.bas) : gunTam(r.bas) + ' – ' + gunTam(r.bit);
      if (S.alt === 'op' && mod === 'gecmis') { govde.appendChild(operatorBolum(r, baslik)); return; }
      if (!T.veri) { govde.appendChild(kart(baslik, null, h('p', { sinif: 'me-soluk', metin: 'Bu dönem için veri yok' }))); return; }
      if (S.alt === 'amir' && mod === 'gecmis') { govde.appendChild(amirBolum(r, T, baslik)); return; }
      var birim = mod === 'duruslar' ? 'durus' : 'uretim';
      govde.appendChild(G.ozetSerit(kutular(T, P, plan, birim), { en: 4 }));
      var ht = hatTablosu(T, r, vardF), eylem = excelEk(baslik, 'Makineler · ' + baslik, baslik + (S.hat ? ' · Hat ' + S.hat : '') + (S.vard ? ' · ' + S.vard : ''), ht.kol, ht.satir);
      if (birim === 'durus') {
        var kd = ['Hat', 'Duruş dk', 'Duruş oranı', 'Çalışma dk', 'Günlük ort. duruş'], sd = [];
        I.hatlar.forEach(function (x) { if (S.hat && S.hat !== x) return; var a = T.hat[x]; if (!a) { sd.push(['Hat ' + x, 'veri yok', '—', '—', '—']); return; } sd.push(['Hat ' + x, a.dYok ? '—' : say(a.d), (a.d + a.c) ? yuz(a.d / (a.d + a.c) * 100) : '—', say(a.c), a.gun ? say(a.kd / a.gun) : '—']); });
        govde.appendChild(kart('Hat bazında duruş', baslik, tabloYap(kd, sd)));
      } else {
        govde.appendChild(G.kart({ baslik: 'Hat / makine', alt: baslik, govde: tabloYap(ht.kol, ht.satir), eylem: eylem }));
      }
      var tekGun = r.bas === r.bit;
      var Tg = tekGun ? donemToplam(I, gunKay(r.bit, -6), r.bit, S.hat, vardF) : T;   
      grafikler(Tg, P, r, birim, tekGun, plan.kes).forEach(function (k) { govde.appendChild(k); });
      var kap = T.gunler.filter(function (t) { return t.kap; }).map(function (t) { return gunKisa(t.g); });
      if (kap.length) govde.appendChild(h('p', { sinif: 'me-soluk', metin: MM.t('Kapalı günler (hedefe sayılmaz)') + ': ' + kap.join(', ') }));
      if (!tekGun) govde.appendChild(hatDetay(r, vardF));
    }
    function amirBolum(r, T, baslik) {
      var haf = (K.amir_haftalar || []), kol = ['Amir', 'Üretim', '%', 'Duruş dk', 'Vardiya sayısı'], map = {}, bilgiYok = 0;
      var n = gunFark(r.bas, r.bit) + 1;
      for (var i = 0; i < n; i++) {
        var g = gunKay(r.bas, i);
        VARDIYALAR.forEach(function (v) {
          if (S.vard && S.vard !== v) return;
          var rows = gunSatirlari(I, g, S.hat, v).filter(function (x) { return x.u != null; });
          if (!rows.length) return;
          var w = null; haf.forEach(function (x) { if (x.bas <= g && g <= x.bit) w = x; });
          var ad = w && w.vardiya ? w.vardiya[v] : null;
          if (!ad) { bilgiYok++; return; }
          var a = map[ad] = map[ad] || { u: 0, h: 0, uh: 0, d: 0, v: 0 };
          a.v++; rows.forEach(function (x) { a.u += x.u; a.d += x.d || 0; if (!I.kapali[g] && x.h != null) { a.h += x.h; a.uh += x.u; } });
        });
      }
      var adlar = Object.keys(map).sort(function (a, b) { return map[b].u - map[a].u; });
      var satir = adlar.map(function (a) { var m = map[a]; return [a, say(m.u), m.h ? yuz(m.uh / m.h * 100) : '—', say(m.d), say(m.v)]; });
      var icerik = h('div', null, [adlar.length ? tabloYap(kol, satir) : h('p', { sinif: 'me-soluk', metin: 'Amir bilgisi yok' })]);
      if (adlar.length && bilgiYok) icerik.appendChild(h('p', { sinif: 'me-soluk', metin: 'Amir bilgisi olmayan vardiya: ' + say(bilgiYok) }));
      return G.kart({ baslik: 'Vardiya amiri', alt: baslik, govde: icerik, eylem: adlar.length ? excelEk('Vardiya amiri', 'Makineler · vardiya amiri · ' + baslik, baslik, kol, satir) : null });
    }
    function operatorBolum(r, baslik) {
      var kutu = h('div');
      opGecmis(kutu, ek, r, S);
      return G.kart({ baslik: MM.t('Operatör'), alt: baslik, govde: kutu });
    }
    if (mod === 'gecmis') ek.opYenile = function () { if (S.alt === 'op') ciz(); };
    ciz();
    return kok;
  }

  MM.makineEk = function (ust) {
    var kok = h('section', { sinif: 'me-ek', 'aria-label': 'Makineler eki' }), durum = { canli: [] };
    ust.appendChild(kok);
    var canli_ = true, tmr = null, sayacTmr = null, yukleniyor = false, sonEk = 0;
    var azHareket = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function kart(baslik, alt, govde) { return G.kart({ baslik: baslik, alt: alt, govde: govde }); }
    var canliKutu = h('div', { sinif: 'me-canli' }), digerKok = h('div', { sinif: 'me-ek' }), durusKok = h('div', { sinif: 'me-ek', hidden: true }), gecmisKok = h('div', { sinif: 'me-ek', hidden: true }), hatKok = h('div', { sinif: 'me-ek' }), ekYuklendi = false;
     
    MM.makineEkGoster = function (id) { var ic = document.getElementById('icerik'); if (ic) ic.classList.toggle('mk-sec-dokuma', id === 'dokuma'); hatKok.hidden = id !== 'hatlar'; dokumaKok.hidden = id !== 'dokuma'; if (id === 'dokuma') dokumaAc(); durusKok.hidden = id !== 'duruslar'; gecmisKok.hidden = id !== 'gecmis'; };
    MM.makineEkDurum = null;
    var vardMap = {}, opMap = null;
    function vardiyaTazele() { vardiyaYaz(voKutu, vardMap, opMap); }
    async function operatorYukle() {   
      var V = window.MMVeri;
      if (!V || !V.ozelErisim || !V.ozelErisim('ik')) { opMap = null; return; }
      try {
        var r = V.okuSessiz ? await V.okuSessiz('ik', 'makine-operator') : await V.oku('ik', 'makine-operator'), m = {};   
        ((r && r.veri || {}).hatlar || []).forEach(function (x) { if (x && x.hat) m[x.hat] = x.operator || null; });
        opMap = m;
      } catch (e) { opMap = {}; }
    }
    var voListe = h('div', { sinif: 'me-vo-liste' }), voKutu = h('details', { sinif: 'acilir-bolum me-ac me-vo' }, [h('summary', { metin: MM.t('Vardiya') }), voListe]);
    hatKok.appendChild(h('div', { sinif: 'me-hatlar' }, [canliKutu, h('p', { sinif: 'me-soluk me-hat-not', metin: MM.t('Büyük rakam bugünkü üretim. Vardiya adedi canlı tahmini: son gerçek adet + adet/dk, her dakika gerçek veriyle düzelir.') }), voKutu]));
    hatKok.appendChild(digerKok);
    var dokumaKok = h('div', { sinif: 'me-ek me-dokuma', hidden: true }), dokumaDurum = { salon: 't', n: DK_ILK, acik: false, ara: '' };
    var dokumaUst = null, dokumaGovde = h('div', { sinif: 'me-ek' }), sonEkVeri = null;
    dokumaKok.appendChild(dokumaGovde);
    kok.appendChild(hatKok); kok.appendChild(dokumaKok); kok.appendChild(durusKok); kok.appendChild(gecmisKok);
    function dokumaCiz() {
      if (!sonEkVeri) return;
      var odak = document.activeElement && document.activeElement.classList.contains('me-tz-ara') && dokumaGovde.contains(document.activeElement);
      var acikNo = [].map.call(dokumaGovde.querySelectorAll('.me-tz-sar'), function (x) { return x.querySelector('.me-dokuma-detay-satir') ? x.querySelector('.me-tz-ust b').textContent : null; }).filter(Boolean);
      dokumaGovde.textContent = '';
      try { dokumaSekme(dokumaGovde, sonEkVeri, dokumaDurum); } catch (e) { dokumaGovde.textContent = ''; dokumaGovde.appendChild(bekleniyor('Dokuma')); }
      [].forEach.call(dokumaGovde.querySelectorAll('.me-tz-sar'), function (x) { if (acikNo.indexOf(x.querySelector('.me-tz-ust b').textContent) >= 0) x.querySelector('.me-tz').click(); });
      if (odak) { var i = dokumaGovde.querySelector('.me-tz-ara'); if (i) i.focus({ preventScroll: true }); }
    }
    function dokumaAc() {   
      if (typeof MM.dokumaDetay !== 'function') return;
      if (!dokumaUst) { dokumaUst = h('div', { sinif: 'me-dokuma-detay' }); dokumaKok.insertBefore(dokumaUst, dokumaGovde); }
      dokumaUst.textContent = '';
      dokumaGovde.hidden = true;
      try { MM.dokumaDetay({ kok: dokumaUst, tezgah: null, gorunum: function (ozet) { dokumaGovde.hidden = ozet; } }); } catch (e) { dokumaUst.textContent = ''; dokumaGovde.hidden = false; }
      dokumaCiz();
    }
    var donemKutu = h('div'), donemYuklendi = false;
    var gecmisUst = h('div', { sinif: 'me-ek' });
    var sonFire = null, gp = { yuklendi: false, D: null, K: null }, gpHat = h('div'), gpDurus = h('div'), gpGecmis = h('div');
    hatKok.insertBefore(gpHat, digerKok);
    gecmisKok.appendChild(gpGecmis); gecmisKok.appendChild(donemKutu); gecmisKok.appendChild(gecmisUst);
    var sonCanli = null;   
    var gpEk = { vardiyalar: function () { return vardMap; }, fire: function () { return sonFire; }, canli: function () { return sonCanli; } };
    async function gecmisYukle() {   
      if (gp.yuklendi) return; gp.yuklendi = true;
      try {
        var V = window.MMVeri, r = await V.oku('fabrika', 'makine-gecmis'); gp.D = r.veri || null;
        if (V.ozelErisim && V.ozelErisim('ik')) { try { var rk = await V.oku('ik', 'makine-gecmis-kisi'); gp.K = rk.veri || null; } catch (e) { gp.K = null; } }
        if (!canli_ || !gp.D) return;
        gpHat.textContent = ''; gpDurus.textContent = ''; gpGecmis.textContent = '';
        gpHat.appendChild(gecmisPanel(gp.D, gp.K, 'hatlar', gpEk));
        gpDurus.appendChild(gecmisPanel(gp.D, gp.K, 'duruslar', gpEk));
        gpGecmis.appendChild(gecmisPanel(gp.D, gp.K, 'gecmis', gpEk));
      } catch (e) { gp.yuklendi = false; gpGecmis.textContent = ''; gpGecmis.appendChild(bekleniyor('Geçmiş')); }
    }
    var opAdetKutu = h('div'), opAdetYuklendi = false;
    gecmisKok.insertBefore(opAdetKutu, donemKutu);
    async function opAdetYukle() {   
      var V = window.MMVeri; if (opAdetYuklendi || !V || !V.ozelErisim || !V.ozelErisim('operator-adet')) return; opAdetYuklendi = true;
      try {
        var r = await V.oku('operator-adet', 'operator-adet'); if (!canli_) return;
        gpEk.opHata = false; gpEk.op = r.veri; if (gpEk.opYenile) gpEk.opYenile();
        opAdetKutu.textContent = ''; opAdetKutu.appendChild(kart('Operatör üretim adetleri', null, operatorAdetBolum(r.veri)));
      }
      catch (e) {
        opAdetYuklendi = false; gpEk.op = null; gpEk.opHata = true;
        opAdetKutu.textContent = ''; opAdetKutu.appendChild(h('p', { sinif: 'me-soluk', metin: MM.t(OP_HATA) }));
        if (gpEk.opYenile) gpEk.opYenile();
      }
    }
    async function donemYukle() {   
      if (donemYuklendi) return; donemYuklendi = true;
      donemKutu.textContent = '';
      try {
        var r = await window.MMVeri.oku('fabrika', 'makine-durus');
        if (!canli_) return;
        donemKutu.appendChild(kart('Duruşlar · dönem Excel', 'Bütün makineler (Mabotex, dokuma) · duruş ve duruş yorumları', donemBolum((r.veri || {}).durus)));
      } catch (e) { donemYuklendi = false; donemKutu.appendChild(kart('Duruşlar · dönem Excel', null, bekleniyor('Dönem raporu'))); }
    }
    function ciz(d) {   
      digerKok.textContent = ''; durusKok.textContent = '';
      durusKok.appendChild(gpDurus);
      sonCanli = null;
      (d.tahmin || []).forEach(function (x) { if (x && x.hat && mSayi(x.gun_uretilen)) { sonCanli = sonCanli || {}; sonCanli[x.hat] = x.gun_uretilen; } });
      var fv = (d.fire || []).filter(function (x) { return x.fire_yuzde != null; });
      var fAg = fv.reduce(function (t, x) { return t + (x.uretilen > 0 ? x.uretilen : 0); }, 0);   
      sonFire = !fv.length ? null : (fAg > 0
        ? fv.reduce(function (t, x) { return t + x.fire_yuzde * (x.uretilen > 0 ? x.uretilen : 0); }, 0) / fAg
        : fv.reduce(function (t, x) { return t + x.fire_yuzde; }, 0) / fv.length);
      digerKok.appendChild(G.acilir(MM.t('Gün sonu tahmini'), kart('Gün sonu tahmini', 'tahmin · bugünkü hıza göre, ölçüm değil', tahminBolum(d.tahmin)), { say: (d.tahmin || []).length }));
      sonEkVeri = d; dokumaCiz();
      gecmisUst.textContent = '';
      gecmisUst.appendChild(kart('OEE kırılımı', null, oeeBolum(d.oee)));
      gecmisUst.appendChild(G.acilir(MM.t('Makine bazında fire'), kart('Makine bazında fire', 'makinenin bildirdiği oran', fireBolum(d.fire)), { say: (d.fire || []).length }));
      durusKok.appendChild(kart('Duruş nedenleri', 'Vardiya bazlı Pareto', paretoBolum(d.pareto)));
      durusKok.appendChild(G.acilir(MM.t('Vardiya zaman şeridi'), kart('Vardiya zaman şeridi', null, seritBolum(d.serit))));
      durusKok.appendChild(G.acilir(MM.t('Alarm geçmişi'), kart('Alarm geçmişi', 'Son 24 saat · vardiya', alarmBolum(d.alarm_24s)), { say: alarmToplam(d.alarm_24s) }));
      MM.makineEkDurum = { alarm: alarmToplam(d.alarm_24s) };   
      window.dispatchEvent(new Event('mm-makine-ek'));
    }
    function sayacAdim() {
      var simdi = Date.now();
      durum.canli.forEach(function (o) {
        if ((o.c.sinif === 'calisan' || o.c.sinif === 'duran') && !((simdi - o.veriMs) / 1000 + (o.c.veri_yas_sn || 0) <= 900)) {   
          var trs = window.MM.t || function (x) { return x; }, nd = o.k.querySelector('.me-canli-neden'), dy = o.k.querySelector('.me-canli-durum');
          o.c = Object.assign({}, o.c, { sinif: 'veri', gecikmeli: true }); o.eskiydi = true; o.artar = false;
          o.k.className = 'me-canli-kutu dur yok'; if (nd) o.k.removeChild(nd); if (dy) dy.textContent = trs('Veri gecikmeli'); o.alt.textContent = altMetin(o.c, o.c.adet, true);
          return;
        }
        var s = adimSonuc(o, simdi);
        if (s.eskidi) {   
          if (o.eskiydi) return;
          o.eskiydi = true; o.artar = false; o.alt.textContent = altMetin(o.c, s.deger == null ? o.c.adet : s.deger, true);
          var et = o.k.querySelector('.me-canli-durum'), trc = window.MM.t || function (x) { return x; };
          if (o.c.sinif === 'calisan' && et) et.textContent = trc('veri gecikmeli');
          return;
        }
        if (s.deger != null) o.alt.textContent = altMetin(o.c, s.deger, false);
      });
    }
    async function yukleCanli() {   
      var v = await MM.fabrika.panoAl(), p = null;   
      if (v.bloklar && typeof v.bloklar['VERI:mabotex'] === 'string') { try { p = JSON.parse(v.bloklar['VERI:mabotex']); } catch (e) { p = null; } }
      if (!p) { var html = v.html(); p = typeof html === 'string' ? panoVerisi(html) : null; }
      if (p && p.hatlar && p.hatlar.length) { var l = canliListe(p); canliCiz(canliKutu, l, Date.parse(p.asof) || Date.parse(v.uretildi || v.asof) || 0, durum); vardiyaSatirlari(voListe, l); vardiyaTazele(); return true; }
      return false;
    }
    async function yukle() {
      if (yukleniyor || !canli_) return; yukleniyor = true;
      try {
        var tamam = false;
        try { tamam = await yukleCanli(); } catch (e) { tamam = false; }
        var simdi = Date.now();
        if (!canli_) return;
        if (!tamam || !ekYuklendi || simdi - sonEk > EK_MS) {   
          try {
            var r = await window.MMVeri.oku('fabrika', 'makine-ek'), d = r.veri || {};
            if (!canli_) return;
            try {   
              var rd = await window.MMVeri.oku('fabrika', 'dokuma-veri'), tz = (rd.veri || {}).tezgahlar || [], ks = {};
              DV = rd.veri || null;
              tz.forEach(function (x) { if (x && x.uretim_disi === true) ks[String(x.no)] = true; });
              UD = Object.keys(ks).length ? ks : null;
            } catch (e2) { UD = null; DV = null; }
            ciz(d); ekYuklendi = true; sonEk = simdi; donemYukle(); gecmisYukle(); opAdetYukle();
            vardMap = d.vardiya_hat || {};
            await operatorYukle();
            if (!canli_) return;
            if (!tamam) { var yl = yedekListe(d); canliCiz(canliKutu, yl, Date.parse(d.pano_asof || d.asof) || 0, durum); vardiyaSatirlari(voListe, yl); }
            vardiyaTazele();
          } catch (e) { if (!sonEkVeri) { dokumaGovde.textContent = ''; dokumaGovde.appendChild(bekleniyor('Dokuma')); } if (!digerKok.firstChild) digerKok.appendChild(bekleniyor('Makine eki')); if (!durusKok.firstChild) durusKok.appendChild(bekleniyor('Makine eki')); }
        }
      } finally { yukleniyor = false; }
    }
    yukle();
    tmr = setInterval(function () { if (!document.hidden) yukle(); }, YENILE_MS);
    function temizle() { canli_ = false; clearInterval(tmr); clearInterval(sayacTmr); }
     
    sayacTmr = setInterval(function () { if (!kok.isConnected) { temizle(); return; } if (!document.hidden) sayacAdim(); }, azHareket ? 10000 : 1000);
    return temizle;
  };
})();
