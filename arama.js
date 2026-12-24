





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

   
  var icerik = null, kutu = null, rota = '', obsBekle = false;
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
    if (hyaDurum.dizin) return Promise.resolve(hyaDurum.dizin);
    if (hyaDurum.yukleniyor) return hyaDurum.yukleniyor;
    var V = window.MMVeri, klasorler = hyaErisilebilir();
     
    var sipOku = !ykKisitli() && ykErisim() ? V.oku('dmo', 'dmo-siparis-ozet').then(function (r) { return (r && r.veri && r.veri.siparisler) || []; }, function () { return []; }) : Promise.resolve([]);
    var oku = klasorler.map(function (k) {
      return V.oku(k, 'arama-dizin').then(function (r) { return { k: k, v: r && r.veri }; }, function () { return null; });   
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
          var z = k.t + '|' + k.a + '|' + k.r; if (gor[z]) return; gor[z] = 1;
          kayit.push({ t: String(k.t || ''), a: MM.adTam(k.a), b: String(k.b || ''), r: k.r, d: String(k.d || ''), n: norm(k.a + ' ' + (k.b || '')), na: norm(k.a) });
        });
        (Array.isArray(x.v.ozet_degisen) ? x.v.ozet_degisen : []).forEach(function (k) {
          if (k && typeof k.a === 'string' && HYA_ROTA.test(String(k.r || ''))) bugun.push({ t: String(k.t || ''), a: k.a, b: String(k.b || ''), r: k.r, d: String(k.d || '') });
        });
      });
      var gb = {};
      bugun = bugun.filter(function (k) { var z = k.t + '|' + k.a + '|' + k.r; if (gb[z]) return false; gb[z] = 1; return true; });
      bugun.sort(function (a, b) { return a.d < b.d ? 1 : (a.d > b.d ? -1 : 0); });
      hyaDurum.dizin = kayit; hyaDurum.bugun = bugun.slice(0, 10); hyaDurum.kaynakSayi = kaynak; hyaDurum.yukleniyor = false;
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
  function hyaSatir(k) {
    var h = MM.gr.h;
    var bag = MM.okunurAlt([k.b, k.d].filter(Boolean).join(' · '));
    return h('a', { href: k.r, sinif: 'hya-sonuc', onclick: function (e) { e.preventDefault(); hyaGit(k.r); } }, [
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
    yukle: function () { return hyaYukle().then(function (d) { return d; }, function () { hyaDurum.dizin = hyaDurum.dizin || []; return hyaDurum.dizin; }); },
    ara: function (q) { var n = norm(q).trim().replace(/\s+/g, ' '); return n ? hyaAra(n, true) : []; },
    tur: function (t) { for (var i = 0; i < HYA_TUR.length; i++) if (HYA_TUR[i][0] === t) return HYA_TUR[i][1]; return String(t || ''); },
    git: hyaGit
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
  function ykOku(dosya) {
    if (!ykYuk[dosya]) ykYuk[dosya] = window.MMVeri.oku('dmo', dosya).then(function (r) { return (r && r.veri) || {}; }, function () { delete ykYuk[dosya]; return null; });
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
        return m;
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
    Promise.all([Promise.all(YK_DOSYA.map(ykOku)), acilYukle(), ykFaturaTl(an)]).then(function (p) {   
      var liste = p[0];
      if (!ykDurum.kap || ykNorm(ykDurum.girdi.value) !== an) return;   
      g.textContent = '';
      var v = { ykFaturaTl: p[2] }; YK_DOSYA.forEach(function (d, i) { v[d] = liste[i]; });
      if (!liste.some(Boolean)) { g.appendChild(h('p', { sinif: 'soluk', metin: T('Sipariş verisi şu an alınamadı.') })); return; }
      var sonuc = ykTopla(an, v);
      var yenile = function () { if (ykDurum.kap && ykNorm(ykDurum.girdi.value) === an) ykCiz(ykDurum.girdi.value); };   
      if (!sonuc.length || MM.ykMod(sorgu, sonuc) === 'detay') { ykGovdeKur(sonuc, yenile).forEach(function (x) { g.appendChild(x); }); return; }
      var sec = function (no) { ykDurum.girdi.value = no; ykCiz(no); };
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
      out.push(h('button', { type: 'button', sinif: 'yk-sip yk-satir', onclick: function () { sec(x.no); } }, [
        h('span', { sinif: 'yk-sip-ad', metin: x.no }),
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
        h('div', { sinif: 'yk-no', metin: x.no + (x.il ? ' · ' + x.il : '') }),
        (function () {
          var ks = acilAnahtarlar(x), satirlar = ks.map(function (no) {
            var r = acilRozet(no, x.firma), d = acilDugme(no, x.firma, yenile);
            return r || d ? h('div', { sinif: 'yk-acil' }, [ks.length > 1 ? h('span', { sinif: 'soluk kucuk', metin: no }) : null, r, d].filter(Boolean)) : null;
          }).filter(Boolean);
          return satirlar.length ? h('div', { sinif: 'yk-acil-grup' }, satirlar) : null;
        })(),
        h('h3', { sinif: 'hya-grup', metin: T('Siparişler') + (x.kalem.length ? ' (' + x.kalem.length + ')' : '') })].filter(Boolean).concat(x.kalem.length ? x.kalem.map(ykKalemKart) : [h('p', { sinif: 'soluk', metin: T('Sipariş kalemi bilgisi yok') })], [
        h('h3', { sinif: 'hya-grup', metin: T('Hareketler') + ' (' + x.har.length + ')' })], x.har.length ? x.har.map(ykHarKart) : [h('p', { sinif: 'soluk', metin: T('Bu YK için henüz hareket kaydı yok.') })])));
    });
    if (sonuc.length > 20) out.push(h('p', { sinif: 'soluk kucuk', metin: T('İlk 20 YK gösterildi; aramayı daraltın.') }));
    return out;
  }
  MM.ykTopla = ykTopla; MM.ykGovdeKur = ykGovdeKur;
  function ykKapat() {
    var d = ykDurum; if (!d.kap) return;
    d.kap.remove(); d.kap = null; document.body.style.overflow = d.eskiTasma || '';
    if (d.sonOdak && d.sonOdak.focus) { try { d.sonOdak.focus(); } catch (e) { } }
  }
  function ykAc(sorgu) {
    if (ykDurum.kap || !MM.gr || ykKisitli() || !ykErisim()) return;
    var h = MM.gr.h, d = ykDurum;
    d.sonOdak = document.activeElement; d.eskiTasma = document.body.style.overflow; document.body.style.overflow = 'hidden';
    d.girdi = h('input', { type: 'search', sinif: 'eld-arama yk-girdi', placeholder: 'YK numarası (ör. Y_K4869_02_7177)', 'aria-label': 'YK numarası ara', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
    d.govde = h('div', { sinif: 'yk-govde', role: 'region', 'aria-live': 'polite' });
    var kapat = h('button', { type: 'button', sinif: 'mini-dugme yk-kapat', 'aria-label': 'Kapat', onclick: ykKapat }, ['Kapat']);
    d.kap = h('div', { sinif: 'yk-kap', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'YK ekranı' }, [h('div', { sinif: 'yk-ust' }, [d.girdi, kapat]), d.govde]);
    if (!document.getElementById('yk-stil')) {
      var s = document.createElement('style'); s.id = 'yk-stil';
      s.textContent = '.yk-kap{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10000;background:var(--yuzey,#fff);color:var(--yazi,#111);display:flex;flex-direction:column;padding:16px;box-sizing:border-box;max-width:100%}' +
        '.yk-ust{display:flex;gap:8px;align-items:center;max-width:860px;width:100%;margin:0 auto 12px}.yk-girdi{flex:1;min-width:0;min-height:44px;font-size:16px}.yk-kapat{min-height:44px;min-width:44px}' +
        '.yk-govde{flex:1;overflow-y:auto;max-width:860px;width:100%;margin:0 auto;box-sizing:border-box}.yk-grup{margin-bottom:20px}' +
        '.yk-hastane{font-size:18px;margin:0 0 2px;overflow-wrap:anywhere}.yk-no{font-weight:600;overflow-wrap:anywhere;margin-bottom:4px}' +
        '.yk-sip,.yk-har{padding:10px 12px;border:1px solid var(--cizgi,#ddd);border-radius:var(--r-t,8px);margin-bottom:6px;background:var(--yuzey,#fff);box-sizing:border-box;overflow-wrap:anywhere}' +
        '.yk-sip-ad,.yk-har-baslik{font-weight:600;overflow-wrap:anywhere}.yk-alanlar{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:4px}.yk-alan{overflow-wrap:anywhere}' +
        '.yk-har-ust{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin-bottom:2px}.yk-tur{font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--yuzey2,#f3f3f3);overflow-wrap:anywhere}.yk-har-detay{overflow-wrap:anywhere}' +
        '.yk-satir{display:block;width:100%;text-align:left;min-height:44px;font:inherit;color:inherit;cursor:pointer}.yk-tumu{min-height:44px;margin:4px 0 12px}.yk-acil{margin:4px 0}';
      document.head.appendChild(s);
    }
    document.body.appendChild(d.kap);
    d.kap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); ykKapat(); } });
    d.girdi.addEventListener('input', function () { ykCiz(d.girdi.value); });
    d.girdi.value = sorgu || '';
    acilYukle(true);   
    ykCiz(d.girdi.value);
    if (!sorgu) d.girdi.focus();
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
