











(function () {
  'use strict';
  var A = window.MM_AYAR || {};
  var taban = (A.mesaj && A.mesaj.url) || '';
  var MAKS_METIN = 4000;
  var claudeAcik = A.MEET_CLAUDE_ACIK === true;
  var misafirAcik = A.MEET_MISAFIR_ACIK === true;
  var MISAFIR_BELIRTEC = /^[A-Za-z0-9_-]{32}\.[A-Za-z0-9_-]{43}$/;
  var misafirTaban = taban.replace(/\/+$/, '');
  if (!/\/api$/.test(misafirTaban)) misafirTaban += '/api';

  function hata(kod, durum) { var e = new Error(kod); e.kod = kod; e.durum = durum || 0; return e; }
  function kodOf(d) {
    if (d === 401) return 'yetkisiz';
    if (d === 403) return 'uye-degil';
    if (d === 404) return 'yok';
    if (d === 429) return 'cok-istek';
    if (d >= 500) return 'sunucu';
    return 'gecersiz';
  }

  async function cagri(yontem, yol, govde, misafirSinyali) {
    var secenek = {
      method: yontem, headers: { 'Content-Type': 'application/json' },
      body: govde ? JSON.stringify(govde) : undefined, cache: 'no-store'
    };
    if (misafirSinyali) {
      secenek.signal = misafirSinyali;
      secenek.credentials = 'omit';
      secenek.redirect = 'error';
    } else {
      try { secenek.headers.Authorization = 'Bearer ' + await window.MeetKimlik.belirtecAl(); }
      catch (e) { throw hata('belirtec'); }
    }
    var res;
    try {
      res = await fetch((misafirSinyali ? misafirTaban : taban) + yol, secenek);
    } catch (e) { throw hata('ag'); }
    var j = null;
    try { var t = await res.text(); j = t ? JSON.parse(t) : null; } catch (e2) { j = null; }
    if (res.status === 503 && j && j.hata === 'kapali') throw hata('kapali', 503);   
    if (res.status === 425) throw hata('erken', 425);                                
    if (res.status === 400 && j && j.hata === 'uye') throw hata('uye-grup', 400);   
    if (claudeAcik && res.status === 400 && j && j.hata === 'aydinlatma') {
      throw hata('aydinlatma', 400);
    }
    if (res.status < 200 || res.status >= 300) throw hata(kodOf(res.status), res.status);
    return j;
  }
  async function ucYok(f) {   
    try { return await f(); }
    catch (e) { if (e && (e.durum === 404 || e.durum === 405)) throw hata('uc_yok', e.durum); throw e; }
  }
   
  function kisaKodDuzelt(k) { return String(k == null ? '' : k).toUpperCase().replace(/[\s-]/g, ''); }
  function katilSonucu(v, kisa) {
    if (!v || typeof v.sonuc !== 'string') throw hata('gecersiz');
    var o = { sonuc: v.sonuc };
    if (v.sonuc === 'katildi') {
      if (misafirAcik && v.roomId) o.roomId = s(v.roomId);
      else o.groupId = s(v.groupId);
      if (kisa && typeof v.kod === 'string') o.kod = v.kod;
      if (typeof v.acsToken === 'string') o.acsToken = v.acsToken;     
      if (typeof v.acsUserId === 'string') o.acsUserId = v.acsUserId;
      if (typeof v.bitis === 'string') o.bitis = v.bitis;
    }
    return o;
  }
  function sid(x) { return encodeURIComponent(String(x)); }
  function bilgiAl(v, baslat) {
    if (!v || typeof v.groupId !== 'string' || typeof v.acsToken !== 'string' || !v.groupId || !v.acsToken) throw hata('gecersiz');
    return { groupId: v.groupId, acsToken: v.acsToken, acsUserId: v.acsUserId, bitis: v.bitis, aramaId: baslat ? s(v.aramaId) : '' };
  }
  function yeniId() {
    try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) {   }
    return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }
  function s(v) { return typeof v === 'string' ? v : ''; }
  function misafirYonet(yontem, kod, islem, govde) {
    if (!misafirAcik) throw hata('yok');
    return cagri(yontem, '/toplanti/' + sid(kod) + '/misafir/' + islem, govde);
  }
  function mesajCevir(m) {
    if (!m || typeof m !== 'object') return null;
    var tur = typeof m.tur === 'string' ? m.tur : 'metin';
    return { id: s(m.id), gonderen: s(m.gonderen), ts: (typeof m.ts === 'number' || typeof m.ts === 'string') ? m.ts : '', tur: tur, metin: typeof m.metin === 'string' ? m.metin : '' };
  }

  window.MeetApi = {
    claudeAcik: claudeAcik,
    misafirAcik: misafirAcik,
    misafirBelirtecGecerli: function (v) { return MISAFIR_BELIRTEC.test(s(v)); },
    misafirDavet: async function (kod) {
      var v = await misafirYonet('POST', kod, 'davet');
      if (!v || !MISAFIR_BELIRTEC.test(s(v.belirtec))) throw hata('gecersiz');
      return window.MeetApi.odaBaglantisi(kod) + '/misafir/' + v.belirtec;
    },
    misafirHazir: async function (kod, hazir) {
      await misafirYonet('POST', kod, 'hazir', { hazir: hazir });
    },
    misafirBekleyen: async function (kod) {
      var v = await misafirYonet('GET', kod, 'bekleyen');
      if (!v || !Array.isArray(v.bekleyen)) throw hata('gecersiz');
      return v.bekleyen;
    },
    misafirKarar: async function (kod, id, islem) {
      await misafirYonet('POST', kod, 'karar', { id: id, islem: islem });
    },
    misafirKatil: async function (kod, govde, sinyal) {
      if (!misafirAcik || !sinyal) throw hata('yok');
      var v = await cagri('POST', '/toplanti/' + sid(kod) + '/misafir/katil', govde, sinyal);
      if (v && v.sonuc === 'bekleme') {
        if (!govde.bilet && !/^[A-Za-z0-9_-]{32}$/.test(s(v.bilet))) throw hata('gecersiz');
        return { sonuc: 'bekleme', bilet: s(v.bilet) };
      }
      if (v && govde.bilet && v.sonuc === 'katildi' && s(v.roomId) && s(v.acsToken) && s(v.acsUserId) && s(v.ad)) {
        return { sonuc: 'katildi', roomId: v.roomId, acsToken: v.acsToken, acsUserId: v.acsUserId, ad: v.ad };
      }
      throw hata('gecersiz');
    },
    sohbetler: async function () { var v = await cagri('GET', '/sohbetler'); return Array.isArray(v) ? v : []; },
    kisiler: async function () { var v = await cagri('GET', '/kisiler'); return Array.isArray(v) ? v : []; },
    aramaBaslat: async function (sohbetId, video) { return bilgiAl(await cagri('POST', '/sohbetler/' + sid(sohbetId) + '/arama', { video: video === undefined ? true : !!video }), true); },
     
    aramaSon: async function (sohbetId) {
      var v = await cagri('GET', '/sohbetler/' + sid(sohbetId) + '/arama/son');
      var a = v && v.arama;
      return a && typeof a.groupId === 'string' ? { groupId: a.groupId, baslangic: s(a.baslangic), aramaId: s(a.aramaId) } : null;
    },
    aramaBitti: async function (sohbetId, aramaId, sebep) {
      if (!aramaId) return;
      await cagri('POST', '/sohbetler/' + sid(sohbetId) + '/arama/' + sid(aramaId) + '/bitti', { sebep: sebep === 'cevapsiz' ? 'cevapsiz' : 'bitti' });
    },
    aramaKatildi: async function (sohbetId, aramaId) {
      if (!aramaId) return;
      await cagri('POST', '/sohbetler/' + sid(sohbetId) + '/arama/' + sid(aramaId) + '/katildi', {});
    },
    aramaReddet: async function (sohbetId, aramaId) {
      if (!aramaId) return;
      try { await cagri('POST', '/sohbetler/' + sid(sohbetId) + '/arama/' + sid(aramaId) + '/reddet', {}); }
      catch (e) { if (e && e.kod !== 'yok' && e.kod !== 'gecersiz') throw e; }   
    },
    aramaKatil: async function (sohbetId, groupId) {
      if (typeof groupId !== 'string' || !groupId) throw hata('gecersiz');
      return bilgiAl(await cagri('POST', '/sohbetler/' + sid(sohbetId) + '/arama/katil', { groupId: groupId }));
    },
     
    cevrimiciKisiler: async function () {
      var v = await cagri('GET', '/cevrimici');
      if (!v || v.acik !== true || !Array.isArray(v.cevrimici)) return { acik: false, kisiler: [] };
      return { acik: true, kisiler: v.cevrimici.map(function (p) { return p && typeof p === 'object' ? { id: s(p.oid), ad: s(p.ad), durum: 'cevrimici' } : null; }).filter(function (p) { return p && p.id; }) };
    },
     
    yaklasanToplantilar: async function () {
      var v = await cagri('GET', '/toplanti/yaklasan');
      return (Array.isArray(v) ? v : []).map(function (t) {
        if (!t || typeof t !== 'object' || typeof t.kod !== 'string') return null;
        var ms = Date.parse(t.baslangic);
        return { id: t.kod, ad: s(t.baslik) || 'Mumu Meet', baslangic: isNaN(ms) ? 0 : ms, katilimci: typeof t.katilimci === 'number' ? t.katilimci : 0, g: t.kod, bitis: Date.parse(t.bitis) || 0, benDuzenleyen: t.benDuzenleyen === true };
      }).filter(Boolean);
    },
     
    toplantiOlustur: async function (o) {
      o = o || {};
      var b = String(o.baslik == null ? '' : o.baslik).trim();
      if (!b) throw hata('gecersiz');
      var govde = { baslik: b.slice(0, 120), claude: claudeAcik && o.claude === true };
      if (misafirAcik && o.misafirli === true) { govde.misafirli = true; govde.claude = false; }
      if (o.baslangic != null) {
        var bas = new Date(o.baslangic).getTime();
        if (isNaN(bas)) throw hata('gecersiz');
        var dk = Math.max(1, Math.min(480, parseInt(o.sure, 10) || 60));
        govde.baslangic = new Date(bas).toISOString();      
        govde.bitis = new Date(bas + dk * 60000).toISOString();
      }
      if (Array.isArray(o.davetliler) && o.davetliler.length) {
        var dv = [];
        o.davetliler.forEach(function (x) { if (typeof x === 'string' && x && dv.indexOf(x) < 0) dv.push(x); });
        if (dv.length > 200) throw hata('gecersiz');
        if (dv.length) govde.davetliler = dv;
      }
      var v = await cagri('POST', '/toplanti', govde);
      if (!v || typeof v.kod !== 'string') throw hata('gecersiz');
      return { kod: v.kod, kisaKod: s(v.kisaKod), link: s(v.link), durum: s(v.durum), baslangic: s(v.baslangic) };
    },
     
    toplantiIcs: async function (kod) {
      if (typeof kod !== 'string' || !kod) throw hata('gecersiz');
      var v = await cagri('GET', '/toplanti/' + sid(kod) + '/ics');
      if (!v || typeof v.ics !== 'string') throw hata('gecersiz');
      return v.ics;
    },
     
    odaBaglantisi: function (kod) { return new URL('./', location.href).href + '#toplanti/' + sid(kod); },
     
    toplantiKatil: async function (kod, aydinlatma) {
      if (typeof kod !== 'string' || !kod) throw hata('gecersiz');
      var govde = {};
      if (claudeAcik && aydinlatma) govde.aydinlatma = aydinlatma;
      return katilSonucu(await cagri('POST', '/toplanti/' + sid(kod) + '/katil', govde), false);
    },
     
    kodlaKatil: async function (kisaKod, aydinlatma) {
      var k = kisaKodDuzelt(kisaKod);
      if (k.length !== 8) throw hata('gecersiz');
      var govde = { kisaKod: k };
      if (claudeAcik && aydinlatma) govde.aydinlatma = aydinlatma;
      return katilSonucu(await cagri('POST', '/toplanti/kisa-kod/katil', govde), true);
    },
    toplantiBilgisi: async function (kod) {
      var v = await cagri('GET', '/toplanti/' + sid(kod));
      return {
        claude: !!v && v.claude === true,
        misafirli: !!v && v.misafirli === true,
        duzenleyen: !!v && v.benDuzenleyen === true,
        acsKimligi: s(v && v.claudeAcsUserId),
        baslik: s(v && v.baslik), baslangic: s(v && v.baslangic),
        bitis: s(v && v.bitis), kisaKod: s(v && v.kisaKod),
        davetliler: v && Array.isArray(v.davetliler) ? v.davetliler : []
      };
    },
    toplantiClaudeDurum: async function (kod) {
      if (!claudeAcik) throw hata('yok');
      var v = await cagri('GET', '/toplanti/' + sid(kod) + '/claude/durum');
      if (!v || typeof v.claude_izinli !== 'boolean' || typeof v.ret_var !== 'boolean') throw hata('gecersiz');
      return v;
    },
    toplantiClaudeRet: async function (kod) {
      if (!claudeAcik) throw hata('yok');
      await cagri('POST', '/toplanti/' + sid(kod) + '/claude/ret');
    },
    toplantiClaudeCikar: async function (kod) {
      if (!claudeAcik) throw hata('yok');
      await cagri('POST', '/toplanti/' + sid(kod) + '/claude/cikar');
    },
    

    toplantiCagir: async function (kod, oid) {
      if (typeof kod !== 'string' || !kod || typeof oid !== 'string' || !oid) throw hata('gecersiz');
      return ucYok(function () { return cagri('POST', '/toplanti/' + sid(kod) + '/cagir', { oid: oid }); });
    },
    aramaCagir: async function (sohbetId, aramaId, oid) {
      if (typeof sohbetId !== 'string' || !sohbetId || typeof aramaId !== 'string' || !aramaId || typeof oid !== 'string' || !oid) throw hata('gecersiz');
      return ucYok(function () { return cagri('POST', '/sohbetler/' + sid(sohbetId) + '/arama/' + sid(aramaId) + '/cagir', { oid: oid }); });
    },
    toplantiDavet: async function (kod, oidler) {
      if (typeof kod !== 'string' || !kod || !Array.isArray(oidler)) throw hata('gecersiz');
      var dv = []; oidler.forEach(function (x) { if (typeof x === 'string' && x && dv.indexOf(x) < 0) dv.push(x); });
      if (!dv.length || dv.length > 200) throw hata('gecersiz');
      return cagri('POST', '/toplanti/' + sid(kod) + '/davet', { davetliler: dv });
    },
    cagriCevap: async function (kod, cagriId, sonuc) {
      if (typeof kod !== 'string' || !kod || typeof cagriId !== 'string' || !cagriId) throw hata('gecersiz');
      return ucYok(function () { return cagri('POST', '/toplanti/' + sid(kod) + '/cagri/' + sid(cagriId) + '/cevap', { sonuc: sonuc === 'kabul' ? 'kabul' : 'red' }); });
    },
     
    baglantiOlustur: function (sohbetId, groupId) { return new URL('./', location.href).href + '#s=' + sid(sohbetId) + '&g=' + sid(groupId); },
    baglantiMesaji: async function (sohbetId, groupId) {
      var link = window.MeetApi.baglantiOlustur(sohbetId, groupId);
      await cagri('POST', '/sohbetler/' + sid(sohbetId) + '/mesajlar', { tur: 'metin', metin: 'Toplantıya katılın: ' + link, istemciId: yeniId() });
      return link;
    },
     
    mesajlar: async function (sohbetId, adet) {
      var n = Math.max(1, Math.min(50, parseInt(adet, 10) || 50));
      var v = await cagri('GET', '/sohbetler/' + sid(sohbetId) + '/mesajlar?adet=' + n);
      return (Array.isArray(v) ? v : []).map(mesajCevir).filter(Boolean);
    },
    mesajGonder: async function (sohbetId, metin) {
      var t = String(metin == null ? '' : metin).trim();
      if (!t) throw hata('bos');
      if (t.length > MAKS_METIN) throw hata('uzun');
      return mesajCevir(await cagri('POST', '/sohbetler/' + sid(sohbetId) + '/mesajlar', { tur: 'metin', metin: t, istemciId: yeniId() }));
    }
  };
})();
