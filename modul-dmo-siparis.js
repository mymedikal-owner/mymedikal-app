



(function () {
  'use strict';
  var MM = window.MM;
  var GRUP_AD = { eldiven: 'Eldiven', gazli: 'Spanç ve gazlı bez', diger: 'Diğer', belirsiz: 'Grubu belirsiz' };
  var GRUPLAR = ['eldiven', 'gazli', 'diger', 'belirsiz'];
  var OLCULER = [['siparis', 'Sipariş'], ['irsaliye', 'İrsaliye'], ['teslim', 'Teslim'], ['kabul', 'Kabul']];
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var SORGU = '';   

  function oku(anahtar) { try { return sessionStorage.getItem(anahtar); } catch (e) { return null; } }
  function yaz(anahtar, v) { try { if (v == null || v === '') sessionStorage.removeItem(anahtar); else sessionStorage.setItem(anahtar, v); } catch (e) { } }
  function firmaSecimi() { var v = oku('mm-dmo-ozet-suz'); return v === 'MY' || v === 'DAY' ? v : ''; }
  function grupSecimi() { var v = oku('mm-dmo-grup'); return v === 'eldiven' || v === 'gazli' || v === 'diger' ? v : ''; }
  function bugunTR() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return ''; } }
  function bugunYil() { try { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric' }).format(new Date())); } catch (e) { return new Date().getFullYear(); } }
  function tarihTR(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[2].slice(0, 2) + '.' + p[1] + '.' + p[0] : (iso || '—'); }
  function num(n) { return n == null || n === '' || isNaN(Number(n)) ? null : Number(n); }
   
  function yuzdeYuvarla(pay, payda) {
    if (pay == null || payda == null || !payda) return null;
    var y = pay / payda * 100;
    if (y >= 99.95 && pay < payda - 0.005) return 99.9;
    if (y > 0 && y < 0.05) return 0.1;
    return Math.round(y * 10) / 10;
  }

  MM.dmoSip = function (ctx) {
    var h = MM.gr.h, G = MM.gr, sayi = MM.sayi;
    var fiyatVar = ctx.fiyatGor();
    var veri = null, hata = false, bekleyen = null, detaylar = {}, durum = { gorunum: 'urun', grup: '', ara: '', eksik: false, id: '', n: 30, acik: {} };

    function adetYaz(n) { var s = sayi(n); return s == null ? '—' : s; }
     
    function para(v, ref, tam) {
      v = num(v); if (v == null) return '—';
      var yaz_ = function (x, o) { return x.toLocaleString('tr-TR', { minimumFractionDigits: o, maximumFractionDigits: o }); };
      var bicim = function (x) { return !tam && Math.abs(x) >= 1e8 ? yaz_(x / 1e6, 2) + ' mn TL' : yaz_(x, 0) + ' TL'; };
      var m = bicim(v);
      if (num(ref) != null && Math.abs(v - Number(ref)) >= 0.005 && m === bicim(Number(ref))) m = yaz_(v, 2) + ' TL';
      return m;
    }
    function yuzdeYaz(n) { if (num(n) == null) return '—'; return '%' + Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 1 }); }
    function rozet(f) { return h('span', { sinif: 'dm-firma ' + (f === 'DAY' ? 'day' : 'my'), metin: f || '?' }); }

     
    function yukle() {
      if (bekleyen) return bekleyen;
      var V = window.MMVeri;
      var cift = function () {
        var o = V.oku('dmo', 'dmo-siparis-ozet').then(function (r) { var v = r && r.veri; if (!v || !Array.isArray(v.siparisler)) throw new Error('bicim'); return v; });
        var f = fiyatVar ? V.oku('dmo', 'dmo-siparis-ozet-fiyat', 'dmo-fiyat-gor').then(function (r) { return r && r.veri && r.veri.siparisler ? r.veri : null; }, function () { return null; }) : Promise.resolve(null);
        return Promise.all([o, f]);
      };
       
      bekleyen = cift().then(function (l) { return surumUyar(l[0], l[1]) ? l : cift(); }).then(function (l) {
        var uyum = surumUyar(l[0], l[1]);
        veri = { ozet: l[0], fiyat: uyum && l[1] ? l[1].siparisler : null, yenileniyor: !uyum }; hata = false;
      }, function () { veri = null; hata = true; });
      return bekleyen;
    }
    function surumUyar(o, f) {
      if (!f) return true;
      if (o.uretim_id != null || f.uretim_id != null) return o.uretim_id === f.uretim_id;
      return !o.uretim_zamani || !f.uretim_zamani || o.uretim_zamani === f.uretim_zamani;
    }
    var YENILENIYOR = 'Veri yenileniyor, birazdan tekrar deneyin';
    function yenileniyorKutusu(ciz) {
      return h('div', { sinif: 'ds-uyari ds-yenileniyor', role: 'status' }, [h('span', { metin: YENILENIYOR }), h('button', { type: 'button', sinif: 'mini-dugme', metin: 'Yeniden dene', onclick: function () {
        veri = null; hata = false; bekleyen = null; detaylar = {}; suzgecSozu = null; suzgec = null; yukle().then(ciz); } })]);
    }
    function detayAdi(s) { return s.detay; }
    function detayYukle(s) {
      var ad = detayAdi(s);
      if (detaylar[ad]) return detaylar[ad];
      var V = window.MMVeri;
      var oku_ = function () {
        return Promise.all([V.oku('dmo', ad).then(function (r) { return r.veri; }),
          fiyatVar ? V.oku('dmo', ad.replace('dmo-siparis-detay-', 'dmo-siparis-detay-fiyat-'), 'dmo-fiyat-gor').then(function (r) { return r.veri || null; }, function () { return null; }) : Promise.resolve(null)]);
      };
      var istenen = s.detay_imza != null ? s.detay_imza : s.imza;
      var dUyar = function (l) { return !!(l[0] && Array.isArray(l[0].satirlar)) && (istenen == null || l[0].imza === istenen); };
      var tlUyar = function (l) { var t = l[1]; return !t || (Array.isArray(t.satirlar) && t.imza === (s.detay_fiyat_imza != null ? s.detay_fiyat_imza : l[0].imza) && t.satirlar.length === l[0].satirlar.length); };
      detaylar[ad] = oku_().then(function (l) { return dUyar(l) && tlUyar(l) ? l : oku_(); }).then(function (l) {
        if (!l[0] || !Array.isArray(l[0].satirlar)) throw new Error('bicim');
        if (!dUyar(l)) throw new Error('surum');
        var uyum = tlUyar(l), tl = uyum ? l[1] : null;
        if (!uyum) delete detaylar[ad];
        return { d: l[0], tl: tl, tlDurum: !fiyatVar ? 'yetkisiz' : (!uyum ? 'yenileniyor' : (tl ? 'tamam' : 'yok')) };
      });
      detaylar[ad].then(null, function () { delete detaylar[ad]; });
      return detaylar[ad];
    }

     
    function eskidenSiparis(m) {
      var o = m.oran || {}, tam = m.kapsam && m.kapsam.tam === true, irsEksik = o.irsaliye_eksik === true;
      var yz = { irsaliye: tam && !irsEksik ? num(o.irsaliye_yuzde) : null, teslim: tam ? num(o.teslim_yuzde) : null, kabul: tam ? num(o.kabul_yuzde) : null };
      return { id: m.firma + '|' + m.dosya_no, kaynak: 'eski', firma: m.firma, no: String(m.dosya_no), ad: null, tarih: null, yil: null,
        durum: m.acik_kalem == null ? 'bilinmiyor' : (m.acik_kalem > 0 ? 'acik' : 'tamam'), gruplar: ctx.eskiGruplar(m.firma, m.dosya_no), bolum: {}, notlar: [],
        toplam: { urunler: [], kalem: null, iptal_kalem: null, adet: {}, yuzde: yz, neden: { irsaliye: o.irsaliye_notu || (irsEksik ? 'Kayıt eksik: irsaliye kaydı eksik' : null), teslim: null, kabul: null } } };
    }
    function eskiFiyat(s) {
      var r = ctx.eskiFiyat(s.firma, s.no); if (!r) return null;
      return { toplam: { siparis: r.tutar_kdv_haric_tl, irsaliye: r.irsaliye_tutar_kdv_haric_tl, teslim: r.teslim_edilen_tutar_kdv_haric_tl, kabul: r.kabul_tutar_kdv_haric_tl, iptal: null }, bolum: {} };
    }

     
    var riskSay = null, riskSozu = null;
    function riskYukle() {
      if (riskSozu || !ctx.riskSatirlari) return;
      riskSozu = ctx.riskSatirlari().then(function (sat) {
        if (!sat) { riskSozu = null; return; }
        var gor = {}, say_ = {};
        sat.forEach(function (o) {
          if (!((o.risk_etiketleri && o.risk_etiketleri.length) || o.risk)) return;
          var k = o.firma + '|' + o.dosya_no, hk = k + '|' + (o.hastane_no != null ? 'n' + o.hastane_no : 'a' + (o.hastane || ''));
          if (!gor[hk]) { gor[hk] = 1; say_[k] = (say_[k] || 0) + 1; }
        });
        riskSay = say_;
        [].forEach.call(document.querySelectorAll('.ds .ds-risk'), function (e) { if (e.riskCiz) e.riskCiz(); });
      }, function () { riskSozu = null; });
    }

     
    function fiyatKaydi(s) { if (!fiyatVar) return null; if (s.kaynak === 'eski') return eskiFiyat(s); return veri && veri.fiyat ? veri.fiyat[s.id] || null : null; }
    function olcuSec(s, g) { return g && s.bolum && s.bolum[g] ? s.bolum[g] : s.toplam; }
    function tlSec(s, g) { var f = fiyatKaydi(s); if (!f) return null; return g && s.bolum && s.bolum[g] ? (f.bolum || {})[g] || null : f.toplam || null; }
    function halka(ad, v) {
      var NS = 'http://www.w3.org/2000/svg', n = num(v), R = 42, C = 2 * Math.PI * R;
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('aria-hidden', 'true');
      function daire(sinif, dash) {
        var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 50); c.setAttribute('cy', 50); c.setAttribute('r', R); c.setAttribute('class', sinif);
        if (dash != null) { c.setAttribute('stroke-dasharray', dash.toFixed(2) + ' ' + C.toFixed(2)); c.setAttribute('transform', 'rotate(-90 50 50)'); }
        svg.appendChild(c);
      }
      daire('ds-iz', null);
      if (n != null && n > 0) daire('ds-dolgu' + (n >= 100 ? ' tam' : ''), C * (n >= 100 ? 100 : Math.min(n, 97)) / 100);   
      return h('div', { sinif: 'ds-halka' + (n == null ? ' yok' : ''), role: 'img', 'aria-label': ad + ' ' + (n == null ? 'veri yok' : yuzdeYaz(n)) }, [svg, h('strong', { metin: yuzdeYaz(n) })]);
    }
    function yokMetni(neden) { return /^Kayıt eksik/.test(neden || '') ? 'Kayıt eksik' : 'Kayıt yok'; }
    function baslik(s) { return s.kaynak === 'sap' ? (s.ad || '—') : 'Sipariş no ' + (s.no || '—'); }
    function rota(s) {
      if (s.kaynak === 'sap') { var p = String(s.id).split('|'); return '#dmo/mektup/SAP/' + encodeURIComponent(p[1] + '-' + p[2]); }
      return '#dmo/mektup/' + encodeURIComponent(s.firma) + '/' + encodeURIComponent(s.no);
    }
    function kart(s, g, o) {
      o = o || {};
      var sap = s.kaynak === 'sap', ol = olcuSec(s, g) || {}, yz = ol.yuzde || {}, ad = ol.adet || {}, nd = ol.neden || {}, tl = tlSec(s, g), karma = !sap && (s.gruplar || []).length > 1;
      var eski = s.no ? ctx.eski(s.firma, s.no) : null;
      var durum_ = durumHam(s, ol);
      var kabulTam = num(yz.kabul) != null && Number(yz.kabul) >= 100;
      var durumAd = durum_ === 'acik' ? 'Devam eden' : (durum_ === 'tamam' ? (kabulTam ? 'Tamamlandı' : 'Kapalı') : 'Durum bilinmiyor');
      var durumSinif = durum_ === 'tamam' && !kabulTam ? 'kapali' : durum_;
      var ref = tl ? tl.siparis : null;
      var deger = function (k) {
        if (k !== 'siparis' && num(yz[k]) == null) return '—';
        return fiyatVar ? para(tl ? tl[k] : null, k === 'siparis' ? null : ref, o.tam) : adetYaz(ad[k]);
      };
      var ust = [rozet(s.firma), h('strong', { sinif: 'ds-no', metin: baslik(s) }),
        h('span', { sinif: 'ds-durumlar' }, [uyarili(s) ? h('span', { sinif: 'ds-durum uyari', title: 'İptal hakkı uyarısı', 'aria-label': 'İptal hakkı uyarısı' }, [h('span', { sinif: 'ds-uzun', metin: 'İptal hakkı uyarısı' }), h('span', { sinif: 'ds-kisa', metin: 'İptal hakkı' })]) : null, sap ? null : h('span', { sinif: 'ds-durum ' + durumSinif, metin: durumAd })])];
      var gizle = fiyatVar && (o.tlGizle || !!(veri && veri.yenileniyor && s.kaynak !== 'eski'));   
      if (gizle) { tl = null; ref = null; }
      var k = h('article', { sinif: 'ds-kart' + (o.tikli === false ? '' : ' tikli') + (sap ? ' sap' : ''), 'data-sip': s.id }, [
        o.tikli === false ? h('div', { sinif: 'ds-ust' }, ust) : h('a', { sinif: 'ds-ust', href: rota(s) }, ust),
        h('div', { sinif: 'ds-tur' }, [h('span', { metin: [s.tarih && !sap ? tarihTR(s.tarih) : null].concat(ol.urunler || []).filter(Boolean).join(' · ') }), karma ? h('span', { sinif: 'ds-karma', metin: g ? 'Karma sipariş · yalnız ' + GRUP_AD[g] + ' bölümü' : (karisik(s) ? 'Karma sipariş · ürün ayrımı yok' : 'Karma sipariş') }) : null]),
        gizle ? null : h('div', { sinif: 'ds-ana' }, [h('span', { metin: sap ? (fiyatVar ? 'Aylık tutar' : 'Aylık adet') : (fiyatVar ? 'Sipariş tutarı' : 'Sipariş adedi') }), h('strong', { metin: deger('siparis') })]),
        h('div', { sinif: 'ds-halkalar' }, OLCULER.slice(1).map(function (m) {
          var v = num(yz[m[0]]);
          return h('div', { sinif: 'ds-olcu', 'data-olcu': m[0] }, [h('span', { sinif: 'ds-olcu-ad', metin: m[1] }), halka(m[1], v),
            h('span', { sinif: 'ds-olcu-deger', metin: v == null ? yokMetni(nd[m[0]]) : (gizle ? '' : deger(m[0])) })]);
        }))]);
       
      if (!sap) {
        var kaynakD = fiyatVar ? (tl || {}) : ad, acikAd = null, fark = null;
        if (durum_ === 'tamam' && num(yz.kabul) != null && !kabulTam && num(kaynakD.siparis) != null && num(kaynakD.kabul) != null) { acikAd = 'Kabulü eksik'; fark = Number(kaynakD.siparis) - Number(kaynakD.kabul); }
        else if (s.durum === 'acik' && num(yz.teslim) != null && num(yz.kabul) != null && num(kaynakD.teslim) != null && num(kaynakD.kabul) != null) { acikAd = 'Kabul bekleyen'; fark = Number(kaynakD.teslim) - Number(kaynakD.kabul); }
         
        var farkTL = function () { return fark < 1 ? fark.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL' : para(fark, null, o.tam); };
        if (acikAd && fark > 0.004 && !gizle) k.appendChild(h('p', { sinif: 'ds-fark' }, [h('span', { metin: acikAd + ': ' }), h('strong', { metin: fiyatVar ? farkTL() : adetYaz(fark) + ' adet' })]));
      }
      if (!sap && nd.irsaliye && !/^Kayıt eksik:/.test(nd.irsaliye)) k.appendChild(h('p', { sinif: 'ds-not', metin: nd.irsaliye }));
      if (ol.iptal_kalem > 0) k.appendChild(h('p', { sinif: 'ds-iptal-not', metin: 'İptal: ' + sayi(ol.iptal_kalem) + ' kalem' + (fiyatVar && tl && num(tl.iptal) != null ? ' · ' + para(tl.iptal, null, o.tam) : '') }));
      if (!sap && s.no) {
        var riskYer = h('div', { sinif: 'ds-risk' });
        riskYer.riskCiz = function () {
          var n = riskSay ? riskSay[s.firma + '|' + s.no] || 0 : 0, er = (eski && eski.risk) || {};
          var r = [['Son teslimi geçen', er.gecen, 'gecen'], ['Risk etiketli', n, 'etiket'], ['Geçmişe göre riskli', er.riskli, 'riskli'], ['Ek süre başvurusu', er.ek, 'ek']].filter(function (x) { return Number(x[1]) > 0; });
          riskYer.textContent = '';
          if (r.length && karma && g) riskYer.appendChild(h('span', { sinif: 'ds-risk-et', metin: 'Sipariş geneli' }));
          r.forEach(function (x) { riskYer.appendChild(h('button', { type: 'button', sinif: 'ds-risk-dg', 'data-risk': x[2], onclick: function (e) { e.stopPropagation(); ctx.git(rota(s) + '?mh=' + x[2]); } }, [x[0] + ' ', h('strong', { metin: String(x[1]) }), ' hastane'])); });
        };
        riskYer.riskCiz(); k.appendChild(riskYer); riskYukle();
      }
      if (o.eslesme) k.appendChild(h('p', { sinif: 'ds-eslesme', metin: o.eslesme }));
      (s.notlar || []).forEach(function (n) { if (!sap || (o.ortak || []).indexOf(n) < 0) k.appendChild(h('p', { sinif: 'ds-not', metin: n })); });
      if (ol.tutarsiz && !(s.notlar || []).some(function (n) { return /^Kayıt tutarsız/.test(n); })) k.appendChild(h('p', { sinif: 'ds-not', metin: 'Kayıt tutarsız: teslim edilen miktar siparişten fazla' }));
      if (o.tikli !== false) k.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a,button')) return; ctx.git(rota(s)); });
      return k;
    }

     
    function guncelSatiri() {
      var kay = veri ? veri.ozet.kaynak || {} : ctx.eskiKaynak(), bugun = bugunTR(), hepsiBugun = true;
      var parca = ['MY', 'DAY'].map(function (f) {
        var m = /^\d{4}-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}))?/.exec((kay[f] || {}).dokum || '');
        if (!m || String((kay[f] || {}).dokum).slice(0, 10) !== bugun) hepsiBugun = false;
        return f + ' ' + (m ? m[2] + '.' + m[1] + (m[3] ? ' ' + m[3] : '') : 'veri saati yok');
      });
      return h('p', { sinif: 'ds-guncel', role: 'status' }, [veri && veri.ozet.ornek === true ? h('b', { sinif: 'ds-ornek', metin: 'ÖRNEK VERİ' }) : null,
        hepsiBugun ? h('i', { sinif: 'ds-nokta', 'aria-hidden': 'true' }) : null, h('span', { metin: 'Güncelleme: ' + parca.join(' · ') })]);
    }

     
    function xfOku() {
      try { var v = JSON.parse(oku('mm-dmo-ozet-xf') || '{}'); return { durum: v.durum || [], ihale: v.ihale || [], hastane: v.hastane || [] }; } catch (e) { return { durum: [], ihale: [], hastane: [] }; }
    }
    function xfSay(x) { return x.durum.length + x.ihale.length + x.hastane.length; }
    function xfYaz(x) { yaz('mm-dmo-ozet-xf', xfSay(x) ? JSON.stringify(x) : ''); }
    var suzgecSozu = null, suzgec = null, suzNotu = '';
    function suzgecYukle() {
      if (!suzgecSozu) {
        var oku_ = function () { return window.MMVeri.oku('dmo', 'dmo-siparis-suzgec').then(function (r) { var v = r && r.veri; if (!v || !v.siparisler) throw new Error('bicim'); return v; }); };
        var uyar = function (v) { var o = veri && veri.ozet; if (!o) return true; return o.suzgec_imza != null ? v.imza === o.suzgec_imza : surumUyar(o, v); };
        suzgecSozu = oku_().then(function (v) { return uyar(v) ? v : oku_(); }).then(function (v) { if (!uyar(v)) throw new Error('surum'); suzgec = v; return v; });
        suzgecSozu.then(null, function () { suzgecSozu = null; });
      }
      return suzgecSozu;
    }
    function uyarili(s) { var e = s.no ? ctx.eski(s.firma, s.no) : null; return !!(e && e.uyari); }   
     
    function karisik(s) { return (s.gruplar || []).length > 1 && !Object.keys(s.bolum || {}).length; }
     
    function parcalar(s, grup) {
      var gl = (s.gruplar || []).length ? s.gruplar : ['belirsiz'], baslik = function (k) { return k === 'belirsiz' ? 'diger' : k; };
      var uyan = gl.filter(function (k) { return !grup || baslik(k) === grup; });
      if (!uyan.length) return [];
      if (s.kaynak === 'sap') return grup ? uyan.map(function (k) { return { s: s, sec: 'sap', g: k }; }) : [{ s: s, sec: 'sap', g: '' }];
      if (karisik(s)) return [{ s: s, sec: 'karma', g: '' }];
      return uyan.map(function (k) { return { s: s, sec: baslik(k), g: k }; });
    }
     
     
    function durumHam(s, ol) { return s.durum === 'tamam' && ol && ol.tutarsiz ? 'bilinmiyor' : s.durum; }
    function durumKodu(s, g) { var ol = olcuSec(s, g) || {}, d = durumHam(s, ol); if (d !== 'tamam') return d; var k = num((ol.yuzde || {}).kabul); return k != null && k >= 100 ? 'tamam' : 'kapali'; }
    function xfUyar(s, x, g) {
       
      var dl = x.durum.filter(function (d) { return d !== 'uyari'; });
      if (dl.length && dl.indexOf(durumKodu(s, g)) < 0) return false;
      if (x.durum.indexOf('uyari') >= 0 && !uyarili(s)) return false;
      var kayit = suzgec ? suzgec.siparisler[s.id] : null;
      var var_ = function (secili, liste, dizinler) { return !secili.length || !suzgec || (dizinler || []).some(function (i) { return secili.indexOf(liste[i]) >= 0; }); };
      return var_(x.ihale, suzgec && suzgec.ihaleler, kayit && kayit.i) && var_(x.hastane, suzgec && suzgec.hastaneler, kayit && kayit.h);
    }
    function xfAc(bitti) {
      var secim = xfOku();
      G.sheet('Süzgeç', function (g, kapat) {
        var govde = h('div', { sinif: 'dm-xf-sayfa ds-xf' }); g.appendChild(govde);
        function satir(dizi, deger, ad) {
          var kt = h('input', { type: 'checkbox' }); kt.checked = dizi.indexOf(deger) >= 0;
          kt.addEventListener('change', function () { var i = dizi.indexOf(deger); if (kt.checked && i < 0) dizi.push(deger); else if (!kt.checked && i >= 0) dizi.splice(i, 1); });
          return h('label', { sinif: 'dm-xf-sat' }, [kt, h('span', { sinif: 'dm-xf-ad', metin: ad })]);
        }
        function liste(baslikAd, anahtar, degerler) {
          var kutu = h('div', { sinif: 'dm-xf-liste ds-xf-liste' });
          var ara = h('input', { type: 'search', sinif: 'dm-xf-ara', placeholder: baslikAd + ' ara', 'aria-label': baslikAd + ' ara' });
          var sirali = degerler.slice().sort(function (a, b) { return String(a).localeCompare(String(b), 'tr', { numeric: true }); });
          function ciz() {
            var q = MM.aramaNorm(ara.value.trim()), l = sirali.filter(function (v) { return !q || MM.aramaNorm(v).indexOf(q) >= 0; });
            l = l.filter(function (v) { return secim[anahtar].indexOf(v) >= 0; }).concat(l.filter(function (v) { return secim[anahtar].indexOf(v) < 0; }));
            kutu.textContent = '';
            l.slice(0, 60).forEach(function (v) { kutu.appendChild(satir(secim[anahtar], v, v)); });
            if (l.length > 60) kutu.appendChild(h('p', { sinif: 'kucuk soluk', metin: (l.length - 60) + ' değer daha: aramayla daraltın' }));
          }
          ara.addEventListener('input', ciz); ciz();
          return h('details', { sinif: 'ds-xf-bolum', 'data-bolum': anahtar }, [h('summary', { metin: baslikAd + ' (' + degerler.length + ')' }), ara, kutu]);
        }
        govde.appendChild(h('fieldset', { sinif: 'ds-xf-durum' }, [h('legend', { metin: 'Durum' }), satir(secim.durum, 'acik', 'Devam eden'), satir(secim.durum, 'kapali', 'Kapalı'), satir(secim.durum, 'tamam', 'Tamamlandı'), satir(secim.durum, 'uyari', 'İptal hakkı uyarısı')]));
        var yer = h('div', null, [h('p', { sinif: 'kucuk soluk', metin: 'İhale ve hastane listesi yükleniyor' })]); govde.appendChild(yer);
        govde.appendChild(h('div', { sinif: 'dm-xf-alt' }, [
          h('button', { type: 'button', sinif: 'mini-dugme dm-xf-uygula', metin: 'Uygula', onclick: function () { xfYaz(secim); kapat(); bitti(); } }),
          h('button', { type: 'button', sinif: 'mini-dugme dm-xf-temizle', metin: 'Temizle', onclick: function () { xfYaz({ durum: [], ihale: [], hastane: [] }); kapat(); bitti(); } })]));
        suzgecYukle().then(function (v) { yer.textContent = ''; yer.appendChild(liste('İhale', 'ihale', v.ihaleler || [])); yer.appendChild(liste('Hastane', 'hastane', v.hastaneler || [])); },
          function (e) { yer.textContent = ''; yer.appendChild(h('p', { sinif: 'ds-uyari', metin: e && e.message === 'surum' ? YENILENIYOR : 'İhale ve hastane listesi şu an yüklenemedi' })); });
      }).ac();
    }

     
    var irsaliye = null, irsSozu = null;
    function irsNorm(x) { return String(x).replace(/\s+/g, '').toLocaleUpperCase('en'); }
    function irsDizin(V) {
      var d = {}, yk = {};
      function ekle(id, no) { var l = d[id] = d[id] || []; if (no && l.indexOf(String(no)) < 0) l.push(String(no)); }
      V.satirlar.forEach(function (o) {
        var id = o.firma + '|' + o.dosya_no;
        yk[o.firma + '|' + o.siparis_no] = id;
        (o.irsaliye_nolar || []).forEach(function (no) { ekle(id, no); });
      });
      if (V.tb) {
        var belge = {}; (V.tb.belgeler || []).forEach(function (b) { belge[b.id] = b; });
        Object.keys(V.tb.siparis_belge || {}).forEach(function (k) {
          if (!yk[k]) return;
          V.tb.siparis_belge[k].forEach(function (bid) { var b = belge[bid] || {}; (b.irsaliye_no || []).concat(b.eirsaliye_no || []).forEach(function (no) { ekle(yk[k], no); }); });
        });
      }
      Object.keys(d).forEach(function (k) { if (!d[k].length) delete d[k]; });
      return d;
    }
    function irsYukle() {
      if (!irsSozu) {
        irsSozu = (ctx.eskiVeri ? ctx.eskiVeri() : Promise.resolve(null)).then(function (V) { irsaliye = V ? irsDizin(V) : {}; }, function () { irsaliye = {}; });
      }
      return irsSozu;
    }

     
    function segment(ad, secenekler, secili, sec) {
      return h('div', { sinif: 'ds-segment', role: 'group', 'aria-label': ad }, secenekler.map(function (x) {
        return h('button', { type: 'button', sinif: 'ds-cip' + (x[0] === secili ? ' secili' : ''), 'aria-pressed': x[0] === secili ? 'true' : 'false', 'data-sec': x[0], metin: x[1], onclick: function () { if (x[0] !== secili) sec(x[0]); } });
      }));
    }
    function sirala(liste) {
      function kademe(s) {
        var yz = s.toplam.yuzde || {}, ana = yz.teslim != null ? yz.teslim : yz.kabul;
        if (ana != null && Number(ana) >= 100) return 4;
        if (s.durum === 'tamam') return 3;
        var e = s.no ? ctx.eski(s.firma, s.no) : null;
        if (e && e.uyari) return 0;
        var r = (e && e.risk) || {};
        return Number(r.gecen) > 0 || Number(r.etiketli) > 0 || Number(r.riskli) > 0 ? 1 : 2;
      }
      return liste.map(function (p, i) { return { p: p, k: kademe(p.s), i: i }; }).sort(function (a, b) {
        return a.k - b.k || String(b.p.s.tarih || '').localeCompare(String(a.p.s.tarih || '')) || a.i - b.i;
      }).map(function (x) { return x.p; });
    }
    function tekil(parca) { return parca.map(function (p) { return p.s; }).filter(function (s, i, a) { return a.indexOf(s) === i; }); }
    function toplamSeridi(parca, aylik, suzulu) {
      var liste = tekil(parca), n = liste.length, tutar = 0, yokSip = [];
      parca.forEach(function (p) { var t = tlSec(p.s, p.g); if (t && num(t.siparis) != null) tutar += Number(t.siparis); else if (yokSip.indexOf(p.s) < 0) yokSip.push(p.s); });
      var tutarYok = yokSip.length;
      function oran(k) {
        var pay = 0, payda = 0, yok = [];
        parca.forEach(function (x) {
          var ol = olcuSec(x.s, x.g), t = tlSec(x.s, x.g), a = ol.adet || {};
          var p = fiyatVar ? (t ? num(t[k]) : null) : num(a[k]), q = fiyatVar ? (t ? num(t.siparis) : null) : num(a.siparis);
          if (num((ol.yuzde || {})[k]) == null || p == null || q == null) { if (yok.indexOf(x.s) < 0) yok.push(x.s); } else { pay += p; payda += q; }
        });
        return { v: yok.length ? null : yuzdeYuvarla(pay, payda), yok: yok.length };
      }
      var kutu = function (ad, deger, alt, ek) { return h('div', { sinif: 'ds-top' }, [h('span', { metin: ad }), h('strong', { metin: deger }), alt ? h('small', { metin: alt }) : null, ek ? h('small', { sinif: 'ds-karma-say', metin: ek }) : null]); };
      var karmaN = suzulu || aylik ? 0 : liste.filter(function (s) { return parca.filter(function (p) { return p.s === s; }).length > 1; }).length;
      var t = oran('teslim'), k = oran('kabul'), adetNotu = fiyatVar ? '' : 'adet bazında', birim = aylik ? ' ayda kayıt yok' : ' siparişte kayıt yok';
      var serit = h('div', { sinif: 'ds-toplam' + (fiyatVar ? '' : ' uc'), role: 'group', 'aria-label': aylik ? 'Aylık toplam' : 'Seçimin toplamı' }, [
        kutu(aylik ? 'Ay kaydı' : 'Sipariş', String(n), ['MY', 'DAY'].map(function (f) { return f + ' ' + liste.filter(function (s) { return s.firma === f; }).length; }).join(' · '), karmaN ? karmaN + ' karma sipariş iki bölümde' : null),
        fiyatVar ? kutu(aylik ? 'Aylık toplam tutar' : 'Tutar', !n || tutarYok ? '—' : G.kisa(tutar) + ' TL', tutarYok ? tutarYok + (aylik ? ' ayda tutar yok' : ' siparişte tutar yok') : null) : null,
        kutu('Teslim', n ? yuzdeYaz(t.v) : '—', t.yok ? t.yok + birim : adetNotu),
        kutu('Kabul', n ? yuzdeYaz(k.v) : '—', k.yok ? k.yok + birim : adetNotu)]);
      return serit;
    }
    function kartListesi(liste, eslesme, ortak) {
      var kap = h('div', { sinif: 'ds-liste' }), n = 0;
      function ekle() {
        var eski = kap.querySelector('.ds-daha'); if (eski) kap.removeChild(eski);
        liste.slice(n, n + 20).forEach(function (p) { kap.appendChild(kart(p.s, p.g, { eslesme: eslesme ? eslesme[p.s.id] : null, ortak: ortak })); }); n += 20;
        if (n < liste.length) kap.appendChild(h('button', { type: 'button', sinif: 'daha-fazla ds-daha', metin: 'Daha fazla göster (' + (liste.length - n) + ')', onclick: ekle }));
      }
      ekle(); return kap;
    }
    function bolum(anahtar, ad, liste, ortak) {
      return h('section', { sinif: 'ds-bolum', 'data-grup': anahtar }, [
        h('h3', { sinif: 'ds-bolum-ad' }, [h('span', { metin: ad }), h('em', { metin: String(tekil(liste).length) })]),
        (ortak || []).map(function (n) { return h('p', { sinif: 'ds-bolum-not', metin: n }); }),
        kartListesi(liste, null, ortak)].reduce(function (a, x) { return a.concat(x); }, []));
    }
    function bolumlu(liste) {
      var kap = h('div', null);
      if (!liste.length) { kap.appendChild(G.bos({ baslik: 'Bu seçimde sipariş yok' })); return kap; }
      var sap = liste.filter(function (p) { return p.sec === 'sap'; });
      [['eldiven', GRUP_AD.eldiven], ['gazli', GRUP_AD.gazli], ['diger', GRUP_AD.diger], ['karma', 'Karma siparişler (ürün ayrımı yok)']].forEach(function (b) {
        var l = liste.filter(function (p) { return p.sec === b[0]; });
        if (l.length) kap.appendChild(bolum(b[0], b[1], sirala(l)));
      });
      if (sap.length) {
        var notlar = (sap[0].s.notlar || []).filter(function (n) { return sap.every(function (p) { return (p.s.notlar || []).indexOf(n) >= 0; }); });
        kap.appendChild(bolum('sap', 'Aylık toplam (DMO sipariş no yok)', sap.slice().sort(function (a, b) { return String(b.s.tarih || '').localeCompare(String(a.s.tarih || '')) || String(a.s.firma).localeCompare(String(b.s.firma)); }), notlar));
      }
      return kap;
    }

    function ozet(kap) {
      var yer = h('div', { sinif: 'ds' }); kap.appendChild(yer);
      function ciz() {
        if (!yer.isConnected) return;
        yer.textContent = '';
        var tum;
        if (veri) tum = veri.ozet.siparisler;
        else {
          tum = ctx.eskiMektuplar().map(eskidenSiparis);
        }
        yer.appendChild(guncelSatiri());
        if (veri && veri.yenileniyor) yer.appendChild(yenileniyorKutusu(ciz));
        if (suzNotu) { yer.appendChild(h('p', { sinif: 'ds-uyari', role: 'status', metin: suzNotu })); suzNotu = ''; }
        if (!veri) {
          yer.appendChild(h('p', { sinif: 'ds-uyari', role: 'status', metin: 'Eski siparişler şu an yüklenemedi' }));
        }
        var firma = firmaSecimi(), grup = grupSecimi();
        var yillar = [], tarihsiz = false;
        tum.forEach(function (s) { if (s.yil == null) tarihsiz = true; else if (yillar.indexOf(s.yil) < 0) yillar.push(s.yil); });
        yillar.sort(function (a, b) { return b - a; });
        var secenek = yillar.map(function (y) { return [String(y), String(y)]; }); if (tarihsiz) secenek.push(['yok', 'Tarihsiz']);
        var yil = oku('mm-dmo-ozet-yil');
        if (!secenek.some(function (x) { return x[0] === yil; })) yil = yillar.indexOf(bugunYil()) >= 0 ? String(bugunYil()) : (secenek[0] || [''])[0];
        var diger = tum.some(function (s) { return (s.gruplar || []).indexOf('diger') >= 0 || (s.gruplar || []).indexOf('belirsiz') >= 0; });
        var urunSec = [['', 'Hepsi'], ['eldiven', 'Eldiven'], ['gazli', 'Gazlı bez']]; if (diger || grup === 'diger') urunSec.push(['diger', 'Diğer']);
        var sonuc = h('div', null);
        var xfN = xfSay(xfOku());
        var xfDg = h('button', { type: 'button', sinif: 'ds-suzgec-dg' + (xfN ? ' etkin' : ''), 'aria-haspopup': 'dialog', metin: 'Süzgeç' + (xfN ? ' · ' + xfN : ''), onclick: function () { xfAc(ciz); } });
        var girdi = h('input', { type: 'search', sinif: 'eld-arama ds-ara', placeholder: 'Sipariş no', 'aria-label': 'Sipariş no, YK no veya irsaliye no ara', autocomplete: 'off', enterkeyhint: 'search' });
        girdi.value = SORGU;
        var yilSec = secenek.length ? segment('Yıl', secenek, yil, function (v) { yaz('mm-dmo-ozet-yil', v); ciz(); }) : null;
        if (yilSec) yilSec.classList.add('ds-yil');
        yer.appendChild(h('div', { sinif: 'ds-suzgec' }, [h('div', { sinif: 'ds-ara-sat' }, [girdi, veri ? xfDg : null, yilSec]), h('div', { sinif: 'ds-suzgec-sat' }, [
          segment('Şirket', [['', 'Hepsi'], ['MY', 'MY'], ['DAY', 'DAY']], firma, function (v) { yaz('mm-dmo-ozet-suz', v); ctx.suzDegisti(); }),
          segment('Ürün', urunSec, grup, function (v) { yaz('mm-dmo-grup', v); ctx.suzDegisti(); })])]));
        yer.appendChild(sonuc);
        function sonucCiz() {
          sonuc.textContent = '';
          var q = girdi.value.trim(); SORGU = q;
          yer.classList.toggle('ds-ariyor', !!q);
          if (q) { aramaSonucu(q); return; }
          var xf = xfOku();
          if ((xf.ihale.length || xf.hastane.length) && !suzgec) {
            sonuc.appendChild(G.iskelet('kart', 2));
            suzgecYukle().then(function () { if (sonuc.isConnected) sonucCiz(); }, function (e) { xf.ihale = []; xf.hastane = []; xfYaz(xf); suzNotu = e && e.message === 'surum' ? YENILENIYOR : 'İhale ve hastane listesi şu an yüklenemedi'; if (sonuc.isConnected) ciz(); });
            return;
          }
          var liste = [];
          tum.forEach(function (s) {
            if (veri && (yil === 'yok' ? s.yil != null : String(s.yil) !== yil)) return;
            if (firma && s.firma !== firma) return;
            parcalar(s, grup).forEach(function (p) { if (!veri || xfUyar(s, xf, p.g)) liste.push(p); });
          });
          if (!veri || yil === String(bugunYil())) { var serit = ctx.serit(firma, grup); if (serit) sonuc.appendChild(serit); }
           
          var toplanacak = function (l) { return grup ? l.filter(function (p) { return p.sec !== 'karma'; }) : l; };
          var yalnizSip = liste.filter(function (p) { return p.sec !== 'sap'; }), aylikMi = !yalnizSip.length && !!liste.length;
          if (!(fiyatVar && veri && veri.yenileniyor)) sonuc.appendChild(toplamSeridi(toplanacak(aylikMi ? liste : yalnizSip), aylikMi, !!grup));
          if (grup && liste.some(function (p) { return p.sec === 'karma'; })) sonuc.appendChild(h('p', { sinif: 'ds-bolum-not', metin: 'Ürün ayrımı olmayan karma siparişler toplama girmez' }));
          sonuc.appendChild(bolumlu(liste));
        }
        function aramaSonucu(q) {
          if (MM.ykTani && MM.ykTani(q)) {
            sonuc.appendChild(h('div', { sinif: 'ds-yk' }, [h('button', { type: 'button', sinif: 'dugme', metin: 'YK ekranında aç: ' + q.toLocaleUpperCase('en'), onclick: function () { if (MM.ykAc) MM.ykAc(q); } })]));
            return;
          }
          var r = q.replace(/\s+/g, ''), l = /^\d+$/.test(r) ? tum.filter(function (s) { return s.no && s.no.indexOf(r) >= 0; }) : [];
          var eslesme = {}, ara = irsNorm(r), bekliyor = false;
          if (ara.length >= 4) {
            if (!irsaliye) { bekliyor = true; irsYukle().then(function () { if (sonuc.isConnected && girdi.value.trim() === q) sonucCiz(); }); }
            else tum.forEach(function (s) {
              if (l.indexOf(s) >= 0) return;
              var bul_ = (irsaliye[s.id] || []).filter(function (no) { return irsNorm(no).indexOf(ara) >= 0; });
              if (bul_.length) { eslesme[s.id] = 'İrsaliye no ' + bul_.slice(0, 3).join(', ') + (bul_.length > 3 ? ' (+' + (bul_.length - 3) + ')' : '') + ' ile eşleşti'; l.push(s); }
            });
          }
          l.sort(function (a, b) { return (b.no === r ? 1 : 0) - (a.no === r ? 1 : 0) || String(b.tarih || '').localeCompare(String(a.tarih || '')); });
          sonuc.appendChild(h('p', { sinif: 'ds-arama-bilgi', role: 'status', metin: l.length ? 'Bütün yıllarda ' + l.length + ' sipariş' : (bekliyor ? 'İrsaliye numaralarında aranıyor' : 'Sipariş no, YK no ya da irsaliye no yazın. İrsaliye numarası her siparişte kayıtlı değil.') }));
          if (l.length) sonuc.appendChild(kartListesi(l.map(function (s) { return { s: s, g: '' }; }), eslesme));
        }
        girdi.addEventListener('input', sonucCiz);
        girdi.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          var q = girdi.value.trim(), r = q.replace(/\s+/g, '');
          if (MM.ykTani && MM.ykTani(q)) { if (MM.ykAc) MM.ykAc(q); return; }
          var tam = tum.filter(function (s) { return s.no === r; });
          if (tam.length === 1) ctx.git(rota(tam[0]));
        });
        sonucCiz();
      }
      if (veri || hata) ciz();
      else { yer.appendChild(G.iskelet('kart', 3)); yukle().then(ciz); }
    }

     
    function bul(firma, no) {
      if (!veri) return null;
      var id = firma === 'SAP' ? 'SAP|' + String(no).replace('-', '|') : firma + '|' + no;
      return veri.ozet.siparisler.filter(function (s) { return s.id === id; })[0] || null;
    }
    function bosToplam() { var o = { n: 0, adet: {}, tl: {} }; OLCULER.forEach(function (m) { o.adet[m[0]] = 0; o.tl[m[0]] = 0; }); return o; }
    function satirEkle(t, x) {
      t.n++;
      OLCULER.forEach(function (m, i) {
        var a = x.r[x.A[m[0]]];
        t.adet[m[0]] = a == null || t.adet[m[0]] == null ? null : t.adet[m[0]] + a;
        var p = x.p ? x.p[i] : null;
        t.tl[m[0]] = p == null || t.tl[m[0]] == null ? null : t.tl[m[0]] + p;
      });
    }
    function hucreler(t) {
      return OLCULER.map(function (m) {
        return h('span', { sinif: 'ds-h', 'data-olcu': m[0] }, [h('small', { sinif: 'ds-h-ad', metin: m[1] }), h('b', { metin: adetYaz(t.adet[m[0]]) }),
          fiyatVar ? h('small', { sinif: 'ds-h-tl', metin: para(t.tl[m[0]], m[0] === 'siparis' ? null : t.tl.siparis, true) }) : null]);
      });
    }
    function eksikMi(t) { return t.adet.teslim == null || t.adet.teslim < t.adet.siparis; }
    function sirayaDiz(liste) { return liste.sort(function (a, b) { return (b.t.adet.siparis || 0) - (a.t.adet.siparis || 0); }); }
    function grupla(satirlar, anahtar) {
      var m = {}, sira = [];
      satirlar.forEach(function (x) {
        var k = x.r[x.A[anahtar]], o = m[k]; if (!o) { o = m[k] = { k: k, t: bosToplam(), satirlar: [] }; sira.push(o); }
        satirEkle(o.t, x); o.satirlar.push(x);
      });
      return sirayaDiz(sira);
    }
    var DURUM_AD = { a: 'Devam eden', k: 'Kapalı', i: 'İptal' };
     
    function eskiBul(V, s, x, u) {
      if (!V.idx) {
        V.idx = {};
        V.satirlar.forEach(function (o) { var k = o.firma + '|' + o.dosya_no + '|' + o.siparis_no; (V.idx[k] = V.idx[k] || []).push(o); });
      }
      var A = x.A, l = V.idx[s.firma + '|' + s.no + '|' + x.r[A.yk]] || [], parti = x.r[A.parti];
      return l.filter(function (o) {
        if (parti != null && o.parti_no != null && String(o.parti_no) !== String(parti)) return false;
        return !u.barkod || !o.urun_barkod || String(o.urun_barkod) === String(u.barkod);
      });
    }
    function eskiEkle(kap, s, x, u) {
      if (!ctx.eskiVeri || !s.no || x.r[x.A.yk] == null) return;
      var yer = h('div', null); kap.appendChild(yer);
      ctx.eskiVeri().then(function (V) { if (V) eskiBul(V, s, x, u).forEach(function (o) { yer.appendChild(ctx.eskiEk(o, V)); }); });
    }
    function kalemSatiri(x, P, urunlu, s) {
      var r = x.r, A = x.A, u = P.d.urunler[r[A.u]] || {}, hs = P.d.hastaneler[r[A.h]] || {};
      var bilgi = [['YK no', r[A.yk]], ['Parti', r[A.parti]], ['Son teslim', r[A.son_teslim] ? tarihTR(r[A.son_teslim]) : null], ['İrsaliye tarihi', r[A.irsaliye_tarihi] ? tarihTR(r[A.irsaliye_tarihi]) : null],
        ['Teslim tarihi', r[A.teslim_tarihi] ? tarihTR(r[A.teslim_tarihi]) : null], ['Muayene', r[A.muayene]], ['IKN', r[A.ikn]], ['Durum', DURUM_AD[r[A.durum]]]];
       
      var tut = P.tl && x.p ? x.p[P.tl.alanlar.indexOf('siparis')] : null, adet = Number(r[A.siparis]);
      if (tut != null && adet > 0) bilgi.push(['Birim fiyat', (tut / adet).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ' TL']);
      if (x.of) bilgi.push(['Fatura', [x.of[0], x.of[1] ? tarihTR(x.of[1]) : null, x.oft != null ? Number(x.oft).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL (KDV hariç)' : null, 'SAP öncesi, devir bakiyesinden'].filter(Boolean).join(' · ')]);
      var t = bosToplam(); satirEkle(t, x);
      var kalem = h('div', { sinif: 'ds-kalem' }, [
        h('div', { sinif: 'ds-satir alt' }, [h('span', { sinif: 'ds-h-ana' }, [h('b', { metin: urunlu ? (u.ad || '—') : (hs.ad || '—') }), h('small', { metin: urunlu ? (u.barkod ? 'Barkod ' + u.barkod : '') : (hs.il || '') })])].concat(hucreler(t))),
        h('p', { sinif: 'ds-kalem-bilgi' }, bilgi.filter(function (b) { return b[1] != null && b[1] !== '' && b[0] !== 'Parti'; }).map(function (b) { return h('span', null, [h('span', { metin: b[0] }), ' ', h('strong', { metin: String(b[1]) })]); }))]);
      if (s) eskiEkle(kalem, s, x, u);
      return kalem;
    }
    function katli(anahtar, ust, icKur) {
      var ic = h('div', { sinif: 'ds-ic' }), det = h('details', { sinif: 'ds-grup' }, [h('summary', { sinif: 'ds-satir' }, ust), ic]), kuruldu = false;
      function kur() { if (!det.open) { delete durum.acik[anahtar]; return; } durum.acik[anahtar] = 1; if (!kuruldu) { kuruldu = true; icKur(ic); } }
      det.addEventListener('toggle', kur);
      if (durum.acik[anahtar]) { det.open = true; kur(); }
      return det;
    }
    function parcali(kap, liste, kur, ilk) {
      var n = 0;
      function ekle(adim) {
        var d = kap.querySelector(':scope > .ds-daha'); if (d) kap.removeChild(d);
        liste.slice(n, n + adim).forEach(function (x) { kap.appendChild(kur(x)); }); n += adim;
        if (n < liste.length) kap.appendChild(h('button', { type: 'button', sinif: 'daha-fazla ds-daha', metin: 'Daha fazla göster (' + (liste.length - n) + ')', onclick: function () { ekle(100); } }));
      }
      ekle(ilk || 30);
    }
    function tabloBasi(ad) { return h('div', { sinif: 'ds-satir ds-bas', 'aria-hidden': 'true' }, [h('span', { sinif: 'ds-h-ana', metin: ad })].concat(OLCULER.map(function (m) { return h('span', { sinif: 'ds-h', metin: m[1] }); }))); }

    function tabloKur(kap, s, P) {
      var A = {}; P.d.alanlar.forEach(function (a, i) { A[a] = i; });
       
      var of = P.d.sap_oncesi_fatura || {}, oft = (P.tl && P.tl.sap_oncesi_fatura) || {};
      var hepsi = P.d.satirlar.map(function (r, i) { return { r: r, A: A, p: P.tl ? P.tl.satirlar[i] : null, of: of[i], oft: oft[i] }; });
      var karma = (s.gruplar || []).length > 1;
      var yer = h('div', { sinif: 'ds-tablo' }), ust = h('div', { sinif: 'ds-tablo-ust' }), govde = h('div', null);
      kap.appendChild(yer); yer.appendChild(ust);
      if (P.tlDurum === 'yenileniyor') yer.appendChild(h('p', { sinif: 'ds-uyari', role: 'status', metin: YENILENIYOR }));
      else if (P.tlDurum === 'yok') yer.appendChild(h('p', { sinif: 'ds-uyari', role: 'status', metin: 'Tutarlar şu an yüklenemedi' }));
      yer.appendChild(govde);
      function ciz() {
        ust.textContent = ''; govde.textContent = '';
        ust.appendChild(segment('Görünüm', [['urun', 'Ürünler'], ['hastane', 'Hastaneler']], durum.gorunum, function (v) { durum.gorunum = v; durum.acik = {}; ciz(); }));
        if (karma) ust.appendChild(segment('Ürün grubu', [['', 'Hepsi']].concat(['eldiven', 'gazli', 'diger'].filter(function (g) { return s.gruplar.indexOf(g) >= 0 || (g === 'diger' && s.gruplar.indexOf('belirsiz') >= 0); }).map(function (g) { return [g, GRUP_AD[g]]; })), durum.grup, function (v) { durum.grup = v; durum.acik = {}; ciz(); }));
         
        var grupOf = function (x) { var k = (A.grup != null && x.r[A.grup]) || (P.d.urunler[x.r[A.u]] || {}).grup || 'belirsiz'; return k === 'belirsiz' ? 'diger' : k; };
        var sec = hepsi.filter(function (x) { return !durum.grup || grupOf(x) === durum.grup; });
        var gecerli = sec.filter(function (x) { return x.r[A.durum] !== 'i'; }), iptal = sec.filter(function (x) { return x.r[A.durum] === 'i'; });
        var toplam = bosToplam(); gecerli.forEach(function (x) { satirEkle(toplam, x); });
        var liste = h('div', { sinif: 'ds-satirlar' });
        if (durum.gorunum === 'urun') {
          var ul = grupla(gecerli, 'u');
          govde.appendChild(tabloBasi('Ürün (' + ul.length + ')')); govde.appendChild(liste);
          parcali(liste, ul, function (o) {
            var u = P.d.urunler[o.k] || {};
            return katli('u' + o.k, [h('span', { sinif: 'ds-h-ana' }, [h('b', { metin: u.ad || '—' }), h('small', { metin: u.barkod ? 'Barkod ' + u.barkod : 'Barkod yok' })])].concat(hucreler(o.t)), function (ic) {
              var hl = grupla(o.satirlar, 'h');
              parcali(ic, hl, function (x) {
                var hs = P.d.hastaneler[x.k] || {};
                return h('div', { sinif: 'ds-satir alt' }, [h('span', { sinif: 'ds-h-ana' }, [h('b', { metin: hs.ad || '—' }), h('small', { metin: hs.il || '' })])].concat(hucreler(x.t)));
              });
            });
          });
        } else {
          var hl = grupla(gecerli, 'h');
          var ara = h('input', { type: 'search', sinif: 'eld-arama ds-hs-ara', placeholder: 'Hastane veya il ara', 'aria-label': 'Hastane veya il ara' }); ara.value = durum.ara;
          var eksikDg = h('button', { type: 'button', sinif: 'ds-cip' + (durum.eksik ? ' secili' : ''), 'aria-pressed': durum.eksik ? 'true' : 'false', metin: 'Eksik olanlar' });
          govde.appendChild(h('div', { sinif: 'ds-hs-suz' }, [ara, eksikDg]));
          var basYer = h('div', null); govde.appendChild(basYer); govde.appendChild(liste);
          var hsCiz = function () {
            durum.ara = ara.value; var q = MM.aramaNorm ? MM.aramaNorm(ara.value.trim()) : ara.value.trim().toLowerCase();
            var suz = hl.filter(function (o) {
              if (durum.eksik && !eksikMi(o.t)) return false;
              if (!q) return true; var hs = P.d.hastaneler[o.k] || {}, m = (hs.ad || '') + ' ' + (hs.il || '');
              return (MM.aramaNorm ? MM.aramaNorm(m) : m.toLowerCase()).indexOf(q) >= 0;
            });
            basYer.textContent = ''; liste.textContent = '';
            basYer.appendChild(tabloBasi('Hastane (' + suz.length + (suz.length === hl.length ? '' : ' / ' + hl.length) + ')'));
            if (!suz.length) { liste.appendChild(h('p', { sinif: 'ds-bos', metin: 'Eşleşen hastane yok' })); return; }
            parcali(liste, suz, function (o) {
              var hs = P.d.hastaneler[o.k] || {};
              return katli('h' + o.k, [h('span', { sinif: 'ds-h-ana' }, [h('b', { metin: hs.ad || '—' }), h('small', { metin: hs.il || '' })])].concat(hucreler(o.t)), function (ic) {
                parcali(ic, o.satirlar, function (x) { return kalemSatiri(x, P, true, s); });
              });
            });
          };
          ara.addEventListener('input', hsCiz);
          eksikDg.addEventListener('click', function () { durum.eksik = !durum.eksik; eksikDg.classList.toggle('secili', durum.eksik); eksikDg.setAttribute('aria-pressed', String(durum.eksik)); hsCiz(); });
          hsCiz();
        }
        govde.appendChild(h('div', { sinif: 'ds-satir ds-dip' }, [h('span', { sinif: 'ds-h-ana' }, [h('b', { metin: 'Toplam' }), h('small', { metin: sayi(gecerli.length) + ' kalem, iptal hariç' })])].concat(hucreler(toplam))));
        if (iptal.length) {
          var it = bosToplam(); iptal.forEach(function (x) { satirEkle(it, x); });
          govde.appendChild(katli('iptal', [h('span', { sinif: 'ds-h-ana' }, [h('b', { metin: 'İptal edilen kalemler (' + sayi(iptal.length) + ')' }), h('small', { metin: 'toplama girmez' })])].concat(hucreler(it)), function (ic) {
            parcali(ic, iptal, function (x) { return kalemSatiri(x, P, true, s); });
          }));
          govde.lastChild.classList.add('ds-iptaller');
        }
      }
      ciz();
    }

     
    function ayrinti(kap, firma, no, altKur) {
      var yer = h('div', { sinif: 'ds ds-ayrinti' }); kap.appendChild(yer);
      yer.appendChild(h('div', { sinif: 'ds-geri' }, [h('a', { href: '#dmo', metin: '← Siparişler' })]));
      function ciz() {
        if (!yer.isConnected) return;
        var s = bul(firma, no);
        if (!s) { kap.removeChild(yer); altKur(null); return; }
        while (yer.childNodes.length > 1) yer.removeChild(yer.lastChild);
        if (durum.id !== s.id) { durum = { gorunum: 'urun', grup: '', ara: '', eksik: false, id: s.id, acik: {} }; }
        yer.appendChild(guncelSatiri());
        if (veri.yenileniyor) yer.appendChild(yenileniyorKutusu(ciz));
        var ustKart = kart(s, '', { tikli: false, tam: true });
        yer.appendChild(ustKart);
        var tlKaldir = function () { var yeni = kart(s, '', { tikli: false, tam: true, tlGizle: true }); yer.replaceChild(yeni, ustKart); ustKart = yeni; };
        var nd = s.toplam.neden || {}, notlar = [];
        OLCULER.slice(1).forEach(function (m) { if (nd[m[0]]) notlar.push(m[1] + ' · ' + nd[m[0]]); });
        if (notlar.length) yer.appendChild(h('ul', { sinif: 'ds-nedenler' }, notlar.map(function (n) { return h('li', { metin: n }); })));
        var t = num((s.toplam.yuzde || {}).teslim);
        if (t != null && t < 25 && s.kaynak !== 'sap' && s.durum === 'acik') yer.appendChild(h('p', { sinif: 'ds-uyari', metin: 'Temlik için %25 teslim gerekli' }));
        var tablo = h('div', null, [G.iskelet('satir', 6)]), alt = h('div', { sinif: 'ds-alt' });
        yer.appendChild(tablo); yer.appendChild(alt);
        if (s.kaynak !== 'sap') altKur(alt);
        detayYukle(s).then(function (P) {
          if (!tablo.isConnected) return; tablo.textContent = '';
          if (P.tlDurum === 'yenileniyor') tlKaldir();
          tabloKur(tablo, s, P);
        }, function (e) {
          if (!tablo.isConnected) return; tablo.textContent = '';
          if (e && e.message === 'surum') { tlKaldir(); tablo.appendChild(yenileniyorKutusu(ciz)); return; }
          tablo.appendChild(G.bos({ tur: 'hata', baslik: 'Sipariş ayrıntısı şu an yüklenemedi', eylem: { ad: 'Yeniden dene', fn: ciz } }));
        });
      }
      if (veri || hata) ciz();
      else { var bek = G.iskelet('kart', 2); yer.appendChild(bek); yukle().then(ciz); }
    }

    return { ozet: ozet, ayrinti: ayrinti };
  };
})();
