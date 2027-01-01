




(function () {
  'use strict';
  var MM = window.MM, h = MM.h, sayi = MM.sayi, G = MM.gr;
  var ESKI_DK = 12 * 60;
  var RISK_AD = { riskli: 'Riskli', sure_gecti: 'Cezalı süre geçti', cezali_surede: 'Cezalı sürede', riskli_toplam: 'Riskli (hepsi)', gecikmis: 'Geciken', teslim_alinmadi: 'Teslim girişi bekleyen (irsaliyeden ≥5 gün)', son_teslim_yakin: 'Son teslim yakın', ek_sure_iste: 'Ek süre istenmeli (son teslimden sonraki 15 gün)', ek_sure_3gun: 'Ek süre başvurusuna ≤3 gün kaldı', itiraz: 'İtiraz', iptal_sure_doldu: 'İptale düştü (süre doldu)', iptal: 'İptal edilen siparişler' };
  var RISK_SIRA = ['riskli', 'sure_gecti', 'cezali_surede', 'teslim_alinmadi', 'son_teslim_yakin', 'ek_sure_iste', 'itiraz', 'iptal_sure_doldu'];
  var RISKLI_GRUP = ['riskli', 'sure_gecti', 'cezali_surede', 'son_teslim_yakin'];   
   
  function ekSure3(s) { var k = s.ek_sure_basvuru_kalan_gun, e = s.risk_etiketleri || (s.risk ? [s.risk] : []); return s.siparis_durum === 'acik' && s.teslim_durum !== 'tamamlandi' && e.indexOf('ek_sure_iste') >= 0 && k != null && k >= 0 && k <= 3; }
  function etiketVar(s, r) { if (r === 'ek_sure_3gun') return ekSure3(s); var e =s.risk_etiketleri || (s.risk ? [s.risk] : []); return r === 'riskli_toplam' ? RISKLI_GRUP.some(function (g) { return e.indexOf(g) >= 0; }) : e.indexOf(r) >= 0; }
  var TESLIM_AD = { tamamlandi: 'Teslim tamam', kismi: 'Kısmi teslim', yok: 'Portalda giriş yok', iptal: 'İptal' };
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var DOSYALAR = ['dmo-ozet', 'dmo-ihaleler', 'dmo-siparisler', 'dmo-muayene', 'dmo-ceza'];

  function barkodAc() {   
    if (window.MMBarkod) { window.MMBarkod.ac(); return; }
    if (!document.querySelector('link[href="m-barkod.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'm-barkod.css'; document.head.appendChild(l); }
    var s = document.createElement('script'); s.src = 'modul-barkod.js';
    s.onload = function () { window.MMBarkod.ac(); };
    s.onerror = function () { window.alert('Barkod okuyucu yüklenemedi. Bağlantınızı kontrol edin.'); };
    document.head.appendChild(s);
  }
  function tarihTR(iso) { if (!iso) return '—'; var p = String(iso).split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : iso; }
  function zamanTR(z) { var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(z || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] + ' ' + m[4] + ':' + m[5] : 'zamanı bilinmiyor'; }
  function say(n) { var s = sayi(n); return s == null ? '—' : s; }
   
  function sipNo(x) { return x && x.dosya_no != null && x.dosya_no !== '' ? String(x.dosya_no) : '—'; }
  function tl(n) { var s = sayi(n); return s == null ? '—' : s + ' TL'; }
  function yuzde(n) { var s = sayi(n, 1); return s == null ? '—' : '%' + s; }
  

  function eksikOnce(liste, yuzdeAl) {
    var eksik = [], tamam = [];
    (liste || []).forEach(function (x) { var y = yuzdeAl(x); (y != null && y !== '' && Number(y) >= 100 ? tamam : eksik).push(x); });
    return eksik.concat(tamam);
  }
  MM.eksikOnce = MM.eksikOnce || eksikOnce;
  function ayAd(k) { if (!k) return 'Tarih yok'; var p = k.split('-'); return AY[Number(p[1]) - 1] + ' ' + p[0]; }
  function firmaRozet(f) { return h('span', { sinif: 'dm-firma ' + (f === 'DAY' ? 'day' : 'my'), metin: f || '?' }); }
  function etiket(r) { return h('span', { sinif: 'dm-risk ' + r, metin: RISK_AD[r] || r }); }
  function kalanMetin(n) { if (n == null) return '—'; return n < 0 ? Math.abs(n) + ' gün geçti' : n + ' gün kaldı'; }
  function ekSureMetni(s) {
    return MM.t('Ek süre başvurusu {acilis} – {son} (son teslimin ertesi günü açılır, 15 gün sürer, {kalan}).')
      .replace('{acilis}', tarihTR(s.ek_sure_basvuru_acilis))
      .replace('{son}', tarihTR(s.ek_sure_basvuru_son_gun))
      .replace('{kalan}', MM.t(kalanMetin(s.ek_sure_basvuru_kalan_gun)));
  }
  


  function gecikmisSuz(as) {
    if (!as || !Array.isArray(as.geciken_siparisler)) return as;
    var ip = {}; (Array.isArray(as.iptal_siparisler) ? as.iptal_siparisler : []).forEach(function (e) { ip[(e.firma || '') + '|' + String(e.siparis_no) + '|' + String(e.urun_kodu || '')] = e; });
    var dus = {}, tut = [];
    as.geciken_siparisler.forEach(function (r) {
      var e = ip[(r.firma || '') + '|' + String(r.siparis_no) + '|' + String(r.urun_kodu || '')], ad = Number(r.kalan_adet) || 0;
      if (r.siparis_durum === 'iptal' || r.iptal === true || (e && !(Number(e.acik_kalan_adet) > 0))) { dus[r.urun_kodu] = (dus[r.urun_kodu] || 0) + ad; return; }
      if (e && ad > Number(e.acik_kalan_adet)) { dus[r.urun_kodu] = (dus[r.urun_kodu] || 0) + (ad - Number(e.acik_kalan_adet)); var y = {}; for (var k in r) y[k] = r[k]; y.kalan_adet = Number(e.acik_kalan_adet); tut.push(y); return; }
      tut.push(r);
    });
    if (tut.length === as.geciken_siparisler.length && !Object.keys(dus).length) return as;
    var o = {}; for (var a in as) o[a] = as[a];
    o.geciken_siparisler = tut;
    o.geciken_ozet = { toplam_satir: tut.length, toplam_kalan_adet: tut.reduce(function (t, r) { return t + (Number(r.kalan_adet) || 0); }, 0), gosterilen: tut.length, birim: 'adet' };
    if (Array.isArray(as.urunler)) o.urunler = as.urunler.map(function (u) { var d = dus[u.urun_kodu]; if (!d) return u; var y = {}; for (var k in u) y[k] = u[k]; y.gecikmis_kalan = Math.max(0, (Number(u.gecikmis_kalan) || 0) - d); if (!y.gecikmis_kalan) y.en_gec_gecikme_gun = 0; return y; });
    return o;
  }
  MM.dmoGecikmisSuz = gecikmisSuz;
  function ikiSatir(ad, deger, sinif) { return h('div', { sinif: 'dm-oge' + (sinif ? ' ' + sinif : '') }, [h('span', { sinif: 'dm-oge-ad', metin: ad }), h('strong', { sinif: 'dm-oge-deger', metin: deger })]); }

  

  var GEREK = {
    '*': ['dmo-ihaleler', 'dmo-siparisler', 'dmo-muayene', 'dmo-ceza', 'fy', 'tb', 'as', 's49'],
    ozet: ['dmo-ihaleler', 'as', 's49'], acik: ['as'], hastaneler: ['dmo-ihaleler', 'as'], ihaleler: ['dmo-ihaleler', 'fy'],
    ihale: ['dmo-ihaleler', 'dmo-siparisler', 'fy', 'tb', 'as'], siparis: ['dmo-ihaleler', 'dmo-siparisler', 'fy', 'tb', 'as'], muayene: ['dmo-ihaleler', 'dmo-siparisler', 'dmo-muayene', 'as'],
    ceza: ['dmo-ihaleler', 'dmo-ceza', 'fy'], belge: ['dmo-ihaleler', 'tb'], anlik: [], mektup: ['dmo-ihaleler', 'as', 'tb']
  };
   
  function fyGecerli(fy, v) {
    if (!fy) return null;
    var k = fy.kimlik || {}, kay = [v['dmo-ihaleler'], v['dmo-siparisler'], v._sipKimlik].filter(Boolean);
    var uyar = function (d) {
      if (k.uretim_id != null || d.uretim_id != null) return k.uretim_id === d.uretim_id;
      return !!k.uretim_zamani && k.uretim_zamani === d.uretim_zamani;
    };
    return kay.length && kay.every(uyar) ? fy : null;
  }
  async function fyOku() {
     
    var fy = null;
    if (fiyatGor()) {
      try {
        var r = await window.MMVeri.oku('dmo', 'dmo-fiyat', 'dmo-fiyat-gor'), d = r.veri || {};
        fy = { kimlik: { uretim_id: d.uretim_id, uretim_zamani: d.uretim_zamani }, sip: {}, ihale: {}, ceza: {}, mektup: {}, ozet: d.ozet || {}, cezaToplam: (d.ceza || {}).toplam_tl || {}, cezaEsles: (d.ceza || {}).siparisle_eslesmeyen_tl || {} };
        (d.mektuplar || []).forEach(function (x) { fy.mektup[x.firma + '|' + x.dosya_no] = x; });   
        (d.siparisler || []).forEach(function (x) { fy.sip[x.satir_id] = x; });
        (d.ihaleler || []).forEach(function (x) { fy.ihale[x.firma + '|' + x.ikn] = x; });
        ((d.ceza || {}).satirlar || []).forEach(function (x) { fy.ceza[x.satir_id] = x; });
      } catch (e) { fy = null; }   
    }
    return fy;
  }
  async function yukle(sekme, ek) {
    var g = {}; (GEREK[sekme] || GEREK['*']).forEach(function (k) { g[k] = 1; });
    (ek || []).forEach(function (k) { g[k] = 1; });   
    var sonuc = {}, ad = DOSYALAR.filter(function (d) { return d === 'dmo-ozet' || g[d]; });
    var fyS = (g.fy && fiyatGor()) ? fyOku() : null;   
    var oku = await Promise.all(ad.map(function (d) { return window.MMVeri.oku('dmo', d); }));
    ad.forEach(function (d, i) { sonuc[d] = oku[i].veri; });
    var fy = fyGecerli(fyS ? await fyS : null, sonuc);
     
    var tb = null;
    if (g.tb) try { var rb = await window.MMVeri.oku('dmo', 'dmo-teslim-belge'); tb = rb.veri || null; } catch (e) { tb = null; }
     
    var as = null, asYetki = false;   
    if (g.as) try { var ra = await window.MMVeri.oku('dmo', 'dmo-acik-siparis'); as = gecikmisSuz(ra.veri || null); } catch (e) { as = null; asYetki = !!e && e.http === 403; }
     
    var s49 = null, s49f = null;
    if (g.s49) try { var r49 = await window.MMVeri.oku('dmo', 'dmo-s49'); s49 = r49.veri || null; } catch (e) { s49 = null; }
    if (g.s49 && fiyatGor()) { try { var r49f = await window.MMVeri.oku('dmo', 'dmo-s49-fiyat', 'dmo-fiyat-gor'); s49f = r49f.veri || null; } catch (e) { s49f = null; } }
     
    var og = null;
    if (sekme !== 'ozet' && sekme !== 'mektup') try {
      var ro = await window.MMVeri.okuSessiz('dmo', 'dmo-siparis-ozet');
      if (ro && ro.veri && Array.isArray(ro.veri.siparisler)) { og = {}; ro.veri.siparisler.forEach(function (x) { if (x.no) og[x.firma + '|' + x.no] = x.gruplar || []; }); }
    } catch (e) { og = null; }
    return { v: sonuc, kaynak: oku[0].kaynak, fy: fy, tb: tb, as: as, s49: s49, s49f: s49f, ozetGrup: og, asYetki: asYetki };
  }
  var TUR_AD = { nitril: 'Nitril', pudrali_lateks: 'Pudralı lateks', pudrasiz_lateks_muayene: 'Pudrasız lateks', cerrahi_lateks: 'Cerrahi lateks', spanc: 'Spanç', batin: 'Batın', gazli_bez: 'Gazlı bez' };
  function turAdi(t, grupAdi) { if (grupAdi) return grupAdi; return TUR_AD[t] || (t ? 'Eşleşmeyen ' + String(t).replace('eslesmeyen:', '') : 'karar bekleniyor'); }
  function fiyatGor() { return window.MMVeri.ozelErisim('dmo-fiyat-gor'); }   
  function fiyatYetkisi() { return window.MMVeri.ozelErisim('dmo-fiyat'); }
  function maliyetYetkisi() { return window.MMVeri.ozelErisim('dmo-maliyet'); }   
  MM.dmo = { yukle: yukle };

  




  var URUN_GRUPLARI = [['eldiven', 'Eldiven'], ['gazli', 'Gazlı bez']];
  var BELIRSIZ_GRUP = ['belirsiz', 'Grubu belirsiz'];   
  var TUR_ELDIVEN = { nitril: 1, pudrali_lateks: 1, pudrasiz_lateks_muayene: 1, cerrahi_lateks: 1 }, TUR_GAZLI = { spanc: 1, batin: 1, gazli_bez: 1 };
  function grupAdTur(ad, tur) {
    var s = String(ad || '').toLocaleLowerCase('tr');
    if (/spanç|spanc|gazlı bez|gazli bez|batın|batin/.test(s)) return 'gazli';
    if (/eldiven|(^|[^a-zçğıöşü])eld([^a-zçğıöşü]|$)|nitril|lateks/.test(s)) return 'eldiven';   
    return TUR_GAZLI[tur] ? 'gazli' : (TUR_ELDIVEN[tur] ? 'eldiven' : null);
  }
  function grupSinif(y) {
    var d = y.v['dmo-ihaleler'] || {}, dm = {}, sn = {};
    function ekle(k, t) { if (!t) return; var a = dm[k] = dm[k] || []; if (a.indexOf(t) < 0) a.push(t); }
    (d.ihaleler || []).forEach(function (i) { (i.kota_gruplari || []).forEach(function (q) { ekle(i.firma + '|' + q.dosya_no, grupAdTur(q.grup_adi, q.urun_turu)); }); });   
    (d.gecmis_kota_gruplari || []).forEach(function (q) { ekle(q.firma + '|' + q.dosya_no, grupAdTur(q.grup_adi, q.urun_turu)); });
    ((y.v['dmo-siparisler'] || {}).siparisler || []).forEach(function (s) { if (s.siparis_no != null && s.siparis_no !== '') sn[s.firma + '|' + s.siparis_no] = s.firma + '|' + s.dosya_no; });
    var og = y.ozetGrup || {};
    function dosya(firma, no) { var k = firma + '|' + no; return og[k] && og[k].length ? og[k] : (dm[k] || []); }
    return {
      dosya: dosya,
      siparis: function (firma, sno, dno) { return dosya(firma, dno != null && dno !== '' ? dno : (sn[firma + '|' + sno] || '|').split('|')[1]); },
      ihale: function (i) { var a = []; (i.kota_gruplari || []).forEach(function (q) { var t = grupAdTur(q.grup_adi, q.urun_turu); if (t && a.indexOf(t) < 0) a.push(t); }); return a.length ? a : dosya(i.firma, i.dosya_no); }
    };
  }
   
  function grupSayim(y) {
    var d = y.v['dmo-ihaleler'] || {}, s = grupSinif(y), o = { belirsiz: 0 };
    URUN_GRUPLARI.forEach(function (g) { o[g[0]] = { dosya: 0, ihale: 0, hastane: 0 }; });
    o.belirsizSay = { dosya: 0, ihale: 0, hastane: 0 };
    function say1(gl, alan) { var b = gl.filter(function (t) { return o[t]; }); if (!b.length) { o.belirsizSay[alan]++; return; } b.forEach(function (t) { o[t][alan]++; }); }
    (d.dosyalar || []).forEach(function (x) { say1(s.dosya(x.firma, x.dosya_no), 'dosya'); });
    (d.ihaleler || []).forEach(function (i) { say1(s.ihale(i), 'ihale'); });
    (d.hastaneler || []).forEach(function (x) { say1(s.dosya(x.firma, x.dosya_no), 'hastane'); });
    o.belirsiz = o.belirsizSay.dosya;   
    return o;
  }
  function grupSuz(y, g) {
    var d = y.v['dmo-ihaleler'] || {}, s = grupSinif(y), bel = 0;
    function uye(gl) { var b = gl.filter(function (t) { return t === 'eldiven' || t === 'gazli'; }); if (!b.length) { bel++; return g === 'belirsiz'; } return b.indexOf(g) >= 0; }
    function kopya(a) { var b = {}; for (var k in a) b[k] = a[k]; return b; }
    var o = kopya(y), v = kopya(y.v); o.v = v;
    var d2 = kopya(d);
    d2.ihaleler = (d.ihaleler || []).filter(function (i) { return uye(s.ihale(i)); });
    d2.dosyalar = (d.dosyalar || []).filter(function (x) { return uye(s.dosya(x.firma, x.dosya_no)); });
    d2.mektuplar = (d.mektuplar || []).filter(function (x) { return uye(s.dosya(x.firma, x.dosya_no)); });
    d2.hastaneler = (d.hastaneler || []).filter(function (x) { return uye(s.dosya(x.firma, x.dosya_no)); });
    d2.gecmis_kota_gruplari = (d.gecmis_kota_gruplari || []).filter(function (x) { return uye(s.dosya(x.firma, x.dosya_no)); });
    v['dmo-ihaleler'] = d2;
     
    var urunGrup = {};
    ((y.as || {}).urunler || []).forEach(function (u) { var t = u.grup === 'eldiven' ? 'eldiven' : (u.grup === 'spanc' ? 'gazli' : grupAdTur(u.ad, u.tur)); if (t && u.urun_kodu) urunGrup[u.urun_kodu] = t; });
    ((y.as || {}).geciken_siparisler || []).concat((y.as || {}).iptal_siparisler || []).forEach(function (r) { var t = grupAdTur(r.urun); if (t && r.urun_kodu && !urunGrup[r.urun_kodu]) urunGrup[r.urun_kodu] = t; });
     
    var kalemGrup = {}, barkodGrup = {};
    var sip = ((y.v['dmo-siparisler'] || {}).siparisler || []).filter(function (x) {
      var gl = s.dosya(x.firma, x.dosya_no), t = x.grup || null;
      if (!t && gl.length > 1) t = urunGrup[x.dmo_urun_kodu] || 'belirsiz';
      var liste = t ? [t] : gl;
      if (x.urun_barkod) { var bg = liste.length === 1 ? liste[0] : 'belirsiz'; [x.urun_barkod, x.firma + '|' + x.siparis_no + '|' + x.urun_barkod].forEach(function (a) { var onceki = barkodGrup[a]; barkodGrup[a] = onceki && onceki !== bg ? 'belirsiz' : bg; }); }
      if (x.siparis_no != null && x.siparis_no !== '') { var k = x.firma + '|' + x.siparis_no, a = kalemGrup[k] = kalemGrup[k] || []; liste.forEach(function (z) { if (a.indexOf(z) < 0) a.push(z); }); }
      return uye(liste);
    });
    var yk = function (x) { var a = x.siparis_no != null ? kalemGrup[x.firma + '|' + x.siparis_no] : null; return uye(a || s.siparis(x.firma, x.siparis_no, x.dosya_no)); };
    if (y.v['dmo-siparisler']) { v['dmo-siparisler'] = kopya(y.v['dmo-siparisler']); v['dmo-siparisler'].siparisler = sip; }
    var mua = ((y.v['dmo-muayene'] || {}).muayene || []).filter(function (x) { var t = x.barkod ? barkodGrup[x.firma + '|' + x.siparis_no + '|' + x.barkod] || barkodGrup[x.barkod] : null; return uye(t ? [t] : []); });   
    if (y.v['dmo-muayene']) { v['dmo-muayene'] = kopya(y.v['dmo-muayene']); v['dmo-muayene'].muayene = mua; }
    if (y.v['dmo-ceza']) { v['dmo-ceza'] = kopya(y.v['dmo-ceza']); v['dmo-ceza'].ceza = (y.v['dmo-ceza'].ceza || []).filter(yk); }
     
    if (y.as) {
      var as = y.as, kod = {}, a2 = kopya(as), ur = (as.urunler || []).filter(function (u) {
        var t = u.grup === 'eldiven' ? 'eldiven' : (u.grup === 'spanc' ? 'gazli' : grupAdTur(u.ad, u.tur));
        kod[u.urun_kodu] = t ? [t] : []; return uye(kod[u.urun_kodu]);
      });
      var ks = function (r) { return uye(r.urun_kodu in kod ? kod[r.urun_kodu] : (grupAdTur(r.urun) ? [grupAdTur(r.urun)] : [])); };
      a2.urunler = ur;
      var topD = function (dz, k) { var dolu = dz.filter(function (r) { return r[k] != null && r[k] !== '' && isFinite(Number(r[k])); }); return dolu.length ? dolu.reduce(function (t, r) { return t + Number(r[k]); }, 0) : null; };
      if (Array.isArray(as.geciken_siparisler)) { a2.geciken_siparisler = as.geciken_siparisler.filter(ks); a2.geciken_ozet = { toplam_satir: a2.geciken_siparisler.length, toplam_kalan_adet: topD(a2.geciken_siparisler, 'kalan_adet'), gosterilen: a2.geciken_siparisler.length, birim: 'adet' }; }
      if (Array.isArray(as.iptal_siparisler)) { a2.iptal_siparisler = as.iptal_siparisler.filter(ks); a2.iptal_ozet = { siparis_sayisi: null, kalem_sayisi: a2.iptal_siparisler.length, toplam_iptal_adet: topD(a2.iptal_siparisler, 'iptal_adet'), birim: 'adet' }; }
      var tp = function (k) { var dolu = ur.filter(function (u) { return u[k] != null && u[k] !== '' && isFinite(Number(u[k])); }); return dolu.length ? dolu.reduce(function (t, u) { return t + Number(u[k]); }, 0) : null; }, t0 = as.toplam || {};
      a2.toplam = kopya(t0); ['siparis_edilen', 'sevk_edilen', 'kalan', 'kalan_MY', 'kalan_DAY', 'sap_cikti_portal_bekliyor'].forEach(function (k) { a2.toplam[k] = tp(k); });
      a2.toplam.urun_sayisi = ur.length; a2.toplam.siparis_sayisi = null; a2.toplam.sap_sevk_kullanilan_satir = null;
      a2.gruplar = {}; Object.keys(as.gruplar || {}).forEach(function (k) { if (ur.some(function (u) { return u.grup === k; })) a2.gruplar[k] = as.gruplar[k]; });
      o.as = a2;
    }
     
    var oz = kopya(y.v['dmo-ozet'] || {}), fk = {};
    ['MY', 'DAY'].forEach(function (fa) {
      var e = ((y.v['dmo-ozet'] || {}).firmalar || {})[fa]; if (!e) return;
      var n = kopya(e);
      ['aktif_ihale_portal', 'iptal_sure_doldu_kalem', 'ek_sure_kaydi_belirsiz_kalem', 'teslim_ciro_yuzde', 'kabul_ciro_yuzde', 'temlik_esik_yuzde', 'irsaliye_kaydi_siparis', 'muayene_durum_sayilari', 'gerceklesen_ceza_satiri', 'yasak_kirmizi_dosya', 'yasak_asim_teyitsiz_dosya', 'yasak_sari_dosya', 'yasak_sinira_yakin_veya_asan_dosya', 'yasak_sinira_yakin_veya_asan_dosya_sure_doldu_oncesi', 'kota_grup_sayisi', 'gecmis_kota_grup_sayisi', 'gecmis_kota_asim_grup', 'gecmis_kota_sinir_grup', 'riskli_siparis'].forEach(function (k) { n[k] = null; });
      var sat = sip.filter(function (x) { return x.firma === fa; });
      var sipVar = !!((y.v['dmo-siparisler'] || {}).siparisler), muaVar = !!((y.v['dmo-muayene'] || {}).muayene);
      function say2(fn) { if (!sipVar) return null; var k = {}; sat.forEach(function (x) { if (x.siparis_no != null && fn(x)) k[x.siparis_no] = 1; }); return Object.keys(k).length; }
      n.acik_siparis = say2(function (x) { return x.siparis_durum === 'acik'; });
      [['riskli_toplam_siparis', 'riskli_toplam'], ['cezali_surede_siparis', 'cezali_surede'], ['cezali_sure_gecmis_siparis', 'sure_gecti'], ['iptal_sure_doldu_siparis', 'iptal_sure_doldu'], ['ek_sure_istenecek_siparis', 'ek_sure_iste'], ['itiraz_adayi_siparis', 'itiraz'], ['teslim_alinmadi_siparis', 'teslim_alinmadi'], ['son_teslim_yakin_siparis', 'son_teslim_yakin']].forEach(function (r) { n[r[0]] = say2(function (x) { return etiketVar(x, r[1]); }); });
      n.temlik_uyari_siparis = say2(function (x) { return x.temlik_uyari === true; });
      var mf = mua.filter(function (x) { return x.firma === fa; });
      n.olumsuz_muayene = muaVar ? mf.length : null; n.olumsuz_muayene_aksiyon_gerekli = muaVar ? mf.filter(function (x) { return x.aksiyon_gerekli === true; }).length : null;
      n.siparisli_ihale_sayisi = d2.ihaleler.filter(function (i) { return i.firma === fa; }).length;
      var rh = {}; d2.hastaneler.forEach(function (x) { if (x.firma === fa && (x.riskli_siparis || 0) > 0) rh[x.hastane_no != null ? x.hastane_no : x.hastane] = 1; });
      n.riskli_hastane_sayisi = Object.keys(rh).length;
      fk[fa] = n;
    });
    oz.firmalar = fk; v['dmo-ozet'] = oz;
    o.belirsiz = (d.dosyalar || []).filter(function (x) { return !s.dosya(x.firma, x.dosya_no).some(function (t) { return t === 'eldiven' || t === 'gazli'; }); }).length;
    return o;
  }
  MM.dmo.grupSuz = grupSuz; MM.dmo.grupSayim = grupSayim;

   
  var NS = 'http://www.w3.org/2000/svg';
  function sv(et, oz, ch) { var e = document.createElementNS(NS, et); for (var k in (oz || {})) if (oz[k] != null) e.setAttribute(k, oz[k]); (ch || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function oran(a, b) { return (a == null || b == null || !b) ? null : a / b * 100; }   
   
  function halka(o) {
    var boy = o.boy || 96, C = function (r) { return 2 * Math.PI * r; };
    var vd = o.deger == null ? null : Math.max(0, Math.min(100, o.deger));
    var svg = sv('svg', { viewBox: '0 0 100 100', class: 'dm-hk-svg', 'aria-hidden': 'true', focusable: 'false' });
    function halkaCiz(r, w, d, renk) {
      svg.appendChild(sv('circle', { cx: 50, cy: 50, r: r, class: 'dm-hk-iz', 'stroke-width': w }));
      if (d != null && d > 0) svg.appendChild(sv('circle', { cx: 50, cy: 50, r: r, class: 'dm-hk-dolgu ' + renk, 'stroke-width': w, 'stroke-linecap': 'butt', 'stroke-dasharray': (C(r) * (d >= 100 ? 100 : Math.min(d, 97)) / 100).toFixed(2) + ' ' + C(r).toFixed(2), transform: 'rotate(-90 50 50)' }));
    }
    var dis = o.ikinci != null ? 43 : 41, w = o.ikinci != null ? 9 : 11;
    halkaCiz(dis, w, vd, o.renk || 'mavi');
    if (o.ikinci != null) halkaCiz(30, 9, Math.max(0, Math.min(100, o.ikinci)), o.renk2 || 'lacivert');
    if (o.esik != null) {   
      var a = (o.esik * 3.6 - 90) * Math.PI / 180, r1 = (o.ikinci != null ? 26 : 36), r2 = 49;
      svg.appendChild(sv('line', { x1: 50 + r1 * Math.cos(a), y1: 50 + r1 * Math.sin(a), x2: 50 + r2 * Math.cos(a), y2: 50 + r2 * Math.sin(a), class: 'dm-hk-esik' }));
    }
    var kap = h('div', { sinif: 'dm-halka' + (o.ikinci != null ? ' cift' : '') + (o.sinif ? ' ' + o.sinif : ''), style: '--hk:' + boy + 'px;width:' + boy + 'px;height:' + boy + 'px', role: 'img', 'aria-label': o.ad || '' }, [svg,
      h('div', { sinif: 'dm-hk-merkez' }, [h('strong', { metin: vd == null ? (o.yok || 'veri yok') : o.merkez }), o.alt ? h('small', { metin: o.alt }) : null])]);
    return kap;
  }
   
  var OZET_ESIK = 25;
  function sipHalka(ad, v, boy) {
    var d = sayi(v, 1), n = d == null ? null : Number(v), uy = n != null && n < OZET_ESIK, kucuk = boy < 60;
    return halka({ boy: boy, deger: n, renk: n >= 100 ? 'yesil' : 'mavi', merkez: d == null ? '—' : '%' + d, yok: '—', sinif: (kucuk ? 'kucuk' : 'orta'), ad: ad + ' ' + (n == null ? 'veri yok' : '%' + d) });
  }
  function halkaKutu(ad, hk, alt) { return h('div', { sinif: 'dm-hk-kutu' }, [hk, h('span', { sinif: 'dm-hk-ad', metin: ad }), alt ? h('span', { sinif: 'dm-hk-alt', metin: alt }) : null]); }

   
  function cubuk(teslimPct, kabulPct, esik) {
    var kap = h('div', { sinif: 'dm-cubuk', role: 'img', 'aria-label': 'Teslim ' + yuzde(teslimPct) + ', hastane kabulü ' + yuzde(kabulPct) + (esik != null ? ', temlik eşiği ' + yuzde(esik) : '') });
    var iz = h('div', { sinif: 'dm-iz' }, [
      teslimPct == null ? null : h('i', { sinif: 'dm-teslim', style: 'width:' + Math.max(0, Math.min(100, Number(teslimPct))) + '%' }),
      kabulPct == null ? null : h('i', { sinif: 'dm-kabul', style: 'width:' + Math.max(0, Math.min(100, Number(kabulPct))) + '%' })]);
    kap.appendChild(iz);
    if (esik != null) kap.appendChild(h('span', { sinif: 'dm-esik', style: 'left:' + Math.min(100, esik) + '%' }, [h('em', { metin: yuzde(esik) })]));
    return kap;
  }

  var AYR_ACIK = false;   
  MM.moduller.dmo = function (kok) {
    var qs = new URLSearchParams(location.search), yol = MM.yol(), hq = new URLSearchParams((location.hash.split('?')[1]) || '');
    var sekme = yol[0] || 'ozet', yuk = null, hata = null, canli = true;
    var SIP = null, KAYDIR = !!hq.get('mh');
    var f = { firma: hq.get('firma') || '', yil: hq.get('yil') || '', ay: hq.get('ay') || '', risk: hq.get('risk') || qs.get('risk') || '', mh: hq.get('mh') || '' };   
    var grup = ''; try { var gs0 = sessionStorage.getItem('mm-dmo-grup'); if (gs0 === 'eldiven' || gs0 === 'gazli' || gs0 === 'belirsiz') grup = gs0; } catch (e) { }   
    var HD = MM.hedef && MM.hedef('dmo'); if (HD) { grup = ''; f.firma = ''; f.yil = ''; f.ay = ''; }   
    if (!HD && sekme === 'siparis' && f.risk === 'gecikmis') { HD = { t: 'gecikmis', k: '' }; grup = ''; }   
    if (!HD && !f.firma && ozetSuz() !== 'Hepsi') f.firma = ozetSuz();   
    var ham = null, XF = {};   
    var ustKap = h('div'), ozKap = h('div', { sinif: 'dm-oz-kap' }), govde = h('div', { 'aria-live': 'polite' }), menuKapat = null;   
    kok.appendChild(ustKap); kok.appendChild(ozKap); kok.appendChild(govde);
    var belgeTik = function () { if (menuKapat) menuKapat(); }, belgeTus = function (e) { if (e.key === 'Escape' && menuKapat) menuKapat(); };
    document.addEventListener('click', belgeTik); document.addEventListener('keydown', belgeTus);

    function ihaleBul(firma, ikn) { return yuk.v['dmo-ihaleler'].ihaleler.filter(function (i) { return i.firma === firma && i.ikn === ikn; })[0]; }
    function git(adres) { location.hash = adres; }
     
    var IKN_IDX = null;
    function urunKisa(ad) { var s = String(ad || '').toLocaleLowerCase('tr'); return /spanç|spanc/.test(s) ? 'Spanç' : (/eldiven/.test(s) ? 'Eldiven' : (/batın|batin/.test(s) ? 'Batın' : (/gazlı bez|gazli bez/.test(s) ? 'Gazlı bez' : null))); }
    function iknIdx() {
      if (IKN_IDX) return IKN_IDX;
      var fk = {}, k = {}, ihs = yuk && yuk.v && yuk.v['dmo-ihaleler'] ? (yuk.v['dmo-ihaleler'].ihaleler || []) : [];
      ihs.forEach(function (i) {
        var u = []; (i.kota_gruplari || []).forEach(function (g) { var a = urunKisa(g.grup_adi || g.urun_turu); if (a && u.indexOf(a) < 0) u.push(a); });
        var o = { urun: u.join(' / '), dosya: i.dosya_no, bas: i.baslangic, tam: satirTamam(i) };   
        fk[i.firma + '|' + i.ikn] = o; if (!k[i.ikn]) k[i.ikn] = o;
      });
      IKN_IDX = { fk: fk, k: k }; return IKN_IDX;
    }
    function iknBul(firma, ikn) { var x = iknIdx(); return x.fk[(firma || '') + '|' + ikn] || x.k[ikn] || null; }
     
    function iknUrun(firma, ikn, hastane) {
      if (!ikn) return 'IKN: —';
      var o = iknBul(firma, ikn), ay = o && o.bas ? ayAd(String(o.bas).slice(0, 7)) : '';
      var ad = [hastane ? hastaneAd(hastane) : '', o && o.urun ? o.urun : '', ay && ay !== 'Tarih yok' ? ay : ''].filter(Boolean).join(' · ');
      return (ad ? ad + ' · ' : '') + 'IKN ' + ikn;
    }
    function iknTam(firma, ikn) { var o = iknBul(firma, ikn); return iknUrun(firma, ikn) + (o && o.dosya != null && o.dosya !== '' ? ' · Sipariş no ' + o.dosya : ''); }

    function bantlar(o) {
      var f2 = document.createDocumentFragment();
       
      var fz = o.firmalar || {}, pz = function (f2k) { var z = (fz[f2k] || {}).son_kosu_zamani; return z ? String(z) : null; };
      var pSaat = function (z) { var m = /[ T](\d{2}):(\d{2})/.exec(z || ''); return m ? m[1] + ':' + m[2] : 'veri saati yok'; };
      var pYas = function (z) { return z ? MM.yasDk(/(Z|[+-]\d{2}:?\d{2})$/.test(z) ? z : z.replace(' ', 'T') + '+03:00') : null; };
      var yMY = pYas(pz('MY')), yDAY = pYas(pz('DAY')), yler = [yMY, yDAY].filter(function (x) { return x != null; });
      var eski = !yler.length || Math.min.apply(null, yler) > ESKI_DK;
      var kt = o.kaynak || {};
      var kisa = function (t) { return tarihTR(t).replace(/\.\d{4}$/, ''); };
      var gunc = 'Güncelleme: MY ' + tarihTR((kt.MY || {}).tarih) + ' · DAY ' + tarihTR((kt.DAY || {}).tarih);
       
      var rozet = h('span', { sinif: 'tazelik-rozet' + (eski && o.ornek !== true ? ' eski' : ''), role: 'status' }, [h('span', { sinif: 'dm-veri-saat' }, [h('i', { 'aria-hidden': 'true' }), 'Veri: MY ' + pSaat(pz('MY')) + ' · DAY ' + pSaat(pz('DAY'))])]);
      if (!yler.length || (yler.length < 2 && !eski)) rozet.classList.add('saatsiz');   
      rozet.setAttribute('title', (o.ornek === true ? 'Örnek veri: hastane adları, sipariş numaraları ve tutarlar gerçek değil. ' : '') + (eski && o.ornek !== true ? 'Veri eski olabilir. Değerler güncel olmayabilir. ' : '') + gunc);
      if (o.ornek === true) { rozet.classList.add('ornek'); rozet.insertBefore(h('span', { sinif: 'dm-ornek-ayrac', 'aria-hidden': 'true', metin: '·' }), rozet.firstChild); rozet.insertBefore(h('b', { sinif: 'dm-ornek-et', metin: 'ÖRNEK VERİ' }), rozet.firstChild); }
      f2.appendChild(h('div', { sinif: 'dm-taze-satir' }, [rozet, h('span', { sinif: 'soluk kucuk dm-gunc', title: gunc, metin: 'MY ' + kisa((kt.MY || {}).tarih) + ' · DAY ' + kisa((kt.DAY || {}).tarih) })]));
      return f2;
    }

    function sekmeSatiri() {
      var r = function (id, ad, ek) { return [id, ad, ek || null]; };
       
      var l = [r('ozet', 'Özet'), r('ihaleler', 'İhaleler'), r('acik', 'Açık sipariş'), r('hastaneler', 'Hastaneler'), r('siparis', 'Kalemler / risk'), r('muayene', 'Muayene'), r('ceza', 'Ceza'), r('belge', 'Teslim belgeleri')];
      var aktif = sekme === 'ihale' ? 'ihaleler' : (sekme === 'mektup' ? 'ozet' : sekme);
       
      return h('div', { sinif: 'segment dm-seg' }, [G.sekmeler(l.map(function (x) { return [x[0], x[1]]; }), aktif, function (id) { git('#dmo' + (id === 'ozet' ? '' : '/' + id)); }, { sinif: 'segment-dugme', goster: 3, ad: 'DMO bölümleri' })]);
    }
     
    function eylemMenu(oge) {
      var pano = h('div', { sinif: 'dm-eylem-menu', role: 'menu', hidden: true }), acik = false;
      var dg = h('button', { type: 'button', sinif: 'mini-dugme dm-eylem-dg', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: function (e) { e.stopPropagation(); ac(!acik); } }, ['Eylemler ▾']);
      function ac(a) { acik = a; if (a) { menuKapat = function () { ac(false); }; pano.removeAttribute('hidden'); } else { if (menuKapat) menuKapat = null; pano.setAttribute('hidden', ''); } dg.setAttribute('aria-expanded', String(a)); }
      oge.forEach(function (x) {
        pano.appendChild(x[1].href ? h('a', { href: x[1].href, role: 'menuitem', sinif: 'dm-eylem-oge', metin: x[0] }) : h('button', { type: 'button', role: 'menuitem', sinif: 'dm-eylem-oge', metin: x[0], onclick: function () { ac(false); x[1].fn(); } }));
      });
      return h('div', { sinif: 'dm-eylem' }, [dg, pano]);
    }
    

    var FIRMA_GRUP = { ad: 'Firma', anahtar: 'firma', secenekler: [['', 'MY + DAY'], ['MY', 'MY'], ['DAY', 'DAY']] };
    function aracKur(gruplar, arama) {   
      var kok = G.aracCubugu({ arama: arama || null, filtre: {
        gruplar: gruplar.map(function (g) { return { ad: g.ad, secenekler: g.secenekler, secili: g.deger ? g.deger() : (f[g.anahtar] || ''), varsayilan: '', sec: function (id) { if (HD && HD.t !== 'gecikmis') HD = null; if (g.sec) g.sec(id); else f[g.anahtar] = id; ciz(); } }; }),
        temizle: function () { gruplar.forEach(function (g) { if (g.sec) g.sec(''); else f[g.anahtar] = ''; }); if (arama && arama.degisti) arama.degisti(''); ciz(); } } });
      if (arama) { var gi = kok.querySelector('.arac-arama'); if (gi) gi.classList.add('eld-arama'); }   
      return kok;
    }

     
    var BELGE_TUR = { kargo_fisi: 'Kargo fişi', nakliye: 'Nakliye / irsaliye' };
    var ESL_AD = { siparis_no: 'sipariş no', ikn_hastane: 'IKN + hastane', hastane_tarih: 'hastane + tarih', ikn: 'yalnız IKN (ihale düzeyi)' };
    function tbVar() { return !!(yuk && yuk.tb && yuk.tb.durum === 'tamam'); }
    function belgeIdleri(sozluk, anahtar) { return tbVar() ? ((yuk.tb[sozluk] || {})[anahtar] || []) : []; }
    function teslimBelgesi(tb, id) {
      if (!tb._idx) {
        tb._idx = Object.create(null);
        (tb.belgeler || []).forEach(function (b) { tb._idx[b.id] = b; });
      }
      return tb._idx[id];
    }
    function belgeNesne(id) { return teslimBelgesi(yuk.tb, id); }
    function bagUyarisi(tb, kimlikler) {
      var incele = kimlikler.some(function (id) {
        var b = teslimBelgesi(tb, id);
        return b && b.inceleme;
      });
      return incele ? [h('span', { sinif: 'dm-sd-uyari', metin: 'Belgenin bağı incelenecek, kesinleşmedi' })] : [];
    }
     
    function teslimGorselGor() { return window.MMVeri.ozelErisim('dmo-teslim-gorsel'); }
    function gorselKatman(blob) {
      var url = URL.createObjectURL(blob);
      var kat;
      function kapat() { document.removeEventListener('keydown', tus); URL.revokeObjectURL(url); if (kat.parentNode) kat.parentNode.removeChild(kat); }
      function tus(e) { if (e.key === 'Escape') kapat(); }
      kat = h('div', { sinif: 'dm-gorsel-katman', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Teslim görseli' }, [
        h('button', { sinif: 'dm-gorsel-kapat', type: 'button', metin: 'Kapat', onclick: kapat }),
        h('div', { sinif: 'dm-gorsel-kap' }, [h('img', { sinif: 'dm-gorsel-img', src: url, alt: 'Teslim belgesi görseli' })])]);
      document.addEventListener('keydown', tus);
      document.body.appendChild(kat);
    }
    function gorselDugme(ad) {
      var d = h('button', { sinif: 'dm-temlik', type: 'button', metin: 'Teslim görselini aç' });
      d.addEventListener('click', function () {
        d.disabled = true; d.textContent = 'Yükleniyor…';
        window.MMVeri.gorselBlob('dmo-teslim-gorsel', ad).then(function (b) { d.disabled = false; d.textContent = 'Teslim görselini aç'; gorselKatman(b); },
          function (e) { d.disabled = false; d.textContent = 'Görsel açılamadı'; });
      });
      return d;
    }
    function incelenecekFisler(belgeler) {
      var gruplar = new Map();
      belgeler.forEach(function (b) {
        if (!b.inceleme || b.id.indexOf('-ihale-') >= 0) return;
        var fis = b.id.slice(0, 12);
        if (!gruplar.has(fis)) gruplar.set(fis, []);
        gruplar.get(fis).push(b);
      });
      
      if (gruplar.size) belgeler.forEach(function (b) {
        if (b.id.indexOf('-ihale-') >= 0) return;
        var grup = gruplar.get(b.id.slice(0, 12));
        if (grup) grup.push(b);
      });
      return Array.from(gruplar.values());
    }
    function incelemeSatiri(parcalar) {
      var ana = parcalar.find(function (b) { return b.inceleme; });
      var nos = new Set(), ihale = new Set(), hastaneler = new Set(), ir = new Set(), eir = new Set();
      parcalar.forEach(function (b) {
        if (b.hastane) hastaneler.add(b.hastane);
        (b.irsaliye_no || []).forEach(function (n) { ir.add(n); });
        (b.eirsaliye_no || []).forEach(function (n) { eir.add(n); });
        (b.siparis_no || []).forEach(function (n) { nos.add(String(n)); });
        var es = b.eslesmeler || [];
        es.forEach(function (e) { if (e.siparis_no) nos.add(String(e.siparis_no)); });
        (b.ikn || []).forEach(function (n) {
          var uygun = es.filter(function (e) { return e.ikn === n; });
          if (!uygun.length) uygun = [es[0] || {}];
          uygun.forEach(function (e) {
            var o = e.firma && iknIdx().fk[e.firma + '|' + n];
            ihale.add(e.firma && !o ? 'IKN ' + n : iknTam(e.firma, n));
          });
        });
      });
      var e = (ana.eslesmeler || [])[0];
      var fis = Object.assign({}, ana, { hastane: Array.from(hastaneler).join(' / '), siparis_no: Array.from(nos),
        irsaliye_no: Array.from(ir), eirsaliye_no: Array.from(eir) });
      return belgeSatiri(fis, e ? ESL_AD[e.kaynak] || 'sipariş' : null, Array.from(ihale).join(' · '));
    }
    function belgeSatiri(b, esl, ihaleMetni) {
      var ir = (b.irsaliye_no || []).concat((b.eirsaliye_no || []).map(function (x) { return x + ' (e-irsaliye)'; }));
      return h('article', { sinif: 'dm-sp' }, [
        h('div', { sinif: 'dm-sp-ust' }, [h('strong', { metin: b.hastane || 'Hastane belirtilmemiş' }), h('span', { sinif: 'dm-temlik', metin: BELGE_TUR[b.tur] || b.tur })]),
        h('div', { sinif: 'dm-sp-orta' }, [h('span', {}, ['Tarih ', h('strong', { metin: tarihTR(b.tarih) + (b.saat ? ' ' + b.saat : '') })]),
          ir.length ? h('span', {}, ['İrsaliye no ', h('strong', { metin: ir.join(', ') })]) : h('span', { sinif: 'soluk', metin: 'İrsaliye no yok' }),
          h('span', {}, [h('strong', { metin: ihaleMetni || ((b.ikn || []).length ? b.ikn.map(function (n) { return iknTam('', n); }).join(' · ') : 'IKN yok') })]),
          (b.siparis_no || []).length ? h('span', {}, ['Sipariş ', h('strong', { metin: b.siparis_no.join(', ') })]) : h('span', { sinif: 'soluk', metin: 'Sipariş no yok' })]),
        h('div', { sinif: 'dm-sp-alt' }, [esl ? h('span', {}, ['Eşleşme: ', h('strong', { metin: esl })]) : h('span', { sinif: 'soluk', metin: 'Siparişe bağlanmadı' }),
          b.gorsel && teslimGorselGor() ? gorselDugme(b.gorsel) : null])].concat(b.inceleme ? [h('p', { sinif: 'dm-sp-not uyari', metin: 'İncelenecek: ' + b.inceleme })] : []));
    }
    function belgeEkrani() {
      if (!yuk.tb || yuk.tb.durum !== 'tamam') { govde.appendChild(G.bos({ baslik: 'Teslim belgesi verisi yok', metin: 'Teslim belgesi verisi henüz yok' })); return; }
      var sy = yuk.tb.sayilar || {}, fs = sy.firmaya_gore_eslesen_belge || {};
      govde.appendChild(h('div', { sinif: 'dm-oge-izgara' }, [ikiSatir('Nakliye + kargo belgesi', say(sy.toplam_nakliye_kargo)), ikiSatir('Siparişe/ihaleye bağlanan', say(sy.eslesen) + (sy.toplam_nakliye_kargo ? ' (%' + sayi(sy.eslesen / sy.toplam_nakliye_kargo * 100, 1) + ')' : '')), ikiSatir('MY', say(fs.MY)), ikiSatir('DAY', say(fs.DAY)), ikiSatir('Siparişe bağlanmayan', say(sy.eslesmeyen))].concat(sy.fis_olmayan ? [ikiSatir('Teslim fişi olmayan', say(sy.fis_olmayan))] : [])));
      govde.appendChild(h('p', { sinif: 'soluk', metin: 'Bağlanmayanlar arasında DMO dışı sevkiyatlar ve sipariş numarası okunamayan belgeler de var.' }));
      govde.appendChild(h('h3', { sinif: 'bolum', metin: 'Siparişe bağlanmayan belgeler (' + say(yuk.tb.eslesmeyen_sayi) + ') — son ' + (yuk.tb.eslesmeyen_son50 || []).length }));
      var esz = yuk.tb.eslesmeyen_son50 || [];
      govde.appendChild(sayiSatiri(esz.length + ' belge', 'Siparişe bağlanmayan teslim belgeleri', 'Son ' + esz.length,
        [sutun('Hastane', function (b) { return b.hastane; }), sutun('Tür', function (b) { return BELGE_TUR[b.tur] || b.tur; }), sutun('Tarih', function (b) { return b.tarih; }),
          sutun('İrsaliye no', function (b) { return (b.irsaliye_no || []).concat(b.eirsaliye_no || []).join(', '); }), sutun('IKN', function (b) { return (b.ikn || []).join(', '); }), sutun('Sipariş no', function (b) { return (b.siparis_no || []).join(', '); })], esz));
      govde.appendChild((yuk.tb.eslesmeyen_son50 || []).length ? G.ilkN(yuk.tb.eslesmeyen_son50, function (b) { return belgeSatiri(b, null); }, { n: 10, sinif: 'dm-liste' }) : G.bos({ baslik: 'Eşleşmeyen belge yok' }));
      var ic = incelenecekFisler(yuk.tb.belgeler || []);
      if (ic.length) {
        govde.appendChild(h('h3', { sinif: 'bolum', metin: 'Bağlı ama incelenecek belgeler (' + say(ic.length) + ')' }));
        govde.appendChild(G.ilkN(ic, incelemeSatiri, { n: 10, sinif: 'dm-liste' }));
      }
      var fo = yuk.tb.fis_olmayanlar || [];
      if (fo.length) {
        govde.appendChild(h('h3', { sinif: 'bolum', metin: 'Teslim fişi olmayan belgeler (' + say(fo.length) + ')' }));
        govde.appendChild(h('p', { sinif: 'soluk', metin: 'Tedarikçi irsaliyesi, tutanak, ekran görüntüsü, fotoğraf gibi belgeler. Toplama dahildir, bağlanmayan sayısına girmez.' }));
        govde.appendChild(G.ilkN(fo, function (b) {
          return h('article', { sinif: 'dm-sp' }, [h('div', { sinif: 'dm-sp-ust' }, [h('strong', { metin: String(b.neden || '').replace(/^makine: /, '').replace(/ \([^)]*\)$/, '') }), h('span', { sinif: 'dm-temlik', metin: tarihTR(b.tarih) + (b.saat ? ' ' + b.saat : '') })]),
            h('div', { sinif: 'dm-sp-alt' }, [h('span', { sinif: 'soluk', metin: /^makine: /.test(b.neden || '') ? 'Program ayırdı' : 'Görüntüden ayrıldı' })])]);
        }, { n: 10, sinif: 'dm-liste' }));
      }
    }

     
    function fSip(s) { return (yuk.fy && yuk.fy.sip[s.satir_id]) || {}; }
    function fIhale(i) { return (yuk.fy && yuk.fy.ihale[i.firma + '|' + i.ikn]) || {}; }
    function fCeza(c) { return (yuk.fy && yuk.fy.ceza[c.satir_id]) || {}; }
    function cezaToplamMetin(firma) { var o = yuk.fy && yuk.fy.ozet[firma]; return o && o.gerceklesen_ceza_toplami_tl != null ? tl(o.gerceklesen_ceza_toplami_tl) : null; }

     
     
    function sayiSatiri(metin, ad, filtre, kolonlar, satirlar) {
      var dg = satirlar.length ? G.excelDugme(function () { return { ad: ad, filtre: filtre, kolonlar: kolonlar, satirlar: satirlar }; }) : null;
      return h('div', { sinif: 'dm-say-satir' }, [h('p', { sinif: 'kucuk soluk', metin: metin }), dg]);
    }
    function sutun(ad, fn) { return { ad: ad, k: ad, csv: function (s) { var v = fn(s); return v == null ? '' : v; } }; }
    function firmaFiltre() { return f.firma ? 'Firma: ' + f.firma : 'Tüm firmalar'; }
    function bekleniyor(ad) { return h('p', { sinif: 'dm-yok dm-bekle', metin: (ad ? ad + ': ' : '') + 'Veri yok' }); }
    var TF_FIRMA = null;   
    function topFirma(k) { var fk = yuk.v['dmo-ozet'].firmalar || {}, a = (fk.MY || {})[k], b = (fk.DAY || {})[k]; if (TF_FIRMA) { var t = (fk[TF_FIRMA] || {})[k]; return t == null ? null : t; } return a == null && b == null ? null : (a || 0) + (b || 0); }
    function bugunKarti() {
      var s = yuk.s49, od0 = s && s.odeme_cizelgesi && (s.odeme_cizelgesi.satirlar || []).filter(function (x) { return !x.gecikmis; })[0];
      var is = [
        ['Riskli sipariş: cezalı süre ya da teslim işlemi bekliyor', topFirma('riskli_toplam_siparis'), '#dmo/siparis?risk=riskli_toplam', true],
        ['Son teslimi 5 gün içinde, teslim girişi yok', topFirma('son_teslim_yakin_siparis'), '#dmo/siparis?risk=son_teslim_yakin', true],
        ['Teslim girişi bekleyen (irsaliyeden ≥5 gün)', topFirma('teslim_alinmadi_siparis'), '#dmo/siparis?risk=teslim_alinmadi', true],
        ['Ek süre başvurusu yaklaşıyor', topFirma('ek_sure_istenecek_siparis'), '#dmo/siparis?risk=ek_sure_iste', true],
        ['İtiraz edilebilir sipariş (teslim var, hastane kabulü yok)', topFirma('itiraz_adayi_siparis'), '#dmo/siparis?risk=itiraz', false],
        ['Olumsuz muayenede işlem gereken', topFirma('olumsuz_muayene_aksiyon_gerekli'), '#dmo/muayene', true]
      ];
      var bilinen = is.filter(function (x) { return x[1] != null; }), liste = bilinen.filter(function (x) { return x[1] > 0; });
      var satirlar = liste.map(function (x) {
        return h('button', { type: 'button', sinif: 'dm-bg-satir' + (x[3] ? ' kritik' : ''), onclick: function () { git(x[2]); } }, [h('strong', { sinif: 'dm-bg-say', metin: say(x[1]) }), h('span', { metin: x[0] })]);
      });
      if (od0 && od0.kalan_gun <= 7) satirlar.push(h('div', { sinif: 'dm-bg-satir bilgi' }, [h('strong', { sinif: 'dm-bg-say', metin: od0.kalan_gun + ' gün' }), h('span', { metin: 'DMO ödeme günü ' + tarihTR(od0.odeme_gunu) })]));
      if (!bilinen.length) return null;   
       
      var tonlu = satirlar.filter(function (e) { return e.classList.contains('kritik'); }), tonsuz = satirlar.filter(function (e) { return !e.classList.contains('kritik'); });
      var govdeEl;
      if (!satirlar.length) govdeEl = h('p', { sinif: 'dm-yok', metin: 'Bugün için açık iş görünmüyor.' });
      else if (tonsuz.length >= 2) {
        govdeEl = h('div', { sinif: 'dm-bg-liste' }, tonlu.concat([h('details', { sinif: 'dm-bg-diger' }, [h('summary', { sinif: 'dm-bg-diger-ozet' }, [h('span', { metin: 'Diğer' }), ' (' + tonsuz.length + ')']), h('div', { sinif: 'dm-bg-liste' }, tonsuz)])]));
      } else govdeEl = h('div', { sinif: 'dm-bg-liste' }, satirlar);
      return G.kart({ baslik: 'Bugün yapılacak', govde: govdeEl });   
    }
    function odemeKarti() {
      var oc = yuk.s49 && yuk.s49.odeme_cizelgesi, fg = fiyatGor();
      if (!oc) return null;
      var tlMap = {}; if (fg && yuk.s49f) (yuk.s49f.odeme_gunleri || []).forEach(function (x) { tlMap[x.odeme_gunu] = x; });
       
      var gMY = TF_FIRMA === 'DAY' ? 0 : 1, gDAY = TF_FIRMA === 'MY' ? 0 : 1;
      var satirlar = (oc.satirlar || []).map(function (x) { return Object.assign({}, x, { fatura_MY: gMY ? x.fatura_MY : 0, fatura_DAY: gDAY ? x.fatura_DAY : 0 }); }).filter(function (x) { return (x.fatura_MY || 0) + (x.fatura_DAY || 0) > 0; });
      var uyarilar = [];
      function uyari(alan, baslik) {
        var grup = oc[alan], fiyat = fg && yuk.s49f && yuk.s49f[alan];
        if (!grup) return;
        var satir = [h('strong', { metin: MM.t(baslik) })];
        ['MY', 'DAY'].forEach(function (firma) {
          if (TF_FIRMA && firma !== TF_FIRMA) return;
          var adet = grup['adet_' + firma];
          if (!(adet > 0)) return;
          var tutar = fiyat ? fiyat['tutar_' + firma + '_tl'] : null;
          satir.push(h('span', {}, [firmaRozet(firma), ' ' + say(adet) + (tutar == null ? '' : ' · ' + tl(tutar))]));
        });
        if (satir.length > 1) uyarilar.push(h('div', { sinif: 'dm-od-alt kucuk' }, satir));
      }
      uyari('tarihi_bos', 'Fatura tarihi boş');
      uyari('dmo_faturasi_yok', 'DMO henüz fatura kesmedi, ödeme günü hesaplanmaz');
      uyari('aciklanamayan', 'Açıklanamayan faturalar');
      uyari('gecikmis_olabilir', 'Gecikmiş olabilir (çizelgeye dahil, yeni dökümle doğrulanacak)');
      if (!satirlar.length && !uyarilar.length) return null;
      var en = Math.max.apply(null, satirlar.map(function (x) { return (x.fatura_MY || 0) + (x.fatura_DAY || 0); })) || 1;
      var sat = satirlar.map(function (x) {
        var t = (x.fatura_MY || 0) + (x.fatura_DAY || 0), tt = tlMap[x.odeme_gunu];
        return h('div', { sinif: 'dm-od-satir' + (x.gecikmis ? ' gecikmis' : '') }, [
          h('div', { sinif: 'dm-od-ust' }, [h('strong', { metin: tarihTR(x.odeme_gunu) }), h('span', { sinif: 'soluk kucuk', metin: x.gecikmis ? Math.abs(x.kalan_gun) + ' gün geçti' : x.kalan_gun + ' gün kaldı' })]),
          h('div', { sinif: 'dm-od-iz', role: 'img', 'aria-label': tarihTR(x.odeme_gunu) + ': ' + t + ' fatura' }, [h('i', { sinif: 'my', style: 'width:' + ((x.fatura_MY || 0) / en * 100).toFixed(1) + '%' }), h('i', { sinif: 'day', style: 'width:' + ((x.fatura_DAY || 0) / en * 100).toFixed(1) + '%' })]),
          h('div', { sinif: 'dm-od-alt kucuk' }, [gMY ? h('span', {}, [firmaRozet('MY'), ' ' + say(x.fatura_MY) + ' fatura']) : null, gDAY ? h('span', {}, [firmaRozet('DAY'), ' ' + say(x.fatura_DAY) + ' fatura']) : null,
            tt ? h('span', {}, ['Tutar ', h('strong', { metin: tl((gMY ? tt.tutar_MY_tl || 0 : 0) + (gDAY ? tt.tutar_DAY_tl || 0 : 0)) })]) : null])]);
      });
      return G.kart({ baslik: 'Ödeme zaman çizelgesi', govde: h('div', null, [h('div', { sinif: 'dm-od-liste' }, uyarilar.concat(sat))]) });
    }
    function huniKarti() {
      var ih = (yuk.v['dmo-ihaleler'].ihaleler || []).filter(function (i) { return !TF_FIRMA || i.firma === TF_FIRMA; }), aktif = topFirma('aktif_ihale_portal');
      var teslimli = ih.filter(function (i) { return (i.teslim_edilen_hastane || 0) > 0; }).length, temlik = ih.filter(function (i) { return i.temlik_esigine_ulasti === true; }).length;
      var as = [['Portal aktif ihale', aktif, 'portal sayacı, ihale bazında değil'], ['Katılım / sonuç durumu', null, 'ihale bazında kaynak yok'], ['Siparişli ihale', ih.length, 'son 90 gün'], ['Teslimi başlayan', teslimli, 'en az 1 hastane teslim'], ['Temlik eşiğine ulaşan', temlik, 'hastane kabulü eşiği aştı']];
      var en = Math.max.apply(null, as.map(function (a) { return a[1] || 0; })) || 1;
      return G.kart({ baslik: 'İhale hattı', govde: h('div', { sinif: 'dm-hn' }, as.filter(function (a) { return a[1] != null; }).map(function (a) {
        return h('div', { sinif: 'dm-hn-satir' + (a[1] == null ? ' yok' : '') }, [h('div', { sinif: 'dm-hn-ad' }, [h('span', { metin: a[0] })]),
          h('div', { sinif: 'dm-hn-iz' }, [h('i', { style: 'width:' + (a[1] == null ? 100 : Math.max(2, a[1] / en * 100)).toFixed(1) + '%' })]),
          h('strong', { sinif: 'dm-hn-say', metin: a[1] == null ? '—' : say(a[1]) })]);
      })) });
    }
    function otifKarti() {
      var ot = yuk.s49 && yuk.s49.hastane_otif;
      if (!ot || !(ot.en_riskli_5 || []).length) return null;   
      var l = eksikOnce((ot.en_riskli_5 || []).filter(function (x) { return !TF_FIRMA || x.firma === TF_FIRMA; }), function (x) { return x.otif_yuzde; });
      return G.kart({ baslik: 'Zamanında tam teslim, en riskli 5', govde: h('div', null, [
        l.length ? h('div', { sinif: 'dm-ot-liste' }, l.map(function (x) {
          return h('div', { sinif: 'dm-ot-satir' }, [h('div', { sinif: 'dm-ot-ust' }, [firmaRozet(x.firma), h('strong', { metin: x.hastane || 'Hastane yok' }), x.il ? h('span', { sinif: 'soluk kucuk', metin: x.il }) : null]),
            h('div', { sinif: 'dm-ot-iz', role: 'img', 'aria-label': 'Zamanında ve tam teslim ' + yuzde(x.otif_yuzde) }, [h('i', { style: 'width:' + Math.max(1, x.otif_yuzde || 0) + '%' })]),
            h('div', { sinif: 'dm-ot-alt kucuk' }, [h('strong', { metin: yuzde(x.otif_yuzde) }), h('span', { metin: ' · ' + say(x.kapsam) + ' kalem: zamanında ' + say(x.zamaninda_tam) + ', geç tamam ' + say(x.gec_tamam) + ', süresi geçmiş açık ' + say(x.acik_gecmis) })])]);
        })) : bekleniyor('Ölçülecek hastane (en az ' + say(ot.min_kalem) + ' kalem)'),
        h('p', { sinif: 'kucuk soluk', metin: say(ot.hastane_sayisi_olculen) + ' / ' + say(ot.hastane_sayisi_toplam) + ' hastane ölçüldü' })]) });
    }
     
    function kotaGruplariTekil(gecmisDahil) {
      var d = yuk.v['dmo-ihaleler'], hepsi = [], gor = {};
      (d.ihaleler || []).forEach(function (i) { (i.kota_gruplari || []).forEach(function (g) { hepsi.push(g); }); });
      if (gecmisDahil) (d.gecmis_kota_gruplari || []).forEach(function (g) { hepsi.push(g); });
      return hepsi.filter(function (g) { return !TF_FIRMA || g.firma === TF_FIRMA; }).filter(function (g) { var k = g.firma + '|' + g.dosya_no + '|' + (g.smt_kodu || g.urun_turu); if (gor[k]) return false; gor[k] = 1; return true; });
    }
    function kotaKarti() {
      var d = yuk.v['dmo-ihaleler'];
      var liste = kotaGruplariTekil(true);
      function doluluk(g) { return !g.iptal_hakki_hastane ? (g.kullanilan_iptal_hastane > 0 ? 200 : 0) : g.kullanilan_iptal_hastane / g.iptal_hakki_hastane * 100; }
      liste = liste.filter(function (g) { return (g.kullanilan_iptal_hastane || 0) > 0; }).sort(function (a, b) { return doluluk(b) - doluluk(a); });
      var ilk = liste.slice(0, 6);
      return G.kart({ baslik: 'Ceza ve iptal kotası', govde: ilk.length ? h('div', null, [h('div', { sinif: 'dm-kt-liste' }, ilk.map(function (g) {
        var p = doluluk(g), tey = g.yasak_asim_teyitsiz === true, renk = tey ? 'sari' : (g.yasak_durumu === 'kirmizi' ? 'kirmizi' : (g.yasak_durumu === 'sari' || p >= 80 ? 'sari' : 'yesil'));   
        return h('div', { sinif: 'dm-kt-satir' }, [h('div', { sinif: 'dm-kt-ust' }, [firmaRozet(g.firma), h('strong', { metin: 'Dosya ' + say(g.dosya_no) + ' · ' + turAdi(g.urun_turu, g.grup_adi) })]),
          h('div', { sinif: 'dm-kt-iz', role: 'img', 'aria-label': 'İptal hakkı: ' + say(g.kullanilan_iptal_hastane) + ' kullanıldı, hak ' + say(g.iptal_hakki_hastane) }, [h('i', { sinif: renk, style: 'width:' + Math.min(100, p).toFixed(1) + '%' }), h('span', { sinif: 'dm-kt-sinir' })]),
          h('div', { sinif: 'dm-kt-alt kucuk' }, [h('strong', { metin: say(g.kullanilan_iptal_hastane) + ' / ' + say(g.iptal_hakki_hastane) }), h('span', { metin: ' hastane iptal · toplam ' + say(g.hastane_sayisi_toplam != null ? g.hastane_sayisi_toplam : g.hastane_sayisi_pencere) + ' hastane' + (tey ? ' · kota aşılmış görünüyor — kesinleşmedi' : (renk === 'kirmizi' ? ' · kota aşıldı' : (renk === 'sari' ? ' · sınıra yakın' : ''))) })])]);
      })), h('p', { sinif: 'kucuk soluk', metin: 'İptal kaydı olan en yüksek dolulukta ' + ilk.length + ' kota grubu (toplam ' + liste.length + ').' })]) : h('p', { sinif: 'dm-yok', metin: 'İptal kaydı olan kota grubu yok.' }) });
    }
    function s49Blok() {
      return h('div', { sinif: 'dm-s49' }, [bugunKarti(), h('div', { sinif: 'dm-iki' }, [odemeKarti(), huniKarti()]), h('div', { sinif: 'dm-iki' }, [otifKarti(), kotaKarti()])]);
    }

     
    function firmaKarti(ad, o) {
      var kart = h('section', { sinif: 'dm-firma-kart ' + (ad === 'DAY' ? 'day' : 'my') });
      kart.appendChild(h('header', { sinif: 'dm-fk-ust' }, [firmaRozet(ad), h('h3', { metin: ad === 'MY' ? 'MY Medikal' : 'DAY Medikal' })]));
      if (!o) { kart.appendChild(h('p', { sinif: 'dm-yok', metin: 'Bu firma için veri yok.' })); return kart; }
      function satir(baslik, deger, risk, hedef, kritik) {
        var tik = hedef ? 'button' : 'div';
        return h(tik, { sinif: 'dm-st' + (kritik && deger ? ' kritik' : '') + (hedef ? ' tikla' : ''), type: hedef ? 'button' : null, onclick: hedef ? function () { git(hedef); } : null }, [
          h('span', { sinif: 'dm-st-ad', metin: baslik }), h('strong', { sinif: 'dm-st-sayi' + (deger == null ? ' yok' : ''), metin: deger == null ? '—' : (typeof deger === 'string' ? deger : say(deger)) })]);
      }
       
      var g = h('div', { sinif: 'dm-st-izgara' }, [
        satir('Açık sipariş', o.acik_siparis, null, '#dmo/siparis?risk=acik'),
        satir('Riskli sipariş', o.riskli_toplam_siparis, null, '#dmo/siparis?risk=riskli_toplam', true),
        satir('Riskli hastane', o.riskli_hastane_sayisi, null, '#dmo/hastaneler', true),
        satir('Cezalı sürede (son teslim geçti)', o.cezali_surede_siparis, null, '#dmo/siparis?risk=cezali_surede', true),
        satir('Teslim girişi bekleyen (irsaliyeden ≥5 gün)', o.teslim_alinmadi_siparis, null, '#dmo/siparis?risk=teslim_alinmadi', true),
        satir('Son teslim yakın (5 gün)', o.son_teslim_yakin_siparis, null, '#dmo/siparis?risk=son_teslim_yakin', true),
        satir('Cezalı süresi geçmiş', o.cezali_sure_gecmis_siparis, null, '#dmo/siparis?risk=sure_gecti', true),
        satir('İptale düştü (süre doldu)', o.iptal_sure_doldu_siparis, null, '#dmo/siparis?risk=iptal_sure_doldu'),
        satir('Ek süre istenecek', o.ek_sure_istenecek_siparis, null, '#dmo/siparis?risk=ek_sure_iste', true),
        satir('İtiraz adayı', o.itiraz_adayi_siparis, null, '#dmo/siparis?risk=itiraz', true),
        satir('Temlik uyarısı (sipariş cirosunun %25+)', o.temlik_uyari_siparis, null, '#dmo/siparis'),
        satir('Olumsuz muayene', o.olumsuz_muayene, null, '#dmo/muayene'),
        satir('Muayenede işlem gereken', o.olumsuz_muayene_aksiyon_gerekli, null, '#dmo/muayene', true),
        satir('Siparişli ihale', o.siparisli_ihale_sayisi, null, '#dmo/ihaleler'),
        satir('Portal aktif ihale', o.aktif_ihale_portal),
        fiyatGor()
          ? satir('Gerçekleşen ceza', cezaToplamMetin(ad), null, '#dmo/ceza')
          : satir('Ceza kesintisi (satır)', o.gerceklesen_ceza_satiri, null, '#dmo/ceza')
      ]);
       
      var hRisk = oran(o.riskli_toplam_siparis, o.acik_siparis), hCez = oran(o.cezali_surede_siparis, o.acik_siparis);
       
      var hTes = o.teslim_ciro_yuzde == null ? null : o.teslim_ciro_yuzde, hKab = o.kabul_ciro_yuzde == null ? null : o.kabul_ciro_yuzde;
      var hEsik = o.temlik_esik_yuzde == null ? null : o.temlik_esik_yuzde;
      kart.appendChild(h('div', { sinif: 'dm-hk-sira' }, [
        halkaKutu('Riskli sipariş', halka({ boy: 92, deger: hRisk, merkez: yuzde(hRisk), renk: 'turuncu', ad: 'Riskli sipariş oranı ' + yuzde(hRisk) }), say(o.riskli_toplam_siparis) + ' / ' + say(o.acik_siparis) + ' açık'),
        halkaKutu('Cezalı sürede', halka({ boy: 92, deger: hCez, merkez: yuzde(hCez), renk: 'kirmizi', ad: 'Cezalı sürede oranı ' + yuzde(hCez) }), say(o.cezali_surede_siparis) + ' / ' + say(o.acik_siparis) + ' açık'),
        halkaKutu('Teslim (ciro)', halka({ boy: 92, deger: hTes, ikinci: hKab, esik: hEsik, merkez: yuzde(hTes), renk: 'yesil', ad: 'Teslim ciro oranı ' + yuzde(hTes) + (hKab != null ? ', hastane kabulü ' + yuzde(hKab) : '') + (hEsik != null ? ', temlik eşiği ' + yuzde(hEsik) : '') }), hTes == null ? '—' : 'ciro bazında · temlik eşiği ' + (hEsik == null ? 'karar bekleniyor' : yuzde(hEsik)))]));
      kart.appendChild(g);
      kart.appendChild(h('p', { sinif: 'dm-yasak ' + ((o.yasak_kirmizi_dosya || 0) > 0 ? 'kirmizi' : (((o.yasak_sari_dosya || 0) + (o.yasak_asim_teyitsiz_dosya || 0)) > 0 ? 'sari' : '')) }, [
        h('strong', { metin: 'Yasaklılık sınırı: ' }),
        o.yasak_asim_teyitsiz_dosya == null && o.yasak_sari_dosya == null ? '—' : (say(o.yasak_asim_teyitsiz_dosya) + ' kota grubunda aşım görünüyor — kesinleşmedi · ' + say(o.yasak_sari_dosya) + ' kota grubunda sınıra yakın')]));
       
      var gecmis = (yuk.v['dmo-ihaleler'].gecmis_kota_gruplari || []).filter(function (g) { return g.firma === ad; });
      if (o.gecmis_kota_asim_grup == null && o.gecmis_kota_sinir_grup == null) kart.appendChild(h('p', { sinif: 'dm-yasak kucuk', metin: 'Geçmiş kota grupları: —' }));
      else {
        kart.appendChild(h('p', { sinif: 'dm-yasak ' + ((o.gecmis_kota_asim_grup || 0) > 0 ? 'sari' : '') }, [
          h('strong', { metin: 'Geçmiş kotalar: ' }),
          say(o.gecmis_kota_asim_grup) + ' grupta aşım görünüyor — kesinleşmedi · ' + say(o.gecmis_kota_sinir_grup) + ' grup sınırda']));
        if (gecmis.length) kart.appendChild(G.ilkN(gecmis, function (g) {
          return h('div', { sinif: 'dm-satir' }, [
            h('strong', { metin: 'Dosya ' + say(g.dosya_no) + ' · ' + turAdi(g.urun_turu, g.grup_adi) }),
            h('span', { sinif: 'dm-yasak-et sari', metin: g.yasak_asim_teyitsiz === true ? 'kesinleşmedi' : 'Sınırda' }),
            h('span', { sinif: 'kucuk soluk', metin: ' ' + say(g.hastane_sayisi_toplam) + ' hastane · iptal ' + say(g.kullanilan_iptal_hastane) + ' / hak ' + say(g.iptal_hakki_hastane) })]);
        }, { n: 6, sinif: 'dm-liste' }));
      }
      return kart;
    }
     
    function ayGrafigi() {
      var tum = (yuk.v['dmo-ihaleler'].ihaleler || []).filter(function (i) { return !TF_FIRMA || i.firma === TF_FIRMA; }), ay = {};   
      tum.forEach(function (i) { var k = i.siparis_ay_yil; if (!k) return; var o = ay[k] = ay[k] || { MY: 0, DAY: 0 }; o[i.firma === 'DAY' ? 'DAY' : 'MY']++; });
      var anahtar = Object.keys(ay).sort().slice(-12);
      if (!anahtar.length) return G.kart({ baslik: 'Aylara göre ihale', govde: h('p', { sinif: 'dm-yok', metin: 'Ay bilgisi olan ihale yok.' }) });
      var en = Math.max.apply(null, anahtar.map(function (k) { return ay[k].MY + ay[k].DAY; })) || 1;
      var sutunlar = anahtar.map(function (k) {
        var p = k.split('-'), t = ay[k].MY + ay[k].DAY;
        return h('button', { type: 'button', sinif: 'dm-ay-s', title: ayAd(k) + ': MY ' + ay[k].MY + ' · DAY ' + ay[k].DAY, 'aria-label': ayAd(k) + ' MY ' + ay[k].MY + ' DAY ' + ay[k].DAY + ' ihale', onclick: function () { git('#dmo/ihaleler?yil=' + p[0] + '&ay=' + p[1]); } }, [
          h('span', { sinif: 'dm-ay-say', metin: t }),
          h('span', { sinif: 'dm-ay-kolon', style: 'height:' + (t / en * 100).toFixed(1) + '%' }, [
            ay[k].DAY ? h('i', { sinif: 'day', style: 'flex:' + ay[k].DAY }) : null, ay[k].MY ? h('i', { sinif: 'my', style: 'flex:' + ay[k].MY }) : null]),
          h('span', { sinif: 'dm-ay-ad', metin: AY[Number(p[1]) - 1].slice(0, 3) + (p[1] === '01' || k === anahtar[0] ? ' ' + p[0].slice(2) : '') })]);
      });
      return G.kart({ baslik: 'Aylara göre ihale', alt: 'sipariş ayına göre ihale sayısı · mavi MY, mor DAY', govde: h('div', { sinif: 'dm-ay-grafik', role: 'group', 'aria-label': 'Aylara göre ihale sayısı' }, sutunlar) });
    }
    

    var HAS_KISA = { eah: 'EAH', 'ü.': 'Ü.', 'dr.': 'Dr.', 'prof.': 'Prof.', 'doç.': 'Doç.' };
    function hastaneAd(s) {   
      var o = String(s == null ? '' : s).toLocaleLowerCase('tr').replace(/\s*\(?\s*döner sermaye\S*(\s+(saymanlığı|işletmesi))?\s*\)?\s*$/, '');
      o = o.replace(/^[.\s]+/, '').replace(/\.(?=[^\s.])/g, '. ').replace(/\s+/g, ' ').trim();
      if (!o) return String(s || '');
      o = o.split(' ').map(function (w) { return HAS_KISA[w] || (w.charAt(0).toLocaleUpperCase('tr') + w.slice(1)); }).join(' ');
      return MM.adTam ? MM.adTam(o) : o;
    }
    function milyonMetin(n) {
      if (sayi(n) == null) return '—';
      return n >= 1e6 ? (n / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' milyon' : sayi(n);
    }
    function sadeSayi(deger, ad, kritik) { return h('div', { sinif: 'dm-sd-sayi' + (kritik ? ' kritik' : '') }, [h('strong', { metin: deger }), h('span', { metin: ad })]); }
    

    function ekSureDurum(x) {
      if (x.ek_sure_onay_bekliyor === true) return 'Ek süre onay bekliyor';
      if (x.ek_sure_basvurusu_gerekli === true) return 'Ek süre başvurusu gerekli' + (x.ek_sure_basvuru_son_gun ? ' · son gün ' + tarihTR(x.ek_sure_basvuru_son_gun) : '');
      if (x.ek_sure_durumu_bilinmiyor === true) return 'Ek süre durumu bağlı veri yok';
      return 'Ek süre yok';
    }
    function sadeIhaleBilgi(g) {
      var d = yuk && yuk.v ? yuk.v['dmo-ihaleler'] : null, hs = d && Array.isArray(d.hastaneler) ? d.hastaneler : null;
      var es = hs ? hs.filter(function (x) { return x.firma === g.firma && hastaneAd(x.hastane) === g.ad && x.son_teslimi_gecti === true; }) : [];
      if (!es.length) return h('p', { sinif: 'dm-sd-not', metin: 'İhale bilgisi: bağlı veri yok' });
      return h('div', { sinif: 'dm-sd-ihale' }, es.map(function (x) {
        var ih = null; try { ih = ihaleBul(x.firma, x.ikn); } catch (e) { ih = null; }
        return h('div', { sinif: 'dm-sd-ih' }, [
          h('strong', { sinif: 'dm-sd-ihad', metin: ih && ih.ad ? ih.ad : 'İhale adı bağlı veri yok' }),
          h('span', { sinif: 'dm-sd-not' }, ['IKN ', h('strong', { metin: x.ikn || 'bağlı veri yok' }), ' · Dosya no ', h('strong', { metin: sipNo(x) }), ' · Son teslim ', h('strong', { metin: tarihTR(x.en_erken_son_teslim) })]),
          h('span', { sinif: 'dm-sd-not' }, ['Cezalı süre ', h('strong', { metin: kalanMetin(x.en_yakin_cezali_sure_kalan_gun) }), ' · ', ekSureDurum(x)]),
          h('span', { sinif: 'dm-sd-not' }, ['Lojistik ', h('strong', { metin: x.lojistik_firmalari && x.lojistik_firmalari.length ? x.lojistik_firmalari.join(', ') : 'bağlı veri yok' })]),
          x.uyari_metni ? h('span', { sinif: 'dm-sd-not dm-sd-uyari', metin: x.uyari_metni }) : null]);
      }));
    }
     
    var YK_DOSYA = null, YK_DOSYA_KAYNAK = null;
    function ykDosyaNo(firma, yk) {
      var sl = yuk && yuk.v && yuk.v['dmo-siparisler'] && yuk.v['dmo-siparisler'].siparisler; if (!sl || yk == null || yk === '') return '—';
      if (YK_DOSYA_KAYNAK !== sl) { YK_DOSYA = {}; sl.forEach(function (x) { if (x.siparis_no == null || x.siparis_no === '' || x.dosya_no == null || x.dosya_no === '') return; var k = x.firma + '|' + x.siparis_no, d = String(x.dosya_no); if (YK_DOSYA[k] === undefined) YK_DOSYA[k] = d; else if (YK_DOSYA[k] !== d) YK_DOSYA[k] = null; }); YK_DOSYA_KAYNAK = sl; }
      return YK_DOSYA[firma + '|' + yk] || '—';
    }
    function sadeGecikenSatiri(g) {
      var ayr = [sadeIhaleBilgi(g)].concat(g.satirlar.map(function (r) {
        return h('div', { sinif: 'dm-sd-kalem' }, [h('span', { sinif: 'dm-sd-urun', metin: r.urun || r.urun_kodu || 'ürün bilgisi yok' }), h('strong', { sinif: 'dm-sd-kadet', metin: say(r.kalan_adet) + ' adet' }),
          h('span', { sinif: 'dm-sd-not', metin: 'Sipariş ' + (r.siparis_no != null && r.siparis_no !== '' ? r.siparis_no : '—') + ' · Dosya no ' + ykDosyaNo(r.firma, r.siparis_no) + ' · son teslim ' + tarihTR(r.son_teslim) })]);
      }));
      return h('details', { sinif: 'dm-sd-hs' }, [
        h('summary', { sinif: 'dm-sd-ozet' }, [h('span', { sinif: 'dm-sd-ad', metin: g.ad }), firmaRozet(g.firma), h('span', { sinif: 'dm-sd-adet' }, [h('strong', { metin: say(g.adet) }), h('small', { metin: g.gun + ' gün geçti' })]), h('span', { sinif: 'dm-sd-ok', 'aria-hidden': 'true', metin: '›' })]),
        h('div', { sinif: 'dm-sd-ayr' }, ayr)]);
    }
     
    function iptalBolumu(as) {
      var kap = h('div', { sinif: 'dm-sd-iptal' }), l = Array.isArray(as.iptal_siparisler) ? as.iptal_siparisler : [];
      if (!l.length) return kap;
      var grp = {}, sira = [];
      l.forEach(function (e) {
        var ad = hastaneAd(e.hastane), k = (e.firma || '') + '|' + ad;
        if (!grp[k]) { grp[k] = { ad: ad, firma: e.firma, adet: 0, satirlar: [] }; sira.push(grp[k]); }
        grp[k].adet += Number(e.iptal_adet) || 0; grp[k].satirlar.push(e);
      });
      sira.sort(function (a, b) { return b.adet - a.adet; });
      kap.appendChild(h('h3', { sinif: 'bolum', metin: 'İptal edilen siparişler' }));
      kap.appendChild(G.ilkN(sira, function (g) {
        return h('details', { sinif: 'dm-sd-hs' }, [
          h('summary', { sinif: 'dm-sd-ozet' }, [h('span', { sinif: 'dm-sd-ad', metin: g.ad }), firmaRozet(g.firma), h('span', { sinif: 'dm-sd-adet' }, [h('strong', { metin: say(g.adet) }), h('small', { metin: 'adet iptal' })]), h('span', { sinif: 'dm-sd-ok', 'aria-hidden': 'true', metin: '›' })]),
          h('div', { sinif: 'dm-sd-ayr' }, g.satirlar.map(function (e) {
            return h('div', { sinif: 'dm-sd-kalem' }, [h('span', { sinif: 'dm-sd-urun', metin: e.urun || e.urun_kodu || 'ürün bilgisi yok' }), h('strong', { sinif: 'dm-sd-kadet', metin: say(e.iptal_adet) + ' adet' }),
              h('span', { sinif: 'dm-sd-not', metin: 'Sipariş ' + (e.siparis_no != null && e.siparis_no !== '' ? e.siparis_no : '—') + ' · son teslim ' + tarihTR(e.son_teslim) + (e.sure_doldu ? ' · süre doldu' : '') })]);
          }))]);
      }, { n: 8, sinif: 'dm-sd-liste' }));
      return kap;
    }
    function sadeEkran() {
      var as = yuk.as, kap = h('div', { sinif: 'dm-sd' });
      if (!as) { kap.appendChild(G.bos({ baslik: 'Açık sipariş bilgisi: veri yok', metin: 'Açık sipariş bilgisi henüz yayımlanmadı ya da okunamadı.' })); return kap; }
      var sf = ozetSuz() === 'Hepsi' ? '' : ozetSuz(), bizim = function (r) { return !sf || r.firma === sf; };
      var gs = Array.isArray(as.geciken_siparisler) ? as.geciken_siparisler.filter(bizim) : null, t = as.toplam || {};
      var bekleyen = sf ? t['kalan_' + sf] : t.kalan;
      if (!gs) { kap.appendChild(G.bos({ baslik: 'Geciken sipariş bilgisi: veri yok' })); return kap; }
      var grp = {}, sira = [];
      gs.forEach(function (r) {
        var ad = hastaneAd(r.hastane), k = (r.firma || '') + '|' + ad;
        if (!grp[k]) { grp[k] = { ad: ad, firma: r.firma, adet: 0, gun: 0, satirlar: [] }; sira.push(grp[k]); }
        grp[k].adet += Number(r.kalan_adet) || 0; grp[k].gun = Math.max(grp[k].gun, Number(r.gecikme_gun) || 0); grp[k].satirlar.push(r);
      });
      sira.sort(function (a, b) { return b.adet - a.adet || b.gun - a.gun; });
      var gecAdet = gs.reduce(function (a, r) { return a + (Number(r.kalan_adet) || 0); }, 0), enGun = sira.reduce(function (a, g) { return Math.max(a, g.gun); }, 0);
      kap.appendChild(h('div', { sinif: 'dm-sd-sayilar' }, [
        sadeSayi(String(sira.length), 'hastanede sipariş gecikti', sira.length > 0), sadeSayi(milyonMetin(gecAdet), 'adet gecikmiş bekliyor', gecAdet > 0),
        sadeSayi(enGun + ' gün', 'en uzun gecikme', false), sadeSayi(milyonMetin(bekleyen), 'adet toplam bekliyor' + (sf || t.siparis_sayisi == null ? '' : ' · ' + say(t.siparis_sayisi) + ' sipariş'), false)]));
      kap.appendChild(h('h3', { sinif: 'bolum', metin: 'Geciken siparişler' }));
      kap.appendChild(sira.length ? G.ilkN(sira, sadeGecikenSatiri, { n: 8, sinif: 'dm-sd-liste' }) : G.bos({ baslik: 'Geciken sipariş yok' }));
      kap.appendChild(iptalBolumu({ iptal_siparisler: (as.iptal_siparisler || []).filter(bizim) }));
      var ur = (as.urunler || []).filter(function (u) { return !sf || Number(u['kalan_' + sf]) > 0; });
      if (ur.length) {
        kap.appendChild(h('h3', { sinif: 'bolum', metin: 'Bekleyen ürünler' }));
        kap.appendChild(h('details', { sinif: 'dm-sd-hs' }, [
          h('summary', { sinif: 'dm-sd-ozet dm-sd-urunozet' }, [h('span', { sinif: 'dm-sd-ad', metin: 'Ürün bazında bekleyenler (' + ur.length + ' ürün)' }), h('span', { sinif: 'dm-sd-ok', 'aria-hidden': 'true', metin: '›' })]),
          h('div', { sinif: 'dm-sd-ayr' }, ur.map(function (u) {
            return h('div', { sinif: 'dm-sd-kalem' }, [h('span', { sinif: 'dm-sd-urun', metin: u.ad || u.urun_kodu }), h('strong', { sinif: 'dm-sd-kadet', metin: say(sf ? u['kalan_' + sf] : u.kalan) + ' adet' }),
              sf ? null : h('span', { sinif: 'dm-sd-not', metin: 'En yakın teslim ' + tarihTR(u.en_yakin_son_teslim) + (u.gecikmis_kalan > 0 ? ' · ' + say(u.gecikmis_kalan) + ' adedi gecikmiş' : '') })]);
          }))]));
      }
      return kap;
    }
    function sipModulu() {
      if (SIP) return SIP;
      if (typeof window.MM.dmoSip !== 'function') {   
        var yok = function (kap) { kap.appendChild(G.bos({ tur: 'hata', baslik: 'Sipariş ekranı yüklenemedi', eylem: { ad: 'Yeniden yükle', fn: function () { location.reload(); } } })); };
        return { ozet: yok, ayrinti: yok };
      }
      SIP = window.MM.dmoSip({
        fiyatGor: fiyatGor, git: git, serit: ozetSerit,
        eski: function (firma, no) {
          return hamIle(function () {
            var m = mkBul(firma, no), r = (m && m.teslimat_riski) || {}, gor = {};
            ((yuk.v['dmo-ihaleler'] || {}).hastaneler || []).forEach(function (x) { if (x.firma === firma && String(x.dosya_no) === String(no) && (x.riskli_siparis || 0) > 0) gor[x.hastane_no != null ? x.hastane_no : x.hastane] = 1; });
            var et = Object.keys(gor).length;
            if (!m && !et) return null;
            return { uyari: m ? mkUyariliM(m).uyari : false, risk: { gecen: r.son_teslimi_gecen_hastane, riskli: r.gecmise_gore_riskli_hastane, ek: r.ek_sure_basvurusu_gereken_hastane, etiketli: et } };
          });
        },
        eskiKaynak: function () { var fz = (yuk && yuk.v['dmo-ozet'].firmalar) || {}; return { MY: { dokum: (fz.MY || {}).son_kosu_zamani }, DAY: { dokum: (fz.DAY || {}).son_kosu_zamani } }; },
        eskiMektuplar: function () { return hamIle(function () { return mkListe() || []; }); },
        eskiGruplar: function (firma, no) { return hamIle(function () { var l = grupSinif(yuk).dosya(firma, no); return l.length ? l : ['belirsiz']; }); },
        eskiFiyat: function (firma, no) { return yuk && yuk.fy ? (yuk.fy.mektup || {})[firma + '|' + no] || null : null; },
        suzDegisti: function () { suzUygula(); },
        eskiVeri: eskiVeri, eskiEk: eskiEk,
        riskSatirlari: function () { return new Promise(function (coz) { hamIle(function () { mektupSiparisleri(coz); }); }); }
      });
      return SIP;
    }
     
    function hamIle(fn) {
      if (!ham || yuk === ham) return fn();
      var o = yuk; yuk = ham; try { return fn(); } finally { yuk = o; }
    }
    function ozetGoster() {
      sipModulu().ozet(govde);
      var asil = govde, kap = h('div', { sinif: 'dm-sd-eski' }), kuruldu = false;
      var det = h('details', { sinif: 'dm-ayr-det dm-sd-ayrinti' }, [h('summary', { sinif: 'dm-ayr-det-ozet', metin: 'Ayrıntılı özet' }), kap]);
      function kur() {   
        AYR_ACIK = det.open;
        if (!det.open || kuruldu) return; kuruldu = true;
        if (grupBekliyor()) { kap.appendChild(G.iskelet('kart', 2)); kuruldu = false; return; }
        if (ham && !ham.v['dmo-siparisler'] && !KALEM_YOK) { kap.appendChild(G.iskelet('kart', 2)); kuruldu = false; kalemYukle(function () { if (kap.isConnected) { kap.textContent = ''; kur(); } }); return; }
        kap.textContent = '';
        if (KALEM_YOK) kap.appendChild(h('p', { sinif: 'ds-uyari', role: 'status', metin: 'Kalem verisi şu an yüklenemedi: malzeme ve sipariş no bilgisi eksik olabilir' }));
        var g = grupSecimiHam();
        if (g === 'diger') { kap.appendChild(G.bos({ baslik: 'Diğer ürünler için ayrıntılı özet yok' })); return; }
        var onceki = govde; govde = kap;
        try { govde.appendChild(sadeEkran()); ozetAyrinti(); } finally { govde = onceki; }
      }
      det.addEventListener('toggle', kur);
      asil.appendChild(det);
      if (AYR_ACIK) { det.open = true; kur(); }
    }
    var KALEM_YOK = false, KALEM_SOZU = null;
    function kalemYukle(sonra) {
      if (!KALEM_SOZU) {
        var V = window.MMVeri;
        KALEM_SOZU = Promise.all([V.oku('dmo', 'dmo-siparisler'), V.oku('dmo', 'dmo-muayene').catch(function () { return null; })]).then(function (l) {
          var v = l[0] && l[0].veri; if (!v || !v.siparisler) throw new Error('bicim');
          if (!ham) return;
          ham.v['dmo-siparisler'] = v; if (l[1] && l[1].veri) ham.v['dmo-muayene'] = l[1].veri;
          ham.fy = fyGecerli(ham.fy, ham.v);
          if (!grup) yuk = ham;
          KALEM_SOZU = null;
        }).catch(function () { KALEM_YOK = true; KALEM_SOZU = null; });
      }
      KALEM_SOZU.then(function () { if (canli) sonra(); });
    }
    function grupSecimiHam() { try { return sessionStorage.getItem('mm-dmo-grup') || ''; } catch (e) { return grup; } }
    function grupBekliyor() { return !!grup && !(ham && ham.v['dmo-siparisler']); }
     
    function ozetSerit(firma, secGrup) {
      if (!yuk || secGrup === 'diger' || grupBekliyor()) return null;
      var fk = yuk.v['dmo-ozet'].firmalar || {};
      var al = function (k) {
        if (firma) { var t = (fk[firma] || {})[k]; return t == null ? null : Number(t); }
        var a = (fk.MY || {})[k], b = (fk.DAY || {})[k]; return a == null || b == null ? null : Number(a) + Number(b);
      };
      var ek = firma ? '&firma=' + firma : '';
      var kutular = [['Açık hastane siparişi', 'acik_siparis', '#dmo/siparis?risk=acik', false], ['Riskli hastane siparişi', 'riskli_toplam_siparis', '#dmo/siparis?risk=riskli_toplam', true], ['Cezalı süredeki hastane siparişi', 'cezali_surede_siparis', '#dmo/siparis?risk=cezali_surede', true],
        ['Olumsuz muayene', 'olumsuz_muayene', '#dmo/muayene?x=1', false], ['Siparişli ihale', 'siparisli_ihale_sayisi', '#dmo/ihaleler?x=1', false]].map(function (r) {
        var v = al(r[1]);
        return { baslik: r[0], deger: say(v), durum: v == null ? 'yok' : (r[3] && v ? 'kritik' : null), tikla: function () { git(r[2] + ek); } };
      });
      if (yuk.as) {
        var ta = yuk.as.toplam || {}, g = firma ? ta['kalan_' + firma] : (ta.kalan_MY == null || ta.kalan_DAY == null ? null : Number(ta.kalan_MY) + Number(ta.kalan_DAY));
        kutular.push({ baslik: 'Gönderilecek adet', deger: say(g), tikla: function () { git('#dmo/acik'); } });
      }
      return h('div', { sinif: 'ds-serit-kap', role: 'group', 'aria-label': 'Son 90 gün' }, [h('span', { sinif: 'ds-serit-et', metin: 'Son 90 gün' }), h('div', { sinif: 'ds-serit' }, kutular.map(function (x) {
        return h('button', { type: 'button', sinif: 'ds-serit-oge' + (x.durum === 'kritik' ? ' kritik' : '') + (x.baslik === 'Riskli hastane siparişi' ? ' one' : ''), onclick: x.tikla }, [h('span', { metin: x.baslik }), ' ', h('strong', { metin: x.deger })]);
      }))]);
    }
     
    function suzUygula() {
      var g = grupSecimiHam(); grup = g === 'eldiven' || g === 'gazli' ? g : '';
      f.firma = ozetSuz() === 'Hepsi' ? '' : ozetSuz(); XF = {};
      IKN_IDX = null; MK_URUN = null; DH_IDX = null;
      if (grup && !(ham && ham.v['dmo-siparisler'])) {
        yuk = ham; ciz();
        var istek = grup;
        yukle(sekme, ['dmo-siparisler', 'dmo-muayene']).then(function (y) {
          if (!canli || grup !== istek) return;   
          y.fy = y.fy || fyGecerli(ham && ham.fy, y.v); ham = y; yuk = grupSuz(y, grup); IKN_IDX = null; MK_URUN = null; DH_IDX = null; ciz();
        }, function () { });
        return;
      }
      yuk = grup && ham ? grupSuz(ham, grup) : ham; ciz();
    }
     
    function malzemeSatirlari(firma) {
      var d = yuk && yuk.v ? yuk.v['dmo-siparisler'] : null; if (!d) return [];
      var g = {}, sira = [];
      (d.siparisler || []).forEach(function (s) {
        if (!s || s.siparis_durum === 'iptal' || (firma && s.firma !== firma)) return;
        var k = s.urun_barkod || s.dmo_urun_kodu || ''; if (!k) return;
        if (grup) { var tg = s.grup || grupAdTur(urunAdKod(s)); if (tg && tg !== grup) return; }   
        var o = g[k] = g[k] || { barkod: s.urun_barkod || '', ad: urunAdKod(s), sip: 0, tes: 0, acik: 0 }; if (!g[k].gorundu) { g[k].gorundu = 1; sira.push(o); }
        o.sip += Number(s.miktar) || 0; o.tes += Number(s.teslim_edilen_miktar) || 0; o.acik += Number(s.kalan_miktar) || 0;
      });
      sira.sort(function (a, b) { return b.acik - a.acik || b.sip - a.sip; });
      return sira;
    }
    function malzemeOzet(firma) {
      var l = malzemeSatirlari(firma); if (!l.length) return null;
      return h('details', { sinif: 'dm-sd-hs dm-malzeme' }, [
        h('summary', { sinif: 'dm-sd-ozet dm-sd-urunozet' }, [h('span', { sinif: 'dm-sd-ad', metin: 'Malzeme / barkod bazında (' + l.length + ' malzeme)' }), h('span', { sinif: 'dm-sd-ok', 'aria-hidden': 'true', metin: '›' })]),
        h('div', { sinif: 'dm-sd-ayr' }, l.map(function (o) {
          return h('div', { sinif: 'dm-sd-kalem' }, [h('span', { sinif: 'dm-sd-urun', metin: o.ad }), h('strong', { sinif: 'dm-sd-kadet', metin: say(o.acik) + ' adet açık' }),
            h('span', { sinif: 'dm-sd-not', metin: 'Barkod ' + (o.barkod || '—') + ' · sipariş ' + say(o.sip) + ' · teslim ' + say(o.tes) })]);
        }))]);
    }
    function ozetAyrinti() {
      var d = yuk.v['dmo-ozet'], fk = d.firmalar || {}, sf = ozetSuz() === 'Hepsi' ? '' : ozetSuz();
       
      var top = function (k) { if (sf) { var t = (fk[sf] || {})[k]; return t == null ? null : t; } var a = (fk.MY || {})[k], b = (fk.DAY || {})[k]; return a == null || b == null ? null : Number(a) + Number(b); };
      var serit = ozetSerit(sf, ''); if (serit) govde.appendChild(serit);
       
      TF_FIRMA = sf; var bugun; try { bugun = bugunKarti(); } finally { TF_FIRMA = null; }
      if (bugun) govde.appendChild(bugun);
       
      var ayr = [['Firmaya göre kırılım', 'MY ve DAY ayrı ayrı', function () { return h('div', { sinif: 'dm-iki' }, [firmaKarti('MY', fk.MY), firmaKarti('DAY', fk.DAY)]); }],
        ['Ödeme zaman çizelgesi', 'DMO faturaları ve ödeme uyarıları', odemeKarti], ['İhale hattı', 'aktif, siparişli, teslimi başlayan', huniKarti],
        ['Zamanında tam teslim, en riskli 5', 'zamanında ve tam teslim', otifKarti], ['Aylara göre ihale', 'sipariş ayına göre sayı', ayGrafigi]];
      var ayrSatirlar = ayr.map(function (r) {
        var kart; TF_FIRMA = sf; try { kart = r[2](); } finally { TF_FIRMA = null; }   
        if (!kart) return null;
        return h('button', { type: 'button', sinif: 'dm-ayr dm-ayr-tek', onclick: function () { G.sheet(r[0], function (g) { g.appendChild(kart); }).ac(); } }, [h('strong', { metin: r[0] }), h('span', { sinif: 'soluk kucuk', metin: r[1] })]);
      }).filter(function (x) { return x; });
       
      if (ayrSatirlar.length) govde.appendChild(h('details', { sinif: 'dm-ayr-det' }, [h('summary', { sinif: 'dm-ayr-det-ozet' }, [h('span', { metin: 'Ayrıntı kartları' }), ' (' + ayrSatirlar.length + ')']), h('div', { sinif: 'dm-ayr-liste' }, ayrSatirlar)]));
      var mz = malzemeOzet(sf);
      if (mz) govde.appendChild(mz);
      var liste = riskliHastaneler().filter(function (x) { return !sf || x.firma === sf; });   
      govde.appendChild(h('h3', { sinif: 'bolum', metin: 'Riskli hastaneler (' + liste.length + ')' }));
      var rBos = liste.length ? null : G.bos({ baslik: 'Riskli hastane yok', metin: 'Riskli, süresi geçmiş ya da teslim edilmemiş hastane yok.' });
      if (rBos) rBos.classList.add('dm-bos-kisa');   
      govde.appendChild(liste.length ? G.ilkN(liste, hastaneSatiri, { n: 3, sinif: 'dm-liste' }) : rBos);
      govde.appendChild(h('p', { sinif: 'dm-yon', }, [h('a', { href: '#dmo/hastaneler' + (sf ? '?firma=' + sf : ''), metin: 'Hastane bazında bütün detay →' })]));
    }

     
    var MK_URUN = null;
    function mkListe() { var d = yuk && yuk.v ? yuk.v['dmo-ihaleler'] : null; return d && Array.isArray(d.mektuplar) ? d.mektuplar : null; }
    function mkBul(firma, no) { return (mkListe() || []).filter(function (m) { return m.firma === firma && String(m.dosya_no) === String(no); })[0] || null; }
     
    function mkAnaYuzde(x) { var m = x && x.oran !== undefined ? x : mkBul(x.firma, x.dosya_no), o = m && m.kapsam && m.kapsam.tam === true ? m.oran : null; return o ? (o.teslim_yuzde != null ? o.teslim_yuzde : o.kabul_yuzde) : null; }
    function ve(n) { var s = sayi(n); return s == null ? '—' : s; }
    function yz(n) { var s = sayi(n, 1); return s == null ? '—' : '%' + s; }
    function gucunSaat(z) { var m = /[ T](\d{2}):(\d{2})/.exec(z || ''); return m ? m[1] + ':' + m[2] : 'veri saati yok'; }
    function mkUrun(firma, no) {
      if (!MK_URUN) { MK_URUN = {}; (yuk.v['dmo-ihaleler'].ihaleler || []).forEach(function (i) { (i.kota_gruplari || []).forEach(function (g) { var k = i.firma + '|' + g.dosya_no, u = MK_URUN[k] = MK_URUN[k] || [], a = urunKisa(g.grup_adi || g.urun_turu); if (a && u.indexOf(a) < 0) u.push(a); }); }); }
      return (MK_URUN[firma + '|' + no] || []).join(' / ');
    }
    function mkOranOgeleri(m) {   
      var k = m.kapsam || {}, o = m.oran || {};
      if (k.tam !== true && k.neden === 'tutar_bos') return h('div', { sinif: 'dm-mk-oranlar dm-mk-eksik kucuk', metin: 'Oran hesaplanmadı: ' + say(k.fiyatsiz_kalem) + ' kalemin birim fiyatı boş' });   
      if (k.tam !== true) return h('div', { sinif: 'dm-mk-oranlar dm-mk-eksik kucuk', metin: 'Veri yok' });
      var oge = function (ad, d) { return h('span', { sinif: 'dm-mk-oran' }, [ad + ' ', h('strong', { metin: d })]); };
      return h('div', { sinif: 'dm-mk-oranlar kucuk' }, [
        o.irsaliye_eksik === true || o.irsaliye_notu ? h('span', { sinif: 'dm-mk-oran', metin: o.irsaliye_notu || 'irsaliye kaydı eksik' }) : oge('İrsaliye', yz(o.irsaliye_yuzde)),
        oge('Teslim', yz(o.teslim_yuzde)), oge('Kabul', yz(o.kabul_yuzde))]);
    }
    function mkTonlu(m) { var p = m.iptal || {}, r = m.teslimat_riski || {}; return p.asim_teyitsiz === true ? ' sari' : (Number(r.ek_sure_basvurusu_gereken_hastane) > 0 || Number(r.son_teslimi_gecen_hastane) > 0 ? ' uyari' : ''); }
    

    var MK_OLCU = [['İrsaliye', 'irsaliye_yuzde', 'irsaliye_tutar_kdv_haric_tl'], ['Teslim', 'teslim_yuzde', 'teslim_edilen_tutar_kdv_haric_tl'],
      ['Kabul', 'kabul_yuzde', 'kabul_tutar_kdv_haric_tl'], ['Kabul bekleyen', 'teslim_muayenesiz_yuzde', 'teslim_muayenesiz_tutar_kdv_haric_tl']];
    var MK_ACIK = null;   
    function mkFiyat(m) { return fiyatGor() && yuk && yuk.fy ? (yuk.fy.mektup || {})[m.firma + '|' + m.dosya_no] || null : null; }
    function tlKisa(n) { return sayi(n) == null ? '—' : G.kisa(Number(n)); }   
    function tlTam(n) { var s = sayi(n); return s == null ? '—' : s + ' TL'; }
    function mkOlcuBasligi(fa) {   
      return h('div', { sinif: 'dm-mk-olcu dm-mk-olcu-bas kucuk' }, [h('span', { sinif: 'dm-mk-olcu-firma' }, [h('strong', {}, [firmaRozet(fa)])])].concat(MK_OLCU.map(function (x) { return h('span', { metin: x[0] }); })));
    }
    function mkOlcuHucreleri(m) {   
      var k = m.kapsam || {}, o = m.oran || {}, r = mkFiyat(m), fg = fiyatGor();
      if (k.tam !== true) return [h('span', { sinif: 'dm-mk-olcu-eksik dm-mk-eksik', metin: '—' })];
      return MK_OLCU.map(function (x) {
        var yzd = x[1] === 'irsaliye_yuzde' && o.irsaliye_eksik === true ? '—' : yz(o[x[1]]);
        return h('span', { sinif: 'dm-mk-olcu-hucre' }, [h('strong', { metin: yzd }), fg ? h('small', { sinif: 'dm-mk-olcu-tl', metin: r ? tlKisa(r[x[2]]) : '—' }) : null]);
      });
    }
    function mkOlcuDetayi(m) {   
      var k = m.kapsam || {}, o = m.oran || {}, r = mkFiyat(m), fg = fiyatGor(), kap = h('div', { sinif: 'dm-mk-detay' });
      if (k.tam !== true) kap.appendChild(mkOranOgeleri(m));
      else {
        var ad = { irsaliye_yuzde: 'İrsaliye', teslim_yuzde: 'Teslim', kabul_yuzde: 'Kabul (hastane onayı)', teslim_muayenesiz_yuzde: 'Kabul bekleyen (teslim var, muayene yok)' };
        var sat = MK_OLCU.map(function (x) {
          var yzd = x[1] === 'irsaliye_yuzde' && o.irsaliye_eksik === true ? '—' : yz(o[x[1]]);
          return ikiSatir(ad[x[1]], (fg ? (r ? tlTam(r[x[2]]) : '—') + ' = ' : '') + yzd);
        });
        if (o.muayene_olumsuz_var === true) sat.push(ikiSatir('Olumlu değil',(fg ? (r ? tlTam(r.muayene_olumsuz_tutar_kdv_haric_tl) : '—') + ' = ' : '') + yz(o.muayene_olumsuz_yuzde), 'sari'));   
        sat.push(ikiSatir('Kabul / teslim', yz(o.kabul_teslim_yuzde)), ikiSatir('Kabul / irsaliye', yz(o.kabul_irsaliye_yuzde)));
        if (fg) sat.unshift(ikiSatir('Sipariş tutarı', r ? tlTam(r.tutar_kdv_haric_tl) : '—'));
        kap.appendChild(h('div', { sinif: 'dm-oge-izgara' }, sat));
        if (o.irsaliye_eksik === true || o.irsaliye_notu) kap.appendChild(h('p', { sinif: 'dm-mk-yok kucuk soluk', metin: o.irsaliye_notu || 'irsaliye kaydı eksik' }));
      }
      kap.appendChild(h('p', { sinif: 'dm-yon' }, [h('a', { href: '#dmo/mektup/' + encodeURIComponent(m.firma) + '/' + encodeURIComponent(m.dosya_no), metin: 'Sipariş ayrıntısı' })]));
      return kap;
    }
    function mkOzetAlt(m, urun) {   
      var p = m.iptal || {}, r = m.teslimat_riski || {};
      return h('div', { sinif: 'dm-mk-ozet-alt' }, [
        urun ? h('span', { sinif: 'dm-mk-ozet-urun', metin: urun }) : null,
        m.acik_kalem == null ? h('span', null, ['Açık kalem ', h('strong', { metin: '—' })]) : null,
        h('span', null, ['İptal ', h('strong', { metin: ve(p.kullanilan_toplam) }), ' / ', h('strong', { metin: ve(p.hak_toplam) })]),
        h('span', null, ['Son teslimi geçen ', h('strong', { metin: ve(r.son_teslimi_gecen_hastane) })]),
        h('span', null, ['Riskli ', h('strong', { metin: ve(r.gecmise_gore_riskli_hastane) })]),
        h('span', null, ['Ek süre ', h('strong', { metin: ve(r.ek_sure_basvurusu_gereken_hastane) })]),
        p.asim_teyitsiz === true ? h('span', { sinif: 'dm-mk-ozet-rozet', metin: 'iptal aşımı' }) : null]);
    }
    


    function pnCubuk(ad, v, tur, yokMetin) {
      var n = v == null || isNaN(Number(v)) ? null : Math.max(0, Math.min(100, Number(v))), alt = tur !== 'b' && n != null && n < OZET_ESIK;
      var iz = h('div', { sinif: 'dm-pn-iz', 'aria-hidden': 'true' }, [n ? h('div', { sinif: 'dm-pn-dolgu' + (alt ? ' alt' : tur === 'b' ? ' bek' : ''), style: 'width:' + n + '%' }) : null, h('i', { sinif: 'dm-pn-esik' })]);
      return h('div', { sinif: 'dm-pn-sat' + (alt ? ' alt' : '') }, [h('span', { sinif: 'dm-pn-ad', metin: ad }), iz,
        h('span', { sinif: 'dm-pn-de', metin: (alt ? '▼ ' : '') + (n == null ? (yokMetin || 'veri yok') : yz(v)) })]);
    }
    function mkUyariliM(m) {   
      var x = ((yuk.v['dmo-ihaleler'].dosyalar) || []).filter(function (d) { return d.firma === m.firma && String(d.dosya_no) === String(m.dosya_no); })[0] || { firma: m.firma, dosya_no: m.dosya_no };
      var gr = kotaGruplariTekil(false).filter(function (g) { return g.firma === x.firma && String(g.dosya_no) === String(x.dosya_no); });
      return { x: x, gr: gr, uyari: mektupUyarili(x, gr) };
    }
    

    function ozetSuz() { var v = null; try { v = sessionStorage.getItem('mm-dmo-ozet-suz'); } catch (e) { } return v === 'MY' || v === 'DAY' ? v : 'Hepsi'; }

    function mkTlCiz(x, kap) {   
      if (!fiyatGor()) return;
      kap.setAttribute('data-eski-tl', '1');
      function bas() {
        kap.textContent = '';
        if (!yuk.fy) return;
        var r = (yuk.fy.mektup || {})[x.firma + '|' + x.dosya_no];
        var t = function (n) { var s = sayi(n); return s == null ? '—' : s + ' TL'; };
        if (!r) { kap.appendChild(h('p', { sinif: 'dm-mk-yok kucuk soluk', metin: 'TL tutarları: Veri yok' })); return; }
        kap.appendChild(h('div', { sinif: 'dm-oge-izgara' }, [ikiSatir('Sipariş tutarı (KDV hariç)', t(r.tutar_kdv_haric_tl)), ikiSatir('İrsaliyesi kesilen tutar', t(r.irsaliye_tutar_kdv_haric_tl)),
          ikiSatir('Teslim edilen tutar', t(r.teslim_edilen_tutar_kdv_haric_tl)), ikiSatir('Kabul edilen tutar', t(r.kabul_tutar_kdv_haric_tl))]));
      }
      if (yuk.fy) { bas(); return; }
      var y0 = yuk;
      fyOku().then(function (fy) { fy = fyGecerli(fy, y0.v); if (canli && yuk === y0 && fy) { y0.fy = fy; bas(); } }, function () { });
    }
    function mkHsSatiri(x) {
      var kaynak = { hastane: 'hastane ortalaması', il: 'il ortalaması', il_kargo: 'il ortalaması (kargo)' }[x.gecmis_kaynak];
      var gecmis = x.gecmis_teslim_gun == null ? 'geçmiş verisi yok' : 'irsaliyeden girişe ort. ' + sayi(x.gecmis_teslim_gun, 1) + ' gün' + (kaynak ? ' (' + kaynak + ')' : '');
      return h('div', { sinif: 'dm-mk-hs-sat' + (x.son_teslimi_gecti === true || x.gecmise_gore_riskli === true ? ' uyari' : '') }, [
        h('div', { sinif: 'dm-mk-iknk-ust' }, [h('strong', { metin: x.hastane || 'Hastane yok' }), x.il ? h('span', { sinif: 'soluk kucuk', metin: x.il }) : null, x.ek_sure_basvurusu_gerekli === true ? h('span', { sinif: 'dm-mk-et', metin: 'Ek süre başvurusu' }) : null]),
        h('div', { sinif: 'kucuk soluk', metin: gecmis }),
        x.en_erken_son_teslim ? h('div', { sinif: 'kucuk soluk', metin: 'Son teslim ' + tarihTR(x.en_erken_son_teslim) }) : null,
        x.ek_sure_basvuru_son_gun ? h('div', { sinif: 'kucuk soluk', metin: 'Ek süre başvuru son günü ' + tarihTR(x.ek_sure_basvuru_son_gun) }) : null]);
    }
    function blokKart(baslik, govdeB, duz) {   
      return G.kart({ baslik: baslik, govde: govdeB });   
    }
    function mkRiskKarti(firma, no, m, duz) {   
      var r = m.teslimat_riski || {};
      function dugme(ad, deger, anahtar) {
        var ac = !duz && f.mh === anahtar;
        return h('button', { type: 'button', sinif: 'dm-mk-say-dg' + (ac ? ' secili' : '') + (Number(deger) > 0 ? ' uyari' : ''), 'aria-pressed': String(ac), onclick: function () {
          if (duz) { f.mh = anahtar; git('#dmo/mektup/' + encodeURIComponent(firma) + '/' + encodeURIComponent(no)); return; }
          f.mh = ac ? '' : anahtar; ciz(); } }, [ad + ' ', h('strong', { metin: ve(deger) })]);
      }
      var govdeK = h('div', null, [
        h('div', { sinif: 'dm-mk-say-satir' }, [dugme('Son teslimi geçen', r.son_teslimi_gecen_hastane, 'gecen'), dugme('Geçmişe göre riskli', r.gecmise_gore_riskli_hastane, 'riskli'), dugme('Ek süre başvurusu', r.ek_sure_basvurusu_gereken_hastane, 'ek')]),
        Number(r.ek_sure_onay_bekleyen_hastane) > 0 ? h('p', { sinif: 'kucuk soluk', metin: 'Ek süre hastane onayında: ' + ve(r.ek_sure_onay_bekleyen_hastane) }) : null,
        Number(r.ek_sure_durumu_bilinmeyen_hastane) > 0 ? h('p', { sinif: 'kucuk soluk', metin: 'Ek süre durumu bilinmeyen: ' + ve(r.ek_sure_durumu_bilinmeyen_hastane) }) : null,
        duz ? null : h('p', { sinif: 'kucuk soluk', metin: 'Geçmişi ölçülemeyen: ' + ve(r.gecmisi_olculemeyen_hastane) })]);
      if (f.mh && f.mh !== 'etiket' && !duz) {
        var hs = ((yuk.v['dmo-ihaleler'].hastaneler) || []).filter(function (h2) { return h2.firma === firma && String(h2.dosya_no) === String(no); });
        var sec = hs.filter(function (h2) { return f.mh === 'ek' ? h2.ek_sure_basvurusu_gerekli === true : f.mh === 'gecen' ? h2.son_teslimi_gecti === true : h2.gecmise_gore_riskli === true; });
        var yok = hs.filter(function (h2) { return h2.gecmise_gore_riskli === null; });
        if (sec.length) govdeK.appendChild(h('div', { sinif: 'dm-liste dm-mk-hs-liste' }, sec.map(mkHsSatiri)));
        else govdeK.appendChild(G.bos({ baslik: 'Bu süzgeçte hastane yok' }));
        if (yok.length) {
          govdeK.appendChild(h('h4', { sinif: 'dm-mk-alt-baslik', metin: 'geçmiş verisi yok (' + ve(r.gecmisi_olculemeyen_hastane) + ' hastane)' }));
          govdeK.appendChild(G.ilkN(yok, mkHsSatiri, { n: 5, sinif: 'dm-liste dm-mk-hs-liste' }));
        }
      }
      return blokKart('Teslimat riski', govdeK, duz);
    }

     
    var GRUP_AD = { eldiven: 'Eldiven', spanc: 'Spanç', batin: 'Batın', gazli_bez: 'Gazlı bez', diger: 'Diğer' };
    function acikSatiri(u) {
      var gec = u.gecikmis_kalan > 0, yak = u.kalan_gun_en_yakin;
      var teslimMetin = u.en_yakin_son_teslim ? tarihTR(u.en_yakin_son_teslim) + (yak == null ? '' : (yak < 0 ? ' · ' + Math.abs(yak) + ' gün geçti' : ' · ' + yak + ' gün kaldı')) : '—';
      var tur = u.tur_ad && u.tur_ad !== 'Diğer' ? u.tur_ad : null;
      return h('div', { sinif: 'dm-sp dm-as' + (gec ? ' riskli' : '') }, [
        h('div', { sinif: 'dm-sp-ust' }, [h('strong', { metin: u.ad || u.urun_kodu }), tur ? h('span', { sinif: 'soluk kucuk', metin: tur }) : null, gec ? h('span', { sinif: 'dm-risk riskli', metin: 'Gecikmiş var' }) : null]),
        h('div', { sinif: 'dm-as-kalan' }, [h('strong', { sinif: 'dm-as-say', metin: say(u.kalan) }), h('span', { sinif: 'soluk', metin: ' adet gönderilecek' })]),
        cubuk(oran(u.sevk_edilen, u.siparis_edilen), 0, null),
        h('div', { sinif: 'dm-sp-orta kucuk' }, [h('span', {}, ['Sipariş ', h('strong', { metin: say(u.siparis_edilen) })]), h('span', {}, ['Sevk ', h('strong', { metin: say(u.sevk_edilen) })]),
          h('span', {}, [say(u.siparis_sayisi) + ' sipariş · ' + say(u.hastane_sayisi) + ' hastane'])]),
        h('div', { sinif: 'dm-sp-alt kucuk' }, [h('span', {}, ['En yakın son teslim ', h('strong', { metin: teslimMetin })]),
          gec ? h('span', { sinif: 'dm-as-gec', metin: 'Geciken ' + say(u.gecikmis_kalan) + ' adet (en çok ' + say(u.en_gec_gecikme_gun) + ' gün)' }) : null,
          u.kalan_MY ? h('span', {}, [firmaRozet('MY'), ' ' + say(u.kalan_MY)]) : null, u.kalan_DAY ? h('span', {}, [firmaRozet('DAY'), ' ' + say(u.kalan_DAY)]) : null,
          u.sap_cikti_portal_bekliyor ? h('span', { sinif: 'soluk', metin: 'Depodan çıkmış, teslim bekliyor: ' + say(u.sap_cikti_portal_bekliyor) }) : null])]);
    }
    function acikSiparisEkrani() {
      var d = yuk.as;
      if (!d) { govde.appendChild(G.bos({ baslik: 'Açık sipariş takibi: veri yok', metin: 'Açık sipariş bilgisi henüz yayımlanmadı ya da okunamadı.' })); return; }
      var t = d.toplam || {}, gr = d.gruplar || {}, ur = d.urunler || [];
      var gecikmis = Object.keys(gr).reduce(function (a, k) { return a + (gr[k].gecikmis_kalan || 0); }, 0);
      var hGec = oran(gecikmis, t.kalan);
      govde.appendChild(h('div', { sinif: 'dm-pano' }, [
        h('div', { sinif: 'dm-pano-ana' }, [
          halka({ boy: 112, deger: hGec, merkez: yuzde(hGec), alt: 'geciken', renk: 'kirmizi', ad: 'Gönderilecek miktarın gecikmiş oranı ' + yuzde(hGec) }),
          h('ul', { sinif: 'dm-hk-lejant' }, [
            h('li', {}, [h('strong', { metin: say(t.kalan) }), ' adet gönderilecek']),
            h('li', {}, [h('strong', { metin: say(gecikmis) }), ' adedi son teslimi geçmiş']),
            h('li', { sinif: 'soluk' }, [firmaRozet('MY'), ' ' + say(t.kalan_MY) + ' · ', firmaRozet('DAY'), ' ' + say(t.kalan_DAY)]),
            h('li', { sinif: 'soluk', metin: (t.siparis_sayisi == null ? '' : say(t.siparis_sayisi) + ' sipariş · ') + say(t.urun_sayisi) + ' ürün' })])]),
        h('div', { sinif: 'dm-pano-yan' }, Object.keys(gr).sort(function (a, b) { return gr[b].kalan - gr[a].kalan; }).slice(0, 3).map(function (k) {
          var p = oran(gr[k].kalan, t.kalan);
          return halkaKutu(GRUP_AD[k] || k, halka({ boy: 76, deger: p, merkez: yuzde(p), renk: k === 'eldiven' ? 'mavi' : 'lacivert', ad: (GRUP_AD[k] || k) + ' payı ' + yuzde(p) }), say(gr[k].kalan) + ' adet');
        }))]));
       
      var ta = d.eldiven_tur_adlari || {};
      var gOps = [['', 'Tümü']].concat(Object.keys(gr).map(function (k) { return [k, GRUP_AD[k] || k]; })).concat(Object.keys(ta).map(function (k) { return ['eldiven:' + k, 'Eldiven · ' + ta[k]]; }));
      govde.appendChild(aracKur([{ ad: 'Ürün grubu', secenekler: gOps, deger: function () { return f.at ? 'eldiven:' + f.at : (f.ag || ''); },
        sec: function (v) { if (v.indexOf('eldiven:') === 0) { f.ag = 'eldiven'; f.at = v.slice(8); } else { f.ag = v; f.at = ''; } } }]));
      if (f.ag === 'eldiven') {
        var et = d.eldiven_turleri || {};
        govde.appendChild(h('div', { sinif: 'dm-st-izgara' }, Object.keys(et).sort(function (a, b) { return et[b].kalan - et[a].kalan; }).map(function (k) {
          return h('div', { sinif: 'dm-st' }, [h('span', { sinif: 'dm-st-ad', metin: (ta[k] || k) + ' · ' + say(et[k].urun_sayisi) + ' beden/kod' }), h('strong', { sinif: 'dm-st-sayi', metin: say(et[k].kalan) })]);
        })));
      }
      var liste0 = ur.filter(function (u) { return (!f.ag || u.grup === f.ag) && (!f.at || u.tur === f.at); });   
       
      var acikOz = function (u) { return { urun: [u.ad || u.urun_kodu], firma: (u.kalan_MY ? ['MY'] : []).concat(u.kalan_DAY ? ['DAY'] : []), durum: [u.gecikmis_kalan > 0 ? 'Gecikmiş var' : 'Gecikmesiz'] }; };
      xfBaslat('acik'); govde.appendChild(xfCubuk('acik', [['urun', 'Ürün'], ['firma', 'Firma'], ['durum', 'Durum']], liste0, acikOz));
      var liste = xfSuz('acik', liste0, acikOz);
      govde.appendChild(sayiSatiri(liste.length + ' ürün · en çok gönderilecek üstte', 'Açık sipariş takibi', f.at ? 'Eldiven · ' + (ta[f.at] || f.at) : (f.ag ? (GRUP_AD[f.ag] || f.ag) : 'Tümü'),
        [sutun('Ürün', function (u) { return u.ad || u.urun_kodu; }), sutun('Grup', function (u) { return GRUP_AD[u.grup] || u.grup; }), sutun('Gönderilecek adet', function (u) { return u.kalan; }), sutun('Sipariş edilen', function (u) { return u.siparis_edilen; }),
          sutun('Sevk edilen', function (u) { return u.sevk_edilen; }), sutun('Sipariş sayısı', function (u) { return u.siparis_sayisi; }), sutun('Hastane sayısı', function (u) { return u.hastane_sayisi; }),
          sutun('Geciken adet', function (u) { return u.gecikmis_kalan; }), sutun('En yakın son teslim', function (u) { return u.en_yakin_son_teslim; })], liste));
      govde.appendChild(liste.length ? G.ilkN(liste, acikSatiri, { n: 10, sinif: 'dm-liste' }) : G.bos({ baslik: 'Bu görünümde açık sipariş yok' }));
    }

     
    function hastaneSirala(a, b) {
      var ra = a.risk ? RISK_SIRA.indexOf(a.risk) : 9, rb = b.risk ? RISK_SIRA.indexOf(b.risk) : 9;
      return ra - rb || (a.en_yakin_cezali_sure_kalan_gun == null ? 1e9 : a.en_yakin_cezali_sure_kalan_gun) - (b.en_yakin_cezali_sure_kalan_gun == null ? 1e9 : b.en_yakin_cezali_sure_kalan_gun);
    }
     
    function tamamYuzde(x) { return x && (x.teslim_durum === 'tamamlandi' || x.teslim_durumu === 'tamamlandi') ? 100 : null; }
    function hastaneSirali(l) { return eksikOnce(l.slice().sort(hastaneSirala), tamamYuzde); }
    function kalemSirali(l) { return eksikOnce(l, tamamYuzde); }
    function riskliHastaneler() { return hastaneSirali((yuk.v['dmo-ihaleler'].hastaneler || []).filter(function (x) { return (x.riskli_siparis || 0) > 0; })); }
     
     
    function hsKimlik(s) {
      var yk = s.siparis_no ? String(s.siparis_no) : '', dn = s.dosya_no != null && s.dosya_no !== '' ? String(s.dosya_no) : '';
      var m = [yk, dn ? 'Dosya ' + dn : ''].filter(Boolean).join(' · ') || 'Sipariş no ' + sipNo(s);
      return { sinif: 'dm-hs-kimlik', metin: m, title: m };
    }
     
     
    var URUN_AD_IDX = null, URUN_AD_KAYNAK = null;
    

     
    var NAK_BARKOD_AD = null, NAK_BARKOD_ISTENDI = false, NAK_SOZ = null;
    function barkodAdYukle() {
      if (NAK_BARKOD_ISTENDI || !(yuk && yuk.v && yuk.v['dmo-siparisler'])) return NAK_SOZ;
      NAK_BARKOD_ISTENDI = true;
      NAK_SOZ = window.MMVeri.oku('dmo', 'dmo-nakliyat').then(function (r) {
        var sat = (((r && r.veri) || {}).sevk_satirlari || {}).satirlar || [], m = {};
        sat.forEach(function (x) { if (x && x.malzeme && x.urun_adi && !m[x.malzeme]) m[x.malzeme] = String(x.urun_adi); });
        NAK_BARKOD_AD = m; if (canli && yuk) ciz();
      }).catch(function () { });
      return NAK_SOZ;
    }
     
    function adHazir(cb) {
      if (NAK_BARKOD_AD) { cb(); return; }
      var p = barkodAdYukle(); if (!p) { cb(); return; }
      p.then(cb, cb);
    }
    function urunTamAd(s) {
      var as = yuk && yuk.as; if (!s || (!s.dmo_urun_kodu && !s.urun_barkod)) return '';
      if (!as) return (NAK_BARKOD_AD && s.urun_barkod && NAK_BARKOD_AD[s.urun_barkod]) || '';
      if (URUN_AD_KAYNAK !== as) {
        URUN_AD_IDX = {};
        (as.urunler || []).forEach(function (u) { if (u.urun_kodu && u.ad) URUN_AD_IDX[u.urun_kodu] = String(u.ad); });
        (as.geciken_siparisler || []).concat(as.iptal_siparisler || []).forEach(function (u) { if (u && u.urun_kodu && u.urun && !URUN_AD_IDX[u.urun_kodu]) URUN_AD_IDX[u.urun_kodu] = String(u.urun); });
        URUN_AD_KAYNAK = as;
      }
      return URUN_AD_IDX[s.dmo_urun_kodu] || (NAK_BARKOD_AD && s.urun_barkod && NAK_BARKOD_AD[s.urun_barkod]) || '';
    }
     
    function urunAdKod(s) { return urunTamAd(s) || (s && s.dmo_urun_kodu ? String(s.dmo_urun_kodu) : '') || '—'; }
     
    function siparisAdet(s) { return s && s.miktar != null && s.miktar !== '' ? say(s.miktar) + ' adet' : ''; }
    function urunAdAdet(s) { return [urunAdKod(s), siparisAdet(s)].filter(Boolean).join(' · '); }
     
    var BARKOD_KOD = null, BARKOD_KAYNAK = null;
    function muayeneUrunAd(m) {
      var sl = yuk && yuk.v && yuk.v['dmo-siparisler'] && yuk.v['dmo-siparisler'].siparisler; if (!sl || !m || !m.barkod) return '';
      if (BARKOD_KAYNAK !== sl) { BARKOD_KOD = {}; sl.forEach(function (s) { if (s.urun_barkod && s.dmo_urun_kodu) { if (BARKOD_KOD[s.urun_barkod] === undefined) BARKOD_KOD[s.urun_barkod] = s.dmo_urun_kodu; else if (BARKOD_KOD[s.urun_barkod] !== s.dmo_urun_kodu) BARKOD_KOD[s.urun_barkod] = null; } }); BARKOD_KAYNAK = sl; }
      return BARKOD_KOD[m.barkod] ? urunAdKod({ dmo_urun_kodu: BARKOD_KOD[m.barkod], urun_barkod: m.barkod }) : '';
    }
    function hsDurum(s) {
      var son = (TESLIM_AD[s.teslim_durum] || 'Teslim durumu yok') + ' · son teslim ' + tarihTR(s.son_teslim) + ' · teslim ' + say(s.teslim_edilen_miktar) + ' / ' + say(s.miktar);
      var ad = urunAdAdet(s);
      return h('div', { sinif: 'kucuk soluk dm-hs-d2', title: (ad ? ad + ' · ' : '') + son }, [ad ? h('div', { sinif: 'dm-hs-urun-tam', metin: ad }) : null, h('span', { sinif: 'dm-hs-dur', metin: son })]);
    }
    function hastaneSiparisleri(x) {
      var ad = x.hastane || 'Hastane';
      G.sheet(ad, function (g) {
        function yaz(tum) {
          var l = tum.filter(function (s) { return s.firma === x.firma && s.hastane_no != null && s.hastane_no === x.hastane_no; }).sort(function (a, b) { return String(a.son_teslim || '').localeCompare(String(b.son_teslim || '')); });
          l = kalemSirali(l);
          g.textContent = '';
          if (!l.length) { g.appendChild(G.bos({ baslik: 'Bu hastanede sipariş kalemi yok' })); return; }
          g.appendChild(sayiSatiri(l.length + ' sipariş kalemi', ad, x.firma, [sutun('YK no', function (s) { return s.siparis_no; }), sutun('Ürün', function (s) { return urunAdKod(s); }), sutun('Sipariş adedi', function (s) { return s.miktar; }), sutun('Dosya no', function (s) { return sipNo(s); }), sutun('Risk', function (s) { return s.risk ? (RISK_AD[s.risk] || s.risk) : ''; }), sutun('Teslim durumu', function (s) { return TESLIM_AD[s.teslim_durum] || ''; }),
            sutun('Son teslim', function (s) { return s.son_teslim; }), sutun('Miktar', function (s) { return s.miktar; }), sutun('Teslim edilen', function (s) { return s.teslim_edilen_miktar; })], l));
          g.appendChild(G.ilkN(l, function (s) {
            return h('div', { sinif: 'dm-hs-sat' }, [h('div', { sinif: 'dm-sp-ust' }, [h('strong', hsKimlik(s)), s.risk ? etiket(s.risk) : null]),
              hsDurum(s)]);
          }, { n: 10 }));
        }
        if (yuk && yuk.v && yuk.v['dmo-siparisler']) { g.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Yükleniyor…' })); adHazir(function () { yaz(yuk.v['dmo-siparisler'].siparisler || []); }); return; }
        g.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Yükleniyor…' }));
        window.MMVeri.oku('dmo', 'dmo-siparisler').then(function (r) { yaz((r.veri || {}).siparisler || []); }, function () { g.textContent = ''; g.appendChild(G.bos({ baslik: 'Sipariş verisi şu an yok' })); });
      }).ac();
    }
    function hastaneSatiri(x) {
      var kap = h('div', { sinif: 'dm-hs-kap' }, [hastaneKart(x), x.hastane_no != null ? h('button', { type: 'button', sinif: 'mini-dugme dm-hs-sip', metin: 'Bu hastanenin siparişleri', onclick: function () { hastaneSiparisleri(x); } }) : null]);
      return kap;
    }
     
    function hsOlgu(x) {
      if (x.gecmis_gec_teslim_siparis == null) return h('p', { sinif: 'kucuk soluk dm-hs-olgu', metin: 'Son 90 gün teslim olguları: —' });
      return h('div', { sinif: 'dm-sp-alt dm-hs-olgu' }, [h('span', {}, ['Son 90 gün geç teslim ', h('strong', { metin: say(x.gecmis_gec_teslim_siparis) + ' sipariş' })]),
        h('span', {}, ['Ek süre reddi ', h('strong', { metin: say(x.gecmis_ek_sure_red_siparis) + ' sipariş' })]),
        h('span', {}, ['Olumsuz muayene ', h('strong', { metin: say(x.gecmis_olumsuz_muayene_siparis) + ' sipariş' })]),
        x.olgu_esik_asildi === true ? h('span', { sinif: 'dm-temlik uyari', metin: 'Uyarı eşiği aşıldı' }) : null]);
    }
    function hastaneKart(x) {
      return h('button', { type: 'button', sinif: 'dm-sp dm-hs' + (x.risk ? ' ' + x.risk : ''), onclick: function () { git('#dmo/ihale/' + x.firma + '/' + encodeURIComponent(x.ikn)); } }, [
        h('div', { sinif: 'dm-sp-ust' }, [firmaRozet(x.firma), h('strong', { metin: x.hastane || 'Hastane yok' }), x.il ? h('span', { sinif: 'soluk kucuk', metin: x.il }) : null, x.risk ? etiket(x.risk) : null]),
        h('div', { sinif: 'dm-sp-orta' }, [h('span', {}, ['Sipariş no ', h('strong', { metin: sipNo(x) })]), h('span', { sinif: 'soluk kucuk', metin: iknUrun(x.firma, x.ikn, x.hastane) }),
          h('span', {}, ['Açık sipariş ', h('strong', { metin: say(x.acik_siparis) })]),
          h('span', { sinif: (x.riskli_siparis || 0) > 0 ? 'kritik' : '' }, ['Riskli sipariş ', h('strong', { metin: say(x.riskli_siparis) })]),
          x.en_yakin_cezali_sure_kalan_gun != null ? h('span', { metin: 'Cezalı süre: ' + kalanMetin(x.en_yakin_cezali_sure_kalan_gun) }) : null]),
        hsOlgu(x),
         
        h('div', { sinif: 'dm-sp-alt dm-hs-loj' }, [h('span', {}, ['Lojistik ', h('strong', { metin: x.lojistik_firmalari && x.lojistik_firmalari.length ? x.lojistik_firmalari.join(', ') : 'bağlı veri yok' })]),
          x.uyari_metni ? h('span', { sinif: 'dm-sd-uyari', metin: x.uyari_metni }) : null])]);
    }
    function hastanelerEkrani() {
      var tum = yuk.v['dmo-ihaleler'].hastaneler || [];
      govde.appendChild(aracKur([{ ad: 'Hastane filtresi', anahtar: 'hs', secenekler: [['', 'Riskli olanlar'], ['acik', 'Açık siparişi olanlar'], ['tum', 'Tümü'], ['tamam', TAM_AD]] }, FIRMA_GRUP]));   
      var liste = hastaneSirali(tum.filter(function (x) { return (!f.firma || x.firma === f.firma) && (f.hs === 'tamam' ? satirTamam(x) : (!satirTamam(x) && (f.hs === 'tum' || (f.hs === 'acik' ? (x.acik_siparis || 0) > 0 : (x.riskli_siparis || 0) > 0)))); }));
      if (HD && HD.t === 'hastane') liste = hastaneSirali(tum.filter(function (x) { return MM.hedefAyni(x.hastane, HD); }));   
      govde.appendChild(sayiSatiri(liste.length + ' hastane satırı (her satır bir IKN × hastane; aynı hastane birden çok ihalede görünebilir)', 'DMO hastaneler', firmaFiltre() + ' · ' + (f.hs === 'tum' ? 'Tümü' : (f.hs === 'tamam' ? TAM_AD : (f.hs === 'acik' ? 'Açık siparişi olanlar' : 'Riskli olanlar'))),
        [sutun('Firma', function (x) { return x.firma; }), sutun('Hastane', function (x) { return x.hastane; }), sutun('İl', function (x) { return x.il; }), sutun('Sipariş no', function (x) { return sipNo(x); }),
          sutun('Açık sipariş', function (x) { return x.acik_siparis; }), sutun('Riskli sipariş', function (x) { return x.riskli_siparis; }), sutun('Risk', function (x) { return x.risk ? (RISK_AD[x.risk] || x.risk) : ''; }),
          sutun('Cezalı süre kalan gün', function (x) { return x.en_yakin_cezali_sure_kalan_gun; })], liste));
      govde.appendChild(liste.length ? G.ilkN(liste, hastaneSatiri, { n: 10, sinif: 'dm-liste' }) : G.bos({ baslik: 'Bu görünümde hastane yok' }));
    }


     
    function ihaleSatiri(i, sec) {
      return h('button', { type: 'button', sinif: 'dm-ihale ' + (i.firma === 'DAY' ? 'day' : 'my'), onclick: function () { git('#dmo/ihale/' + i.firma + '/' + encodeURIComponent(i.ikn)); } }, [
        h('div', { sinif: 'dm-ih-ust' }, [firmaRozet(i.firma), h('strong', { sinif: 'dm-ikn', metin: 'Sipariş no ' + sipNo(i) }), h('span', { sinif: 'soluk kucuk', metin: iknUrun(i.firma, i.ikn) + ' · Sipariş tarihi ' + tarihTR(i.baslangic) }), i.temlik_esigine_ulasti ? h('span', { sinif: 'dm-temlik', metin: 'Temlik eşiği aşıldı' }) : null,
          i.yasak_durumu && i.yasak_durumu !== 'yesil' ? h('span', { sinif: 'dm-yasak-et ' + (i.yasak_asim_teyitsiz === true ? 'sari' : i.yasak_durumu), metin: i.yasak_asim_teyitsiz === true ? 'kota aşılmış görünüyor — kesinleşmedi' : 'Yasak sınırına yakın' }) : null,
          halka({ boy: 60, sinif: 'ust-sag', deger: i.teslim_ciro_yuzde, merkez: yuzde(i.teslim_ciro_yuzde), esik: i.temlik_esik_yuzde, renk: 'mavi', ad: 'Teslim ' + yuzde(i.teslim_ciro_yuzde) + (i.temlik_esik_yuzde != null ? ', temlik eşiği ' + yuzde(i.temlik_esik_yuzde) : '') })]),
        h('div', { sinif: 'dm-ad', metin: i.ad || 'Ad yok' }),
        ihaleTarihleri(i),
        cubuk(i.teslim_ciro_yuzde, i.kabul_ciro_yuzde, i.temlik_esik_yuzde),
        h('div', { sinif: 'dm-ih-alt' }, [
          h('span', {}, ['Hastane ', h('strong', { metin: say(i.teslim_edilen_hastane) + ' / ' + say(i.hastane_sayisi_pencere) + ' hastane' })]),
          h('span', {}, ['Teslim (ciro) ', h('strong', { metin: yuzde(i.teslim_ciro_yuzde) })]),
          h('span', {}, ['Kabul (ciro) ', h('strong', { metin: yuzde(i.kabul_ciro_yuzde) })]),
          fiyatGor() && !(sec && sec.cirosuz === true) ? h('span', {}, ['Ciro ', h('strong', { metin: tl(fIhale(i).toplam_ciro_kdv_haric_tl) })]) : null,
          h('span', {}, ['Açık ', h('strong', { metin: say(i.acik_siparis) + ' sipariş' })]),
          (i.riskli_toplam_siparis || 0) > 0 ? h('span', { sinif: 'dm-ih-risk' }, ['Riskli ', h('strong', { metin: say(i.riskli_toplam_siparis) + ' sipariş' })]) : null,
          (i.cezali_surede_siparis || 0) > 0 ? h('span', { sinif: 'dm-ih-risk' }, ['Cezalı sürede ', h('strong', { metin: say(i.cezali_surede_siparis) + ' sipariş' })]) : null])]);
    }
     
    function aralik(a, b) { if (!a && !b) return '—'; return a === b || !b ? tarihTR(a) : tarihTR(a) + ' – ' + tarihTR(b); }
    function ihaleTarihleri(i) {
      var ek = i.ek_sure_var == null ? '—' : (i.ek_sure_var ? 'Var (' + say(i.ek_sure_var_siparis) + ' sipariş)' : 'Yok');
      return h('div', { sinif: 'dm-tarih' }, [
        h('span', {}, [h('em', { metin: 'Başlangıç' }), h('strong', { metin: tarihTR(i.baslangic) })]),
        h('span', {}, [h('em', { metin: 'Son teslim' }), h('strong', { metin: aralik(i.son_teslim_ilk, i.son_teslim_son) })]),
        h('span', {}, [h('em', { metin: 'Cezalı süre sonu (en yakın)' }), h('strong', { metin: tarihTR(i.cezali_sure_sonu_en_yakin) })]),
        h('span', {}, [h('em', { metin: 'Ek süre' }), h('strong', { metin: ek })])]);
    }
    function yilAy(i) { var k = i.siparis_ay_yil; return k ? k.split('-') : [null, null]; }
    function ihaleListesi() {
      var tum = yuk.v['dmo-ihaleler'].ihaleler;
      var yillar = {}, aylar = {};
      tum.forEach(function (i) { var p = yilAy(i); if (p[0]) { yillar[p[0]] = 1; aylar[p[1]] = 1; } });
      var firmaSay = function (x) { return tum.filter(function (i) { return !x || i.firma === x; }).length; };
      var yl = Object.keys(yillar).sort().reverse(), al = Object.keys(aylar).sort();
       
      var urunVar = {}; tum.forEach(function (i) { var o = iknBul(i.firma, i.ikn); if (o && o.urun) o.urun.split(' / ').forEach(function (u) { urunVar[u] = 1; }); });
      var urunSec = Object.keys(urunVar).sort(), urunGrup = urunSec.length ? [{ ad: 'Ürün grubu', anahtar: 'urun', secenekler: [['', 'Tüm ürünler']].concat(urunSec.map(function (u) { return [u, u]; })) }] : [];
      govde.appendChild(aracKur(urunGrup.concat([
        { ad: 'Durum', anahtar: 'tm', secenekler: [['', DEV_AD], ['tamam', TAM_AD]] },
        { ad: 'Firma', anahtar: 'firma', secenekler: [['', 'Tüm firmalar', firmaSay('')], ['MY', 'MY', firmaSay('MY')], ['DAY', 'DAY', firmaSay('DAY')]] },
        { ad: 'Yıl', anahtar: 'yil', secenekler: [['', 'Tüm yıllar']].concat(yl.map(function (y) { return [y, y]; })) },
        { ad: 'Ay', anahtar: 'ay', secenekler: [['', 'Tüm aylar']].concat(al.map(function (a) { return [a, AY[Number(a) - 1]]; })) }])));
      var urunUyar = function (i) { if (!f.urun) return true; var o = iknBul(i.firma, i.ikn); return !!(o && o.urun && o.urun.split(' / ').indexOf(f.urun) >= 0); };
      var liste = tum.filter(function (i) { var p = yilAy(i); return urunUyar(i) && (f.tm === 'tamam' ? satirTamam(i) : !satirTamam(i)) && (!f.firma || i.firma === f.firma) && (!f.yil || p[0] === f.yil) && (!f.ay || p[1] === f.ay); });
      govde.appendChild(sayiSatiri(liste.length + ' ihale · çubuk: koyu = hastane kabulü, açık = teslim, çizgi = temlik eşiği', 'DMO ihaleler', firmaFiltre() + (f.urun ? ' · ' + f.urun : '') + (f.yil ? ' · ' + f.yil : '') + (f.ay ? ' · ' + AY[Number(f.ay) - 1] : ''),
        [sutun('Firma', function (i) { return i.firma; }), sutun('Sipariş no', function (i) { return sipNo(i); }), sutun('Ad', function (i) { return i.ad; }), sutun('Sipariş tarihi', function (i) { return i.baslangic; }),
          sutun('Teslim (ciro) %', function (i) { return i.teslim_ciro_yuzde; }), sutun('Kabul (ciro) %', function (i) { return i.kabul_ciro_yuzde; }), sutun('Açık sipariş', function (i) { return i.acik_siparis; }),
          sutun('Riskli sipariş', function (i) { return i.riskli_toplam_siparis; }), sutun('Cezalı sürede', function (i) { return i.cezali_surede_siparis; })], liste));
       
      var kapali = f.tm === 'tamam' ? [] : tum.filter(function (i) { var p = yilAy(i); return urunUyar(i) && satirTamam(i) && (!f.firma || i.firma === f.firma) && (!f.yil || p[0] === f.yil) && (!f.ay || p[1] === f.ay); });
      if (!liste.length && !kapali.length) { govde.appendChild(G.bos({ baslik: 'Bu filtrede ihale yok', metin: 'Filtreleri değiştirin.' })); return; }
      function sirala(a) {   
        var gruplar = {}, sirali = [];
        a.forEach(function (i) { var k = i.siparis_ay_yil || ''; (gruplar[k] = gruplar[k] || []).push(i); });
        Object.keys(gruplar).sort().reverse().forEach(function (k) { sirali = sirali.concat(gruplar[k]); });
        return eksikOnce(sirali, function (i) { return i.teslim_ciro_yuzde; });   
      }
      function firmaBolumleri(a, kap) {
        ['MY', 'DAY'].forEach(function (fa) {
          var b = a.filter(function (i) { return i.firma === fa; });
          if (!b.length) return;
          kap.appendChild(h('h3', { sinif: 'bolum dm-firma-baslik', 'data-firma': fa }, [firmaRozet(fa), ' ' + b.length + ' ihale']));
          kap.appendChild(G.ilkN(sirala(b), ihaleSatiri, { n: 10, sinif: 'dm-ihale-izgara' }));
        });
      }
      if (liste.length) firmaBolumleri(liste, govde);
      else govde.appendChild(G.bos({ baslik: 'Devam eden ihale yok', metin: 'Kapanmış ihaleler aşağıda katlı durur.' }));
      if (kapali.length) {
        var kk = h('div', { sinif: 'dm-kapali-ic' });
        firmaBolumleri(kapali, kk);
        govde.appendChild(h('details', { sinif: 'dm-katli dm-kapali' }, [h('summary', { sinif: 'dm-katli-ozet', metin: 'Kapanmış ihaleler (' + kapali.length + ')' }), kk]));
      }
    }

     
    function ihaleDetay(firma, ikn) {
      var i = ihaleBul(firma, ikn);
      govde.appendChild(h('a', { sinif: 'dm-geri', href: '#dmo/ihaleler', metin: '← İhaleler' }));
      if (!i) { govde.appendChild(G.bos({ baslik: 'İhale bulunamadı', metin: firma + ' ' + ikn + ' veri dosyasında yok.' })); return; }
      govde.appendChild(h('div', { sinif: 'dm-ayr-ust' }, [firmaRozet(i.firma), h('h2', { sinif: 'dm-ayr-ikn', metin: 'Sipariş no ' + sipNo(i) })]));
      govde.appendChild(h('p', { sinif: 'dm-ayr-ad', metin: i.ad || 'Ad yok' }));
      govde.appendChild(h('p', { sinif: 'kucuk soluk', metin: iknUrun(i.firma, i.ikn) + ' · sipariş ayı ' + ayAd(i.siparis_ay_yil) + ' · sipariş tarihi ' + tarihTR(i.baslangic) }));

      govde.appendChild(ihaleTarihleri(i));
       
      var hsOran = oran(i.teslim_edilen_hastane, i.hastane_sayisi_pencere), kgl = i.kota_gruplari || [], kgYakin = i.kota_yakin_veya_asan_grup, ysOran = kgl.length ? oran(kgYakin, kgl.length) : null;
      var esikTxt = i.temlik_esigine_ulasti == null ? 'Temlik: —' : (i.temlik_esigine_ulasti ? 'Temlik eşiğine ulaşıldı' : 'Temlik eşiğine kalan ' + yuzde(i.temlik_esigine_kalan_yuzde));
      govde.appendChild(h('section', { sinif: 'dm-pano' }, [
        h('div', { sinif: 'dm-pano-ana' }, [
          halka({ boy: 168, deger: i.teslim_ciro_yuzde, ikinci: i.kabul_ciro_yuzde == null ? null : i.kabul_ciro_yuzde, esik: i.temlik_esik_yuzde, renk: 'mavi', renk2: 'lacivert', merkez: yuzde(i.teslim_ciro_yuzde), alt: 'teslim', sinif: 'buyuk', ad: 'Teslim ' + yuzde(i.teslim_ciro_yuzde) + ', hastane kabulü ' + yuzde(i.kabul_ciro_yuzde) + ', temlik eşiği ' + yuzde(i.temlik_esik_yuzde) }),
          h('ul', { sinif: 'dm-hk-lejant' }, [
            h('li', {}, [h('i', { sinif: 'mavi' }), 'Teslim (DMO teslimat) ', h('strong', { metin: yuzde(i.teslim_ciro_yuzde) })]),
            h('li', {}, [h('i', { sinif: 'lacivert' }), 'Hastane kabulü ', h('strong', { metin: yuzde(i.kabul_ciro_yuzde) })]),
            h('li', {}, [h('i', { sinif: 'esik' }), 'Temlik eşiği ', h('strong', { metin: yuzde(i.temlik_esik_yuzde) })]),
            h('li', { sinif: i.temlik_esigine_ulasti ? 'iyi' : 'soluk', metin: esikTxt })])]),
        h('div', { sinif: 'dm-pano-yan' }, [
          halkaKutu('Hastane teslim', halka({ boy: 84, deger: hsOran, merkez: yuzde(hsOran), renk: 'yesil', ad: 'Teslim edilen hastane oranı ' + yuzde(hsOran) }), say(i.teslim_edilen_hastane) + ' / ' + say(i.hastane_sayisi_pencere)),
          halkaKutu('İptal kotası', halka({ boy: 84, deger: ysOran, merkez: kgl.length ? say(kgYakin) + '/' + say(kgl.length) : '—', renk: i.yasak_asim_teyitsiz === true ? 'sari' : (i.yasak_durumu === 'sari' ? 'sari' : (i.yasak_durumu === 'kirmizi' ? 'kirmizi' : 'yesil')), ad: 'Sınıra yakın veya aşan kota grubu ' + say(kgYakin) + ' / ' + say(kgl.length) }), kgl.length ? 'sınıra yakın/aşan grup (sipariş × SMT)' : '—')])]));
      var fg = fiyatGor(), fi = fIhale(i);   
      govde.appendChild(h('div', { sinif: 'dm-buyuk' }, [
        fg ? h('div', { sinif: 'dm-buyuk-k' }, [h('span', { metin: 'Bu IKN toplam ciro (son 90 gün)' }), h('strong', { metin: tl(fi.toplam_ciro_kdv_haric_tl) })]) : h('div', { sinif: 'dm-buyuk-k' }, [h('span', { metin: 'Açık / riskli sipariş' }), h('strong', { metin: say(i.acik_siparis) + ' / ' + say(i.riskli_toplam_siparis) })]),
        h('div', { sinif: 'dm-buyuk-k' }, [h('span', { metin: 'Teslim edilen (DMO teslimat)' }), h('strong', { metin: fg ? tl(fi.teslim_edilen_ciro_kdv_haric_tl) : yuzde(i.teslim_ciro_yuzde) }), fg ? h('small', { metin: yuzde(i.teslim_ciro_yuzde) }) : null]),
        h('div', { sinif: 'dm-buyuk-k' }, [h('span', { metin: 'Hastane kabul etti' }), h('strong', { metin: fg ? tl(fi.hastane_kabul_ciro_kdv_haric_tl) : yuzde(i.kabul_ciro_yuzde) }), fg ? h('small', { metin: yuzde(i.kabul_ciro_yuzde) }) : null])]));

       
      var temlik = h('div', null, [cubuk(i.teslim_ciro_yuzde, i.kabul_ciro_yuzde, i.temlik_esik_yuzde),
        h('p', { sinif: 'dm-aciklama' }, [i.temlik_esigine_ulasti == null ? 'Temlik durumu: —' : (i.temlik_esigine_ulasti ? 'Temlik eşiğine ulaşıldı (hastane kabulü ' + yuzde(i.kabul_ciro_yuzde) + ').' : 'Temlik eşiğine kalan: ' + yuzde(i.temlik_esigine_kalan_yuzde) + ' (hastane kabulü ' + yuzde(i.kabul_ciro_yuzde) + ', eşik ' + yuzde(i.temlik_esik_yuzde) + ').')]),
      ]);
      govde.appendChild(G.kart({ baslik: 'Temlik eşiği (sipariş no ' + sipNo(i) + ')', govde: temlik }));

       
      govde.appendChild(G.kart({ baslik: 'Hastaneler', govde: h('div', { sinif: 'dm-oge-izgara' }, [
        ikiSatir('Toplam hastane', say(i.hastane_sayisi_pencere) + ' hastane'), ikiSatir('Teslim edilen', say(i.teslim_edilen_hastane) + ' hastane'),
        ikiSatir('Teslim bekleyen', say(i.teslim_bekleyen_hastane) + ' hastane'), ikiSatir('İptal siparişi', say(i.iptal_siparis_sayisi) + ' sipariş'),
        ikiSatir('Açık sipariş', say(i.acik_siparis) + ' sipariş'), ikiSatir('Riskli sipariş', say(i.riskli_toplam_siparis), (i.riskli_toplam_siparis || 0) > 0 ? 'kritik' : ''), ikiSatir('Cezalı sürede (son teslim geçti)', say(i.cezali_surede_siparis), (i.cezali_surede_siparis || 0) > 0 ? 'kritik' : ''),
        ikiSatir('Teslim girişi bekleyen (irsaliyeden ≥5 gün)', say(i.teslim_alinmadi_siparis)), ikiSatir('Son teslim yakın', say(i.son_teslim_yakin_siparis)),
        ikiSatir('Temlik uyarısı (sipariş)', say(i.temlik_uyari_siparis)), ikiSatir('Lojistik firması', i.lojistik_firmalari ? i.lojistik_firmalari.join(', ') : 'Lojistik firması henüz eşleşmedi')]) }));
      var hs = hastaneSirali((yuk.v['dmo-ihaleler'].hastaneler || []).filter(function (x) { return x.firma === i.firma && x.ikn === i.ikn; }));
      govde.appendChild(h('h3', { sinif: 'bolum', metin: 'Hastane bazında (' + hs.length + ')' }));
      govde.appendChild(hs.length ? G.ilkN(hs, hastaneSatiri, { n: 8, sinif: 'dm-liste' }) : G.bos({ baslik: 'Bu ihalede hastane satırı yok' }));

       
       
      var yb = h('div');
      if (!kgl.length) yb.appendChild(h('p', { sinif: 'dm-yok', metin: 'Kota grubu verisi yok.' }));
      else {
        yb.appendChild(h('div', { sinif: 'dm-pano-yan' }, kgl.map(function (g) {
          var hakSifir = !g.iptal_hakki_hastane, dolu = hakSifir ? (g.kullanilan_iptal_hastane > 0 ? 100 : 0) : oran(g.kullanilan_iptal_hastane, g.iptal_hakki_hastane);   
          var renk = g.yasak_asim_teyitsiz === true ? 'sari' : (g.yasak_durumu === 'sari' ? 'sari' : (g.yasak_durumu === 'kirmizi' ? 'kirmizi' : 'yesil'));
          var turAd = g.grup_adi || ({ nitril: 'Nitril', pudrali_lateks: 'Pudralı lateks', pudrasiz_lateks_muayene: 'Pudrasız lateks', cerrahi_lateks: 'Cerrahi lateks', spanc: 'Spanç', batin: 'Batın', gazli_bez: 'Gazlı bez' })[g.urun_turu] || (g.urun_turu ? 'Eşleşmeyen ' + String(g.urun_turu).replace('eslesmeyen:', '') : 'karar bekleniyor');
          return halkaKutu(turAd, halka({ boy: 84, deger: dolu, merkez: say(g.kullanilan_iptal_hastane) + '/' + say(g.iptal_hakki_hastane), renk: renk, ad: turAd + ' iptal hakkı: ' + say(g.kullanilan_iptal_hastane) + ' kullanıldı, hak ' + say(g.iptal_hakki_hastane) }),
            say(g.hastane_sayisi_toplam != null ? g.hastane_sayisi_toplam : g.hastane_sayisi_pencere) + ' hastane · dosya ' + say(g.dosya_no) + (g.yasak_asim_teyitsiz === true ? ' · kota aşılmış görünüyor — kesinleşmedi' : (g.yasak_durumu === 'sari' ? ' · sınıra yakın' : '')));
        })));
      }
      govde.appendChild(G.kart({ baslik: 'İptal kotası · sipariş no ' + sipNo(i),govde: yb }));

       
      if (fg) govde.appendChild(G.kart({ baslik: 'Gerçekleşen ceza', govde: h('p', { sinif: 'dm-buyuk-metin', metin: fi.gerceklesen_ceza_tl == null ? 'Bu ihaleye bağlanan kesinti: —' : tl(fi.gerceklesen_ceza_tl) }) }));

       
       

       
      if (tbVar()) {
        var ib = belgeIdleri('ikn_belge', i.firma + '|' + i.ikn).map(belgeNesne).filter(Boolean);
        ib.sort(function (a, b) { return Number(!!b.inceleme) - Number(!!a.inceleme); });
        govde.appendChild(h('h3', { sinif: 'bolum', metin: 'Teslim belgeleri (' + ib.length + ')' }));
        govde.appendChild(ib.length ? G.ilkN(ib, function (b) { var e = (b.eslesmeler || []).filter(function (x) { return x.firma === i.firma && x.ikn === i.ikn; })[0]; return belgeSatiri(b, e ? ESL_AD[e.kaynak] : null); }, { n: 5, sinif: 'dm-liste' }) : G.bos({ baslik: 'Bu ihaleye bağlı teslim belgesi yok' }));
      } else govde.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Teslim belgesi verisi yok' }));

       
      var kal =yuk.v['dmo-siparisler'].siparisler.filter(function (s) { return s.firma === i.firma && s.ikn === i.ikn; });
      kal.sort(function (a, b) { var ra = a.risk ? RISK_SIRA.indexOf(a.risk) : 9, rb = b.risk ? RISK_SIRA.indexOf(b.risk) : 9; return ra - rb || (a.cezali_sure_kalan_gun == null ? 1e9 : a.cezali_sure_kalan_gun) - (b.cezali_sure_kalan_gun == null ? 1e9 : b.cezali_sure_kalan_gun); });
      kal = kalemSirali(kal);
      govde.appendChild(h('h3', { sinif: 'bolum', metin: 'Sipariş kalemleri (' + kal.length + ')' }));
      govde.appendChild(kal.length ? G.ilkN(kal, siparisSatiri, { n: 10, sinif: 'dm-liste' }) : G.bos({ baslik: 'Bu ihalede sipariş kalemi yok' }));
    }

    function yerelKey(i) { return 'mm-dmo-fiyat-' + i.firma + '-' + i.ikn; }
    function fiyatPaneli(i) {
      var kayit = null; try { if (window.MM_DEPO) kayit = JSON.parse(window.MM_DEPO.getItem(yerelKey(i)) || 'null'); } catch (e) { }
      var giris = h('input', { type: 'text', inputmode: 'decimal', sinif: 'dm-girdi', id: 'dm-fiyat', placeholder: 'Birim fiyat (TL)', autocomplete: 'off', value: kayit && kayit.fiyat ? kayit.fiyat : '' });
      var not = h('input', { type: 'text', sinif: 'dm-girdi', id: 'dm-not', placeholder: 'Not (isteğe bağlı)', autocomplete: 'off', value: kayit && kayit.not ? kayit.not : '' });
      var durum = h('p', { sinif: 'kucuk soluk', role: 'status', metin: kayit ? 'Yerel taslak kayıtlı: ' + kayit.zaman : 'Henüz taslak yok.' });
      var kaydet = h('button', { type: 'button', sinif: 'dugme', onclick: function () {
        var z = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date());
        try { if (!window.MM_DEPO) throw new Error('depo yok'); window.MM_DEPO.setItem(yerelKey(i), JSON.stringify({ fiyat: giris.value.trim(), not: not.value.trim(), zaman: z + ' (TR)' })); durum.textContent = 'Yerel taslak kaydedildi: ' + z + ' (TR) — yalnız bu cihazda.'; } catch (e) { durum.textContent = 'Kaydedilemedi (tarayıcı depolaması kapalı).'; } } }, ['Taslağı kaydet (yerel)']);
      var gonder = h('button', { type: 'button', sinif: 'dugme ikincil', disabled: true, 'aria-disabled': 'true', title: 'Portal şu an salt okuma; gönderim ayrı yetki' }, ['Portala gönder']);
      return G.kart({ baslik: 'Fiyat girişi (taslak)', govde: h('div', { sinif: 'dm-fiyat' }, [
        h('label', { sinif: 'dm-etiket', for: 'dm-fiyat', metin: 'Birim fiyat' }), giris, h('label', { sinif: 'dm-etiket', for: 'dm-not', metin: 'Not' }), not,
        h('div', { sinif: 'dm-dugmeler' }, [kaydet, gonder]), durum,
        h('p', { sinif: 'dm-ipucu', metin: 'Portala gönder kapalı: portal şu an salt okuma; gönderim ayrı yetkiyle açılacak. Taslak şimdilik yalnız bu cihazda durur.' })]) });
    }
    function maliyetPaneli(i) {
      var gv = h('div', { sinif: 'dm-maliyet' }, [h('p', { sinif: 'kucuk soluk', metin: 'Maliyet yükleniyor…' })]);
      window.MMVeri.oku('dmo', 'dmo-maliyet', 'dmo-maliyet').then(function (r) {
        var k = (r.veri.kayitlar || []).filter(function (x) { return x.firma === i.firma && x.ikn === i.ikn; });
        gv.textContent = '';
        if (!k.length) gv.appendChild(h('p', { sinif: 'dm-yok', metin: 'Maliyet verisi yok' }));
        else k.forEach(function (x) { gv.appendChild(h('div', { sinif: 'dm-oge-izgara' }, [ikiSatir('Maliyet', tl(x.maliyet_tl)), ikiSatir('Önerilen fiyat', tl(x.onerilen_fiyat_tl))])); });
      }).catch(function (e) { gv.textContent = ''; gv.appendChild(h('p', { sinif: 'dm-yok', metin: 'Maliyet verisi şu an yok' })); });
      return G.kart({ baslik: 'Maliyet ve önerilen fiyat', govde: gv });
    }

     
    function siparisSatiri(s, tlYok) {
      var r = s.risk;
      var kalan = s.cezali_sure_kalan_gun;
      var satir = [
        h('div', { sinif: 'dm-sp-ust' }, [firmaRozet(s.firma), h('strong', { metin: s.hastane || 'Hastane yok' }), s.il ? h('span', { sinif: 'soluk kucuk', metin: s.il }) : null, r ? etiket(r) : null]),
        h('div', { sinif: 'dm-sp-orta' }, [
          h('span', {}, ['Sipariş no ', h('strong', { metin: sipNo(s) })]),
          h('span', { sinif: 'soluk kucuk', metin: 'Satın alma sip. ' + (s.siparis_no == null || s.siparis_no === '' ? '—' : s.siparis_no) + (s.parti_no != null ? ' / ' + s.parti_no : '') + ' · ' + iknUrun(s.firma, s.ikn, s.hastane) }),
          urunAdAdet(s) ? h('span', { sinif: 'kucuk', metin: urunAdAdet(s) }) : null,
          h('span', {}, [TESLIM_AD[s.teslim_durum] || 'Teslim durumu yok'])]),
        h('div', { sinif: 'dm-sp-alt' }, [
          h('span', {}, ['Son teslim ', h('strong', { metin: tarihTR(s.son_teslim) })]),
          h('span', {}, ['Cezalı süre sonu ', h('strong', { metin: tarihTR(s.cezali_sure_sonu) })]),
           
          s.teslim_durum === 'tamamlandi' ? h('span', { sinif: 'soluk', metin: 'Teslim tamamlandı' })
            : (s.siparis_durum === 'iptal' ? h('span', { sinif: 'soluk', metin: (s.iptal_kaynagi && s.iptal_kaynagi.indexOf('süre doldu') === 0) ? 'İptale düştü (süre doldu)' : 'Sipariş iptal' })
              : (s.siparis_durum !== 'acik' ? h('span', { sinif: 'soluk', metin: 'Sipariş kapalı' }
              ) : h('span', { sinif: kalan != null && kalan <= 3 ? 'kritik' : '' }, ['Cezalı süre: ' + kalanMetin(kalan)]))),
          h('span', {}, ['Teslim ', h('strong', { metin: say(s.teslim_edilen_miktar) + ' / ' + say(s.miktar) })]),
          s.irs_eslesme === 'siparis' ? h('span', { sinif: 'dm-irs-es', title: 'İrsaliye bu kaleme barkodla değil, sipariş numarası üzerinden eşlendi.', metin: 'sipariş no eşlemesi' }) : null])];   
       
      var oranEl = s.siparis_teslim_tamam_oran_yuzde;
      satir.push(h('div', { sinif: 'dm-sp-alt' }, [
        h('span', {}, ['Teslim oranı (sipariş, DMO tamamlandı) ', h('strong', { metin: yuzde(oranEl) })]),
        s.siparis_tamamlandi ? h('span', { sinif: 'dm-temlik', metin: 'Sipariş tamamlandı (%100)' }) : null,
         
        s.lojistik_firma ? h('span', {}, ['Lojistik ', h('strong', { metin: s.lojistik_firma + (s.lojistik_no ? ' · ' + s.lojistik_no : '') }), s.lojistik_kaynak === 'kargo_portal' ? h('span', { sinif: 'soluk kucuk', metin: ' (kargo portalı)' }) : null]) : h('span', { sinif: 'soluk', metin: s.teslim_durum === 'tamamlandi' ? 'Teslim edildi · lojistik kaydı bağlı veri yok' : 'Lojistik firması henüz eşleşmedi' }),
        (s.lojistik_firma && s.siparis_durum === 'acik' && s.teslim_durum === 'yok' && !s.uyari_metni) ? h('span', { sinif: 'dm-sd-uyari', metin: 'Lojistiğe verildi · DMO\'da teslim girişi yok' }) : null,
        fiyatGor() && tlYok !== true ? h('span', {}, ['Birim fiyat ', h('strong', { metin: tl(fSip(s).birim_fiyat_kdv_haric_tl) }), ' · tutar (KDV hariç) ', h('strong', { metin: tl(fSip(s).tutar_kdv_haric_tl) })]) : null]));
      if (s.uyari_metni) satir.push(h('p', { sinif: 'dm-sp-not uyari', metin: s.uyari_metni + (s.irsaliye_tarihi ? ' (irsaliye ' + tarihTR(s.irsaliye_tarihi) + ')' : '') }));
      if (etiketVar(s, 'ek_sure_iste')) satir.push(h('p', { sinif: 'dm-sp-not', metin: ekSureMetni(s) }));
      if (r === 'itiraz') satir.push(h('p', { sinif: 'dm-sp-not', metin: 'Teslim tarihi (portal): ' + tarihTR(s.teslim_tarihi) + '.' }));
       
      var bid = belgeIdleri('siparis_belge', s.firma + '|' + s.siparis_no);
      if (bid.length) {
        var uyari = bagUyarisi(yuk.tb, bid);
        
        if (sekme === 'mektup') satir = satir.concat(uyari);
        else {
          var bl = bid.map(belgeNesne).filter(Boolean), tr = bl.map(function (b) { return b.tarih; }).sort();
          satir.push(h('div', { sinif: 'dm-sp-alt' }, [h('span', { sinif: 'dm-temlik' + (s.siparis_durum === 'acik' && s.teslim_durum !== 'tamamlandi' ? ' uyari' : ''), metin: 'Teslim belgesi var (' + bl.length + ')' }),
            h('span', {}, ['Belge tarihi ', h('strong', { metin: tarihTR(tr[0]) + (tr.length > 1 ? ' – ' + tarihTR(tr[tr.length - 1]) : '') })]),
            s.siparis_durum === 'acik' && s.teslim_durum !== 'tamamlandi' ? h('span', { sinif: 'soluk', metin: 'Portalda teslim girişi tamam değil; belge itiraz kanıtı olabilir' }) : null].concat(uyari)));
        }
      }
      return h('article', { sinif: 'dm-sp' + (r ? ' ' + r : '') }, satir);
    }
     
    var ESKI_VERI = null;
    function eskiVeri() {
      if (ESKI_VERI) return ESKI_VERI;
      var sat = new Promise(function (coz) { hamIle(function () { mektupSiparisleri(coz); }); });
      var tb = yuk && yuk.tb ? Promise.resolve(yuk.tb) : window.MMVeri.oku('dmo', 'dmo-teslim-belge').then(function (r) { return r.veri || null; }, function () { return null; });
      ESKI_VERI = Promise.all([sat, tb]).then(function (l) {
        if (!l[0]) { ESKI_VERI = null; return null; }
        return { satirlar: l[0], tb: l[1] && l[1].durum === 'tamam' ? l[1] : null };
      });
      return ESKI_VERI;
    }
     
    function eskiEk(s, V) {
      var r = s.risk, kalan = s.cezali_sure_kalan_gun, oranEl = s.siparis_teslim_tamam_oran_yuzde;
      var satir = [h('div', { sinif: 'dm-sp-orta' }, [
        r ? etiket(r) : null,
        h('span', {}, ['Satın alma sip. ', h('strong', { metin: (s.siparis_no == null || s.siparis_no === '' ? '—' : s.siparis_no) + (s.parti_no != null ? ' / ' + s.parti_no : '') })]),
        h('span', {}, ['Cezalı süre sonu ', h('strong', { metin: tarihTR(s.cezali_sure_sonu) })]),
        s.teslim_durum === 'tamamlandi' ? h('span', { sinif: 'soluk', metin: 'Teslim tamamlandı' })
          : (s.siparis_durum === 'iptal' ? h('span', { sinif: 'soluk', metin: (s.iptal_kaynagi && s.iptal_kaynagi.indexOf('süre doldu') === 0) ? 'İptale düştü (süre doldu)' : 'Sipariş iptal' })
            : (s.siparis_durum !== 'acik' ? h('span', { sinif: 'soluk', metin: 'Sipariş kapalı' }) : h('span', { sinif: kalan != null && kalan <= 3 ? 'kritik' : '' }, ['Cezalı süre: ' + kalanMetin(kalan)]))),
        h('span', {}, ['Teslim oranı (sipariş, DMO tamamlandı) ', h('strong', { metin: yuzde(oranEl) })]),
        s.siparis_tamamlandi ? h('span', { sinif: 'dm-temlik', metin: 'Sipariş tamamlandı (%100)' }) : null,
        s.lojistik_firma ? h('span', {}, ['Lojistik ', h('strong', { metin: s.lojistik_firma + (s.lojistik_no ? ' · ' + s.lojistik_no : '') }), s.lojistik_kaynak === 'kargo_portal' ? h('span', { sinif: 'soluk kucuk', metin: ' (kargo portalı)' }) : null]) : h('span', { sinif: 'soluk', metin: s.teslim_durum === 'tamamlandi' ? 'Teslim edildi · lojistik kaydı bağlı veri yok' : 'Lojistik firması henüz eşleşmedi' }),
        (s.lojistik_firma && s.siparis_durum === 'acik' && s.teslim_durum === 'yok' && !s.uyari_metni) ? h('span', { sinif: 'dm-sd-uyari', metin: 'Lojistiğe verildi · DMO\'da teslim girişi yok' }) : null,
        s.irs_eslesme === 'siparis' ? h('span', { sinif: 'dm-irs-es', metin: 'sipariş no eşlemesi' }) : null,
        s.irsaliye_nolar && s.irsaliye_nolar.length ? h('span', {}, ['İrsaliye no ', h('strong', { metin: s.irsaliye_nolar.join(', ') })]) : null])];
      if (s.uyari_metni) satir.push(h('p', { sinif: 'dm-sp-not uyari', metin: s.uyari_metni + (s.irsaliye_tarihi ? ' (irsaliye ' + tarihTR(s.irsaliye_tarihi) + ')' : '') }));
      if (etiketVar(s, 'ek_sure_iste')) satir.push(h('p', { sinif: 'dm-sp-not', metin: ekSureMetni(s) }));
      if (r === 'itiraz') satir.push(h('p', { sinif: 'dm-sp-not', metin: 'Teslim tarihi (portal): ' + tarihTR(s.teslim_tarihi) + '.' }));
      var bl = V.tb ? ((V.tb.siparis_belge || {})[s.firma + '|' + s.siparis_no] || []) : [];
      if (bl.length) satir.push(h('p', { sinif: 'dm-sp-not', metin: 'Teslim belgesi var (' + bl.length + ')' }));
      return h('div', { sinif: 'ds-eski-ek' }, satir.concat(bagUyarisi(V.tb, bl)));
    }
    function siparisEkrani() {
      var tum = yuk.v['dmo-siparisler'].siparisler;
      var ops = [['', 'Tüm etiketliler'], ['riskli_toplam', RISK_AD.riskli_toplam]].concat(RISK_SIRA.map(function (r) { return [r, RISK_AD[r]]; })).concat([['ek_sure_3gun', RISK_AD.ek_sure_3gun], ['gecikmis', 'Geciken'], ['acik', 'Tüm açık siparişler'], ['iptal', 'İptal edilen siparişler']]);   
      var lk = h('div', { sinif: 'dm-sp-lk' });   
      govde.appendChild(aracKur([{ ad: 'Risk etiketi', anahtar: 'risk', secenekler: ops }, FIRMA_GRUP], { deger: f.dno || '', yerTutucu: 'Dosya no / IKN', degisti: function (q) { f.dno = String(q || '').trim(); listeCiz(); } }));
       
      if (f.risk === 'gecikmis' && !(yuk.as && Array.isArray(yuk.as.geciken_siparisler))) { lk = null; govde.appendChild(yuk.asYetki ? G.bos({ baslik: 'Geciken sipariş bilgisine erişiminiz yok' }) : G.bos({ tur: 'hata', baslik: 'Geciken sipariş bilgisi şu an alınamadı', eylem: { ad: 'Yeniden dene', fn: function () { yenile(); } } })); return; }
      var gecSet = {}; ((yuk.as || {}).geciken_siparisler || []).forEach(function (r) { gecSet[r.firma + '|' + r.siparis_no + '|' + (r.urun_kodu || '')] = 1; });   
      govde.appendChild(G.cipler([['', 'Tüm etiketliler'], ['riskli_toplam', 'Riskli'], ['gecikmis', 'Geciken'], ['cezali_surede', 'Cezalı sürede'], ['sure_gecti', 'Cezalı süre geçti'], ['teslim_alinmadi', 'Teslim girişi bekleyen'], ['son_teslim_yakin', 'Son teslim yakın'], ['ek_sure_iste', 'Ek süre istenmeli'], ['itiraz', 'İtiraz']], f.risk || '', function (d) { f.risk = d; ciz(); }, 'Risk süzgeci'));
      var liste = tum.filter(function (s) { return (!f.firma || s.firma === f.firma) && (f.risk === 'acik' ? s.siparis_durum === 'acik' : (f.risk === 'iptal' ? s.siparis_durum === 'iptal' : f.risk === 'gecikmis' ? s.siparis_durum !== 'iptal' && s.teslim_durum !== 'iptal' && ['', s.urun_barkod, s.dmo_urun_kodu].some(function (u) { return u != null && gecSet[s.firma + '|' + s.siparis_no + '|' + u]; }) : (f.risk ? etiketVar(s, f.risk) : !!s.risk))); });   
      liste.sort(function (a, b) { var ra = a.risk ? RISK_SIRA.indexOf(a.risk) : 9, rb = b.risk ? RISK_SIRA.indexOf(b.risk) : 9; return ra - rb || (a.cezali_sure_kalan_gun == null ? 1e9 : a.cezali_sure_kalan_gun) - (b.cezali_sure_kalan_gun == null ? 1e9 : b.cezali_sure_kalan_gun); });
      liste = kalemSirali(liste);
      var sk =h('div', { sinif: 'dm-sp-sk' });   
      function sayiCiz(ls) {
        sk.textContent = '';
        sk.appendChild(sayiSatiri(ls.length + ' sipariş kalemi (özet kartları tekil sipariş sayar; bir sipariş birden çok kalem olabilir)', 'DMO siparişler', firmaFiltre() + ' · ' + (f.risk ? (RISK_AD[f.risk] || f.risk) : 'Tüm etiketliler'),
          [sutun('Firma', function (s) { return s.firma; }), sutun('Hastane', function (s) { return s.hastane; }), sutun('İl', function (s) { return s.il; }), sutun('YK no', function (s) { return s.siparis_no; }), sutun('Sipariş no', function (s) { return sipNo(s); }),
            sutun('Ürün', function (s) { return urunAdKod(s); }), sutun('Sipariş adedi', function (s) { return s.miktar; }),
            sutun('Risk', function (s) { return s.risk ? (RISK_AD[s.risk] || s.risk) : ''; }), sutun('Teslim durumu', function (s) { return TESLIM_AD[s.teslim_durum] || ''; }), sutun('Son teslim', function (s) { return s.son_teslim; }),
            sutun(MM.t('Ek süre başvuru açılış'), function (s) { return s.ek_sure_basvuru_acilis; }), sutun(MM.t('Ek süre son gün'), function (s) { return s.ek_sure_basvuru_son_gun; }), sutun(MM.t('Ek süre kalan gün'), function (s) { return s.ek_sure_basvuru_kalan_gun; }),
            sutun('Cezalı süre sonu', function (s) { return s.cezali_sure_sonu; }), sutun('Miktar', function (s) { return s.miktar; }), sutun('Teslim edilen', function (s) { return s.teslim_edilen_miktar; })], ls));
      }
      function listeCiz() {   
        if (!lk) return;   
        lk.textContent = '';
        var q = f.dno ? String(f.dno).toLowerCase() : '', ls = q ? liste.filter(function (s) { return String(sipNo(s)).toLowerCase().indexOf(q) >= 0 || String(s.ikn || '').toLowerCase().indexOf(q) >= 0; }) : liste;   
        sayiCiz(ls);
        if (!ls.length) { lk.appendChild(G.bos({ baslik: q ? 'Bu dosya no / IKN ile kalem yok' : 'Bu görünümde kalem yok' })); return; }
        lk.appendChild(G.ilkN(ls, siparisSatiri, { n: 10, sinif: 'dm-liste' }));
      }
      govde.appendChild(sk); govde.appendChild(lk); listeCiz();
    }

     
    var MUAYENE_AD = (function () { var a = {}, k; for (k in MM.muayeneAd) a[k] = MM.muayeneAd[k]; a.islem_bekleniyor = 'İşlem gerekli'; return a; })();   
    var MUAYENE_ESKI_GUN = 180;   
    

    function degisimYok(m) { return m && m.durum === 'urun_degisimi_yapildi'; }
    function barkodAdi(b) { return (NAK_BARKOD_AD && b && NAK_BARKOD_AD[b]) || ''; }
    function degisimAdAdet(ad, adet) { return ad ? ad + (adet != null && adet !== '' ? ' · ' + say(adet) + ' adet' : '') : '—'; }
    function degisimGiden(m) { return degisimAdAdet(muayeneUrunAd(m) || barkodAdi(m.barkod) || (m.barkod ? 'Barkod ' + m.barkod : ''), m.teslimat_miktari); }
    function degisimGelen(m) { return degisimAdAdet(m.gelen_urun_adi || barkodAdi(m.gelen_urun_barkod) || (m.gelen_urun_barkod ? 'Barkod ' + m.gelen_urun_barkod : ''), m.gelen_adet); }
    function degisimFatura(m) { return m.fatura_no ? 'Fatura geldi · ' + m.fatura_no : (m.fatura_geldi === true ? 'Fatura geldi' : (m.fatura_geldi === false ? 'Fatura gelmedi' : '—')); }
    function degisimIade(m) { return m.iade_girisi === true ? 'İade girişiyle yapıldı' : (m.iade_girisi === false ? 'İade girişi yapılmadı' : '—'); }
    function degisimBlogu(m) {
      if (!degisimYok(m)) return null;
      return h('div', { sinif: 'dm-sp-orta dm-degisim' }, [
        h('span', {}, ['Giden ürün (iade edilen) ', h('strong', { metin: degisimGiden(m) })]),
        h('span', {}, ['Gelen ürün (yerine gönderilen) ', h('strong', { metin: degisimGelen(m) })]),
        h('span', {}, ['Fatura ', h('strong', { metin: degisimFatura(m) })]),
        h('span', {}, ['İade girişi ', h('strong', { metin: degisimIade(m) })])]);
    }
    function muayeneEkrani() {
      var liste = yuk.v['dmo-muayene'].muayene, fk = yuk.v['dmo-ozet'].firmalar || {};
      govde.appendChild(aracKur([FIRMA_GRUP]));
      var l = liste.filter(function (m) { return !f.firma || m.firma === f.firma; });
      if (!l.length) {
        govde.appendChild(G.bos({ baslik: 'Olumsuz muayene kaydı yok', metin: 'Son 90 günde olumsuz muayene görünmüyor.' }));
        return;
      }
      l.sort(function (a, b) { return (b.aksiyon_gerekli ? 1 : 0) - (a.aksiyon_gerekli ? 1 : 0) || (a.islem_kalan_gun == null ? 1e9 : a.islem_kalan_gun) - (b.islem_kalan_gun == null ? 1e9 : b.islem_kalan_gun); });
      var guncelSay = l.filter(function (m) { return !eskiMi(m); }).length;
      var ms = (yuk.v['dmo-ozet'].firmalar || {});
      var sayilar = ['MY', 'DAY'].filter(function (fa) { return !f.firma || f.firma === fa; }).map(function (fa) { return (ms[fa] || {}).muayene_durum_sayilari || {}; });
      function topla(k) { return sayilar.reduce(function (t, o) { return t + (o[k] || 0); }, 0); }
      govde.appendChild(h('div', { sinif: 'dm-oge-izgara dm-muay-say' }, [ikiSatir('İşlem gerekli', say(topla('islem_bekleniyor')), topla('islem_bekleniyor') ? 'kritik' : ''), ikiSatir('Ürün değişimi yapıldı', say(topla('urun_degisimi_yapildi'))), ikiSatir('İtiraz edildi', say(topla('itiraz_edildi'))), ikiSatir('Süre doldu, işlem yok', say(topla('islem_yapilmadi_sure_doldu')))]));
      govde.appendChild(sayiSatiri(l.length + ' kayıt (' + guncelSay + ' güncel · ' + (l.length - guncelSay) + ' eski) · 15 günlük değişim süresi "işlem son tarihi"nden izlenir · ret gerekçesi metni kaynakta yok', 'Olumsuz muayeneler', firmaFiltre(),
        [sutun('Firma', function (m) { return m.firma; }), sutun('Hastane', function (m) { return m.hastane; }), sutun('Sipariş no', function (m) { return sipNo(m); }), sutun('Durum', function (m) { return MUAYENE_AD[m.durum] || m.durum_portal || ''; }),
          sutun('YK no', function (m) { return m.siparis_no; }), sutun('Ürün', function (m) { return muayeneUrunAd(m); }), sutun('Teslimat adedi', function (m) { return m.teslimat_miktari; }),
          sutun('İşlem son tarihi', function (m) { return m.islem_son_tarihi; }), sutun('Kalan gün', function (m) { return m.islem_kalan_gun; }), sutun('Teslimat', function (m) { return m.teslimat_miktari; }),
          sutun('Giden ürün (iade edilen)', function (m) { return degisimYok(m) ? degisimGiden(m) : ''; }), sutun('Gelen ürün (yerine gönderilen)', function (m) { return degisimYok(m) ? degisimGelen(m) : ''; }),
          sutun('Fatura', function (m) { return degisimYok(m) ? degisimFatura(m) : ''; }), sutun('İade girişi', function (m) { return degisimYok(m) ? degisimIade(m) : ''; })], l));
      function kart(m) {
        return h('article', { sinif: 'dm-sp' + (m.aksiyon_gerekli ? ' riskli' : '') }, [
          h('div', { sinif: 'dm-sp-ust' }, [firmaRozet(m.firma), h('strong', { metin: m.hastane || 'Hastane yok' }), m.aksiyon_gerekli ? h('span', { sinif: 'dm-risk riskli', metin: 'İşlem gerekli' }) : null]),
          h('div', { sinif: 'dm-sp-orta' }, [h('span', {}, ['Sipariş no ', h('strong', { metin: sipNo(m) })]), h('span', { sinif: 'soluk kucuk', metin: 'Satın alma sip. ' + (m.siparis_no || '—') + ' · ' + (m.ikn ? iknUrun(m.firma, m.ikn, m.hastane) : '—') }), muayeneUrunAd(m) ? h('span', { sinif: 'kucuk', metin: muayeneUrunAd(m) + (m.teslimat_miktari != null ? ' · ' + say(m.teslimat_miktari) + ' adet' : '') }) : null, h('span', { metin: MUAYENE_AD[m.durum] || m.durum_portal || '—' })]),
          degisimBlogu(m),
          h('div', { sinif: 'dm-sp-alt' }, [h('span', {}, ['İşlem son tarihi ', h('strong', { metin: tarihTR(m.islem_son_tarihi) })]), h('span', { metin: kalanMetin(m.islem_kalan_gun) }), h('span', {}, ['Teslimat ', h('strong', { metin: say(m.teslimat_miktari) })])])]);
      }
      

      function ihaleKapali(m) { var o = m.ikn ? iknBul(m.firma, m.ikn) : null; return !!(o && o.tam); }
      function eskiMi(m) { return m.aksiyon_gerekli !== true && (ihaleKapali(m) || (m.islem_kalan_gun != null && m.islem_kalan_gun < -MUAYENE_ESKI_GUN)); }
      var guncel = l.filter(function (m) { return !eskiMi(m); }), eski = l.filter(eskiMi);
      function ihaleBloklari(a, kap, katla) {
        ['MY', 'DAY'].forEach(function (fa) {
          var b = a.filter(function (m) { return m.firma === fa; });
          if (!b.length) return;
          kap.appendChild(h('h3', { sinif: 'bolum dm-firma-baslik', 'data-firma': fa }, [firmaRozet(fa), ' ' + b.length + ' kayıt']));
          var gr = {}, sira = [];
          b.forEach(function (m) { var k = m.ikn ? 'i|' + m.ikn : (m.dosya_no != null && m.dosya_no !== '' ? 'd|' + m.dosya_no : '-'); if (!gr[k]) { gr[k] = []; sira.push(k); } gr[k].push(m); });
          sira.forEach(function (k) {
            var s = gr[k], m0 = s[0], o = m0.ikn ? iknBul(m0.firma, m0.ikn) : null, no = sipNo(m0) !== '—' ? sipNo(m0) : (o && o.dosya != null && o.dosya !== '' ? String(o.dosya) : '—');
            var ust = [h('strong', { metin: 'Sipariş no ' + no }), h('span', { sinif: 'soluk kucuk', metin: (m0.ikn ? iknUrun(m0.firma, m0.ikn) + ' · ' : '') + s.length + ' kayıt' })];
            var liste = G.ilkN(s, kart, { n: 10, sinif: 'dm-liste' });
            if (katla && ihaleKapali(m0) && !s.some(function (m) { return m.aksiyon_gerekli; })) kap.appendChild(h('details', { sinif: 'dm-katli dm-mu-ihale' }, [h('summary', { sinif: 'dm-katli-ozet' }, ust.concat([h('span', { sinif: 'dm-mu-kapali', metin: 'Kapanmış ihale' })])), liste]));
            else kap.appendChild(h('div', { sinif: 'dm-mu-ihale' }, [h('div', { sinif: 'dm-mu-baslik' }, ust), liste]));
          });
        });
      }
      if (guncel.length) ihaleBloklari(guncel, govde, true); else govde.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Güncel kayıt yok.' }));
      if (eski.length) { var ek = h('div', { sinif: 'dm-kapali-ic' }); ihaleBloklari(eski, ek, false); govde.appendChild(h('details', { sinif: 'dm-katli dm-eski' }, [h('summary', { sinif: 'dm-katli-ozet', metin: 'Eski kayıtlar (' + eski.length + ')' }), ek])); }
    }

     
    function cezaEkrani() {
      var c = yuk.v['dmo-ceza'];
      var fg = fiyatGor(), t = fg && yuk.fy ? yuk.fy.cezaToplam : {};   
      var satirSay = function (fa) { return c.ceza.filter(function (x) { return x.firma === fa; }).length; };
      govde.appendChild(h('div', { sinif: 'dm-iki' }, ['MY', 'DAY'].map(function (fa) {
        return h('div', { sinif: 'dm-buyuk-k kutu ' + (fa === 'DAY' ? 'day' : 'my') }, [h('span', {}, [firmaRozet(fa), ' Gerçekleşen kesinti']), h('strong', { metin: fg ? tl(t[fa]) : say(satirSay(fa)) + ' kesinti satırı' })]);
      })));
      var dn = c.donem || {}, es = fg && yuk.fy ? yuk.fy.cezaEsles : {};
      var dnMetin = ['MY', 'DAY'].filter(function (fa) { return dn[fa] && dn[fa].bas; }).map(function (fa) { return fa + ' ' + tarihTR(dn[fa].bas) + '–' + tarihTR(dn[fa].son); }).join(' · ');
      govde.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Dönem (fatura tarihi): ' + (dnMetin || '—') + '.' + (fg ? ' Önceki siparişlere ait kesinti: MY ' + tl(es.MY) + ' · DAY ' + tl(es.DAY) + '.' : '') }));
      govde.appendChild(aracKur([FIRMA_GRUP]));
      var l = c.ceza.filter(function (x) { return !f.firma || x.firma === f.firma; }).slice().sort(function (a, b) { return String(b.fatura_tarihi || '').localeCompare(String(a.fatura_tarihi || '')); });
      if (!l.length) { govde.appendChild(G.bos({ baslik: 'Kesinti kaydı yok', metin: 'Kaynakta bu filtrede kesinti satırı görünmüyor.' })); return; }
      govde.appendChild(sayiSatiri(l.length + ' kesinti satırı', 'DMO ceza kesintileri', firmaFiltre(),
        [sutun('Firma', function (x) { return x.firma; }), sutun('Hastane', function (x) { return x.hastane; }), sutun('Sipariş no', function (x) { return sipNo(x); }), sutun('Ceza tipi', function (x) { return x.ceza_tipi; }),
          sutun('Fatura no', function (x) { return x.fatura_no; }), sutun('Fatura tarihi', function (x) { return x.fatura_tarihi; })], l));
      govde.appendChild(G.ilkN(l, function (x) {
        return h('article', { sinif: 'dm-sp' }, [
          h('div', { sinif: 'dm-sp-ust' }, [firmaRozet(x.firma), h('strong', { metin: x.hastane || 'Siparişle eşleşmedi' }), fg ? h('strong', { sinif: 'dm-ceza-tl', metin: tl(fCeza(x).ceza_tl) }) : null]),
          h('div', { sinif: 'dm-sp-orta' }, [h('span', {}, ['Sipariş no ', h('strong', { metin: sipNo(x) })]), h('span', { sinif: 'soluk kucuk', metin: 'Satın alma sip. ' + (x.siparis_no || '—') + ' · ' + iknUrun(x.firma, x.ikn, x.hastane) }), h('span', { metin: x.ceza_tipi || '' })]),
          h('div', { sinif: 'dm-sp-alt' }, [h('span', {}, ['Fatura ', h('strong', { metin: x.fatura_no || '—' })]), h('span', { metin: tarihTR(x.fatura_tarihi) }), fg ? h('span', {}, ['Fatura tutarı ', h('strong', { metin: tl(fCeza(x).fatura_tutari_tl) })]) : null])]);
      }, { n: 10, sinif: 'dm-liste' }));
    }

     
    var AN_GRUP = [['eldiven', 'Eldiven'], ['spanc', 'Spanç'], ['diger', 'Diğer']];   
    var AN_ALT = { eldiven: { muayene: 'Muayene', cerrahi: 'Cerrahi' }, spanc: { spanc: 'Spanç', gaz_kompres_batin: 'Gaz kompres / batın', gazli_bez: 'Gazlı bez' }, diger: {} };
    var anVeri = null, anHata = null, anYukleniyor = false, anGrup = 'eldiven';
    async function anlikYukle() {   
      var r = null, d = null, f = null;
      try { r = await window.MMVeri.oku('dmo', 'anlik-sonuc'); d = (r && r.veri) || null; }
      catch (e) { if (!(e && e.kod === 'bulunamadi')) throw e; }   
      if (fiyatGor()) { try { var rf = await window.MMVeri.oku('dmo', 'anlik-sonuc-fiyat', 'dmo-fiyat-gor'); f = rf.veri || null; } catch (e) { f = null; } }
      var fm = {}; if (f) (f.satirlar || []).forEach(function (x) { if (x && x.satir_id != null) fm[x.satir_id] = x; });
      return { d: d, f: f, fm: fm };
    }
    function anAdetMetin(n) { return n == null ? 'okunamadı' : say(n); }
    function anAdetFirma(x) {   
      if (x.adet != null) return say(x.adet);
      var ab = x.adet_birim && typeof x.adet_birim === 'object' ? Object.keys(x.adet_birim) : [];
      return ab.length ? ab.map(function (k) { return say(x.adet_birim[k]) + ' ' + k; }).join(' + ') : 'okunamadı';
    }
    function anBizim(ad) { return ad === 'MY' || ad === 'DAY' || ad === 'MY+DAY'; }
    function anSatirlar(v) {   
      var d = v.d || {}, ar = (d.satirlar || []).filter(function (x) { return x && typeof x === 'object'; });
      return ar.filter(function (x) { return anBizim(x.firma); });   
    }
    function anFirmaKartlari(v) {   
      var d = v.d || {}, sonuc = d.asama === 'sonuc', fg = fiyatGor();
      var fl = (d.firmalar || []).filter(function (x) { return x && typeof x === 'object' && anBizim(x.ad); });
      var fiy = {}; if (fg && v.f) (v.f.firmalar || []).forEach(function (x) { if (x && x.ad) fiy[x.ad] = x; });
      var rfy = {}; if (fg && v.f) (v.f.rakipler_fiyat || []).forEach(function (x) { if (x && x.ad) rfy[x.ad] = x; });
      var kartlar = fl.map(function (x) {
        var okundu = x.okundu !== false;
        var ic = [h('strong', { sinif: 'dm-oge-ad', metin: x.ad || 'Firma' })];
        var kismi = x.kismi === true, veriVar = okundu || (kismi && x.kalem != null);   
        if (kismi) ic.push(h('span', { sinif: 'soluk kucuk', metin: 'kısmi: bir firma okunamadı' }));
        if (!veriVar) ic.push(h('span', { sinif: 'dm-yok', metin: 'portalda okunamadı' }));
        else {
          ic.push(h('span', {}, ['Kalem ', h('strong', { metin: anAdetMetin(x.kalem) })]), h('span', {}, ['Adet ', h('strong', { metin: anAdetFirma(x) })]));
          if (fg) ic.push(h('span', {}, ['Tutar (KDV hariç) ', h('strong', { metin: fiy[x.ad] ? tl(fiy[x.ad].tutar_tl) : '—' })]));
          if (!sonuc && x.bizde_olmayan_kalem != null) {   
            var bo = x.bizde_olmayan_adet != null ? say(x.bizde_olmayan_adet) : anAdetFirma({ adet: null, adet_birim: x.bizde_olmayan_adet_birim });
            ic.push(h('span', { sinif: 'soluk kucuk', metin: 'bizde olmayan: ' + say(x.bizde_olmayan_kalem) + ' kalem / ' + bo + ' adet; firma adı sonuç açıklanınca' }));
          }
        }
        if (!sonuc) ic.push(h('span', { sinif: 'soluk kucuk', metin: 'değerlendirme aşaması, kesin değil' }));
        return h('div', { sinif: 'dm-oge' }, ic);
      });
      var rak = sonuc ? (d.rakipler || []).filter(function (x) { return x && typeof x === 'object' && x.ad; }).map(function (x) {
        var ic = [h('strong', { sinif: 'dm-oge-ad', metin: x.ad }), h('span', {}, ['Kalem ', h('strong', { metin: anAdetMetin(x.kalem) })]), h('span', {}, ['Adet ', h('strong', { metin: anAdetFirma(x) })])];
        if (x.hastane != null) ic.push(h('span', {}, ['Hastane ', h('strong', { metin: say(x.hastane) })]));
        if (fg) {   
          var rf = rfy[x.ad];
          if (rf && rf.belgeli_satir > 0) ic.push(h('span', { sinif: 'soluk kucuk', metin: 'belgeli: ' + tl(rf.belgeli_tutar_tl) + ' (' + say(rf.toplam_satir) + ' satırın ' + say(rf.belgeli_satir) + '’i)' }));
          else ic.push(h('span', { sinif: 'soluk kucuk', metin: 'fiyat portalda yok' }));
        }
        return h('div', { sinif: 'dm-oge' }, ic);
      }) : [];
      var cikti = h('div', {});
      if (kartlar.length) cikti.appendChild(h('div', { sinif: 'dm-oge-izgara' }, kartlar));
      if (rak.length) { cikti.appendChild(h('p', { sinif: 'dm-aciklama', metin: 'Diğer firmalar' })); cikti.appendChild(h('div', { sinif: 'dm-oge-izgara' }, rak)); }
      return cikti.childNodes.length ? cikti : null;
    }
    function anAltBolum(satirlar, grup, kod) {
      var ad = (AN_ALT[grup] || {})[kod] || (kod === 'diger' ? 'Diğer' : 'Diğer'), fg = fiyatGor(), v = anVeri;
      var kol = [{ ad: 'Firma', k: 'firma' }, { ad: 'Ürün', k: 'urun' }, { ad: 'Adet', k: 'adet', csv: function (s) { return s.adet == null ? '' : s.adet; }, ciz: function (s) { return anAdetMetin(s.adet); } }, { ad: 'Birim', k: 'birim' }];
      var rows = satirlar;
      if (fg) { kol.push({ ad: 'Birim fiyat (TL)', k: 'bf', csv: function (s) { var f = v.fm[s.satir_id]; return f && f.birim_fiyat_tl != null ? f.birim_fiyat_tl : ''; }, ciz: function (s) { var f = v.fm[s.satir_id]; return f ? (f.birim_fiyat_tl == null && f.fiyat_cesit > 1 ? 'birden çok fiyat' : tl(f.birim_fiyat_tl)) : '—'; } }); }
      return G.veriTablo({ ad: ad, filtre: ({ eldiven: 'Eldiven', spanc: 'Spanç' })[grup] || 'Diğer', kolonlar: kol, satirlar: rows, bos: 'Bu grupta satır yok' });
    }
    function anlikEkrani() {
      govde.appendChild(h('div', { sinif: 'bk-dugme-kap' }, [h('button', { type: 'button', sinif: 'dugme', metin: '← DMO özeti', onclick: function () { git('#dmo'); } })]));
      if (anYukleniyor && !anVeri) { govde.appendChild(G.iskelet('kart', 3)); return; }
      if (anHata && !anVeri) { govde.appendChild(G.bos({ tur: 'hata', baslik: 'Anlık sonuç alınamadı', metin: anHata.message || 'Okunamadı', eylem: { ad: 'Yeniden dene', fn: function () { anVeri = null; anHata = null; anlikBaslat(); } } })); return; }
      var d = anVeri && anVeri.d;
      if (!d || typeof d !== 'object' || (d.ihale_var === false) || (!(d.satirlar || []).length && !(d.firmalar || []).length)) { govde.appendChild(G.bos({ baslik: 'Bugün ihale yok', metin: 'Anlık sonuç dosyası bulunamadı ya da bugün için sonuç yok.' })); return; }
      if (d.ornek === true) govde.appendChild(h('div', { sinif: 'bant ornek', role: 'alert', metin: 'ÖRNEK VERİ' }));
      var okuma = d.portal_okuma_zamani;
      if (okuma) govde.appendChild(h('div', { sinif: 'tazelik dm-taze' }, [h('span', { sinif: 'nokta yesil', 'aria-hidden': 'true' }), h('strong', { metin: 'Portal okuma: ' + zamanTR(okuma) })]));
      govde.appendChild(h('p', { sinif: 'dm-aciklama', metin: d.asama === 'sonuc' ? 'Sonuç açıklandı; diğer firmalar için yalnız kalem ve adet gösterilir.' : 'Değerlendirme aşaması: sonuçlar kesin değildir; yalnız MY ve DAY gösterilir.' }));
      var fk = anFirmaKartlari(anVeri); if (fk) govde.appendChild(fk);
      var tum = anSatirlar(anVeri);
      govde.appendChild(G.segment(AN_GRUP.map(function (g) { return [g[0], g[1], tum.filter(function (x) { return x.grup === g[0]; }).length]; }), anGrup, function (id) { anGrup = id; ciz(); }, { ad: 'Ürün grubu' }));
      var gs = tum.filter(function (x) { return x.grup === anGrup; }), kodlar = Object.keys(AN_ALT[anGrup] || {});
      kodlar.forEach(function (k) { var s = gs.filter(function (x) { return x.alt_grup === k; }); if (s.length) govde.appendChild(anAltBolum(s, anGrup, k)); });
      var diger = gs.filter(function (x) { return kodlar.indexOf(x.alt_grup) < 0; }); if (diger.length) govde.appendChild(anAltBolum(diger, anGrup, 'diger'));
      if (!gs.length) govde.appendChild(G.bos({ baslik: 'Bu grupta satır yok' }));
      if (!window.MMVeri.demo()) govde.appendChild(h('div', { sinif: 'bk-dugme-kap' }, [h('button', { type: 'button', sinif: 'dugme', disabled: 'disabled', title: 'Yakında', metin: 'Gönder (yakında)' })]));   
    }
    function anlikBaslat() {
      if (anVeri || anYukleniyor || anHata) return;
      anYukleniyor = true;
      anlikYukle().then(function (v) { anVeri = v; anHata = null; }, function (e) { anHata = e; anVeri = null; }).then(function () { anYukleniyor = false; if (canli && sekme === 'anlik') ciz(); });
    }

    


    var TAM_AD = 'Tamamlanmış', DEV_AD = 'Devam eden', DH_IDX = null;
    var XF_DOSYA = [['durum', 'Durum'], ['no', 'Sipariş no'], ['ikn', 'İhale'], ['hastane', 'Hastane']];
    function mkTamam(firma, no) { var m = mkBul(firma, no); return !!(m && m.acik_kalem === 0); }
    function satirTamam(x) { return x.acik_siparis === 0 && (x.siparis_sayisi || 0) > 0; }   
    function dosyaHastane() {   
      if (DH_IDX) return DH_IDX; DH_IDX = {};
      (yuk.v['dmo-ihaleler'].hastaneler || []).forEach(function (x) {
        var k = x.firma + '|' + x.dosya_no, o = DH_IDX[k] = DH_IDX[k] || { hs: [], ikn: [] };
        if (x.hastane && o.hs.indexOf(x.hastane) < 0) o.hs.push(x.hastane);
        if (x.ikn != null && o.ikn.indexOf(String(x.ikn)) < 0) o.ikn.push(String(x.ikn));
      });
      return DH_IDX;
    }
    function dosyaOz(o) { var x = o.x, a = dosyaHastane()[x.firma + '|' + x.dosya_no] || {}; return { firma: [x.firma], durum: [mkTamam(x.firma, x.dosya_no) ? TAM_AD : DEV_AD], no: [sipNo(x)], ikn: a.ikn || [], hastane: a.hs || [] }; }
    function xfBaslat(oz) { if (!XF[oz]) XF[oz] = oz === 'acik' ? {} : { durum: [DEV_AD] }; }
    function xfSuz(oz, liste, oznitelik) {
      var s = XF[oz] || {}, ks = Object.keys(s);
      if (!ks.length) return liste;
      return liste.filter(function (o) { var a = oznitelik(o); return ks.every(function (k) { var v = a[k] || []; return s[k].some(function (x) { return v.indexOf(x) >= 0; }); }); });
    }
    function xfAc(oz, k, degerler, adet) {
      var sec = XF[oz][k[0]], cur = {};
      degerler.forEach(function (v) { if (!sec || sec.indexOf(v) >= 0) cur[v] = 1; });
      G.sheet(k[1], function (g, kapat) {
        var kutu = h('div', { sinif: 'dm-xf-liste' }), satirlar = [], tumKutu = null, ara = null;
        function tazele() { tumKutu.checked = degerler.every(function (v) { return cur[v]; }); satirlar.forEach(function (s) { s.kt.checked = !!cur[s.v]; }); }
        tumKutu = h('input', { type: 'checkbox', 'aria-label': 'Tümü', onchange: function () { degerler.forEach(function (v) { if (tumKutu.checked) cur[v] = 1; else delete cur[v]; }); tazele(); } });
        degerler.forEach(function (v) {
          var kt = h('input', { type: 'checkbox', onchange: function () { if (kt.checked) cur[v] = 1; else delete cur[v]; tazele(); } });
          var el = h('label', { sinif: 'dm-xf-sat' }, [kt, h('span', { sinif: 'dm-xf-ad', metin: String(v) }), h('span', { sinif: 'dm-xf-say soluk kucuk', metin: String(adet[v]) })]);
          satirlar.push({ v: v, kt: kt, el: el }); kutu.appendChild(el);
        });
        if (degerler.length > 10) ara = h('input', { type: 'search', sinif: 'dm-xf-ara', 'aria-label': k[1] + ' ara', placeholder: 'Ara', oninput: function () {
          var q = ara.value.toLocaleLowerCase('tr'); satirlar.forEach(function (s) { s.el.style.display = !q || String(s.v).toLocaleLowerCase('tr').indexOf(q) >= 0 ? '' : 'none'; }); } });
        var uygula = h('button', { type: 'button', sinif: 'mini-dugme dm-xf-uygula', metin: 'Uygula', onclick: function () {
          var secili = degerler.filter(function (v) { return cur[v]; });
          if (!secili.length || secili.length === degerler.length) delete XF[oz][k[0]]; else XF[oz][k[0]] = secili;
          kapat(); MK_ACIK = null; ciz(); } });
        var temizle = h('button', { type: 'button', sinif: 'mini-dugme dm-xf-temizle', metin: 'Temizle', onclick: function () { delete XF[oz][k[0]]; kapat(); MK_ACIK = null; ciz(); } });
        g.appendChild(h('div', { sinif: 'dm-xf-sayfa' }, [ara, h('label', { sinif: 'dm-xf-sat dm-xf-tumu' }, [tumKutu, h('strong', { metin: 'Tümü' })]), kutu, h('div', { sinif: 'dm-xf-alt' }, [uygula, temizle])]));
        tazele();
      }).ac();
    }
    function xfCubuk(oz, kolonlar, liste, oznitelik) {   
      var say1 = {}, tr = function (a, b) { return String(a).localeCompare(String(b), 'tr', { numeric: true }); };
      kolonlar.forEach(function (k) { say1[k[0]] = {}; });
      liste.forEach(function (o) { var a = oznitelik(o); kolonlar.forEach(function (k) { (a[k[0]] || []).forEach(function (v) { say1[k[0]][v] = (say1[k[0]][v] || 0) + 1; }); }); });
      return h('div', { sinif: 'dm-xf', role: 'group', 'aria-label': 'Süzgeç' }, kolonlar.map(function (k) {
        var degerler = Object.keys(say1[k[0]]).sort(tr), sec = XF[oz][k[0]];
        var etkin = !!sec && degerler.some(function (v) { return sec.indexOf(v) < 0; });
        var n = etkin ? degerler.filter(function (v) { return sec.indexOf(v) >= 0; }).length : degerler.length;
        return h('button', { type: 'button', sinif: 'mini-dugme dm-xf-dg' + (etkin ? ' etkin' : ''), 'aria-haspopup': 'dialog', 'aria-label': k[1] + ' süzgeci' + (etkin ? ', ' + n + ' / ' + degerler.length + ' seçili' : ', tümü seçili'),
          onclick: function () { xfAc(oz, k, degerler, say1[k[0]]); } }, [k[1] + (etkin ? ' · ' + n + '/' + degerler.length : '') + ' ▾']);
      }));
    }

     
    function mektupUyarili(x, gr) {   
      var yd = function (o) { return o && o.yasak_durumu != null && o.yasak_durumu !== 'yesil'; };
      return yd(x) || gr.some(function (g) { return yd(g) || g.yasak_asim_teyitsiz === true || (g.kalan_hak != null && g.kalan_hak <= 0); });
    }
    function sayK(n) { var s = sayi(n); return s == null ? '—' : s; }   
    function mektupGrupSatiri(g) {
      var m = (g.grup_adi || turAdi(g.urun_turu)) + ': kullanılan ' + sayK(g.kullanilan_iptal_hastane) + ' / hak ' + sayK(g.iptal_hakki_hastane) + (g.kalan_hak != null && Number(g.kalan_hak) < 0 ? ' · ' + sayK(Math.abs(Number(g.kalan_hak))) + ' aşım' : ' · kalan ' + sayK(g.kalan_hak));   
      return h('div', { sinif: 'dm-mk-grup' }, [h('div', { sinif: 'dm-mk-grup-ust' + (g.yasak_durumu != null && g.yasak_durumu !== 'yesil' ? ' ' + g.yasak_durumu : ''), metin: m })]);
    }
     
    function mektupSiparisleri(cb) {
      if (yuk && yuk.v && yuk.v['dmo-siparisler']) { cb(yuk.v['dmo-siparisler'].siparisler || []); return; }
      var y0 = yuk;
      window.MMVeri.oku('dmo', 'dmo-siparisler').then(function (r) {
        var d = r.veri || {};
         
        if (y0 && y0.v) { y0.v._sipKimlik = { uretim_id: d.uretim_id, uretim_zamani: d.uretim_zamani }; y0.fy = fyGecerli(y0.fy, y0.v); if (canli && !y0.fy && yuk === y0) Array.prototype.forEach.call(document.querySelectorAll('[data-eski-tl]'), function (e) { e.textContent = ''; }); }
        cb(d.siparisler || []);
      }, function () { cb(null); });
    }
    function mektupSatirlari(tum, firma, no) { return tum.filter(function (s) { return s.firma === firma && String(s.dosya_no) === String(no); }); }
    function mektupIknUyarili(i) { return !!(i && ((i.yasak_durumu && i.yasak_durumu !== 'yesil') || (i.riskli_toplam_siparis || 0) > 0 || (i.cezali_surede_siparis || 0) > 0)); }
    function mektupIknSatiri(o) {   
      var i = o.i;
      if (!i) return h('p', { sinif: 'dm-mk-yok kucuk soluk', metin: 'IKN ' + o.ikn + ': ihale satırı yok' });
      var et = [], ub = iknBul(i.firma, i.ikn), urun = ub && ub.urun ? String(ub.urun) : '';
      if (i.yasak_durumu && i.yasak_durumu !== 'yesil') et.push(h('span', { sinif: 'dm-yasak-et ' + (i.yasak_asim_teyitsiz === true ? 'sari' : i.yasak_durumu), metin: i.yasak_asim_teyitsiz === true ? 'kota aşılmış görünüyor — kesinleşmedi' : 'Yasak sınırına yakın' }));
      if ((i.riskli_toplam_siparis || 0) > 0) et.push(h('span', { sinif: 'dm-ih-risk' }, ['Riskli ', h('strong', { metin: say(i.riskli_toplam_siparis) + ' sipariş' })]));
      if ((i.cezali_surede_siparis || 0) > 0) et.push(h('span', { sinif: 'dm-ih-risk' }, ['Cezalı sürede ', h('strong', { metin: say(i.cezali_surede_siparis) + ' sipariş' })]));
      if (i.dosya_sayisi > 1) et.push(h('span', { sinif: 'dm-mk-uyari', metin: 'bu IKN ' + i.dosya_sayisi + ' siparişte geçiyor' }));
      return h('button', { type: 'button', sinif: 'dm-mk-iknk' + (o.uyari ? ' uyari' : ''), onclick: function () { git('#dmo/ihale/' + i.firma + '/' + encodeURIComponent(i.ikn)); } }, [
        h('div', { sinif: 'dm-mk-iknk-ust' }, [h('strong', { metin: 'IKN ' + i.ikn }), urun ? h('span', { sinif: 'soluk kucuk', metin: urun }) : null]),
        h('div', { sinif: 'dm-mk-iknk-ad', metin: i.ad || 'Ad yok' }),
        et.length ? h('div', { sinif: 'dm-mk-iknk-et' }, et) : null]);
    }
    function mektupIknKarti(firma, ikns) {   
      var oz = ikns.map(function (ikn) { var i = ihaleBul(firma, ikn); return { ikn: ikn, i: i, uyari: mektupIknUyarili(i) }; });
      var uy = oz.filter(function (o) { return o.uyari; }), tonsuz = oz.filter(function (o) { return o.i && !o.uyari; }), yok = oz.filter(function (o) { return !o.i; });
      var sirali = uy.concat(tonsuz, yok);
      return G.kart({ baslik: 'IKN\'ler (' + ikns.length + ')', govde: h('div', null, [
        h('p', { sinif: 'kucuk dm-mk-say' + (uy.length > 0 ? ' uyari' : ''), metin: 'Dikkat gereken IKN: ' + uy.length }),
        ikns.length ? G.ilkN(sirali, mektupIknSatiri, { n: 5, sinif: 'dm-liste dm-mk-iknl' + (uy.length > 5 ? ' dm-mk-gizli-uyari' : '') }) : G.bos({ baslik: 'IKN yok' })]) });
    }
    function mektupHastaneKarti(firma, no, satirlar, yalnizRiskli) {   
      var gor = {}, hs = [];
      satirlar.forEach(function (s) {
        var k = s.hastane_no != null ? 'n' + s.hastane_no : 'a' + (s.hastane || '');
        if (!gor[k]) { gor[k] = { ad: s.hastane || 'Hastane yok', il: s.il, satirlar: [], risk: false, ek: false }; hs.push(gor[k]); }
        var o = gor[k]; o.satirlar.push(s);
        if ((s.risk_etiketleri && s.risk_etiketleri.length) || s.risk) o.risk = true;
        if (etiketVar(s, 'ek_sure_iste')) o.ek = true;
      });
      var riskli = hs.filter(function (o) { return o.risk; }), digerleri = yalnizRiskli ? [] : hs.filter(function (o) { return !o.risk; });
      if (yalnizRiskli && !riskli.length) return null;
      var ekSay = hs.filter(function (o) { return o.ek; }).length;
      var riskliSirali = riskli.filter(function (o) { return o.ek; }).concat(riskli.filter(function (o) { return !o.ek; }));   
      function satir(o) {
        return h('button', { type: 'button', sinif: 'dm-mk-hs' + (o.risk ? ' uyari' : ''), onclick: function () {
          G.sheet(o.ad, function (g) { g.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Yükleniyor…' })); adHazir(function () { g.textContent = ''; o.satirlar.forEach(function (s) { g.appendChild(siparisSatiri(s, yalnizRiskli === true)); }); }); }).ac();
        } }, [h('strong', { metin: o.ad }), o.il ? h('span', { sinif: 'soluk kucuk', metin: o.il }) : null, o.ek ? h('span', { sinif: 'dm-mk-et', metin: 'Ek süre başvurusu' }) : null]);
      }
      return G.kart({ baslik: yalnizRiskli ? 'Risk etiketli hastaneler (' + riskli.length + ')' : 'Hastaneler (' + hs.length + ')', govde: h('div', null, [
        h('p', { sinif: 'kucuk dm-mk-say' + (riskli.length > 0 ? ' uyari' : ''), metin: 'Açık kaleminde risk etiketi olan hastane: ' + riskli.length }),
        mkBul(firma, no) ? null : h('p', { sinif: 'kucuk dm-mk-say' + (ekSay > 0 ? ' uyari' : ''), metin: 'Ek süre başvurusu gereken hastane: ' + ekSay }),   
        mkBul(firma, no) ? null : h('p', { sinif: 'kucuk soluk', metin: 'Geçmiş teslimata göre riskli hastane: —' }),
        riskli.length ? G.ilkN(riskliSirali, satir, { n: 5, sinif: 'dm-liste dm-mk-riskli' }) : null,
        digerleri.length ? G.ilkN(digerleri, satir, { n: 3, sinif: 'dm-liste' }) : null,
        !hs.length ? G.bos({ baslik: 'Bu siparişte hastane yok' }) : null]) });
    }
     
    function iptalBlogu(x, gr, duz) {
      var mk = mkBul(x.firma, x.dosya_no), p = mk && mk.iptal, govdeI;
      if (gr.length) govdeI = h('div', { sinif: 'dm-mk-gruplar' }, gr.map(function (g) { return h('div', { sinif: 'dm-mk-grup-kap' }, [mektupGrupSatiri(g)]); }));
      else if (p && sayi(p.hak_toplam) != null && sayi(p.kullanilan_toplam) != null) {   
        var tek = Number(p.grup_sayisi) === 1 && p.en_az_kalan_hak != null, kl = tek ? Number(p.en_az_kalan_hak) : null;
        govdeI = h('div', { sinif: 'dm-mk-gruplar' }, [h('div', { sinif: 'dm-mk-grup-kap' }, [h('div', { sinif: 'dm-mk-grup' }, [h('div', { sinif: 'dm-mk-grup-ust', metin: (tek && p.en_az_kalan_grup ? p.en_az_kalan_grup + ': ' : '') + 'kullanılan ' + sayK(p.kullanilan_toplam) + ' / hak ' + sayK(p.hak_toplam) + (tek ? (kl < 0 ? ' · ' + sayK(Math.abs(kl)) + ' aşım' : ' · kalan ' + sayK(kl)) : '') })])])]);
      } else govdeI = h('p', { sinif: 'dm-mk-yok kucuk soluk', metin: 'İptal hakkı: —' });
      return blokKart('İptal hakkı', govdeI, duz);
    }
     
    function okCubuk(ad, v) {
      var n = v == null || v === '' || isNaN(Number(v)) ? null : Math.max(0, Math.min(100, Number(v)));
      return h('div', { sinif: 'dm-ok-cubuk' + (n == null ? ' yok' : '') + (n != null && n >= 100 ? ' tam' : ''), role: 'img', 'aria-label': ad + ' ' + (n == null ? 'veri yok' : '%' + sayi(n, 1)) }, [
        h('div', { sinif: 'dm-ok-iz', 'aria-hidden': 'true' }, [n ? h('i', { sinif: 'dm-ok-dolgu', style: 'width:' + n + '%' }) : null]),
        h('span', { sinif: 'dm-ok-de', metin: n == null ? '—' : '%' + sayi(n, 1) })]);
    }
    function siparisBloklari(x, gr, duz) {
      var out = duz ? [] : [iptalBlogu(x, gr, duz)];   
       
      var mk = mkBul(x.firma, x.dosya_no), tlKap = null, orBas = fiyatGor() ? 'Oranlar (TL)' : 'Oranlar';   
      if (!mkListe()) out.push(blokKart(orBas, h('p', { sinif: 'dm-mk-yok kucuk soluk', metin: 'İrsaliye / kargo teslim / muayene kabul oranları: Veri yok' }), duz));
      else if (!mk) out.push(blokKart(orBas, h('p', { sinif: 'dm-mk-yok kucuk soluk', metin: 'İrsaliye / kargo teslim / muayene kabul oranları: Veri yok' }), duz));
      else {
        var tam = mk.kapsam && mk.kapsam.tam === true, mo = mk.oran || {};
        tlKap = h('div');
        out.push(h('div', { sinif: 'dm-ok-buyuk' }, [['İrsaliye', tam && mo.irsaliye_eksik !== true ? mo.irsaliye_yuzde : null], ['Teslim', tam ? mo.teslim_yuzde : null], ['Kabul', tam ? mo.kabul_yuzde : null]].map(function (y) { return h('div', { sinif: 'dm-ok-h' }, [sipHalka(y[0], y[1], 84), h('span', { sinif: 'dm-ok-ad', metin: y[0] }), okCubuk(y[0], y[1])]); })));   
        out.push(blokKart(orBas, h('div', null, [mkOranOgeleri(mk), tlKap]), duz));
        out.push(mkRiskKarti(x.firma, x.dosya_no, mk, duz));
        if (tam && (!duz || yuk.fy)) mkTlCiz(x, tlKap);   
      }
      return out;
    }
     
    function mektupAyrinti(firma, no) {
      govde.appendChild(h('div', { sinif: 'bk-dugme-kap' }, [h('a', { href: '#dmo', sinif: 'dugme', metin: '← Siparişler' })]));
      var x = ((yuk.v['dmo-ihaleler'].dosyalar) || []).filter(function (d) { return d.firma === firma && String(d.dosya_no) === String(no); })[0];
      if (!x) { govde.appendChild(G.bos({ baslik: 'Sipariş bulunamadı' })); return; }
      var gr = kotaGruplariTekil(false).filter(function (g) { return g.firma === x.firma && String(g.dosya_no) === String(x.dosya_no); });
      var uyari = mektupUyarili(x, gr);
      govde.appendChild(h('div', { sinif: 'dm-mk-baslik' }, [firmaRozet(x.firma), h('strong', { metin: 'Sipariş no ' + sipNo(x) }), h('span', { sinif: 'dm-mk-ton' + (uyari ? ' uyari' : ''), metin: uyari ? 'Uyarı' : 'Normal' })]));
      siparisBloklari(x, gr, false).forEach(function (b) { govde.appendChild(b); });
      eskiKartlar(x, gr, govde);
    }
     
    function eskiKartlar(x, gr, kap, yalnizRiskli) {
      var iknKap = h('div', null), hsKap = h('div', null);
      kap.appendChild(iknKap); kap.appendChild(hsKap);
      var ikns = [], gorIkn = {};
      gr.forEach(function (g) { (g.ikn_listesi || []).forEach(function (k) { if (!gorIkn[k]) { gorIkn[k] = 1; ikns.push(k); } }); });
      if (gr.length) iknKap.appendChild(mektupIknKarti(x.firma, ikns));
      else iknKap.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'IKN listesi yükleniyor' }));
      hsKap.appendChild(h('p', { sinif: 'kucuk soluk', metin: 'Hastane listesi yükleniyor' }));
      mektupSiparisleri(function (tum) {
        if (!canli || !hsKap.isConnected) return;
        hsKap.textContent = '';
        if (!gr.length) iknKap.textContent = '';   
        if (!tum) {
          if (!gr.length) iknKap.appendChild(G.bos({ baslik: 'Sipariş verisi şu an yok' }));
          hsKap.appendChild(G.bos({ baslik: 'Sipariş verisi şu an yok' })); return;
        }
        var sat = mektupSatirlari(tum, x.firma, x.dosya_no);
        if (!gr.length) {
          var g2 = {}, l2 = [];
          sat.forEach(function (s) { if (s.ikn != null && !g2[s.ikn]) { g2[s.ikn] = 1; l2.push(s.ikn); } });
          iknKap.appendChild(mektupIknKarti(x.firma, l2));
        }
        var hk = mektupHastaneKarti(x.firma, x.dosya_no, sat, yalnizRiskli); if (hk) hsKap.appendChild(hk);
        if (KAYDIR && f.mh) { KAYDIR = false; setTimeout(function () { if (hsKap.isConnected) hsKap.scrollIntoView({ block: 'start' }); }, 120); }
      });
    }
     
    function sipAlt(firma, no, kap) {
      hamIle(function () {
        var x = ((yuk.v['dmo-ihaleler'].dosyalar) || []).filter(function (d) { return d.firma === firma && String(d.dosya_no) === String(no); })[0];
        if (!x) return;
        var gr = kotaGruplariTekil(false).filter(function (g) { return g.firma === x.firma && String(g.dosya_no) === String(x.dosya_no); });
        var mk = mkBul(x.firma, x.dosya_no), o = mk && mk.kapsam && mk.kapsam.tam === true ? mk.oran || {} : null;
        kap.appendChild(iptalBlogu(x, gr, false));
        if (mk) kap.appendChild(mkRiskKarti(x.firma, x.dosya_no, mk, false));
        if (o) {
          var sat = [ikiSatir('Kabul bekleyen (teslim var, muayene yok)', yz(o.teslim_muayenesiz_yuzde))];
          if (o.muayene_olumsuz_var === true) sat.push(ikiSatir('Olumlu değil', yz(o.muayene_olumsuz_yuzde), 'sari'));
          sat.push(ikiSatir('Kabul / teslim', yz(o.kabul_teslim_yuzde)), ikiSatir('Kabul / irsaliye', yz(o.kabul_irsaliye_yuzde)));
          kap.appendChild(G.kart({ baslik: 'Kabul durumu', govde: h('div', { sinif: 'dm-oge-izgara' }, sat) }));
        }
        eskiKartlar(x, gr, kap, true);
      });
    }

     
    function ciz() {
      ustKap.textContent = ''; ozKap.textContent = ''; govde.textContent = '';
      var gc =G.gecis([['dmo-nakliyat', 'DMO Nakliyat']]);   
      var eyl = null, okunuyor = !yuk && !hata, sipEkr0 = sekme === 'ozet' || sekme === 'mektup';
      if (okunuyor) { eyl = eylemMenu([]); eyl.querySelector('button').disabled = true; }   
      if (yuk && !(hata && !yuk)) eyl = eylemMenu([['Barkod okut', { fn: function () { barkodAc(); } }], ['Anlık sonuç', { fn: function () { git('#dmo/anlik'); } }]].concat(gc ? [['DMO Nakliyat →', { href: '#dmo-nakliyat' }]] : []));
      ustKap.appendChild(G.sayfaBasi({ baslik: 'DMO', alt: 'İhale, sipariş ve ceza takibi', kirinti: [['DMO']], eylem: eyl }));
      if (!eyl && gc) ustKap.appendChild(gc);
      if (hata && !yuk) { govde.appendChild(G.bos({ tur: hata.kod === 'ayar_bekleniyor' || hata.kod === 'giris_gerekli' ? 'bekle' : 'hata', baslik: 'DMO verisi alınamadı', metin: hata.message, eylem: { ad: 'Yeniden dene', fn: yenile } })); return; }
      if (!yuk) { if (sipEkr0) ustKap.appendChild(sekmeSatiri()); govde.appendChild(G.iskelet('kart', 4)); return; }
      var sipEkrani = sekme === 'ozet' || sekme === 'mektup';
      if (!sipEkrani) ustKap.appendChild(bantlar(yuk.v['dmo-ozet']));   
      if (!sipEkrani && !grup && !HD) { secimEkrani(); return; }   
      if (!sipEkrani && grup) ustKap.appendChild(grupSatiri());
      ustKap.appendChild(sekmeSatiri());
      if (sekme === 'anlik') { anlikBaslat(); anlikEkrani(); }
      else if (sekme === 'acik') acikSiparisEkrani();
      else if (sekme === 'hastaneler') hastanelerEkrani();
      else if (sekme === 'ihaleler') ihaleListesi();
      else if (sekme === 'ihale') ihaleDetay(yol[1], yol[2]);
      else if (sekme === 'mektup' && yol[1]) sipModulu().ayrinti(govde, yol[1], yol[2], function (kap) {
        if (kap) sipAlt(yol[1], yol[2], kap); else { ustKap.appendChild(bantlar(yuk.v['dmo-ozet'])); mektupAyrinti(yol[1], yol[2]); }   
      });
      else if (sekme === 'siparis') siparisEkrani();
      else if (sekme === 'muayene') muayeneEkrani();
      else if (sekme === 'belge') belgeEkrani();
      else if (sekme === 'ceza') cezaEkrani();
      else ozetGoster();
    }
     
    function grupSec(g) {
      grup = g; XF = {}; MK_ACIK = null; f.tm = ''; f.hs = ''; f.urun = ''; f.ag = ''; f.at = '';
      try { if (g) sessionStorage.setItem('mm-dmo-grup', g); else sessionStorage.removeItem('mm-dmo-grup'); } catch (e) { }
      if (g) { yenile(); return; }
      yuk = ham || yuk; IKN_IDX = null; MK_URUN = null; DH_IDX = null; ciz();
    }
    function secimEkrani() {
      var s = grupSayim(yuk);
      govde.appendChild(h('h2', { sinif: 'dm-secim-baslik', metin: 'Ürün grubunu seçin' }));
      govde.appendChild(h('div', { sinif: 'dm-secim', role: 'group', 'aria-label': 'Ürün grubu' }, URUN_GRUPLARI.concat(s.belirsiz ? [BELIRSIZ_GRUP] : []).map(function (g) {
        var n = g[0] === 'belirsiz' ? s.belirsizSay : s[g[0]];
        return h('button', { type: 'button', sinif: 'dm-secim-kart ' + g[0], 'data-grup': g[0], onclick: function () { grupSec(g[0]); } }, [
          h('strong', { sinif: 'dm-secim-ad', metin: g[1] }),
          h('span', { sinif: 'dm-secim-say', metin: n.dosya + ' sipariş · ' + n.ihale + ' ihale · ' + n.hastane + ' hastane' }),
          h('span', { sinif: 'dm-secim-ok', 'aria-hidden': 'true', metin: '›' })]);
      })));
          }
    function grupSatiri() {
      var ad = (URUN_GRUPLARI.concat([BELIRSIZ_GRUP]).filter(function (g) { return g[0] === grup; })[0] || [])[1] || '';
      return h('div', { sinif: 'dm-grup-satir' }, [h('span', { sinif: 'dm-grup-et', metin: 'Ürün grubu' }), h('strong', { sinif: 'dm-grup-ad', metin: ad }),
        h('button', { type: 'button', sinif: 'mini-dugme dm-grup-degis', metin: 'Grubu değiştir', onclick: function () { grupSec(''); } }),
        yuk && yuk.belirsiz && grup !== 'belirsiz' ? h('span', { sinif: 'kucuk soluk', metin: yuk.belirsiz + ' sipariş grubu belirsiz: ayrı gösterilir' }) : null]);
    }
    function yenile() {
      hata = null; yuk = null; IKN_IDX = null; MK_URUN = null; DH_IDX = null; ESKI_VERI = null; KALEM_YOK = false; KALEM_SOZU = null; ciz();
      var suz = sekme === 'mektup' && yol[1] ? '' : grup;   
      yukle(sekme, suz ? ['dmo-siparisler', 'dmo-muayene'] : null).then(function (y) { ham = y; yuk = suz ? grupSuz(y, suz) : y; hata = null; }).catch(function (e) { hata = e; }).then(function () {
        if (canli) ciz();
        barkodAdYukle();   
        if (canli && yuk && sekme === 'ozet' && fiyatGor() && !yuk.fy) {   
          var y0 = yuk;
          fyOku().then(function (fy) { fy = fyGecerli(fy, y0.v); if (canli && yuk === y0 && fy) { y0.fy = fy; ciz(); } }, function () { });
        }
      });
    }
    yenile();
    return function () { canli = false; document.removeEventListener('click', belgeTik); document.removeEventListener('keydown', belgeTus); };
  };
})();
