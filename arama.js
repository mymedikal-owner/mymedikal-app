





(function () {
  'use strict';
  var MM = window.MM = window.MM || {};
   
  var AD_KELIME = ['hastanesi', 'üniversitesi', 'başkanlığı', 'müdürlüğü', 'merkezi', 'fakültesi', 'belediyesi', 'araştırma', 'eğitim', 'devlet', 'sağlık', 'şehir', 'bölge', 'cerrahi', 'çocuk', 'kadın', 'doğum', 'hastane'];
   
  var AD_DURUM = { acik: 'Açık', kapali: 'Kapalı', tamam: 'Tamamlandı', bekliyor: 'Bekliyor', iptal: 'İptal', gecikmis: 'Gecikmiş', bilinmiyor: 'Durum bilinmiyor' };
  MM.okunurAlt = function (s) {
    var parca = String(s == null ? '' : s).split(' · ').map(function (p) {
      p = p.trim();
      p = p.replace(/(\d{4})-(\d{2})-(\d{2})(?:[T ][\d:.]+Z?)?/g, '$3.$2.$1');
      return AD_DURUM[p.toLowerCase()] || p;
    }).filter(Boolean);
    var tarihli = parca.filter(function (p) { return !/^\d{2}\.\d{2}\.\d{4}$/.test(p); }).join(' | ');
    return parca.filter(function (p, i, a) {
      if (a.indexOf(p) !== i) return false;                                            
      return !(/^\d{2}\.\d{2}\.\d{4}$/.test(p) && tarihli.indexOf(p) >= 0);          
    }).join(' · ');
  };
   
  MM.kayitAlt = function (k) {
    var b = String(k.b || ''), d = String(k.d || '');
    if (k.r === '#dmo' && k.t === 'siparis') { b = b.replace(/\s·\s*(?:s|so|son|son\s[^·\d]*|son teslim\s[\d-]{0,9})?\s*…$/, ''); if (d) d = T('Sipariş') + ' ' + d; }
    return MM.okunurAlt(b + (d ? (b ? ' · ' : '') + d : ''));
  };
  MM.adTam = function (s) {
    s = String(s == null ? '' : s);
    

    if (ADLAR[s]) return s;   
    var yaz = function (o) { ADLAR[o] = 1; return o; };
    var kesik = /…$/.test(s);   
    if (!kesik && s.length !== 35) return s;
    var taban = kesik ? s.slice(0, -1) : s;
    if (/\s$/.test(taban)) return s;
    var p = taban.replace(/\s+$/, '').split(/\s+/);
    if (p.length < 2) return s;
    if (kesik && AD_KELIME.indexOf(p[p.length - 1].toLocaleLowerCase('tr')) >= 0) return yaz(p.join(' ') + '…');   
    p.pop();   
    return yaz(p.join(' ') + '…');
  };
  var ADLAR = {};

  MM.aramaNorm = function (s) {
    return String(s == null ? '' : s).toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
  };
  var norm = MM.aramaNorm;

   
  var ALANLAR = {
    dmo: 'Hastane, sipariş ara…',
    nakliye: 'Nakliye, firma ara…',
    finans: 'Banka, tür, tarih, tutar ara…',
    muhasebe: 'Fatura no, müşteri, belge ara…',
    makineler: 'Hat, tezgâh no, reçete, ürün ara…',
    kalite: 'Belge adı, konu ara…',
    isg: 'Belge adı, konu ara…',
    takvim: 'Belge adı, konu ara…',
    yonetim: 'Bu sayfadaki kayıtlarda ara…',
    stok: 'Ürün, depo, parti ara…',
    sikayet: 'Hastane, ürün, şikâyet türü ara…'
  };
  var ETIKET = { dmo: 'Hastane, ürün, SMT, dosya no, sipariş no, irsaliye / nakliye no ara', nakliye: 'Nakliye no, irsaliye, firma, hastane, plaka ara…' };    
  var KART = '.mh-satir, .mk-serit-satir, .mk-oee-satir, .eld-odeme-satir, .eld-uyari-satir';

   
  MM.aramaKutusu = function (kap, o) {
    var gr = MM.gr, h = gr.h; o = o || {};
    var inp = h('input', { type: 'search', sinif: 'eld-arama ara-girdi', placeholder: o.alanlar || 'Bu sayfada ara…', 'aria-label': 'Bu sayfada ara', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
    var sayi = h('span', { sinif: 'ara-sayi soluk kucuk', 'aria-live': 'polite' });
    var temizle = h('button', { type: 'button', sinif: 'ara-temizle', 'aria-label': 'Aramayı temizle', title: 'Temizle', hidden: true }, [gr.ikon('kapat', 16)]);
     
    var tumu = h('button', { type: 'button', sinif: 'ara-tumu', title: 'Bu bölümün bütün sekmelerinde ara (Ctrl/⌘ Shift K: tüm uygulama)', onclick: function () { if (MM.herYerdeAra && MM.herYerdeAra.ac) MM.herYerdeAra.ac(inp.value, modulId()); else MM.araAc && MM.araAc(); } }, ['Tümünde ara']);
    var kutu = h('div', { sinif: 'ara-kutu', role: 'search' }, [h('div', { sinif: 'ara-alan' }, [inp, temizle]), sayi, tumu]);
    var q = '';
    function uygula(zorla) {
      var n = norm(inp.value).trim().replace(/\s+/g, ' ');
      if (n === q && !zorla) { guncelle(); return; }
      q = n; guncelle();
    }
    function guncelle() {
      var r = o.uygula ? o.uygula(q) : null;
      temizle.hidden = !inp.value;
      var m = r ? (q ? r[0] + (r[1] == null ? '' : ' / ' + r[1]) + ' kayıt' : '') : '';
      if (sayi.textContent !== m) sayi.textContent = m;
      kutu.classList.toggle('sonuc-yok', !!(q && r && r[0] === 0));
    }
    inp.addEventListener('input', function () { uygula(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Escape' && inp.value) { e.stopPropagation(); inp.value = ''; uygula(); } });
    temizle.addEventListener('click', function () { inp.value = ''; uygula(); inp.focus(); });
    (o.yer || function (k) { k.insertBefore(kutu, k.firstChild); })(kap, kutu);
    return {
      kutu: kutu, girdi: inp, uygula: uygula,
      odak: function () { try { kutu.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { } inp.focus(); inp.select && inp.select(); },
      sorgu: function () { return q; },
      sifirla: function () { inp.value = ''; q = ''; guncelle(); }
    };
  };

   
  var icerik = null, kutu = null, rota = '', obsBekle = false, sonHash = null;
  function rotaAnahtar() { return (location.hash || '#ana').split('?')[0]; }
  function modulId() { return (rotaAnahtar().slice(1).split('/')[0]) || 'ana'; }

   
  function sayfaUygula(q, alan) {
    var e = 0, t = 0, sz = function (k) { return !alan || k.closest(alan) ? q : ''; };
    Array.prototype.forEach.call(icerik.querySelectorAll('[data-arakap]'), function (k) {
      if (!k.ara || (k.parentNode && k.parentNode.closest && k.parentNode.closest('.ara-kutu'))) return;
      var r = k.ara(sz(k)); e += r[0]; t += r[1];
    });
    Array.prototype.forEach.call(icerik.querySelectorAll(KART), function (k) {
      if (k.closest('[data-arakap]')) return;
      if (k.__an == null || k.__at !== k.textContent) { k.__at = k.textContent; k.__an = norm(k.textContent); }
      var s = sz(k), ok = !s || k.__an.indexOf(s) >= 0; k.classList.toggle('ara-gizli', !ok); t++; if (ok) e++;
    });
    return [e, t];
  }
  function aranabilirVar() { return !!icerik.querySelector('[data-arakap], ' + KART); }
  function kendiKutu() { return icerik.querySelector('input.eld-arama:not(.ara-girdi)'); }

  


  var TEK = { siparis: 1, nakliye: 1, 'dmo-nakliyat': 1 }, MODUL_ARA = 'input.arac-arama, input.s41-ara, input.sp-deg-ara, input.sv-ara';
  var tikZaman = 0, bekleyenAra = null;
  function tekMi() { return !!(TEK[modulId()] && MM.gorunumYeni && MM.gorunumYeni() && window.matchMedia && window.matchMedia('(max-width: 700px)').matches); }
  function modulGirdi() { return Array.prototype.slice.call(icerik.querySelectorAll(MODUL_ARA)); }
  function sade(s) { return norm(s).trim().replace(/\s+/g, ' '); }
  function modulYaz(ham) {
    var temiz = String(ham).replace(/\s+/g, ' ').trim(), h = norm(temiz);   
    for (var i = 0; i < 4; i++) {   
      var g = modulGirdi().filter(function (x) { return norm(x.value) !== h; })[0]; if (!g) return;
      g.value = temiz; g.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  

  var devir = null, tasinan = '', yonZaman = 0, oncekiTek = false, sonEn = window.innerWidth;
  MM.tekKartta = function (q, uret) {
    var s = sade(q); if (!s || !icerik || !(tekMi() || s === devir)) return false;
    var v = uret(); v = [].concat(v).map(function (x) { return x == null ? '' : (typeof x === 'object' ? x.textContent || '' : String(x)); }).join(' ');
    return norm(v).indexOf(s) >= 0;
  };
  MM.tekSatir = function (q, satir, kolonlar) { return MM.tekKartta(q, function () { return kolonlar.map(function (c) { return c.ciz ? c.ciz(satir) : satir[c.k]; }); }); };
   
  function modulSay() {
    var l = icerik.querySelector('.sp-deg-liste');
    if (l) {   
      var b = l.querySelector('.sp-sayim'); if (b) return [parseInt(b.textContent.replace(/\D/g, ''), 10) || 0, null];
      var n = l.querySelectorAll('.sp-deg-kart').length; return [l.querySelector('.sp-deg-daha') ? n + '+' : n, null];
    }
    var bar = icerik.querySelector('.s41-bar');
    if (bar && bar.querySelector('input').value.trim()) { var m = bar.querySelectorAll('.s41-satir').length; return [bar.querySelector('p.soluk.kucuk') ? m + '+' : m, null]; }
    var dn = modulId() === 'dmo-nakliyat', ak = Array.prototype.filter.call(icerik.querySelectorAll(dn ? '.veri-tablo [data-arakap]' : '[data-arakap]'), function (k) { return k.ara && !k.closest('.sp-daha, .ara-kutu'); });
    if (dn && !ak.length) return null;
    return [ak.reduce(function (t, k) { return t + k.ara('')[0]; }, 0), null];
  }
  function kutuUygula(q) {
    if (!tekMi()) return sayfaUygula(q);
    if (modulId() === 'dmo-nakliyat') {   
      var sec = icerik.querySelectorAll('.dn-sekme [role=tab]')[1];
      if (sec && sec.getAttribute('aria-selected') !== 'true') { var s = sayfaUygula(q); if (!q) return null; if (s[0]) return s; }
    }
    modulYaz(kutu ? kutu.girdi.value : '');
    if (!modulGirdi().length) { var r = sayfaUygula(q); return r[1] ? r : null; }
    sayfaUygula(q, '.sp-daha');
    return modulSay();
  }
  function modulOlay(olay) { var g = kutu && tekMi() && modulGirdi()[0]; if (g) g.dispatchEvent(olay); }
  function sekmeAd(t) { return (t.firstChild && t.firstChild.textContent) || t.textContent; }
   
  function sekmeTik(e) {
    var t = e.target.closest && e.target.closest('[role=tab]');
    if (!t || !kutu || !kutu.girdi.value || !tekMi()) return;
    var ad = sekmeAd(t), tl = t.closest('[role=tablist]'), liste = tl && tl.getAttribute('aria-label');
    kutu.girdi.value = ''; kutu.uygula(true);
    if (icerik.contains(t)) return;
    e.stopPropagation();
    var y = Array.prototype.filter.call(icerik.querySelectorAll('[role=tab]'), function (x) { var p = x.closest('[role=tablist]'); return sekmeAd(x) === ad && (p && p.getAttribute('aria-label')) === liste; })[0];
    if (y) y.click();
  }

  function calis() {
    obsBekle = false;
    if (!icerik) return;
    var anahtar = rotaAnahtar();
    var tek = tekMi();
    if (sonHash !== location.hash) { sonHash = location.hash; var hd = MM.hedef(modulId()); if (tek && hd) bekleyenAra = kesiksiz(hd.k); hedefBul(); }
    if (anahtar !== rota) { rota = anahtar; devir = null; tasinan = ''; tikZaman = 0; if (kutu) kutu.sifirla(); }
    var adres = new URLSearchParams(location.search), a = adres.get('ara');
    if (tek && a) {   
      bekleyenAra = a; tikZaman = 0; adres.delete('ara'); var kalan = adres.toString();
      try { history.replaceState(history.state, '', location.pathname + (kalan ? '?' + kalan : '') + location.hash); } catch (e) { }
    }
    if (oncekiTek && !tek && kutu && kutu.girdi.value && modulGirdi().some(function (g) { return sade(g.value) === sade(kutu.girdi.value); })) {
      tasinan = kutu.girdi.value; devir = sade(tasinan); kutu.sifirla();   
    }
    if (!tek && tasinan && Date.now() - yonZaman < 1500) {   
      var mg = modulGirdi(); if (mg.length && mg.every(function (g) { return !g.value; })) modulYaz(tasinan);
    }
    var yeniTek = tek && !oncekiTek; oncekiTek = tek;
    if (tek) { tasinan = ''; devir = null; }   
    var gir = tek ? modulGirdi() : [];
    if (gir.length) icerik.setAttribute('data-tek-arama', '1'); else icerik.removeAttribute('data-tek-arama');
    var ayrinti = anahtar.indexOf('#siparis/siparis/') === 0;
    var var_ = (tek && (gir.length || !ayrinti)) || (aranabilirVar() && !kendiKutu());
    if (!var_) { if (kutu && kutu.kutu.parentNode) kutu.kutu.parentNode.removeChild(kutu.kutu); return; }
    if (!kutu) {
      kutu = MM.aramaKutusu(icerik, { alanlar: ALANLAR[modulId()] || 'Bu sayfada ara…', uygula: kutuUygula });
      kutu.girdi.addEventListener('change', function () { modulOlay(new Event('change')); });
      kutu.girdi.addEventListener('keydown', function (e) { if (e.key === 'Enter') modulOlay(new KeyboardEvent('keydown', { key: 'Enter' })); });
    }
    else if (!kutu.kutu.parentNode || kutu.kutu.parentNode !== icerik) icerik.insertBefore(kutu.kutu, icerik.firstChild);
    else if (icerik.firstChild !== kutu.kutu) icerik.insertBefore(kutu.kutu, icerik.firstChild);
    var ipucu = gir.length && gir[0].placeholder.length > 5 ? gir[0].placeholder : (ALANLAR[modulId()] || 'Bu sayfada ara…');
    if (kutu.girdi.getAttribute('placeholder') !== ipucu) kutu.girdi.setAttribute('placeholder', ipucu);
    var etiket = (gir.length && gir[0].placeholder.length > 5 ? gir[0].getAttribute('aria-label') : ETIKET[modulId()]) || 'Bu sayfada ara';    
    if (kutu.girdi.getAttribute('aria-label') !== etiket) kutu.girdi.setAttribute('aria-label', etiket);
    if (tek && bekleyenAra) { kutu.girdi.value = bekleyenAra; bekleyenAra = null; }
    else if (yeniTek && !kutu.girdi.value && gir.some(function (g) { return g.value; })) { kutu.girdi.value = gir.filter(function (g) { return g.value; })[0].value; devir = null; modulOlay(new Event('input', { bubbles: true })); }   
    else if (Date.now() - tikZaman < 800) {   
      var f = gir.filter(function (g) { return sade(g.value) !== sade(kutu.girdi.value); })[0]; if (f) kutu.girdi.value = f.value;
    }
    kutu.uygula(true);
  }
  function planla(muts) {
    if (muts) { var disarida = muts.some(function (m) { return !(kutu && kutu.kutu.contains(m.target)); }); if (!disarida) return; }
    if (obsBekle) return; obsBekle = true; (window.requestAnimationFrame || setTimeout)(calis);
  }

  




  var HYA_KLASORLER = ['dmo', 'eldiven', 'fabrika', 'ihale', 'kalite', 'nakliye', 'saha', 'sikayet', 'siparisler', 'siparisler-yonetim', 'sterilizasyon', 'stok'];
  var HYA_TUR = [['hastane', 'Hastane / müşteri'], ['siparis', 'Sipariş'], ['teslimat', 'Teslimat / irsaliye'], ['konteyner', 'Konteyner'], ['urun', 'Ürün'], ['tedarikci', 'Tedarikçi'], ['belge', 'Belge'], ['ihale', 'İhale'], ['makine', 'Makine']];
  var HYA_ROTA = /^(\?[A-Za-z0-9_=&%.-]+)?#[a-z][a-z0-9-]*(\/[A-Za-z0-9_%.~-]+)*$/;
  var hyaDurum = { kap: null, girdi: null, govde: null, alt: null, sonOdak: null, dizin: null, yukleniyor: false, kaynakSayi: 0, bugun: [] };

  function hyaErisilebilir() {
    var V = window.MMVeri;
    return HYA_KLASORLER.filter(function (k) {
      if (!V) return false;
      try { return typeof V.ozelErisim === 'function' ? V.ozelErisim(k) : true; } catch (e) { return false; }
    });
  }
  function hyaYukle() {
    if (hyaDurum.dizin && !(hyaDurum.hata && hyaDurum.hata.length && Date.now() - hyaDurum.zaman > 30000)) return Promise.resolve(hyaDurum.dizin);   
    if (hyaDurum.yukleniyor) return hyaDurum.yukleniyor;
    var V = window.MMVeri, klasorler = hyaErisilebilir();
     
    var sipOku = !ykKisitli() && ykErisim() ? V.oku('dmo', 'dmo-siparis-ozet').then(function (r) { return (r && r.veri && r.veri.siparisler) || []; }, function () { return []; }) : Promise.resolve([]);
    var hatali = [], hataYaz = function (k, e) { if (e && e.kod && e.kod !== 'bulunamadi' && e.http !== 403 && hatali.indexOf(k) < 0) hatali.push(k); };
    var oku = klasorler.map(function (k) {
      return V.oku(k, 'arama-dizin').then(function (r) { return { k: k, v: r && r.veri }; }, function (e) { hataYaz(k, e); return null; });   
    });
    hyaDurum.yukleniyor = Promise.all([Promise.all(oku), sipOku]).then(function (iki) {
      var liste = iki[0];
      hyaDurum.siparis = iki[1].filter(function (x) { return x && x.no && /^(MY|DAY)$/.test(x.firma); }).map(function (x) {
        var no = String(x.no), a = 'Sipariş no ' + no, b = 'DMO ' + x.firma + ((x.toplam || {}).urunler ? ' · ' + x.toplam.urunler.join(', ') : '');
        return { t: 'siparis', a: a, b: b, r: '#dmo/mektup/' + x.firma + '/' + encodeURIComponent(no), d: String(x.tarih || ''), n: norm(a + ' ' + b), na: norm(a), no: no };
      });
      var kayit = [], gor = {}, bugun = [], kaynak = 0;
      liste.forEach(function (x) {
        if (!x || !x.v || !Array.isArray(x.v.kayitlar)) return;
        kaynak++;
        x.v.kayitlar.forEach(function (k) {
          if (!k || typeof k.a !== 'string' || !HYA_ROTA.test(String(k.r || ''))) return;
          var z = k.t + '|' + k.a + '|' + k.r + (/^(ihale|belge|urun)$/.test(k.t) ? '|' + (k.b || '') + '|' + (k.d || '') : ''); if (gor[z]) return; gor[z] = 1;
          kayit.push({ t: String(k.t || ''), a: MM.adTam(k.a), ham: k.a, b: String(k.b || ''), r: k.r, d: String(k.d || ''), n: norm(k.a + ' ' + (k.b || '')), na: norm(k.a) });
        });
        (Array.isArray(x.v.ozet_degisen) ? x.v.ozet_degisen : []).forEach(function (k) {
          if (k && typeof k.a === 'string' && HYA_ROTA.test(String(k.r || ''))) bugun.push({ t: String(k.t || ''), a: k.a, b: String(k.b || ''), r: k.r, d: String(k.d || '') });
        });
      });
      var gb = {};
      bugun = bugun.filter(function (k) { var z = k.t + '|' + k.a + '|' + k.r; if (gb[z]) return false; gb[z] = 1; return true; });
      bugun.sort(function (a, b) { return a.d < b.d ? 1 : (a.d > b.d ? -1 : 0); });
      hyaDurum.hata = hatali; hyaDurum.zaman = Date.now(); hyaDurum.dizin = kayit; hyaDurum.bugun = bugun.slice(0, 10); hyaDurum.kaynakSayi = kaynak; hyaDurum.yukleniyor = false;
      return kayit;
    });
    return hyaDurum.yukleniyor;
  }
   
  var HYA_BOLUM = { dmo: ['dmo'], 'dmo-nakliyat': ['dmo-nakliyat', 'nakliye'], nakliye: ['nakliye', 'dmo-nakliyat'], siparis: ['siparis'] };
  function hyaKapsamda(k) {
    var b = hyaDurum.bolum; if (!b) return true;
    var kok = String(k.r || '').split('#')[1] || ''; kok = kok.split('/')[0];
    return (HYA_BOLUM[b] || [b]).indexOf(kok) >= 0;
  }
  function hyaAra(q, tumu) {
    var j = q.split(' ').filter(Boolean), sonuc = [];
     
    var noParca = j.filter(function (p) { return /^\d{4,}$/.test(p); })[0], sip = [], sipRota = {};
    if (noParca) sip = (hyaDurum.siparis || []).filter(function (k) { return k.no.indexOf(noParca) >= 0; }).sort(function (a, b) { return (b.no === noParca ? 1 : 0) - (a.no === noParca ? 1 : 0) || (a.d < b.d ? 1 : -1); }).slice(0, 20);
    sip.forEach(function (k) { sipRota[k.r] = 1; });
    (hyaDurum.dizin || []).forEach(function (k) {
      if (sipRota[k.r] && k.t === 'siparis') return;
      if (!tumu && !hyaKapsamda(k)) return;
      var puan = 0;
      for (var i = 0; i < j.length; i++) {
        if (k.n.indexOf(j[i]) < 0) return;
        puan += k.na.indexOf(j[i]) === 0 ? 3 : (k.na.indexOf(j[i]) >= 0 ? 2 : 1);
        if (k.t === 'siparis' && k.na.indexOf(j[i]) >= 0) puan += 4;                        
        if (/^\d{3,}$/.test(j[i]) && k.na.length >= j[i].length && k.na.slice(-j[i].length) === j[i]) puan += 3;    
      }
      sonuc.push({ k: k, p: puan });
    });
    sonuc.sort(function (a, b) { return b.p - a.p; });
    return sip.concat(sonuc.slice(0, 50).map(function (x) { return x.k; }));
  }
  function hyaGit(rota) {
    if (!HYA_ROTA.test(String(rota || ''))) return;
    var p = rota.split('#'), sorgu = p[0], hash = '#' + p[1];
    hyaKapat(true);
    if (sorgu && sorgu !== location.search && window.history && history.replaceState) { try { history.replaceState(null, '', location.pathname + sorgu); } catch (e) { } }
    if (location.hash === hash) window.dispatchEvent(new Event('hashchange')); else location.hash = hash;
  }

  



  MM.hedef = function (bolum) {
    var p = String(location.hash || '').split('?'); if (p.length < 2 || p[0].slice(1).split('/')[0] !== bolum) return null;
    var q = new URLSearchParams(p.slice(1).join('?')), k = q.get('kayit'); if (!k) return null;
    return { t: q.get('kt') || '', k: k, ad: q.get('ad') || k, ek: q.get('ek') || '' };
  };
  function hedefRota(yol, t, k, ad, ek) {
    var q = new URLSearchParams(); q.set('kt', t); q.set('kayit', k); if (ad && ad !== k) q.set('ad', ad); if (ek) q.set('ek', ek);
    return yol + '?' + q.toString();
  }
  function kesiksiz(s) { return String(s || '').replace(/\s*…$/, ''); }
   
  MM.kayitPlani = function (k) {
    var r = String(k.r || ''), t = String(k.t || ''), ad = String(k.a || ''), b = String(k.b || ''), h = String(k.ham || ad), m;
    if (r === '#dmo') {
      if (t === 'siparis' && MM.ykTani(ad)) return { yk: ad };
      if (t === 'teslimat') return { irsaliye: ad };
      if (t === 'hastane') return { rota: hedefRota('#dmo/hastaneler', t, h, ad) };
      if (t === 'ihale') {
        m = /İKN\s+(\S+)/.exec(b); var f = /(?:^|·\s*)(MY|DAY)\s*$/.exec(b);
        return m && f ? { rota: hedefRota('#dmo/ihale/' + f[1] + '/' + encodeURIComponent(m[1]), t, m[1], ad) } : { rota: hedefRota('#dmo/ihaleler', t, h, ad) };
      }
    }
    if (r === '#makineler' && t === 'makine') { m = /^Hat\s+(\S+)$/i.exec(ad); if (m) return { rota: '#makineler/hat/' + encodeURIComponent(m[1]) }; }
    if (r === '#stok' && t === 'urun') { m = /^barkod\s+(\S+)/.exec(b) || /^(\S+)\s+·/.exec(b); return { rota: hedefRota('#stok', t, m ? m[1] : h, ad, (/^barkod/.test(b) ? 'barkod' : (m ? 'malzeme' : '')) + (m && /·\s*(MY|DAY)(\s*·|\s*$)/.test(b) ? ':' + /·\s*(MY|DAY)(\s*·|\s*$)/.exec(b)[1] : '')) }; }
    if (r === '#sterilizasyon' && t === 'urun') { m = /^lot\s+(\S+)/.exec(b); return { rota: hedefRota('#sterilizasyon', t, m && m[1] !== 'None' ? m[1] : h, ad, m && m[1] !== 'None' ? 'lot' : '') }; }
    if (r === '#ihale' && t === 'ihale') { m = /İKN\s+(\S+)/.exec(b); return { rota: hedefRota('#ihale', t, m ? m[1] : h, ad, m ? 'ikn' : '') }; }
    if (r === '#kalite' && t === 'belge') return { rota: hedefRota('#kalite', t, h, ad, k.d || '') };
    if (/^#(kalite|nakliye|sikayet|siparis|eldiven)$/.test(r)) return { rota: hedefRota(r, t, h, ad) };
    return { rota: r };
  };
  function bolumAcik(rota) {
    var id = String(rota).split('#')[1] || ''; id = id.split(/[/?]/)[0];
    return !MM.modulListe || id === 'ana' || MM.modulListe.some(function (x) { return x.id === id; });
  }
   
  MM.kayitAc = function (k, donus) {
    if (!HYA_ROTA.test(String(k && k.r || ''))) return;
    if (!bolumAcik(k.r)) { hyaKapat(true); hedefBildir(k.a, 'yetki', donus); return; }
    var p = MM.kayitPlani(k); hedefDonus = donus || null;
    if (p.yk) { hyaKapat(true); ykAc(p.yk, donus, false, true); return; }
    if (p.irsaliye) { hyaKapat(true); ykIrsaliye(p.irsaliye, k, donus); return; }
    if (p.rota === k.r) hyaGit(k.r); else { hyaKapat(true); hashGit(p.rota); }
  };
  function hashGit(hash) { if (location.hash === hash) window.dispatchEvent(new Event('hashchange')); else location.hash = hash; }
  var hedefSayac = null, hedefDonus = null;
   
  var HEDEF_SATIR = {
    stok: { s: '.stk-tablo tbody tr, .stk-liste .satir-kart, .stk-liste .s41-satir', ac: true, hepsi: true }, sterilizasyon: { s: 'button.satir-kart', ac: true, hepsi: true },
    ihale: { s: '.ih-kart button.satir-kart', ac: true, hepsi: true }, nakliye: { s: '.tq-kart, .satir-kart, tbody tr, .s41-satir, .kt-uy-sat' }, dmo: { s: '.dm-liste > *, .dm-hastane, .dm-ayr-bas, .sayfa-basi, tbody tr' },
    kalite: { s: '.tq-kart, .tq-ayr-ust, .tq-liste > *, .s41-satir, .satir-kart, tbody tr' }, sikayet: { s: '.ml-baslik, .satir-kart' },
    siparis: { s: '.s41-satir, .satir-kart, tbody tr' }, eldiven: { s: 'a.eld-k', hepsi: true }
  };
   
  function hedefGecer(m, k) {
    if (!k) return false; var harf = /[0-9a-zçğıöşü]/, i = -1;
    while ((i = m.indexOf(k, i + 1)) >= 0) if (!(i > 0 && harf.test(m.charAt(i - 1)) && harf.test(k.charAt(0))) && !(i + k.length < m.length && harf.test(m.charAt(i + k.length)) && harf.test(k.charAt(k.length - 1)))) return true;
    return false;
  }
   
  MM.hedefAyni = function (deger, h) { var d = hedefNorm(deger), k = hedefNorm(h.k); return !!k && (d === k || (/…$/.test(h.k) && d.indexOf(k) === 0) || d === hedefNorm(h.ad)); };
  MM.hedefSoz = function (h) { return h ? kesiksiz(h.k) : ''; };
  function hedefNorm(s) { return norm(kesiksiz(s)).replace(/\s+/g, ' ').trim(); }
  function gorunurMu(e) { return !!(e.offsetParent || e.getClientRects().length); }
  function hedefMetin(e) { var w = document.createTreeWalker(e, 4, null, false), l = [], n; while ((n = w.nextNode())) l.push(n.nodeValue); return hedefNorm(l.join(' ')); }
  function hedefBul() {
    clearInterval(hedefSayac); hedefSayac = null; hedefSil();
    var id = modulId(), h = MM.hedef(id); if (!h || !icerik || /^#dmo\/ihale\//.test(location.hash)) return;   
   
    var yer = location.hash, bas = Date.now(), sessiz = 0, son = '', yazildi = false, kural = HEDEF_SATIR[id]; if (!kural) return;
    var k = hedefNorm(h.k), ad = hedefNorm(h.ad), tarih = /^\d{4}-\d\d-\d\d$/.test(h.ek) ? h.ek.split('-').reverse().join('.') : '';
    hedefSayac = setInterval(function () {
      if (location.hash !== yer) { clearInterval(hedefSayac); return; }
      if (Date.now() - bas >= 60000) { clearInterval(hedefSayac); hedefBildir(h.ad, 'ag', hedefDonus); return; }
      var bekler = !!icerik.querySelector('.iskelet, [class*="iskelet"]') || !icerik.querySelector('.sayfa-basi'), imza = icerik.textContent.length + '';
      if (bekler || imza !== son) { son = imza; sessiz = Date.now(); if (bekler) { if (Date.now() - bas < 45000) return; clearInterval(hedefSayac); hedefBildir(h.ad, 'ag', hedefDonus); return; } }
       
      if (!yazildi && kutu && icerik.contains(kutu.kutu) && !kutu.girdi.value && (id === 'kalite' || id === 'dmo') && !/#dmo\/ihale\//.test(yer) && !/#kalite\/belge/.test(yer)) { yazildi = true; kutu.girdi.value = kesiksiz(h.k); kutu.uygula(true); return; }
      var l = Array.prototype.filter.call(icerik.querySelectorAll(kural.s), function (e) { var m = hedefMetin(e); return gorunurMu(e) && (kural.hepsi || ((hedefGecer(m, k) || (/…$/.test(h.k) && m.indexOf(k) >= 0) || hedefGecer(m, ad)) && (!tarih || id !== 'kalite' || m.indexOf(tarih) >= 0))); });
      l = l.filter(function (e) { return !l.some(function (x) { return x !== e && e.contains(x); }); });   
      if (l.length) {
        clearInterval(hedefSayac);
        var e = l[0]; vurgula(e);
        if (l.length === 1 && !e.getAttribute('href') && (kural.ac || (e.matches('tr.acilir') && matchMedia('(max-width: 599px)').matches))) { e.click(); if (e.matches('tr')) vurgula(e); }
        return;
      }
      if (Date.now() - sessiz < 1200) return;
      clearInterval(hedefSayac);
      if (icerik.querySelector('.bos-durum.hata, .bos-durum.bekle')) return;   
      if (id === 'siparis' && h.t === 'hastane' && yer.indexOf('#siparis?') === 0 && MM.kisayol && MM.kisayol.varMi && MM.kisayol.varMi('#siparis/musteriler')) { location.replace(hedefRota('#siparis/musteriler', h.t, h.k, h.ad)); return; }
      hedefBildir(h.ad, 'yok', hedefDonus);
    }, 150);
  }
  function vurgula(e) {
    try { e.scrollIntoView({ block: 'center' }); } catch (x) { e.scrollIntoView(); }
    e.classList.add('hedef-vurgu'); setTimeout(function () { e.classList.remove('hedef-vurgu'); }, 2600);
  }
  function hedefSil() { var e = document.querySelector('.hedef-not'); if (e) e.remove(); }
  function hedefBildir(ad, neden, donus) {
    hedefSil(); var h = MM.gr.h, g = h('div', { sinif: 'hedef-not', role: 'status' }, [
      h('p', { metin: T(neden === 'yetki' ? 'Bu bölüme erişiminiz yok.' : (neden === 'ag' ? 'Bu bölümün verisi şu an alınamıyor' : 'Kayıt bu ekranda bulunamadı. Liste güncellenmiş ya da kayıt yetkiniz dışında olabilir.')) }), h('b', { metin: MM.adTam(ad) }),
      h('div', { sinif: 'hedef-not-eylem' }, [donus ? h('button', { type: 'button', sinif: 'mini-dugme', metin: T('Aramaya dön'), onclick: function () { hedefSil(); donus(); } }) : null, h('button', { type: 'button', sinif: 'mini-dugme', metin: T('Kapat'), onclick: hedefSil })])]);
    var ana = document.getElementById('icerik'); if (ana && ana.parentNode) { ana.parentNode.insertBefore(g, ana); window.scrollTo(0, 0); }
  }
   
  function ykIrsaliye(ir, k, donus) {
    var ac = ykAc('', donus, true); if (!ac) { hedefBildir(ir, 'yetki', donus); return; }
    var h = MM.gr.h;
    Promise.all([Promise.all(YK_DOSYA.map(ykOku)), acilYukle(), ykSiparisTl()]).then(function (p) {
      if (!ac.acik()) return;
      var v = {}, no = {}, idler = {}, ikn = {}, out = []; YK_DOSYA.forEach(function (d, i) { v[d] = p[0][i]; });
      var tb = v['dmo-teslim-belge'], sevk = ((v['dmo-nakliyat'] || {}).sevk_satirlari || {}).satirlar || [];
      var kaynak = ['dmo-teslim-belge', 'dmo-nakliyat'], hatali = YK_DOSYA.some(function (x) { return ykHata[x]; });
      if (kaynak.every(function (x) { return ykYetki[x]; })) { ac.goster(ir, [h('p', { sinif: 'soluk', metin: T('Bu bölüme erişiminiz yok.') })]); return; }
      tb = tb || {};
      var ekle = function (n, f) { n = String(n); var a = no[n] = no[n] || {}; if (f) a[f] = 1; };
      var belge = (tb.belgeler || []).filter(function (b) { return b && (b.irsaliye_no || []).concat(b.eirsaliye_no || []).map(String).indexOf(ir) >= 0; });
      belge.forEach(function (b) { idler[b.id] = 1; (b.siparis_no || []).forEach(function (n) { ekle(n); }); });
      Object.keys(tb.siparis_belge || {}).forEach(function (a) { if ((tb.siparis_belge[a] || []).some(function (i) { return idler[i]; })) ekle(a.split('|').slice(1).join('|'), a.split('|')[0]); });
      Object.keys(tb.ikn_belge || {}).forEach(function (a) { if ((tb.ikn_belge[a] || []).some(function (i) { return idler[i]; })) ikn[a] = 1; });
      sevk.forEach(function (r) { if (r && String(r.irsaliye_no) === ir && r.siparis_no) ekle(r.siparis_no, r.firma); });
      belge.forEach(function (b) {
        out.push(h('div', { sinif: 'yk-har' }, [h('div', { sinif: 'yk-har-ust' }, [h('span', { sinif: 'yk-tur', metin: T('Teslim belgesi') + (b.tur ? ' · ' + T(b.tur) : '') }), h('span', { sinif: 'soluk kucuk', metin: ykTarih(b.tarih) || T('Tarih yok') })]),
          h('div', { sinif: 'yk-har-baslik', metin: T('İrsaliye') + ' ' + ir }), b.hastane ? h('div', { sinif: 'soluk kucuk', metin: MM.adTam(b.hastane) }) : null].filter(Boolean)));
      });
      var grup = [], belirsiz = [];
      Object.keys(no).forEach(function (n) {
        var f = Object.keys(no[n]);
        var ayni = ykEkle(ykFirmali(ykNorm(n), v), v, p[2]).filter(function (x) { return x.no === n; });
        if (!f.length && ayni.length > 1) { belirsiz.push(n); return; }
        ayni.forEach(function (x) { if (!f.length || !x.firma || f.indexOf(x.firma) >= 0) grup.push(x); });
      });
      if (grup.length) out = out.concat(ykGovdeKur(grup));
      else Object.keys(ikn).forEach(function (a) {
        var p2 = a.split('|'), y = '#dmo/ihale/' + p2[0] + '/' + encodeURIComponent(p2.slice(1).join('|'));
        out.push(h('a', { href: y, sinif: 'yk-sip yk-satir' }, [h('span', { sinif: 'yk-sip-ad', metin: T('İhale') + ' ' + p2.slice(1).join('|') }), h('span', { sinif: 'soluk kucuk', metin: ' · ' + p2[0] })]));
      });
      belirsiz.forEach(function (n) { out.push(h('p', { sinif: 'soluk', metin: n + ': ' + T('bu numara iki şirkette de var, belgede şirket yazmıyor. Sipariş gösterilmedi.') })); });
      if (hatali) out.push(h('p', { sinif: 'soluk', metin: out.length ? T('Bazı kaynaklar okunamadı, bilgi eksik olabilir.') : T('Sipariş verisi şu an alınamadı.') }));
      else if (!out.length) out = [h('p', { sinif: 'soluk', metin: T('Bu irsaliyeyle kayıt bulunamadı.') })];
      else if (!grup.length && !belirsiz.length && !Object.keys(ikn).length) out.push(h('p', { sinif: 'soluk', metin: T('Bu belge henüz bir siparişe bağlanmadı.') }));
      ac.goster(ir, out);
    });
  }

  function hyaSatir(k) {
    var h = MM.gr.h;
    var bag = MM.kayitAlt(k);
    return h('a', { href: k.r, sinif: 'hya-sonuc', onclick: function (e) { e.preventDefault(); var s = hyaDurum.girdi ? hyaDurum.girdi.value : ''; MM.kayitAc(k, function () { hyaAc(s); }); } }, [
      h('span', { sinif: 'hya-ad', metin: MM.adTam(k.a) }),
      h('span', { sinif: 'hya-bag soluk kucuk', metin: bag })
    ]);
  }
  function hyaCiz() {
    var h = MM.gr.h, g = hyaDurum.govde, alt = hyaDurum.alt, q = norm(hyaDurum.girdi.value).trim().replace(/\s+/g, ' ');
    g.textContent = '';
    if (!hyaDurum.dizin) { g.appendChild(h('p', { sinif: 'soluk', metin: 'Kaynaklar okunuyor…' })); alt.textContent = ''; return; }
    if (hyaDurum.bolum && !hyaDurum.dizin.some(hyaKapsamda)) hyaDurum.bolum = '';    
    alt.textContent = hyaDurum.kaynakSayi + ' kaynakta arandı' + (hyaDurum.bolum ? ' · yalnız bu bölümün sekmeleri (tümü için Ctrl/⌘ Shift K)' : '');
    if (!q) {
      g.appendChild(h('h3', { sinif: 'hya-grup', metin: 'Bugün ne değişti' }));
      var bg = hyaDurum.bugun.filter(hyaKapsamda);
      if (!bg.length) g.appendChild(h('p', { sinif: 'soluk', metin: hyaDurum.kaynakSayi ? 'Son 24 saatte yeni ya da değişen kayıt yok.' : 'Erişebildiğiniz kaynakta arama dizini henüz yok.' }));
      bg.forEach(function (k) { g.appendChild(hyaSatir(k)); });
      return;
    }
    var s = hyaAra(q);
    if (!s.length) { g.appendChild(h('p', { sinif: 'soluk', metin: 'Sonuç yok.' })); return; }
    HYA_TUR.forEach(function (tr) {
      var l = s.filter(function (k) { return k.t === tr[0]; });
      if (!l.length) return;
      g.appendChild(h('h3', { sinif: 'hya-grup', metin: tr[1] + ' (' + l.length + ')' }));
      l.forEach(function (k) { g.appendChild(hyaSatir(k)); });
    });
  }
  function hyaKapat(odaksiz) {
    var d = hyaDurum; if (!d.kap) return;
    d.kap.remove(); d.kap = null; document.body.style.overflow = d.eskiTasma || '';
    if (!odaksiz && d.sonOdak && d.sonOdak.focus) { try { d.sonOdak.focus(); } catch (e) { } }
  }
  function hyaAc(sorgu, bolum) {
    if (MM.araAc && MM.araAc(typeof sorgu === 'string' ? sorgu : '') === true) return;   
    if (hyaDurum.kap || !MM.gr) return;
    var h = MM.gr.h, d = hyaDurum; d.bolum = (typeof bolum === 'string' && /^[a-z][a-z0-9-]*$/.test(bolum) && bolum !== 'ana') ? bolum : '';
    d.sonOdak = document.activeElement; d.eskiTasma = document.body.style.overflow; document.body.style.overflow = 'hidden';
    d.girdi = h('input', { type: 'search', sinif: 'eld-arama hya-girdi', placeholder: 'Her yerde ara: hastane, ürün, sipariş, konteyner, belge…', 'aria-label': 'Her yerde ara', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
    d.govde = h('div', { sinif: 'hya-govde', role: 'region', 'aria-live': 'polite' });
    d.alt = h('div', { sinif: 'hya-alt soluk kucuk', 'aria-live': 'polite' });
    var kapat = h('button', { type: 'button', sinif: 'mini-dugme hya-kapat', 'aria-label': 'Kapat', onclick: function () { hyaKapat(); } }, ['Kapat']);
    d.kap = h('div', { sinif: 'hya-kap', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Her yerde ara' }, [
      h('div', { sinif: 'hya-ust' }, [d.girdi, kapat]), d.govde, d.alt]);
    var st = d.kap.style;   
    st.position = 'fixed'; st.top = '0'; st.left = '0'; st.right = '0'; st.bottom = '0'; st.zIndex = '10000'; st.background = 'var(--yuzey, #fff)'; st.color = 'var(--yazi, #111)';
    st.display = 'flex'; st.flexDirection = 'column'; st.padding = '16px'; st.boxSizing = 'border-box'; st.maxWidth = '100%';
    var us = d.kap.firstChild.style; us.display = 'flex'; us.gap = '8px'; us.alignItems = 'center'; us.maxWidth = '860px'; us.width = '100%'; us.margin = '0 auto 12px';
    d.girdi.style.flex = '1'; d.girdi.style.minWidth = '0'; d.girdi.style.minHeight = '44px'; d.girdi.style.fontSize = '16px';
    var gs = d.govde.style; gs.flex = '1'; gs.overflowY = 'auto'; gs.maxWidth = '860px'; gs.width = '100%'; gs.margin = '0 auto';
    var as = d.alt.style; as.maxWidth = '860px'; as.width = '100%'; as.margin = '8px auto 0';
    if (!document.getElementById('hya-stil')) {
      var s = document.createElement('style'); s.id = 'hya-stil';
      s.textContent = '.hya-grup{font-size:13px;margin:14px 0 6px;color:var(--yazi2,#555);text-transform:none}.hya-sonuc{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border:1px solid var(--cizgi,#ddd);border-radius:var(--r-t,8px);margin-bottom:6px;background:var(--yuzey,#fff);color:inherit;text-decoration:none;min-height:44px;justify-content:center}.hya-sonuc:hover,.hya-sonuc:focus{background:var(--yuzey2,#f3f3f3)}.hya-ad{font-weight:600;overflow-wrap:anywhere}.hya-bag{overflow-wrap:anywhere}.hya-dugme{margin-left:auto}';
      document.head.appendChild(s);
    }
    document.body.appendChild(d.kap);
    d.kap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); hyaKapat(); } });
    d.girdi.addEventListener('input', hyaCiz);
    if (sorgu) d.girdi.value = sorgu;
    hyaCiz(); d.girdi.focus();
    hyaYukle().then(function () { if (hyaDurum.kap) hyaCiz(); }, function () { hyaDurum.dizin = hyaDurum.dizin || []; if (hyaDurum.kap) hyaCiz(); });
  }
   
  var hyaBirlesik = {
    hazir: function () { return !!hyaDurum.dizin; },
    hatalar: function () { return hyaDurum.hata || []; },
    yukle: function () { return hyaYukle().then(function (d) { return d; }, function () { hyaDurum.dizin = hyaDurum.dizin || []; return hyaDurum.dizin; }); },
    ara: function (q) { var n = norm(q).trim().replace(/\s+/g, ' '); return n ? hyaAra(n, true) : []; },
    tur: function (t) { for (var i = 0; i < HYA_TUR.length; i++) if (HYA_TUR[i][0] === t) return HYA_TUR[i][1]; return String(t || ''); },
    git: hyaGit, ac: function (k, donus) { MM.kayitAc(k, donus); }
  };
  MM.herYerdeAra = { ac: hyaAc, kapat: hyaKapat, birlesik: hyaBirlesik };

  function hyaDugmeKoy() {
    var kok = document.getElementById('icerik'); if (!kok) return;
    var asistan = rotaAnahtar().split('/')[0] === '#asistan';
    var ust = asistan ? kok.querySelector('.ms-ust-cubuk') : null;
    if (!ust) return;
    if (ust.querySelector('.hya-dugme')) return;
    var b = MM.gr.h('button', { type: 'button', sinif: 'mini-dugme hya-dugme', title: 'Tüm kaynaklarda ara', 'aria-label': 'Her yerde ara', onclick: function () { hyaAc(); } }, ['Her yerde ara']);
    ust.appendChild(b);
  }
  function hyaBaslat() {
    document.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey) || (e.key !== 'k' && e.key !== 'K')) return;
      var asistan = rotaAnahtar().split('/')[0] === '#asistan';
      if (!e.shiftKey && !asistan) return;   
      e.preventDefault(); e.stopImmediatePropagation();
      if (MM.araAcik && MM.araAcik()) { MM.araKapat(); return; }   
      hyaDurum.kap ? hyaKapat() : hyaAc();
    }, true);
    var ic = document.getElementById('icerik');
    if (ic && window.MutationObserver) { var gz = false; new MutationObserver(function () { if (gz) return; gz = true; (window.requestAnimationFrame || setTimeout)(function () { gz = false; hyaDugmeKoy(); }); }).observe(ic, { childList: true, subtree: true }); }
    window.addEventListener('hashchange', hyaDugmeKoy);
    hyaDugmeKoy();
    var qh = new URLSearchParams(location.search).get('hya');   
    if (qh !== null) setTimeout(function () { hyaAc(qh); }, 700);
  }

  



  var YK_DOSYA = ['dmo-siparisler', 'dmo-nakliyat', 'dmo-teslim-belge', 'dmo-muayene'];
  var YK_TESLIM = { tamamlandi: 'Teslim tamam', kismi: 'Kısmi teslim', yok: 'Teslim girilmedi', iptal: 'İptal' };
  var YK_SIPARIS = { kapali: 'Kapalı', iptal: 'İptal', tamam: 'Tamamlandı', bekliyor: 'Bekliyor', gecikmis: 'Gecikmiş' };
  var YK_BELGE = { kargo_fisi: 'Kargo fişi', nakliye: 'Nakliye / irsaliye' };
   
  MM.muayeneAd = MM.muayeneAd || { urun_degisimi_yapildi: 'Ürün değişimi yapıldı', itiraz_edildi: 'İtiraz edildi', islem_yapilmadi_sure_doldu: 'İşlem yapılmadı, süre doldu', islem_bekleniyor: 'İşlem bekleniyor' };
  function T(s) { return MM.t ? MM.t(s) : s; }
  var ykYuk = {}, ykDurum = { kap: null, girdi: null, govde: null, sonOdak: null, eskiTasma: '' };
  function ykNorm(s) { return String(s == null ? '' : s).toLocaleUpperCase('en').replace(/[^A-Z0-9]/g, ''); }
   
   
  MM.ykTani = function (q) {
    var s = String(q == null ? '' : q).trim().toLocaleLowerCase('en').replace(/[\s_-]+/g, '_').replace(/_+$/, '');
    return /^(y_?)?k\d{4,}(_\d+)*$/.test(s) || /^y_?k(_?\d+)*$/.test(s);   
  };
   
  MM.ykMod = function (q, sonuc) {
    var n = ykNorm(q);
    if (n === 'YK') return 'liste';
    if (n.indexOf('YK') !== 0 || sonuc.length < 2) return 'detay';
    return sonuc.some(function (x) { return ykNorm(x.no) === n; }) ? 'detay' : 'liste';
  };
  function ykKisitli() { var V = window.MMVeri; try { return !!(V && typeof V.kisitli === 'function' && V.kisitli()); } catch (e) { return true; } }
  function ykErisim() { var V = window.MMVeri; try { return !!V && typeof V.ozelErisim === 'function' && !!V.ozelErisim('dmo'); } catch (e) { return false; } }
  

  var acilD = { hazir: false, yuk: null, son: 0, harita: {} };
  function acilKey(no, firma) { return String(no) + '|' + String(firma || ''); }
  function acilCagri(yontem, govde) {
    var a = window.MM_AYAR || {}, c = a.mesaj || {}, M = MM.mesaj || {};
    if (!c.url || typeof M.belirtecAl !== 'function' || typeof window.fetch !== 'function') return Promise.reject(new Error('yok'));
    return Promise.resolve().then(function () { return M.belirtecAl([c.apiKapsam]); }).then(function (tok) {
      if (!tok || typeof tok !== 'string') throw new Error('belirtec');
      var b = { Authorization: 'Bearer ' + tok }; if (govde) b['Content-Type'] = 'application/json';
      return window.fetch(c.url + '/cikis-acil', { method: yontem, headers: b, body: govde ? JSON.stringify(govde) : undefined, cache: 'no-store' });
    }).then(function (res) { return res.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; } return { durum: res.status, json: j }; }); });
  }
  function acilYukle(zorla) {
    if (acilD.yuk && !zorla) return acilD.yuk;
    if (!acilD.hazir && acilD.son && Date.now() - acilD.son < 60000) return Promise.resolve(false);   
    acilD.son = Date.now();
    acilD.yuk = acilCagri('GET').then(function (r) {
      if (r.durum !== 200 || !r.json || !Array.isArray(r.json.liste)) throw new Error('kapali');
      var h = {}; r.json.liste.forEach(function (e) { if (e && e.siparis_no) h[acilKey(e.siparis_no, e.firma)] = e; });
      acilD.harita = h; acilD.hazir = true; return true;
    }).then(null, function () { acilD.hazir = false; acilD.yuk = null; return false; });
    return acilD.yuk;
  }
  function acilBul(no, firma) {
    if (!acilD.hazir || no == null) return null;
    if (firma) return acilD.harita[acilKey(no, firma)] || null;
    var k = Object.keys(acilD.harita).filter(function (x) { return acilD.harita[x].siparis_no === String(no); })[0];
    return k ? acilD.harita[k] : null;
  }
  function acilSaat(s) {
    var d = new Date(s); if (!s || isNaN(d.getTime())) return '';
    try {
      var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      return p.day + '.' + p.month + ' ' + p.hour + ':' + p.minute;
    } catch (e) { return ''; }
  }
  function acilStil() {
    if (document.getElementById('acil-stil')) return;
    var s = document.createElement('style'); s.id = 'acil-stil';
    s.textContent = '.acil-rozet{display:inline-block;font-weight:700;font-size:12px;padding:2px 8px;border-radius:999px;background:#b3261e;color:#fff;overflow-wrap:anywhere}.acil-kap{display:inline-flex;flex-wrap:wrap;align-items:center;gap:2px 6px;max-width:100%}.acil-kim{overflow-wrap:anywhere}' +
      '.acil-dugme{min-height:44px;min-width:44px;margin:6px 0;cursor:pointer}' +
      '.acil-perde{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10002;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}' +
      '.acil-kutu{background:var(--yuzey,#fff);color:var(--yazi,#111);border-radius:12px;padding:16px;max-width:360px;width:100%;box-sizing:border-box;overflow-wrap:anywhere}.acil-eylem{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.acil-eylem button{min-height:44px;min-width:44px;flex:1;cursor:pointer}' +
      '.acil-bildirim{position:fixed;left:16px;right:16px;bottom:24px;z-index:10003;padding:12px 16px;border-radius:8px;background:#222;color:#fff;text-align:center;overflow-wrap:anywhere}';
    document.head.appendChild(s);
  }
  function acilRozet(no, firma) {
    var e = acilBul(no, firma); if (!e || !MM.gr) return null;
    acilStil();
    var h = MM.gr.h, ad = e.isaretleyen && typeof e.isaretleyen.ad === 'string' ? e.isaretleyen.ad : '', kim = ykKisitli() ? '' : [ad, acilSaat(e.saat)].filter(Boolean).join(' · ');   
    return h('span', { sinif: 'acil-kap' }, [h('span', { sinif: 'acil-rozet', metin: T('ACİL') }), kim ? h('span', { sinif: 'soluk kucuk acil-kim', metin: kim }) : null].filter(Boolean));
  }
   
  function acilNoSec(o) { o = o || {}; return o.siparis_no || o.yk || o.no || null; }
   
  function acilAnahtarlar(x) {
    var gor = {}, l = [];
    (x.kalem || []).forEach(function (k) { var no = k && k.siparis_no ? String(k.siparis_no) : ''; if (no && !gor[no]) { gor[no] = 1; l.push(no); } });
    return l.length ? l : [x.no];
  }
  function acilYazabilir() { return !ykKisitli() && ykErisim(); }
  function acilOnayKur(metin, evet, vazgec) {
    var h = MM.gr.h;
    return h('div', { sinif: 'acil-perde', role: 'dialog', 'aria-modal': 'true', 'aria-label': T('Çıkış acil') }, [h('div', { sinif: 'acil-kutu' }, [
      h('p', { metin: metin }),
      h('div', { sinif: 'acil-eylem' }, [h('button', { type: 'button', sinif: 'mini-dugme', onclick: evet }, [T('Evet')]), h('button', { type: 'button', sinif: 'mini-dugme', onclick: vazgec }, [T('Vazgeç')])])])]);
  }
  function acilOnay(metin, evet) {
    acilStil();
    var kutu = null, kapat = function () { if (kutu && kutu.remove) kutu.remove(); kutu = null; };
    kutu = acilOnayKur(metin, function () { kapat(); evet(); }, kapat);
    document.body.appendChild(kutu);
  }
  function acilBildir(metin) {
    MM.acil.sonBildirim = metin; acilStil();
    var n = document.createElement('div'); n.className = 'acil-bildirim'; n.setAttribute('role', 'status'); n.textContent = metin;
    document.body.appendChild(n); setTimeout(function () { if (n.remove) n.remove(); }, 3500);
  }
  function acilYaz(no, firma, acil) {
    return acilCagri('POST', { siparis_no: String(no), firma: firma, acil: acil }).then(function (r) {
      if (r.durum !== 200 || !r.json || r.json.siparis_no == null) throw new Error('kayit');
      var k = acilKey(no, firma);
      if (acil) { var hs = MM.mesaj && MM.mesaj.hesap ? MM.mesaj.hesap() : {}; acilD.harita[k] = { siparis_no: String(no), firma: firma, isaretleyen: { oid: hs.oid || '', ad: hs.ad || '' }, saat: r.json.saat || new Date().toISOString() }; }
      else delete acilD.harita[k];
      return true;
    }).then(null, function () { acilBildir(T('Kaydedilemedi')); return false; });
  }
   
  function acilDugme(no, firma, yenile) {
    if (!acilD.hazir || !acilYazabilir() || !MM.gr || no == null || (firma !== 'MY' && firma !== 'DAY')) return null;
    acilStil();
    var var_ = !!acilD.harita[acilKey(no, firma)];
    return MM.gr.h('button', { type: 'button', sinif: 'mini-dugme acil-dugme', onclick: function () {
      return new Promise(function (coz) {
        MM.acil.onay(T(var_ ? 'Acil işareti kaldırılsın mı?' : 'Bu siparişin çıkışı acil olarak işaretlensin mi?'), function () {
          coz(acilYaz(no, firma, !var_).then(function (ok) { if (ok && yenile) yenile(); return ok; }));
        });
      });
    } }, [T(var_ ? 'Acil kaldır' : 'Çıkış acil')]);
  }
  MM.acil = { no: acilNoSec, yukle: acilYukle, rozet: acilRozet, dugme: acilDugme, onay: acilOnay, onayKur: acilOnayKur, sonBildirim: '' };
  var ykHata = {}, ykYetki = {};   
  function ykOku(dosya) {
    if (!ykYuk[dosya]) ykYuk[dosya] = window.MMVeri.oku('dmo', dosya).then(function (r) { delete ykHata[dosya]; delete ykYetki[dosya]; return (r && r.veri) || {}; }, function (e) { delete ykYuk[dosya]; delete ykHata[dosya]; delete ykYetki[dosya]; if (e && e.http === 403) ykYetki[dosya] = 1; else ykHata[dosya] = 1; return null; });
    return ykYuk[dosya];
  }
   
  function ykFaturaTl(n) {
    return ykOku('dmo-siparisler').then(function (d) {
      d = d || {};
      var V = window.MMVeri, var_ = (d.siparisler || []).some(function (s) { return s && s.fatura_kaynak === 'sap_oncesi' && s.siparis_no != null && ykNorm(s.siparis_no).indexOf(n) >= 0; });
      if (!var_ || !V.ozelErisim('dmo-fiyat-gor')) return null;
      return V.oku('dmo', 'dmo-fiyat', 'dmo-fiyat-gor').then(function (r) {
        var f = (r && r.veri) || {}, m = {};
         
        if (!f.uretim_zamani || f.uretim_zamani !== d.uretim_zamani || JSON.stringify(f.kaynak || null) !== JSON.stringify(d.kaynak || null)) return null;
        (f.siparisler || []).forEach(function (x) { if (x && x.fatura_tutari_kdv_haric_tl != null) m[x.satir_id] = x.fatura_tutari_kdv_haric_tl; });
        return V.ozelErisim('dmo-fiyat-gor') ? m : null;
      });
    }).then(null, function () { return null; });
  }
  function ykTarih(iso) { var p = String(iso || '').slice(0, 10).split('-'); return p.length === 3 && p[0].length === 4 ? p[2] + '.' + p[1] + '.' + p[0] : ''; }
  function ykAdet(n) { var s = MM.sayi ? MM.sayi(n) : n; return s == null ? '—' : s; }
  function ykTopla(n, v) {
    var uyar = function (no) { return no != null && ykNorm(no).indexOf(n) >= 0; };
    var sip = ((v['dmo-siparisler'] || {}).siparisler || []).filter(function (s) { return s && uyar(s.siparis_no); });
    var sevk = (((v['dmo-nakliyat'] || {}).sevk_satirlari || {}).satirlar || []).filter(function (r) { return r && uyar(r.siparis_no); });
    var mua = ((v['dmo-muayene'] || {}).muayene || []).filter(function (m) { return m && uyar(m.siparis_no); });
    var tb = v['dmo-teslim-belge'] || {}, belge = {}, belgeSip = {};
    (tb.belgeler || []).forEach(function (b) { if (b && b.id) belge[b.id] = b; });
    var grup = {}, sira = [];
     
    var al = function (no, hastane, il, firma) {
      var k = String(no);
      if (!grup[k]) { grup[k] = { no: k, hastane: '', il: '', firma: '', kalem: [], har: [] }; sira.push(k); }
      var g = grup[k]; if (!g.hastane && hastane && (!g.firma || g.firma === firma)) { g.hastane = hastane; g.il = il || ''; } if (!g.firma && firma) g.firma = firma; return g;
    };
    sip.forEach(function (s) { al(s.siparis_no, s.hastane, s.il, s.firma).kalem.push(Object.assign({}, s)); });   
    sevk.forEach(function (r) { al(r.siparis_no, r.hastane, r.il, r.firma); });
    mua.forEach(function (m) { al(m.siparis_no, m.hastane, '', m.firma); });
    Object.keys(tb.siparis_belge || {}).forEach(function (a) {
      var p = a.split('|'), no = p.slice(1).join('|'); if (!uyar(no)) return;
      var ids = tb.siparis_belge[a] || [], b0 = belge[ids[0]];
      if (!grup[no] || grup[no].firma === p[0]) al(no, b0 && b0.hastane, '', p[0]); belgeSip[no + '|' + p[0]] = ids;
    });
    (tb.belgeler || []).forEach(function (b) { (b && b.siparis_no || []).forEach(function (no) { if (uyar(no) && !(grup[no] && grup[no].firma)) al(no, b.hastane, '', ''); }); });
    sira.forEach(function (k) {
      var g = grup[k], urunAd = {};
      var ekle = function (tarih, tur, baslik, detay) { g.har.push({ tarih: String(tarih || '').slice(0, 10), tur: T(tur), baslik: baslik, detay: detay || '' }); };
      var adet = function (n, ek) { return ykAdet(n) + ' ' + T(ek); };
      sevk.forEach(function (r) {
        if (String(r.siparis_no) !== k || (r.firma || '') !== g.firma) return;
        if (r.malzeme && r.urun_adi) urunAd[String(r.malzeme)] = r.urun_adi;
        var d = [r.urun_adi, r.sevk_edilen_adet != null ? adet(r.sevk_edilen_adet, 'adet sevk') : '', r.teslim_adet ? adet(r.teslim_adet, 'adet teslim') : ''].filter(Boolean).join(' · ');
        ekle(r.son_irsaliye_tarihi, 'Sevk / irsaliye', r.irsaliye_no ? T('İrsaliye') + ' ' + r.irsaliye_no : T('İrsaliye kesildi'), d);
      });
      g.kalem.forEach(function (s) {
        s.__ad = urunAd[String(s.urun_barkod)] || s.urun_adi || s.dmo_urun_kodu || s.urun_barkod || T('Ürün');
        ekle(s.siparis_tarihi, 'Sipariş', T('Sipariş alındı'), s.__ad + (s.miktar != null ? ' · ' + adet(s.miktar, 'adet') : ''));
        if (s.teslim_tarihi) ekle(s.teslim_tarihi, 'Teslim', T('Teslim girişi'), s.__ad + (s.teslim_edilen_miktar != null ? ' · ' + adet(s.teslim_edilen_miktar, 'adet') : ''));
      });
      var faturaGor = {};    
      g.kalem.forEach(function (s) {
        var fn = s.fatura_no == null ? '' : String(s.fatura_no).trim();
        if (!fn || faturaGor[fn]) return; faturaGor[fn] = 1;
         
        var onceki = s.fatura_kaynak === 'sap_oncesi', ft = onceki && v.ykFaturaTl ? v.ykFaturaTl[s.satir_id] : null;
        ekle(s.fatura_tarihi, 'Fatura', T('Fatura') + ' ' + fn, onceki ? [ft != null ? Number(ft).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL (' + T('KDV hariç') + ')' : '', T('SAP öncesi, devir bakiyesinden')].filter(Boolean).join(' · ') : '');
      });
       
      if (g.kalem.length && !Object.keys(faturaGor).length && g.kalem.every(function (s) { return 'fatura_no' in s; })) ekle('', 'Fatura', T('Fatura kaydı yok'), '');
      var gorulen = {};
      var belgeEkle = function (b) {
        if (!b || gorulen[b.id]) return; gorulen[b.id] = 1;
        var ir = (b.irsaliye_no || []).concat((b.eirsaliye_no || []).map(function (x) { return x + ' (' + T('e-irsaliye') + ')'; }));
        ekle(b.tarih, 'Teslim belgesi', T(YK_BELGE[b.tur] || 'Teslim belgesi'), ir.length ? T('İrsaliye') + ' ' + ir.join(', ') : '');
      };
      (belgeSip[k + '|' + g.firma] || []).forEach(function (id) { belgeEkle(belge[id]); });
      (tb.belgeler || []).forEach(function (b) {
        if (!b || (b.siparis_no || []).map(String).indexOf(k) < 0) return;
        var f = (b.eslesmeler || []).filter(function (e) { return e && String(e.siparis_no) === k; }).map(function (e) { return e.firma || ''; });
        if (f.length ? f.indexOf(g.firma) >= 0 : !g.firma) belgeEkle(b);
      });
      mua.forEach(function (m) {
        if (String(m.siparis_no) !== k || (m.firma || '') !== g.firma) return;
        var ad = MM.muayeneAd[m.durum] ? T(MM.muayeneAd[m.durum]) : String(m.durum_portal || '').replace(/\.$/, '');   
        ekle(m.muayene_tarihi || m.teslimat_tarihi, 'Muayene', T('Muayene'), [ad, m.teslimat_miktari != null ? adet(m.teslimat_miktari, 'adet') : ''].filter(Boolean).join(' · '));
      });
      g.har.sort(function (a, b) { return a.tarih < b.tarih ? 1 : (a.tarih > b.tarih ? -1 : 0); });   
    });
    return sira.map(function (k) { return grup[k]; });
  }
  

  function ykTl(n) { return Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0TL (' + T('KDV hariç') + ')'; }
  function ykSurec(x) {
    var dolu = function (v) { return v != null && String(v).trim() !== ''; };
    var tek = function (l) { return l.filter(function (v, i) { return dolu(v) && l.indexOf(v) === i; }); };
    var topla = function (l, f) { return l.length && l.every(function (s) { return typeof f(s) === 'number'; }) ? l.reduce(function (t, s) { return t + f(s); }, 0) : null; };   
    var gunler = function (l) { l = tek(l.map(function (v) { return String(v || '').slice(0, 10); })).sort(); return !l.length ? '' : (l.length === 1 ? ykTarih(l[0]) : ykTarih(l[0]) + ' – ' + ykTarih(l[l.length - 1])); };
    var no = function (ad, l) { l = tek(l); return l.length ? T(ad) + ' ' + l.slice(0, 4).join(', ') + (l.length > 4 ? ' +' + (l.length - 4) : '') : ''; };
    var adet = function (n, m) { return n == null ? '' : (m != null && m !== n ? ykAdet(n) + ' / ' + ykAdet(m) : ykAdet(n)) + ' ' + T('adet'); };
    var hepsi = x.kalem, iptal = hepsi.filter(function (s) { return s.siparis_durum === 'iptal' || s.teslim_durum === 'iptal'; });
    var k = iptal.length < hepsi.length ? hepsi.filter(function (s) { return iptal.indexOf(s) < 0; }) : hepsi, sevk = x.sevk || [], mua = x.mua || [];
    var kac = function (l) { return k.length > 1 && l.length < k.length ? l.length + ' / ' + k.length + ' ' + T('kalem') : ''; };
    var miktar = topla(k, function (s) { return s.miktar; }), a = [];
    var koy = function (ad, durum, tarih, satir, kaynak, etiket) {
      var bos = durum !== 'yok' ? '' : kaynak.some(function (d) { return ykHata[d]; }) ? T('Bilgi şu an alınamadı') : kaynak.some(function (d) { return ykYetki[d]; }) ? T('Bu bilgiye erişiminiz yok') : '';
      a.push({ ad: T(ad), durum: durum, tarih: tarih, satir: satir.concat(durum === 'yok' ? [] : kaynak.some(function (d) { return ykHata[d]; }) ? [T('Bir kaynak şu an okunamadı, bilgi eksik olabilir')] : durum === 'kismi' && kaynak.some(function (d) { return ykYetki[d]; }) ? [T('Bir kaynağa erişiminiz yok, bilgi eksik olabilir')] : []).filter(Boolean), bos: bos, etiket: etiket || T('kısmen') });
    };
    var hal = function (l, tam) { return !l.length ? 'yok' : (tam ? 'tam' : 'kismi'); };
    var tl = x.tl || {}, fiyat = ykFiyatGor(), tutar = fiyat && !tl.hata ? topla(k, function (s) { return tl.m ? tl.m[s.satir_id] : null; }) : null;   
    koy('Sipariş', hal(k, true), gunler(k.map(function (s) { return s.siparis_tarihi; })), [no('No', [x.no]), adet(miktar), k.length > 1 ? k.length + ' ' + T('kalem') : '', tutar != null ? ykTl(tutar) : (fiyat && tl.hata ? T('Tutar şu an alınamadı') : '')], ['dmo-siparisler']);
     
    var kod = function (v) { return String(v == null ? '' : v); }, grup = {}, sira = [];
    k.forEach(function (s) { var b = kod(s.urun_barkod); if (!grup[b]) { grup[b] = { kalem: [], sevk: [] }; sira.push(b); } grup[b].kalem.push(s); });
    var iptalKod = iptal.length < hepsi.length ? iptal.map(function (s) { return kod(s.urun_barkod); }) : [], bagsiz = [];
    sevk.forEach(function (r) { var b = kod(r.malzeme); if (grup[b]) grup[b].sevk.push(r); else if (iptalKod.indexOf(b) < 0) bagsiz.push(r); });
     
    var gl = sira.map(function (b) {
      var g = grup[b], kesin = !!b && g.kalem.length === 1 && iptalKod.indexOf(b) < 0 && g.sevk.length <= 1, sv = g.sevk.filter(function (r) { return r.sevk_edilen_adet > 0 || r.son_irsaliye_tarihi || r.irsaliye_no; }), ts = g.sevk.filter(function (r) { return r.teslim_adet > 0; });
      var sk = g.kalem.filter(function (s) { return s.irsaliye_tarihi || (s.irsaliye_nolar || []).length; }), tk = g.kalem.filter(function (s) { return s.teslim_tarihi || s.teslim_edilen_miktar > 0; });
      var ist = topla(g.kalem, function (s) { return s.miktar; }), sa = kesin ? topla(sv, function (r) { return r.sevk_edilen_adet; }) : null, ta = tk.length ? topla(tk, function (s) { return s.teslim_edilen_miktar; }) : (kesin ? topla(ts, function (r) { return r.teslim_adet; }) : null);
      var tTam = tk.length === g.kalem.length && g.kalem.every(function (s) { return s.teslim_durum === 'tamamlandi' || (s.miktar > 0 && s.teslim_edilen_miktar >= s.miktar); }) || (kesin && !tk.length && ta != null && ist > 0 && ta >= ist);
      return { n: g.kalem.length, sv: sv, sk: sk, sevkVar: !!(sv.length || sk.length), sa: sa, sTam: sa != null ? ist > 0 && sa >= ist : tTam, sn: kesin ? 1 : sk.length || null, tk: tk, tesVar: !!(tk.length || ts.length), ta: ta, tTam: tTam, tn: tk.length || (kesin ? 1 : null) };
    });
    var kacG = function (l, f) { var n = topla(l, function (g) { return g[f]; }); return k.length > 1 && n != null && n < k.length ? n + ' / ' + k.length + ' ' + T('kalem') : ''; };
    var duz = function (l, f) { return [].concat.apply([], l.map(f)); };
    var gs = gl.filter(function (g) { return g.sevkVar; }), gt = gl.filter(function (g) { return g.tesVar; }), bs = bagsiz.filter(function (r) { return r.sevk_edilen_adet > 0 || r.son_irsaliye_tarihi || r.irsaliye_no; }), bt = bagsiz.filter(function (r) { return r.teslim_adet > 0; });
    var belgeNo = tek(duz(x.belge || [], function (b) { return (b.irsaliye_no || []).concat(b.eirsaliye_no || []); })), sNo = tek(duz(gs, function (g) { return duz(g.sk, function (s) { return s.irsaliye_nolar || []; }).concat(g.sv.map(function (r) { return r.irsaliye_no; })); }).concat(bs.map(function (r) { return r.irsaliye_no; })));
    var sevkVar = gs.length + bs.length > 0, belgeden = !sevkVar && belgeNo.length > 0;
    koy('İrsaliye / sevk', !sevkVar ? (belgeden ? 'kismi' : 'yok') : (!bs.length && gs.length === gl.length && gs.every(function (g) { return g.sTam; }) ? 'tam' : 'kismi'),
      gunler(duz(gs, function (g) { return g.sk.map(function (s) { return s.irsaliye_tarihi; }).concat(g.sv.map(function (r) { return r.son_irsaliye_tarihi; })); }).concat(bs.map(function (r) { return r.son_irsaliye_tarihi; }))),
      [no('İrsaliye', sNo.length ? sNo : belgeNo), bs.length ? '' : adet(topla(gs, function (g) { return g.sa; }), miktar), kacG(gs, 'sn')], ['dmo-siparisler', 'dmo-nakliyat', 'dmo-teslim-belge'], !gs.length || gs.some(function (g) { return g.sa == null; }) ? T('adet bilinmiyor') : '');
    koy('Teslim', !(gt.length + bt.length) ? 'yok' : (!bt.length && gt.length === gl.length && gt.every(function (g) { return g.tTam; }) ? 'tam' : 'kismi'), gunler(duz(gt, function (g) { return g.tk.map(function (s) { return s.teslim_tarihi; }); })),
      [bt.length ? '' : adet(topla(gt, function (g) { return g.ta; }), miktar), kacG(gt, 'tn')], ['dmo-siparisler', 'dmo-nakliyat'], !gt.length || gt.some(function (g) { return g.ta == null; }) ? T('adet bilinmiyor') : '');
    var kk = k.filter(function (s) { return s.muayene_tarihi || dolu(s.muayene_durum_portal); }), kabul = kk.filter(function (s) { return /^olumlu/i.test(String(s.muayene_durum_portal || '')); });
    var sonuc = tek(kk.length ? kk.map(function (s) { return dolu(s.muayene_durum_portal) ? T(String(s.muayene_durum_portal).replace(/\.$/, '')) : ''; }) : mua.map(function (m) { return MM.muayeneAd[m.durum] ? T(MM.muayeneAd[m.durum]) : String(m.durum_portal || '').replace(/\.$/, ''); }));
    koy('Kabul (muayene)', hal(kk.length ? kk : mua, k.length > 0 && kabul.length === k.length), gunler((kk.length ? kk : mua).map(function (s) { return s.muayene_tarihi; })), [sonuc.join(' · '), kk.length ? kac(kk) : ''], ['dmo-siparisler', 'dmo-muayene'], kabul.length ? '' : k.length && kk.length === k.length && kk.every(function (s) { return dolu(s.muayene_durum_portal); }) ? T('kabul yok') : T('kabul doğrulanmadı'));
    var fk = k.filter(function (s) { return dolu(s.fatura_no); });
    koy('Fatura', hal(fk, fk.length === k.length), gunler(fk.map(function (s) { return s.fatura_tarihi; })), [no('Fatura', fk.map(function (s) { return String(s.fatura_no).trim(); })), kac(fk)], ['dmo-siparisler']);
    if (fiyat) a.push({ ad: T('Ödeme'), durum: 'yok', tarih: '', satir: [], bos: T('Sipariş bazında ödeme kaydı yok') });
     
    var sv = a[1], te = a[2], ka = a[3], ek = function (e, m, y) { return T(m) + (e.durum === 'yok' && !e.bos ? ', ' + T(y) : ''); }, su = '';
    if (k.length) su = iptal.length === hepsi.length ? T('Sipariş iptal') : te.durum === 'tam' ? (ka.durum === 'tam' ? T('Teslim ve kabul edildi') : ka.durum === 'kismi' ? T('Teslim edildi, kabul tamamlanmadı') : ek(ka, 'Teslim edildi', 'kabul kaydı yok')) : te.durum === 'kismi' ? T('Kısmen teslim edildi')
      : sv.durum === 'tam' ? ek(te, 'Sevk edildi', 'teslim kaydı yok') : sv.durum === 'kismi' && (belgeden || !gs.length || gs.some(function (g) { return g.sa == null; })) ? ek(te, 'İrsaliye kesildi', 'teslim kaydı yok') : sv.durum === 'kismi' ? T('Kısmen sevk edildi') : ek(sv, 'Sipariş alındı', 'irsaliye kaydı yok');
    return { su: su, belirsiz: !!x.belirsiz, iptal: hepsi.length > 0 && iptal.length === hepsi.length, kismenIptal: iptal.length && iptal.length < hepsi.length ? iptal.length + ' ' + T('kalem iptal') : '', son: gunler(k.map(function (s) { return s.son_teslim; })), ekSure: gunler(k.map(function (s) { return s.ek_sure_durum === 'onaylandi' ? s.ek_sure_son_tarih : ''; })), asama: a };
  }
  function ykSurecKart(x) {
    var h = MM.gr.h, s = ykSurec(x);
    return h('div', { sinif: 'yk-surec' }, [
      h('h3', { sinif: 'yk-su' + (s.iptal ? ' iptal' : ''), metin: s.su || T('Sipariş süreci') }),
      s.son || s.kismenIptal ? h('div', { sinif: 'yk-sontes' }, [s.son ? h('span', {}, [T('Son teslim') + ' ', h('b', { metin: s.son })]) : null, s.ekSure ? h('span', {}, [T('Onaylı ek süre') + ' ', h('b', { metin: s.ekSure })]) : null, s.kismenIptal ? h('span', { metin: s.kismenIptal }) : null].filter(Boolean)) : null,
      s.belirsiz ? h('p', { sinif: 'soluk kucuk', metin: T('Bu numara iki şirkette de var; şirketi yazmayan hareketler gösterilmedi.') }) : null,
      h('ol', { sinif: 'yk-asamalar' }, s.asama.map(function (e) {
        var bos = e.durum === 'yok' ? (e.bos || T('Kayıt yok')) : '';
        return h('li', { sinif: 'yk-asama ' + e.durum }, [
          h('div', { sinif: 'yk-asama-ust' }, [h('b', { metin: e.ad }), e.durum === 'kismi' ? h('span', { sinif: 'yk-tur', metin: e.etiket }) : null, h('span', { sinif: 'yk-asama-tarih', metin: bos || e.tarih || T('Tarih yok') })].filter(Boolean)),
          !bos && e.satir.length ? h('div', { sinif: 'yk-asama-alt', metin: e.satir.join(' · ') }) : null].filter(Boolean));
      }))].filter(Boolean));
  }
  MM.ykSurec = ykSurec; MM.ykEkle = ykEkle;
  function ykFiyatGor() { var V = window.MMVeri; return !!V && typeof V.ozelErisim === 'function' && !!V.ozelErisim('dmo-fiyat-gor'); }
   
  function ykSiparisTl() {
    if (!ykFiyatGor()) return Promise.resolve(null);
    return Promise.all([ykOku('dmo-siparisler'), window.MMVeri.oku('dmo', 'dmo-fiyat', 'dmo-fiyat-gor')]).then(function (p) {
      if (!ykFiyatGor()) return null;
      var d = p[0] || {}, f = (p[1] && p[1].veri) || {}, id = (f.kimlik && f.kimlik.uretim_id) || f.uretim_id, m = {}, gor = {};
      if (!f.uretim_zamani || f.uretim_zamani !== d.uretim_zamani || ((id != null || d.uretim_id != null) && id !== d.uretim_id)) return { hata: 1 };
      (d.siparisler || []).forEach(function (s) { if (s) gor[s.satir_id] = (gor[s.satir_id] || 0) + 1; });
      (f.siparisler || []).forEach(function (s) { if (s && typeof s.tutar_kdv_haric_tl === 'number') m[s.satir_id] = gor[s.satir_id] > 1 || s.satir_id in m ? null : s.tutar_kdv_haric_tl; }); return { m: m };   
    }).then(null, function (e) { return e && e.http === 403 ? null : { hata: 1 }; });
  }
   
  function belgeBagli(b, x) {   
    if ((b.siparis_no || []).map(String).indexOf(x.no) < 0) return false;
    var f = (b.eslesmeler || []).filter(function (e) { return e && String(e.siparis_no) === x.no; }).map(function (e) { return e.firma || ''; });
    return f.length ? f.indexOf(x.firma) >= 0 : !x.firma;
  }
  function ykEkle(l, v, tl) {
    var tb = v['dmo-teslim-belge'] || {};
    l.forEach(function (x) {
      var al = function (r) { if (!r || String(r.siparis_no) !== x.no) return false; if (!r.firma && x.ikiFirma) { x.belirsiz = true; return false; } return !x.firma || !r.firma || r.firma === x.firma; };
      x.sevk = (((v['dmo-nakliyat'] || {}).sevk_satirlari || {}).satirlar || []).filter(al); x.mua = ((v['dmo-muayene'] || {}).muayene || []).filter(al); x.tl = tl;
      var ids = (tb.siparis_belge || {})[x.firma + '|' + x.no] || [];
      x.belge = (tb.belgeler || []).filter(function (b) { return b && (ids.indexOf(b.id) >= 0 || belgeBagli(b, x)); });
    });
    return l;
  }
  function ykKalemKart(s) {
    var h = MM.gr.h, satir = function (ad, deger) { return h('span', { sinif: 'yk-alan' }, [h('span', { sinif: 'soluk kucuk', metin: ad + ' ' }), h('b', { metin: deger })]); };
    var sipAd = s.siparis_durum && s.siparis_durum !== 'acik' ? (YK_SIPARIS[s.siparis_durum] ? T(YK_SIPARIS[s.siparis_durum]) : '') : '';   
    var durum = [YK_TESLIM[s.teslim_durum] ? T(YK_TESLIM[s.teslim_durum]) : '', sipAd].filter(Boolean).join(' · ');
    return h('div', { sinif: 'yk-sip' }, [
      h('div', { sinif: 'yk-sip-ad', metin: s.__ad || T('Ürün') }),
      h('div', { sinif: 'yk-alanlar' }, [
        s.siparis_tarihi ? satir(T('Sipariş'), ykTarih(s.siparis_tarihi)) : null,
        s.miktar != null ? satir(T('Adet'), ykAdet(s.miktar)) : null,
        s.teslim_edilen_miktar != null ? satir(T('Teslim edilen'), ykAdet(s.teslim_edilen_miktar)) : null,
        s.kalan_miktar != null && s.kalan_miktar >= 0 ? satir(T('Kalan'), ykAdet(s.kalan_miktar)) : null,
        s.son_teslim ? satir(T('Son teslim'), ykTarih(s.son_teslim)) : null,
        durum ? satir(T('Durum'), durum) : null].filter(Boolean))]);
  }
  function ykHarKart(e) {
    var h = MM.gr.h;
    return h('div', { sinif: 'yk-har' }, [
      h('div', { sinif: 'yk-har-ust' }, [h('span', { sinif: 'yk-tur', metin: e.tur }), h('span', { sinif: 'soluk kucuk', metin: ykTarih(e.tarih) || T('Tarih yok') })]),
      h('div', { sinif: 'yk-har-baslik', metin: e.baslik }),
      e.detay ? h('div', { sinif: 'soluk kucuk yk-har-detay', metin: e.detay }) : null].filter(Boolean));
  }
  function ykCiz(sorgu) {
    var h = MM.gr.h, g = ykDurum.govde, n = ykNorm(sorgu);
    g.textContent = '';
    if (!ykErisim()) { g.appendChild(h('p', { sinif: 'soluk', metin: T('Bu bölüme erişiminiz yok.') })); return; }
    if (!MM.ykTani(sorgu)) { g.appendChild(h('p', { sinif: 'soluk', metin: T('YK numarası yazın (ör. Y_K4869_02_7177 ya da K4869).') })); return; }
    g.appendChild(h('p', { sinif: 'soluk', metin: T('Okunuyor…') }));
    var an = n;
    Promise.all([Promise.all(YK_DOSYA.map(ykOku)), acilYukle(), ykFaturaTl(an), ykSiparisTl()]).then(function (p) {   
      var liste = p[0];
      if (!ykDurum.kap || ykNorm(ykDurum.girdi.value) !== an) return;   
      g.textContent = '';
      var v = { ykFaturaTl: p[2] }; YK_DOSYA.forEach(function (d, i) { v[d] = liste[i]; });
      if (!liste.some(Boolean)) { g.appendChild(h('p', { sinif: 'soluk', metin: T('Sipariş verisi şu an alınamadı.') })); return; }
      var sonuc = ykEkle(ykFirmali(an, v), v, p[3]), tam = sonuc.filter(function (x) { return ykNorm(x.no) === an; }); if (tam.length || ykDurum.tam === an) sonuc = tam; if (ykDurum.firma && ykDurum.firma.indexOf(an + '|') === 0) sonuc = sonuc.filter(function (x) { return !x.ikiFirma || an + '|' + x.firma === ykDurum.firma; });   
      var yenile = function () { if (ykDurum.kap && ykNorm(ykDurum.girdi.value) === an) ykCiz(ykDurum.girdi.value); };   
      if (!sonuc.length && YK_DOSYA.some(function (x) { return ykHata[x]; })) { g.appendChild(h('p', { sinif: 'soluk', metin: T('Sipariş verisi şu an alınamadı.') })); return; }   
      if (!sonuc.length || MM.ykMod(sorgu, sonuc) === 'detay') { ykGovdeKur(sonuc, yenile).forEach(function (x) { g.appendChild(x); }); return; }
      var sec = function (no, firma) { ykDurum.girdi.value = no; ykDurum.firma = firma ? ykNorm(no) + '|' + firma : ''; ykCiz(no); };
      var ciz = function (tumu) {
        g.textContent = '';
        ykListeKur(sonuc, tumu, sec, function () { ciz(true); }).forEach(function (x) { g.appendChild(x); });
      };
      ciz(false);
    });
  }
   
  function ykListeKur(sonuc, tumu, sec, genislet) {
    var h = MM.gr.h, out = [], gor = tumu ? sonuc : sonuc.slice(0, 30);
    gor.forEach(function (x) {
      out.push(h('button', { type: 'button', sinif: 'yk-sip yk-satir', onclick: function () { sec(x.no, x.ikiFirma ? x.firma : ''); } }, [
        h('span', { sinif: 'yk-sip-ad', metin: x.no + (x.ikiFirma ? ' · ' + x.firma : '') }),
        h('span', { sinif: 'yk-alanlar' }, [
          h('span', { sinif: 'yk-alan', metin: MM.adTam(x.hastane || T('Hastane bilgisi yok')) }),
          x.kalem.length ? h('span', { sinif: 'yk-alan soluk', metin: x.kalem.length === 1 ? T('1 kalem') : x.kalem.length + ' ' + T('kalem') }) : null,
          acilAnahtarlar(x).map(function (no) { return acilRozet(no, x.firma); }).filter(Boolean)[0]].filter(Boolean))]));   
    });
    if (!tumu && sonuc.length > 30) out.push(h('button', { type: 'button', sinif: 'mini-dugme yk-tumu', onclick: genislet }, [T('Tümünü gör') + ' (' + sonuc.length + ')']));
    return out;
  }
  MM.ykListeKur = ykListeKur;
   
  function ykGovdeKur(sonuc, yenile) {
    var h = MM.gr.h, out = [];
    if (!sonuc.length) return [h('p', { sinif: 'soluk', metin: T('Bu YK numarasıyla kayıt bulunamadı.') })];
    sonuc.slice(0, 20).forEach(function (x) {
      out.push(h('section', { sinif: 'yk-grup' }, [
        h('h2', { sinif: 'yk-hastane', metin: MM.adTam(x.hastane || T('Hastane bilgisi yok')) }),
        h('div', { sinif: 'yk-no', metin: x.no + (x.ikiFirma ? ' · ' + x.firma : '') + (x.il ? ' · ' + x.il : '') }),
        (function () {
          var ks = acilAnahtarlar(x), satirlar = ks.map(function (no) {
            var r = acilRozet(no, x.firma), d = acilDugme(no, x.firma, yenile);
            return r || d ? h('div', { sinif: 'yk-acil' }, [ks.length > 1 ? h('span', { sinif: 'soluk kucuk', metin: no }) : null, r, d].filter(Boolean)) : null;
          }).filter(Boolean);
          return satirlar.length ? h('div', { sinif: 'yk-acil-grup' }, satirlar) : null;
        })(),
        ykSurecKart(x),
        h('h3', { sinif: 'hya-grup', metin: T('Siparişler') + (x.kalem.length ? ' (' + x.kalem.length + ')' : '') })].filter(Boolean).concat(x.kalem.length ? x.kalem.map(ykKalemKart) : [h('p', { sinif: 'soluk', metin: T('Sipariş kalemi bilgisi yok') })], [
        h('h3', { sinif: 'hya-grup', metin: T('Hareketler') + ' (' + x.har.length + ')' })], x.har.length ? x.har.map(ykHarKart) : [h('p', { sinif: 'soluk', metin: T('Bu YK için henüz hareket kaydı yok.') })])));
    });
    if (sonuc.length > 20) out.push(h('p', { sinif: 'soluk kucuk', metin: T('İlk 20 YK gösterildi; aramayı daraltın.') }));
    return out;
  }
   
  function ykFirmali(n, v) {
    var f = {}, tb = v['dmo-teslim-belge'] || {}, koy = function (no, fr) { if (no != null && fr && ykNorm(no).indexOf(n) >= 0) { var a = f[no] = f[no] || {}; a[fr] = 1; } };
    ((v['dmo-siparisler'] || {}).siparisler || []).concat(((v['dmo-nakliyat'] || {}).sevk_satirlari || {}).satirlar || [], (v['dmo-muayene'] || {}).muayene || []).forEach(function (r) { if (r) koy(r.siparis_no, r.firma); });
    Object.keys(tb.siparis_belge || {}).forEach(function (a) { var p = a.split('|'); koy(p.slice(1).join('|'), p[0]); });
    var iki = Object.keys(f).filter(function (no) { return Object.keys(f[no]).length > 1; }), hepsi = ykTopla(n, v); if (!iki.length) return hepsi;
    var out = [];
    hepsi.forEach(function (x) {
      if (iki.indexOf(x.no) < 0) { out.push(x); return; }
      Object.keys(f[x.no]).sort().reverse().forEach(function (fr) {
        var suz = function (l) { return (l || []).filter(function (r) { return r && r.firma === fr; }); }, sb = {}, ids = {}, a = fr + '|' + x.no;
        if ((tb.siparis_belge || {})[a]) { sb[a] = tb.siparis_belge[a]; sb[a].forEach(function (i) { ids[i] = 1; }); }
        var w = Object.assign({}, v, { 'dmo-siparisler': { siparisler: suz((v['dmo-siparisler'] || {}).siparisler) }, 'dmo-nakliyat': { sevk_satirlari: { satirlar: suz(((v['dmo-nakliyat'] || {}).sevk_satirlari || {}).satirlar) } },
          'dmo-muayene': { muayene: suz((v['dmo-muayene'] || {}).muayene) }, 'dmo-teslim-belge': { siparis_belge: sb, belgeler: (tb.belgeler || []).filter(function (b) { return b && ids[b.id]; }) } });
        ykTopla(ykNorm(x.no), w).forEach(function (y) { if (y.no === x.no) { y.firma = fr; y.ikiFirma = true; out.push(y); } });
      });
    });
    return out;
  }
  MM.ykTopla = ykTopla; MM.ykFirmali = ykFirmali; MM.ykGovdeKur = ykGovdeKur;
   
  function ykKapat() { if (!ykDurum.kap) return; if (ykDurum.adim && history.state && history.state.mmYk) history.back(); else ykSil(true); }
  window.addEventListener('popstate', function () { if (ykDurum.kap && !(history.state && history.state.mmYk)) ykSil(true); });
  window.addEventListener('hashchange', function () { sonHash = null; if (ykDurum.kap) ykSil(false); });
  function ykSil(donusVar) {
    var d = ykDurum; if (!d.kap) return; var donus = donusVar ? d.donus : null; d.donus = null; d.adim = false;
    if (d.gorunur) { d.gorunur(); d.gorunur = null; }
    d.kap.remove(); d.kap = null; document.body.style.overflow = d.eskiTasma || '';
    if (donus) {   
      var ac = function () { window.removeEventListener('popstate', ac); setTimeout(donus, 0); };
      if (history.state && history.state.mmk) window.addEventListener('popstate', ac); else ac();
      return;
    }
    if (d.sonOdak && d.sonOdak.focus) { try { d.sonOdak.focus(); } catch (e) { } }
  }
  function ykAc(sorgu, donus, bekle, tam) {   
    if (ykDurum.kap || !MM.gr || ykKisitli() || !ykErisim()) return null;
    var h = MM.gr.h, d = ykDurum;
    d.sonOdak = document.activeElement; d.eskiTasma = document.body.style.overflow; document.body.style.overflow = 'hidden';
    d.girdi = h('input', { type: 'search', sinif: 'eld-arama yk-girdi', placeholder: 'YK numarası (ör. Y_K4869_02_7177)', 'aria-label': 'YK numarası ara', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
    d.govde = h('div', { sinif: 'yk-govde', role: 'region', 'aria-live': 'polite' });
    var kapat = h('button', { type: 'button', sinif: 'mini-dugme yk-kapat', 'aria-label': 'Kapat', onclick: ykKapat }, ['Kapat']);
    d.kap = h('div', { sinif: 'yk-kap', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'YK ekranı' }, [h('div', { sinif: 'yk-ust' }, [d.girdi, kapat]), d.govde]);
    if (!document.getElementById('yk-stil')) {
      var s = document.createElement('style'); s.id = 'yk-stil';
      s.textContent = '.yk-kap{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10000;background:var(--yuzey,#fff);color:var(--yazi,#111);display:flex;flex-direction:column;padding:calc(16px + env(safe-area-inset-top,0px)) 16px 16px;box-sizing:border-box;max-width:100%}' +
        '.yk-ust{display:flex;gap:8px;align-items:center;max-width:860px;width:100%;margin:0 auto 12px}.yk-girdi{flex:1;min-width:0;min-height:44px;font-size:16px}.yk-kapat{min-height:44px;min-width:44px}' +
        '.yk-govde{flex:1;overflow-y:auto;max-width:860px;width:100%;margin:0 auto;box-sizing:border-box}.yk-grup{margin-bottom:20px}' +
        '.yk-hastane{font-size:18px;margin:0 0 2px;overflow-wrap:anywhere}.yk-no{font-weight:600;overflow-wrap:anywhere;margin-bottom:4px}' +
        '.yk-sip,.yk-har{padding:10px 12px;border:1px solid var(--cizgi,#ddd);border-radius:var(--r-t,8px);margin-bottom:6px;background:var(--yuzey,#fff);box-sizing:border-box;overflow-wrap:anywhere}' +
        '.yk-sip-ad,.yk-har-baslik{font-weight:600;overflow-wrap:anywhere}.yk-alanlar{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:4px}.yk-alan{overflow-wrap:anywhere}' +
        '.yk-har-ust{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin-bottom:2px}.yk-tur{font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--yuzey2,#f3f3f3);overflow-wrap:anywhere}.yk-har-detay{overflow-wrap:anywhere}' +
        '.yk-satir{display:block;width:100%;text-align:left;min-height:44px;font:inherit;color:inherit;cursor:pointer}.yk-tumu{min-height:44px;margin:4px 0 12px}.yk-acil{margin:4px 0}' +
        '.yk-surec{margin:14px 0 18px}.yk-su{font-size:17px;line-height:1.3;margin:0 0 2px;overflow-wrap:anywhere}.yk-su.iptal{color:var(--kritik,#b3261e)}.yk-sontes{display:flex;flex-wrap:wrap;gap:2px 14px;margin-bottom:10px}' +
        '.yk-asamalar{list-style:none;margin:0;padding:0}.yk-asama{position:relative;padding:0 0 14px 26px}.yk-asama:last-child{padding-bottom:0}.yk-asama:before{content:"";position:absolute;left:3px;top:4px;width:12px;height:12px;border-radius:50%;box-sizing:border-box;border:2px solid var(--yazi2,#777);background:var(--yuzey,#fff);z-index:1}' +
        '.yk-asama:not(:last-child):after{content:"";position:absolute;left:8px;top:14px;bottom:-6px;width:2px;background:var(--cizgi,#ddd)}.yk-asama.tam:before{background:var(--iyi,#1b7f4b);border-color:var(--iyi,#1b7f4b)}.yk-asama.kismi:before{background:linear-gradient(90deg,var(--iyi,#1b7f4b) 50%,var(--yuzey,#fff) 50%);border-color:var(--iyi,#1b7f4b)}' +
        '.yk-asama-ust{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:baseline}.yk-asama-tarih{margin-left:auto;font-variant-numeric:tabular-nums}.yk-asama.yok .yk-asama-ust b,.yk-asama.yok .yk-asama-tarih{color:var(--yazi2,#666);font-weight:500}.yk-asama-alt{color:var(--yazi2,#555);font-size:14px;overflow-wrap:anywhere;margin-top:2px}';
      document.head.appendChild(s);
    }
    document.body.appendChild(d.kap); d.donus = typeof donus === 'function' ? donus : null; d.gorunur = MM.gorunurAlan ? MM.gorunurAlan(d.kap) : null;
    try { history.pushState({ mmYk: 1 }, '', location.href); d.adim = true; } catch (e) { d.adim = false; }
    d.kap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); ykKapat(); } });
    d.girdi.addEventListener('input', function () { d.is++; d.tam = ''; d.firma = ''; ykCiz(d.girdi.value); });
    d.girdi.value = sorgu || ''; d.tam = tam ? ykNorm(sorgu) : ''; d.firma = ''; var is0 = d.is = (d.is || 0) + 1;
    acilYukle(true);   
    if (bekle) d.govde.appendChild(h('p', { sinif: 'soluk', metin: T('Okunuyor…') })); else ykCiz(d.girdi.value);
    if (!sorgu && !bekle) d.girdi.focus(); else kapat.focus({ preventScroll: true });   
    var kap = d.kap;
    return { acik: function () { return ykDurum.kap === kap && d.is === is0; }, goster: function (soz, l) { d.girdi.value = soz; d.govde.textContent = ''; l.forEach(function (x) { d.govde.appendChild(x); }); },
      kapat: function (sonra) { d.donus = null; if (d.adim) { var bir = function () { window.removeEventListener('popstate', bir); setTimeout(sonra, 0); }; window.addEventListener('popstate', bir); history.back(); } else { ykSil(false); sonra(); } } };
  }
  MM.ykAc = ykAc; MM.ykKapat = ykKapat; MM.ykErisim = ykErisim;

  function baslat() {
    hyaBaslat();
    var qy = new URLSearchParams(location.search).get('yk');   
    if (qy) setTimeout(function () { ykAc(qy); }, 700);
    icerik = document.getElementById('icerik'); if (!icerik || !MM.gr) return;
    new MutationObserver(planla).observe(icerik, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { planla(); });
    new MutationObserver(function () { if (TEK[modulId()]) planla(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });   
    window.addEventListener('resize', function () { if (window.innerWidth !== sonEn) { sonEn = window.innerWidth; yonZaman = Date.now(); tikZaman = 0; } if (TEK[modulId()]) planla(); });   
    icerik.addEventListener('input', function (e) { if (e.isTrusted && e.target.matches && e.target.matches(MODUL_ARA)) { tasinan = ''; devir = null; } }, true);   
    icerik.addEventListener('click', sekmeTik, true);
    document.addEventListener('click', function (e) { if (e.isTrusted && !(kutu && kutu.kutu.contains(e.target))) tikZaman = Date.now(); }, true);
    var qa = new URLSearchParams(location.search).get('ara');   
    setTimeout(function () { calis(); if (qa && kutu && !(modulId() === 'siparis' && !tekMi())) { kutu.girdi.value = qa; kutu.uygula(true); } }, qa ? 600 : 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
