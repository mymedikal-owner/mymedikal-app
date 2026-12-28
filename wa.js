(function (MM) {
  'use strict';
  const yazma = typeof WA_YAZMA !== 'undefined' && WA_YAZMA === true;
  const h = MM.h, t = MM.t;
  const dakika = 60000, tazelik = 2 * dakika;
  const dolu = x => typeof x === 'string' && x.trim().length > 0;
  const kod = x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x);
  const turler = new Map([['resim', 'Fotoğraf'], ['ses', 'Ses'], ['video', 'Video'], ['belge', 'Belge'], ['diger', 'Ek']]);
  const sonuclar = new Map([['gonderildi', 'Gönderildi'], ['teslim', 'Teslim edildi'], ['belirsiz', 'Gönderildiği belirsiz']]);
  function zaman(x) {
    if (typeof x !== 'string') return NaN;
    const z = Date.parse(x);
    return Number.isFinite(z) && new Date(z).toISOString() === x ? z : NaN;
  }
  function taze(d) {
    const yas = d && Date.now() - zaman(d.zaman);
    return !!d && d.surum === 1 && yas >= -dakika && yas < tazelik;
  }
  const sayiMi = n => Number.isSafeInteger(n) && n >= 0;
  function gecerli(d) {
    return taze(d) && (d.degisim === undefined ? d.okunmamis === undefined : kod(d.degisim) && sayiMi(d.okunmamis)) &&
      d.izin === true && kod(d.sohbet) &&
      Array.isArray(d.sablonlar) && d.sablonlar.every(s => s && dolu(s.ad) && dolu(s.metin) && dolu(s.id) &&
        /^[a-z][a-z0-9_]{0,63}$/.test(s.id)) && new Set(d.sablonlar.map(s => s.id)).size === d.sablonlar.length;
  }
  function sahip(s) {
    return (!yazma && s.durum === 'bilinmiyor') || s.durum === 'asistan' || s.durum === 'devraliniyor' ||
      (s.durum === 'insanda' && dolu(s.kimde) && typeof s.bende === 'boolean' && Number.isFinite(zaman(s.bitis)));
  }
  function sohbet(s) {
    return s && (s.okunmamis === undefined || sayiMi(s.okunmamis)) &&
      (s.akis === undefined || kod(s.akis)) && kod(s.id) && dolu(s.ad) && sahip(s) && typeof s.cevapsiz === 'boolean' && mesaj(s.son);
  }
  function mesaj(m) {
    return m && (m.yazan === undefined || dolu(m.yazan)) && Number.isFinite(zaman(m.zaman)) && ['gelen', 'giden'].includes(m.yon) &&
      (m.tur === 'gizli' || turler.has(m.tur) || (m.tur === 'metin' && dolu(m.metin)));
  }
  function sayfa(p) {
    return p && (p.gorulen === undefined || kod(p.gorulen)) &&
      (p.devirler === undefined || (Array.isArray(p.devirler) && p.devirler.every(x => x &&
        dolu(x.kim) && ['devral', 'birak'].includes(x.tur) && Number.isFinite(zaman(x.zaman))))) && sahip(p) && (p.pencereBitis === null || Number.isFinite(zaman(p.pencereBitis))) &&
      (p.onceki === null || kod(p.onceki)) && Array.isArray(p.mesajlar) && p.mesajlar.every(mesaj);
  }
  function icerik(m) {
    if (m.tur === 'metin') return m.metin;
    return m.tur === 'gizli' ? t('Gizli içerik') : t('Ek') + ' · ' + t(turler.get(m.tur));
  }
  function yazan(ad) {
    return !ad || ['Asistan', 'Şirket', 'Siz'].includes(ad) ? t(ad || 'Şirket') : ad;
  }
  function kimde(s) {
    if (!yazma) return t('Yalnız okuma');
    if (s.durum === 'asistan') return t('Asistan yanıtlıyor');
    if (s.durum === 'devraliniyor') return t('Devralınıyor');
    const kalan = Math.ceil((zaman(s.bitis) - Date.now()) / dakika);
    if (kalan <= 0) return t('Süre doldu. Yenileyin.');
    return s.bende ? t('Siz yanıtlıyorsunuz') + ' · ' + kalan + ' ' + t('dk kaldı') : s.kimde + ' ' + t('yanıtlıyor');
  }
  function kimlik() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
  }
  function saat(z) {
    return new Date(z).toLocaleTimeString(window.MM_LOC, { hour: '2-digit', minute: '2-digit' });
  }
  function yazi(sinif, metin) {
    return h('span', { sinif, metin, dir: 'auto', 'data-wa-metin': true });
  }
  function dugme(sinif, ad, tik, ic) {
    return h('button', { sinif, type: 'button', 'aria-label': t(ad), onclick: tik }, ic || [t(ad)]);
  }
  MM.waKur = function (ui) {
    const V = window.MMVeri, oid = ui.hesap().oid;
    if (!oid || !V || !V.waDosya || !V.sohbetAcik().acik) return null;
    const iptal = new AbortController();
    let durum = null, panel = null, secim = null, sayac, yenileme, sira = 0;
    let guncelle = null, kayit = null, yokluyor = false, donuste = false;
    let cihaz, sorun, bag = false, yonet = false, saatFarki = 0;
    function okunamiyor(hata) {
      if (!cihaz?.bagli || !ayni()) return dusur();
      bagGoster(hata?.code === 'ERR_JWE_DECRYPTION_FAILED' ? 'kaldirildi' : 'okuma');
    }
    async function oku(ad, izin) {
      const zarf = await V.waDosya(oid, ad, null, iptal.signal, izin);
      if (!izin()) return null;
      const veri = await cihaz.oku(ad, zarf);
      return izin() ? veri : null;
    }
    const onde = () => !document.hidden && document.visibilityState !== 'hidden';
    function ayni() { return !iptal.signal.aborted && oid === ui.hesap().oid && V.sohbetAcik().acik; }
    function izinli() { return ayni() && gecerli(durum); }
    function sil() {
      if (panel) {
        panel.querySelectorAll('textarea,input').forEach(e => { e.value = ''; });
        panel.textContent = '';
      }
      guncelle = null;
    }
    function ayril() {
      sil(); yonet = false; panel = secim = null; sira++;
    }
    function kapat(don) {
      if (iptal.signal.aborted) return;
      const gorunur = !!panel;
      iptal.abort(); clearInterval(sayac); clearTimeout(yenileme);
      window.removeEventListener('mm-hesap', dusur);
      window.removeEventListener('pagehide', dusur);
      document.removeEventListener('visibilitychange', gorunurluk);
      ayril(); durum = null; bag = false;
      if (cihaz) cihaz.kapat();
      if (kayit) for (const alan of Object.keys(kayit)) delete kayit[alan];
      kayit = null;
      if (don && gorunur) ui.don();
      if (don) ui.degisti();
    }
    function dusur() { kapat(true); }
    function denetle() {
      if (!ayni()) return dusur();
      if (!onde() || donuste) return;
      if (durum && !izinli()) return okunamiyor();
      if (guncelle) guncelle();
    }
    function gorunurluk() {
      clearTimeout(yenileme);
      if (!onde()) {
        
        donuste = true;
        
        if (kayit) {
          const s = kayit;
          if (s.bekliyor && s.bekliyor.eylem === 'ac') {
            s.bekliyor = null;
            s.bilgi = t('Sonuç alınamadı. Yenileyin.');
            if (s === secim) ciz(s);
          }
        }
        if (panel) panel.style.visibility = 'hidden';
      } else durumAl();
    }
    function bagGoster(hata) {
      if (!ayni()) return;
      sorun = hata;
      bag = true;
      donuste = false;
      durum = secim = kayit = null;
      yonet = false;
      ui.degisti();
      if (panel) {
        if (!hata && cihaz?.bekleyen?.bitis > Date.now() && panel.querySelector('.wa-elle')) {
          panel.style.visibility = '';
        } else bagCiz();
      }
      clearTimeout(yenileme);
      if (cihaz?.bagli || (!hata && cihaz?.bekleyen?.bitis > Date.now())) yenileme = setTimeout(durumAl, 5000);
    }
    function bagCiz(hazirla = false, yeniden = false) {
      sil();
      panel.style.visibility = '';
      const no = ++sira;
      const burada = () => ayni() && panel && no === sira;
      const yaz = (ad, r) => V.waDosya(oid, ad, r, iptal.signal, () => burada() && (!yonet || izinli()));
      if (hazirla && cihaz && (!cihaz.bagli || yeniden) && !(cihaz.bekleyen?.bitis > Date.now())) {
        clearTimeout(yenileme);
        panel.textContent = t('Yükleniyor');
        cihaz.baslat(yaz, yeniden).then(() => {
          if (burada()) bagGoster();
        }, () => {
          if (burada()) bagGoster('ret');
        });
        return;
      }
      guncelle = MM.waBag(panel, cihaz, sorun, ui.geri(yonet ? () => {
        if (!izinli()) return okunamiyor();
        yonet = false; secim = kayit; sil();
        if (secim) ciz(secim);
        else yenile(durum).catch(okunamiyor);
      } : ui.don), yaz, hata => {
        if (!burada()) return;
        if (hata === 'oku') return durumAl();
        if (hata === 'yeniden') {
          if (window.confirm(t('Bu cihaz için yeni anahtar oluşturulsun mu?'))) bagCiz(true, true);
          return;
        }
        if (hata === 'kod') return bagCiz(true);
        if (!yonet) return bagGoster(hata);
        clearTimeout(yenileme);
        yenileme = setTimeout(durumAl, 5000);
      }, yonet);
    }
    async function baslat() {
      try { cihaz = await MM.waCihaz(oid); }
      catch (e) { return bagGoster(e.message); }
      if (!ayni()) return cihaz.kapat();
      if (!cihaz.id) return bagGoster();
      durumAl();
    }
    async function durumAl() {
      if (yokluyor || !onde() || iptal.signal.aborted) return;
      if (!donuste && durum && !izinli()) return okunamiyor();
      clearTimeout(yenileme);
      yokluyor = true;
      try {
        if (!cihaz?.id) return bagGoster(sorun);
        const bekleyen = cihaz.bekleyen;
        const d = await oku('wa-durum.json', ayni);
        if (!onde()) return;
        if (!ayni()) return dusur();
        if (bekleyen && !cihaz.bekleyen) {
          Promise.resolve().then(() => navigator.storage?.persist?.()).catch(() => {});
        }
        if (!gecerli(d)) {
          if (cihaz.bagli) return okunamiyor();
          return !d && cihaz.baslat ? bagGoster() : dusur();
        }
        
        saatFarki = Math.min(dakika, Math.max(0, Date.now() - zaman(d.zaman)));
        if (bag && panel) { sil(); sira++; }
        bag = false; sorun = null;
        const once = durum;
        if (once && once.sohbet !== d.sohbet) return dusur();
        if (!yazma) {
          delete d.degisim;
          delete d.okunmamis;
          d.sablonlar = [];
        }
        durum = d;
        donuste = false;
        if (!once || once.okunmamis !== d.okunmamis) ui.degisti();
        if (once && once.degisim && !d.degisim && panel) ui.don();
        if (panel && yonet) return bagCiz();
        denetle();
        if (panel && (!yazma || d.degisim)) {
          const no = sira;
          try { await yenile(d); }
          catch (hata) {
            
            if (no === sira && onde()) okunamiyor(hata);
          }
        }
        if (panel && onde() && izinli()) panel.style.visibility = '';
      } catch (hata) {
        if (onde()) cihaz?.baslat && !cihaz.bagli ? bagGoster() : okunamiyor(hata);
      } finally {
        yokluyor = false;
        if (onde() && izinli()) yenileme = setTimeout(durumAl,
          Math.min(durum.degisim ? 5000 : 45000, tazelik - (Date.now() - zaman(durum.zaman))));
      }
    }
    async function sohbetAl(d) {
      const l = await oku('wa-liste.json', izinli);
      if (!taze(l) || !Array.isArray(l.sohbetler) || l.sohbetler.length !== 1) return null;
      const k = l.sohbetler[0];
      if (!sohbet(k) || k.id !== d.sohbet) return null;
      if (d.degisim && (d.degisim !== l.degisim || k.okunmamis !== d.okunmamis || l.okunmamis !== d.okunmamis)) return null;
      return k;
    }
    async function yenile(d) {
      const no = sira, s = secim;
      const burada = () => onde() && izinli() && panel && no === sira && d === durum;
      if (!s || !yazma || s.degisim !== d.degisim) {
        const k = await sohbetAl(d);
        if (!burada()) return;
        if (!k) return okunamiyor();
        if (!s) {
          if (!kayit) kayit = { id: k.id, taslak: '', bilgi: '', sablon: '' };
          secim = kayit;
          Object.assign(kayit, { ad: k.ad, yeni: false, akis: k.akis, degisim: d.degisim });
          if (kayit.bekliyor) ciz(kayit);
          else islem(kayit, 'ac');
          return;
        }
        s.degisim = d.degisim;
        s.guncel = k;
      }
      if (!yazma || s.bekliyor || !s.guncel) return;
      const k = s.guncel;
      if (!k.akis || s.akis === k.akis) {
        if (s.sayfa) okundu(s, panel.querySelector('.ms-mesajlar'));
        return;
      }
      const eski = s.sayfa;
      const a = await oku('wa-akis-' + s.id + '.json', burada);
      if (!burada() || s.bekliyor || eski !== s.sayfa) return;
      if (!a || a.surum !== 1 || a.sohbet !== s.id || a.degisim !== k.akis || !sayfa(a.sayfa)) return;
      s.akis = k.akis;
      s.ad = k.ad;
      akisiYenile(s, a.sayfa);
    }
    window.addEventListener('mm-hesap', dusur);
    window.addEventListener('pagehide', dusur);
    document.addEventListener('visibilitychange', gorunurluk);
    sayac = setInterval(denetle, 1000);
    baslat();

    function gir() {
      if (!ayni() || (!bag && !izinli()) || panel) return;
      panel = h('section', { sinif: 'wa-panel', 'aria-label': 'WhatsApp' });
      ui.ac(panel, ayril);
      if (bag) return bagCiz(!cihaz?.bagli);
      const no = ++sira;
      panel.textContent = t('Yükleniyor');
      yenile(durum).catch(hata => { if (no === sira) okunamiyor(hata); });
    }
    function baslik(ad, yenile, kisi) {
      return h('div', { sinif: 'ms-ust-cubuk ms-sohbet-ust' }, [
        ui.geri(ui.don), h('span', { sinif: 'ms-baslik-kutu' }, [
          yazi('ms-baslik', ad), kisi
        ]), cihaz.cihazlar && dugme('ms-ikon-yazi wa-cihazlar', 'Cihazlar', () => {
          if (!izinli()) return;
          yonet = true; secim = null; bagCiz();
        }), dugme('ms-ikon-yazi wa-yenile', 'Yenile', yenile)
      ]);
    }
    function bende(p) { return p && p.durum === 'insanda' && p.bende === true && zaman(p.bitis) > Date.now(); }
    function pencere(p) {
      const kalan = zaman(p.pencereBitis) - Date.now();
      return kalan > 0 && kalan <= (23 * 60 + 45) * dakika;
    }
    function uygun(s, is) {
      if (!izinli() || !panel || s !== secim) return false;
      const p = s.sayfa;
      if (is.eylem === 'ac') return true;
      if (!yazma || !p) return false;
      if (is.eylem === 'devral') return p.durum === 'asistan';
      if (!bende(p)) return false;
      if (is.eylem === 'birak') return true;
      if (is.eylem === 'metin') return pencere(p) && dolu(is.metin) && is.metin.length <= 4096;
      return is.eylem === 'sablon' && !pencere(p) && durum.sablonlar.some(x => x.id === is.sablon);
    }
    function bekle() {
      return new Promise(resolve => {
        function bitir() { clearTimeout(sure); iptal.signal.removeEventListener('abort', bitir); resolve(); }
        const sure = setTimeout(bitir, 1500);
        iptal.signal.addEventListener('abort', bitir);
      });
    }
    async function sonucAl(is, gecerliIs) {
      const ad = 'wa-sonuc-' + is.istemciId + '.json';
      const son = Date.now() + 30000;
      do {
        if (!gecerliIs()) return null;
        if (!onde()) { await bekle(); continue; }
        const r = await oku(ad, gecerliIs);
        if (r) {
          if (r.surum !== 1 || r.istemciId !== is.istemciId || r.sohbet !== is.sohbet || r.eylem !== is.eylem) return null;
          return r;
        }
        if (!gecerliIs()) return null;
        await bekle();
      } while (Date.now() < son);
      return null;
    }
    async function islem(s, eylem, alan = {}) {
      const gonder = eylem === 'metin' || eylem === 'sablon';
      const is = { surum: 1, eylem, sohbet: s.id, ...alan };
      if (yazma && eylem === 'ac' && durum.degisim) is.izle = true;
      if (s.bekliyor || !uygun(s, is)) return;
      const eski = s.istek;
      if (gonder && eski && eski.eylem === eylem && eski.metin === is.metin && eski.sablon === is.sablon) {
        Object.assign(is, eski);
      } else {
        is.istemciId = kimlik();
        is.zaman = new Date(Date.now() - (eylem === 'ac' ? saatFarki : 0)).toISOString();
      }
      if (gonder) s.istek = is;
      const gecerliIs = () => s.bekliyor === is && izinli();
      let r, guncel, hata;
      s.bekliyor = is;
      try {
        if (s.guncel) s.akis = s.guncel.akis;
        if (eylem === 'ac' && !is.onceki) s.sayfa = null;
        const akis = is.onceki && panel.querySelector('.ms-mesajlar');
        ciz(s, false, akis ? akis.scrollTop : undefined);
        await V.waDosya(oid, 'wa-istek-' + is.istemciId + '.json', is, iptal.signal,
          () => gecerliIs() && uygun(s, is));
        r = await sonucAl(is, gecerliIs);
      } catch (e) { hata = e; r = null; }
      finally {
        guncel = s.bekliyor === is;
        if (guncel) s.bekliyor = null;
      }
      if (!guncel || !izinli()) return;
      if (!r && !yazma && cihaz.bagli && s === secim && onde()) return okunamiyor(hata);
      if (r && r.durum === 'reddedildi' && dolu(r.neden)) {
        s.ret = true; s.bilgi = t('Reddedildi') + ' · ' + r.neden;
        if (sayfa(r.sayfa)) s.sayfa = r.sayfa;
      } else if (r && (gonder ? ['gonderildi', 'teslim'].includes(r.durum) : r.durum === 'tamam') && sayfa(r.sayfa)) {
        if (is.onceki) {
          r.sayfa.mesajlar = r.sayfa.mesajlar.concat(s.sayfa.mesajlar);
          r.sayfa.devirler = (r.sayfa.devirler || []).concat(s.sayfa.devirler || []);
          r.sayfa.gorulen = s.sayfa.gorulen;
        }
        s.sayfa = r.sayfa;
        if (gonder) {
          s.ret = false; s.bilgi = t(sonuclar.get(r.durum)); s.istek = null;
          if (eylem === 'metin') s.taslak = '';
          else s.sablon = '';
        } else if (!s.istek) { s.ret = false; s.bilgi = ''; }
      } else {
        s.ret = false; s.bilgi = gonder ? t('Gönderildiği belirsiz') : t('Sonuç alınamadı. Yenileyin.');
        if (!gonder && !is.onceki) s.sayfa = null;
      }
      if (s === secim) ciz(s, !!is.onceki);
    }

    function akisDoldur(s, akis) {
      akis.textContent = '';
      const p = s.sayfa;
      if (!p) return;
      if (p.onceki) akis.appendChild(dugme('ms-cip wa-eski', 'Eski mesajları getir',
        () => islem(s, 'ac', { onceki: p.onceki })));
      let gun = '';
      const satirlar = p.mesajlar.concat(p.devirler || []).sort((a, b) => zaman(a.zaman) - zaman(b.zaman));
      for (const m of satirlar) {
        const tarih = new Date(m.zaman).toLocaleDateString(window.MM_LOC, { day: 'numeric', month: 'long', year: 'numeric' });
        if (tarih !== gun) {
          gun = tarih;
          akis.appendChild(h('div', { sinif: 'ms-gun' }, [yazi('', gun)]));
        }
        if (!m.yon) {
          const ben = m.kim === 'Siz';
          const fiil = m.tur === 'devral' ? (ben ? 'Devraldınız' : 'devraldı') :
            (ben ? 'Asistana bıraktınız' : 'asistana bıraktı');
          akis.appendChild(yazi('wa-olay', (ben ? '' : yazan(m.kim) + ' ') + t(fiil) + ' · ' + saat(m.zaman)));
          continue;
        }
        const etiket = m.yon === 'giden' && sonuclar.has(m.durum) ? t(m.okundu === true && m.durum === 'teslim' ? 'Okundu' : sonuclar.get(m.durum)) + ' · ' : '';
        akis.appendChild(h('div', { sinif: 'ms-m ' + (m.yon === 'giden' ? 'ms-ben' : 'ms-karsi') }, [
          m.yon === 'giden' && yazi('wa-yazan', yazan(m.yazan)),
          yazi('ms-metin' + (m.tur === 'metin' ? '' : ' wa-ek'), icerik(m)),
          yazi('wa-saat', etiket + saat(m.zaman))
        ]));
      }
    }
    function dipte(akis) {
      return !(akis.scrollHeight - akis.clientHeight - akis.scrollTop > 24);
    }
    function okundu(s, akis) {
      if (!onde() || s !== secim || !izinli() || !akis || !akis.isConnected || !dipte(akis) || s.bekliyor) return;
      s.yeni = false;
      panel.querySelector('.wa-yeni').hidden = true;
      const gorulen = s.sayfa && s.sayfa.gorulen;
      if (!yazma || !durum.degisim || !gorulen || s.okunan === gorulen) return;
      s.okunan = gorulen;
      const is = { surum: 1, eylem: 'okundu', sohbet: s.id, istemciId: kimlik(), zaman: new Date().toISOString(), gorulen };
      V.waDosya(oid, 'wa-istek-' + is.istemciId + '.json', is, iptal.signal,
        () => izinli() && onde() && s === secim && s.sayfa && s.sayfa.gorulen === gorulen)
        .catch(() => { if (s.okunan === gorulen && (!onde() || s !== secim)) s.okunan = null; });
    }
    function akisiYenile(s, p) {
      const akis = panel.querySelector('.ms-mesajlar'), once = s.sayfa;
      const konum = akis.scrollTop, altta = dipte(akis);
      s.sayfa = p;
      if (!altta && once && (p.mesajlar.length > once.mesajlar.length ||
          (p.gorulen && p.gorulen !== once.gorulen))) s.yeni = true;
      if (!once || once.durum !== p.durum || bende(once) !== bende(p) || pencere(once) !== pencere(p)) {
        ciz(s, false, altta ? undefined : konum);
        return;
      }
      
      panel.querySelector('.ms-baslik').textContent = s.ad;
      if (yazma) panel.querySelector('.wa-dis').textContent = uyari(s);
      akisDoldur(s, akis);
      guncelle();
      akis.scrollTop = altta ? akis.scrollHeight : konum;
      panel.querySelector('.wa-yeni').hidden = !s.yeni;
      okundu(s, akis);
    }
    function uyari(s) {
      return t('Mesajınız gerçek bir kişiye gider.') + ' ' + t('WhatsApp alıcısı') + ' · ' + s.ad;
    }
    function yanit(s, alt) {
      const acik = pencere(s.sayfa);
      const gonder = dugme(acik ? 'ms-gonder' : 'ms-gonder wa-sablon-gonder', acik ? 'Gönder' : 'Şablonu gönder', () => {
        if (!gonder.isConnected || !s.sayfa || acik !== pencere(s.sayfa)) return;
        if (acik) islem(s, 'metin', { metin: s.taslak });
        else islem(s, 'sablon', { sablon: s.sablon });
      }, acik ? [ui.ikon('gonder', 22, '#fff')] : null);
      const kutu = h('div', { sinif: 'ms-alt' });
      if (acik) {
        const metin = h('textarea', { sinif: 'ms-yaz', rows: 2, maxlength: 4096, autocomplete: 'off',
          spellcheck: 'false', placeholder: t('Mesaj yazın'), 'aria-label': t('Mesaj yazın') });
        metin.value = s.taslak;
        gonder.disabled = !dolu(s.taslak);
        metin.addEventListener('input', () => {
          if (s !== secim || !izinli() || s.bekliyor) return;
          s.taslak = metin.value; gonder.disabled = !dolu(s.taslak);
        });
        kutu.appendChild(h('div', { sinif: 'ms-yaz-kap' }, [metin]));
      } else {
        alt.appendChild(yazi('wa-not', t('Serbest mesaj süresi doldu veya bilinmiyor.')));
        const sec = h('select', { sinif: 'ms-duz-girdi', 'aria-label': t('Onaylı şablon') }, [
          h('option', { value: '', metin: t('Onaylı şablon seçin') })
        ]);
        const onizleme = yazi('wa-not wa-onizleme', '');
        for (const x of durum.sablonlar) sec.appendChild(h('option', { value: x.id, metin: x.ad, 'data-wa-metin': true }));
        function secildi() {
          if (!izinli() || secim !== s) return;
          const x = durum.sablonlar.find(x => x.id === sec.value);
          s.sablon = x ? x.id : ''; onizleme.textContent = x ? x.metin : ''; gonder.disabled = !x;
        }
        sec.value = s.sablon; secildi(); sec.addEventListener('change', secildi);
        alt.append(sec, onizleme);
        kutu.appendChild(yazi('wa-ucret', t('Şablon gönderimi ücretli olabilir.')));
      }
      kutu.appendChild(gonder);
      alt.appendChild(kutu);
    }
    function cihazUyarisi(alan) {
      const liste = cihaz.cihazlar || [];
      const ben = liste.findIndex(c => c.id === cihaz.id);
      const c = ben < 0 ? null : liste.slice(ben + 1).find(x => !cihaz.onay.includes(x.id));
      if (alan.hedef === c?.cikar) return;
      alan.hedef = c?.cikar;
      alan.textContent = '';
      if (!c) return;
      const tarih = new Date(c.gun + 'T00:00:00Z').toLocaleDateString(window.MM_LOC, { timeZone: 'UTC' });
      const yazi = h('span', { metin: t('Yeni cihaz bağlandı:') + ' ' + c.ad + ', ' + tarih + '. ' +
        t('Siz bağlamadıysanız kaldırın.'), 'data-wa-metin': true });
      const burada = () => izinli() && onde() && alan.isConnected && alan.hedef === c.cikar;
      async function sec(kaldir) {
        if (!burada()) return;
        sil.disabled = onay.disabled = true;
        try {
          if (kaldir) {
            await V.waDosya(oid, 'wa-cikar-' + c.cikar + '.json', { cikar: c.cikar }, iptal.signal, burada);
            if (!burada()) return;
            yazi.textContent = t('Çıkarma isteği gönderildi.');
            clearTimeout(yenileme);
            yenileme = setTimeout(durumAl, 5000);
          } else {
            await cihaz.onayla(c.id);
            if (burada()) cihazUyarisi(alan);
          }
        } catch {
          sil.disabled = onay.disabled = false;
          hata.textContent = t('İstek tamamlanamadı.');
        }
      }
      const sil = dugme('ms-cip wa-kaldir', 'Erişimi kaldır', () => sec(true));
      const onay = dugme('ms-cip ms-cip-sec wa-onay', 'Ben bağladım', () => sec(false));
      const hata = h('small');
      alan.append(yazi, sil, onay, hata);
    }
    function ciz(s, eski, konum) {
      if (!izinli() || !panel || secim !== s) return;
      const once = panel.querySelector('.ms-mesajlar');
      const uzaklik = once && once.scrollHeight - once.scrollTop;
      sil();
      const p = s.sayfa, akis = h('div', { sinif: 'ms-mesajlar' }), kisi = yazi('wa-yanitlayan', '');
      akisDoldur(s, akis);
      const yeni = dugme('ms-cip wa-yeni', 'Yeni mesaj', () => { akis.scrollTop = akis.scrollHeight; okundu(s, akis); });
      yeni.hidden = !s.yeni;
      akis.addEventListener('scroll', () => okundu(s, akis));
      const alt = h('div', { sinif: 'wa-alt' });
      const not = h('div', { sinif: 'wa-not' + (s.ret && !s.bekliyor ? ' wa-ret' : ''), role: 'status', 'data-wa-metin': true,
        metin: s.bekliyor ? t('Sonuç bekleniyor') : s.bilgi });
      const bilgi = yazma ? yazi('wa-uyari wa-dis', uyari(s)) : yazi('wa-not wa-okuma', '');
      const cihazNotu = h('div', { sinif: 'wa-yeni-cihaz', role: 'alert' });
      panel.append(baslik(s.ad, () => islem(s, 'ac'), kisi),
        cihazNotu, bilgi, h('div', { sinif: 'wa-akis' }, [akis, yeni]), alt);
      const benim = bende(p), serbest = benim && pencere(p), sablonlar = JSON.stringify(durum.sablonlar);
      if (yazma && p) {
        const kontrol = h('div', { sinif: 'wa-kontrol' });
        alt.appendChild(kontrol);
        if (!s.bekliyor && p.durum === 'asistan') kontrol.appendChild(dugme('ms-cip ms-cip-sec', 'Devral', () => islem(s, 'devral')));
        if (!s.bekliyor && benim) kontrol.appendChild(dugme('ms-cip', 'Asistana bırak', () => islem(s, 'birak')));
      }
      alt.appendChild(not);
      if (yazma && !s.bekliyor && benim) yanit(s, alt);
      if (yazma && s.taslak && !serbest && !s.bekliyor) alt.appendChild(yazi('wa-not', t('Taslak') + ' · ' + s.taslak));
      guncelle = () => {
        const p = s.sayfa;
        cihazUyarisi(cihazNotu);
        if (!yazma) bilgi.textContent = durum.gecmisEksik === true ? t('Eski mesajlar eksik olabilir.') : '';
        if (p) kisi.textContent = kimde(p);
        if (p && (benim !== bende(p) || (benim && (serbest !== pencere(p) ||
          (!serbest && sablonlar !== JSON.stringify(durum.sablonlar)))))) ciz(s, false, dipte(akis) ? undefined : akis.scrollTop);
      };
      guncelle();
      akis.scrollTop = konum !== undefined ? konum : eski && once ? akis.scrollHeight - uzaklik : akis.scrollHeight;
      okundu(s, akis);
    }

    return {
      izinli: () => bag && ayni() || izinli(), kapat: () => kapat(false),
      satir: secili => h('button', { sinif: 'ms-sohbet wa-satir' + (secili ? ' ms-secili' : ''), type: 'button', onclick: gir }, [
        h('span', { sinif: 'ms-av ms-av-liste wa-av', 'aria-hidden': true },
          [ui.ikon('M5 18a9 9 0 1 1 3 2L3 21z M8 9h8M8 13h5', 28)]),
        h('span', { sinif: 'ms-sol' }, [
          h('span', { sinif: 'ms-satir-ust' }, [yazi('ms-sad', 'WhatsApp'),
            durum?.okunmamis ? yazi('ms-rozet', String(durum.okunmamis)) : null]),
          yazi('ms-ozet', t(!bag ? 'Şirket hattı' : !cihaz?.bagli ? 'Bağlı değil' :
            sorun === 'kaldirildi' ? 'Bu cihazın bağlantısı kaldırılmış' : 'Şu an okunamıyor. Bağlantınız duruyor.'))
        ])
      ])
    };
  };
})(window.MM);
