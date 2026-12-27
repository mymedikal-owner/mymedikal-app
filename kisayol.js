

(function () {
  'use strict';
  var MM = window.MM = window.MM || {};

  
  
  var LISTE = [
    { modul: 'makineler', sik: 1, es: ['üretim', 'uretim', 'makine', 'hat', 'tezgah', 'kompres', 'dokuma', 'arıza', 'fabrika', 'alarm', 'production', 'machine', 'line'] },
    { modul: 'makineler', ad: 'Duruşlar', sekme: 'Duruşlar', es: ['duruş', 'arıza', 'vardiya', 'makine durdu', 'downtime', 'stoppage', 'shift'] },
    { modul: 'makineler', ad: 'Üretim geçmişi', sekme: 'Geçmiş', es: ['vardiya', 'üretim raporu', 'geçmiş', 'kümüle', 'history', 'shift'] },
    { modul: 'eldiven', sik: 2, es: ['eldiven', 'konteyner', 'gemi', 'liman', 'sevkiyat', 'ithalat', 'gümrük', 'glove', 'container', 'vessel', 'port'] },
    { modul: 'kalite', ad: 'Kalite belgeleri', sekme: 'Belgeler', sik: 4, es: ['belge', 'sertifika', 'iso', 'ce', 'ubb', 'liste', 'document', 'certificate'] },
    { modul: 'siparis', sik: 3, es: ['sipariş', 'irsaliye', 'fatura', 'teslimat', 'order', 'delivery note', 'invoice'] },
    { modul: 'nakliye', ad: 'İrsaliye ve kargo', sekme: 'Kargo teslim', sik: 5, es: ['kargo', 'irsaliye', 'teslim', 'takip', 'cargo', 'courier', 'tracking', 'waybill', 'delivery note'], once: ['irsaliye', 'kargo', 'cargo', 'waybill', 'delivery note'] },
    { modul: 'nakliye', es: ['nakliye', 'sevkiyat', 'irsaliye', 'kargo', 'kamyon', 'araç', 'shipment', 'transport', 'waybill', 'cargo', 'delivery note'], once: ['irsaliye', 'kargo', 'cargo', 'waybill', 'delivery note'] },
    { modul: 'nakliye', ad: 'Günlük rapor', sekme: 'Günlük rapor', es: ['rapor', 'günlük', 'report', 'daily'] },
    { modul: 'nakliye', ad: 'Çıkış planı', sekme: 'Çıkış planı', es: ['çıkış', 'yükleme planı', 'sevk planı', 'loading', 'dispatch'], kosul: function () { return !!(MM.nakliyePlan && MM.nakliyePlan.gorur()); } },
    { modul: 'dmo', sik: 6, es: ['dmo', 'devlet malzeme', 'hastane'] },
    { modul: 'dmo', ad: 'DMO siparişleri', href: '#dmo/mektup', es: ['sipariş', 'mektup', 'sipariş mektubu', 'order'] },
    { modul: 'dmo', ad: 'DMO teslim belgeleri', href: '#dmo/belge', es: ['irsaliye', 'teslim', 'belge', 'tutanak', 'delivery'] },
    { modul: 'dmo', ad: 'DMO ceza', href: '#dmo/ceza', es: ['ceza', 'gecikme cezası', 'penalty'], once: ['ceza', 'penalty'] },
    { modul: 'dmo', ad: 'DMO muayene', href: '#dmo/muayene', es: ['muayene', 'kabul', 'ret', 'inspection'] },
    { modul: 'dmo', ad: 'DMO hastaneler', href: '#dmo/hastaneler', es: ['hastane', 'kurum', 'hospital'] },
    { modul: 'dmo', ad: 'DMO ihaleleri', href: '#dmo/ihaleler', es: ['ihale', 'tender'] },
    { modul: 'dmo', ad: 'DMO kalemler ve risk', href: '#dmo/siparis', es: ['kalem', 'risk', 'miktar', 'item'] },
    { modul: 'muhasebe', ad: 'Fatura özeti', sekme: 'Fatura özeti', es: ['fatura', 'kesilen fatura', 'invoice'], once: ['fatura', 'invoice'] },
    { modul: 'muhasebe', ad: 'Anlık ciro', sekme: 'Anlık ciro', es: ['ciro', 'satış', 'gelir', 'revenue', 'sales', 'turnover'] },
    { modul: 'muhasebe', ad: 'e-Belge', sekme: 'e-Belge', es: ['fatura', 'gib', 'e-fatura', 'e-irsaliye', 'e-invoice'] },
    { modul: 'muhasebe', es: ['muhasebe', 'fatura', 'mali tablo', 'tfrs', 'mutabakat', 'kapanış', 'accounting'] },
    { modul: 'finans', es: ['finans', 'tahsilat', 'ödeme', 'kredi', 'borç', 'teminat', 'banka', 'taksit', 'finance', 'payment', 'collection', 'loan'] },
    { modul: 'siparis', ad: 'Müşteriler', href: '#siparis/musteriler', es: ['müşteri', 'müşteri raporu', 'hastane', 'fiyat', 'customer'],
      kosul: function () {   
        var V = window.MMVeri; if (!V || !MM.musteriModul) return false;
        if (V.mod() === 'graph') return !!V.ozelErisim('siparisler-yonetim');
        return ((window.MM_AYAR.roller || {}).siparisTutar || ['yonetim']).indexOf(MM.rol()) >= 0;
      } },
    { modul: 'stok', es: ['stok', 'depo', 'lot', 'skt', 'son kullanma', 'parti', 'ean', 'barkod', 'miktar', 'stock', 'warehouse', 'expiry', 'batch'] },
    { modul: 'sterilizasyon', ad: 'Sterilizasyon lotları', sekme: 'Lotlar', es: ['lot', 'steril', 'eto', 'sterilization', 'batch'] },
    { modul: 'sterilizasyon', es: ['sterilizasyon', 'steril', 'eto', 'lot', 'sterilization'] },
    { modul: 'uretim-plan', es: ['üretim planı', 'uretim', 'plan', 'hat yükü', 'iş yükü', 'production plan'] },
    { modul: 'sikayet', es: ['şikayet', 'iade', 'uygunsuzluk', 'complaint', 'return'] },
    { modul: 'kalite', es: ['kalite', 'sertifika', 'belge', 'tedarikçi', 'uyum', 'quality', 'certificate'] },
    { modul: 'kalite-yukle', ad: 'Kalite problemi bildir', es: ['bildir', 'kalite problemi', 'hata', 'fotoğraf', 'report a problem'] },
    { modul: 'isg', es: ['isg', 'iş güvenliği', 'sertifika', 'eğitim', 'sağlık', 'safety'] },
    { modul: 'ihale', es: ['ihale', 'ekap', 'tender', 'bid'] },
    { modul: 'ges', es: ['ges', 'güneş', 'elektrik', 'enerji', 'üretim', 'solar', 'power'] },
    { modul: 'dmo-nakliyat', es: ['dmo nakliyat', 'dmo sevkiyat', 'kargo', 'teslim'] },
    { modul: 'yonetim', es: ['yönetim', 'rapor', 'risk', 'özet', 'management', 'report'] },
    { modul: 'asistan', es: ['asistan', 'soru', 'yardım', 'uygulama', 'assistant', 'help'] },
    { modul: 'toplanti', es: ['toplantı', 'görüşme', 'meet', 'video', 'meeting'] },
    { modul: 'mesaj', es: ['mesaj', 'sohbet', 'talk', 'arama', 'message', 'chat'] },
    { modul: 'ana', es: ['ana sayfa', 'giriş', 'home'] },
    { modul: 'gizlilik', es: ['gizlilik', 'kvkk', 'privacy'] },
    { modul: 'ik', es: ['insan kaynakları', 'personel', 'izin', 'hr'] },
    { modul: 'onay', es: ['onay', 'approval'] }
  ];

   
  var ACIKLAMA = {
    ana: 'Günün özeti ve sık arananlar', makineler: 'Hat durumu, duruşlar, geçmiş', eldiven: 'Konteyner, gemi ve varış durumu', siparis: 'Durum, geciken, teslim, fatura',
    dmo: 'Sipariş, teslim belgesi, muayene', 'dmo-nakliyat': 'DMO sevkiyat ve teslim durumu', stok: 'Serbest miktar, lot, SKT', sikayet: 'Müşteri şikâyeti ve iade kayıtları',
    kalite: 'Belgeler, sertifika, uygunsuzluk', isg: 'İş güvenliği belge ve eğitimleri', nakliye: 'Sevkiyat, irsaliye, kargo teslim', sterilizasyon: 'Lot ve döngü durumu',
    'uretim-plan': 'Hat yükü ve iş planı', ges: 'Güneş enerjisi üretimi', ihale: 'Açık ihaleler ve kalemler', 'kalite-yukle': 'Kalite problemi ve fotoğraf gönder',
    'nakliye-yukle': 'Yükleme bildirimi', ik: 'Personel ve izin', onay: 'Onay bekleyen işler', asistan: 'Soru sor, iş ilet', toplanti: 'Görüntülü toplantı',
    mesaj: 'Ekip mesajları ve aramalar', yonetim: 'Özet ve risk görünümü', finans: 'Tahsilat, ödeme, kredi', muhasebe: 'Fatura özeti, e-Belge, mutabakat', gizlilik: 'Gizlilik ve KVKK metni'
  };

  function norm(s) { return MM.aramaNorm ? MM.aramaNorm(s) : String(s || '').toLocaleLowerCase('tr'); }
  function cevir(s) { return MM.t ? MM.t(s) : s; }
  function bolumler() { return MM.modulListe || []; }   

   
  function liste() {
    var ad = {}; bolumler().forEach(function (m) { ad[m.id] = m.ad; });
    return LISTE.filter(function (x) { return ad[x.modul] && (!x.kosul || x.kosul()); }).map(function (x) {
      var o = { modul: x.modul, ad: x.ad || ad[x.modul], alt: x.ad ? ad[x.modul] : ACIKLAMA[x.modul] || 'Bölüme git', es: x.es, once: x.once || [], sekme: x.sekme || null, href: x.href || '#' + x.modul, sik: x.sik || 0 };
      return o;
    });
  }
   
  function tumBolumler() {
    return bolumler().filter(function (m) { return !(m.id === 'kalite-yukle' && bolumler().some(function (x) { return x.id === 'kalite'; })); })
      .map(function (m) { return { modul: m.id, ad: m.ad, alt: ACIKLAMA[m.id] || 'Bölüme git', href: '#' + m.id, sekme: null }; });
  }
  function sik() {
    var l = liste(), ilk = l.filter(function (x) { return x.sik; }).sort(function (a, b) { return a.sik - b.sik; });
    l.forEach(function (x) { if (ilk.length < 6 && ilk.indexOf(x) < 0 && x.modul !== 'ana' && !ilk.some(function (y) { return y.modul === x.modul; })) ilk.push(x); });
    return ilk.slice(0, 6);
  }
   
  function ara(q) {
    var n = norm(q).trim(); if (!n) return [];
    var tok = n.split(/\s+/);
    return liste().map(function (x, i) {
      var adlar = [norm(x.ad), norm(cevir(x.ad))], es = x.es.map(norm);
      var soz = adlar.concat(es).join(' ').split(/[\s\-/]+/).concat(es);
      var uyar = tok.every(function (t) { return soz.some(function (s) { return s.indexOf(t) === 0; }); });
      if (!uyar) return null;
      var s = adlar.indexOf(n) >= 0 || es.indexOf(n) >= 0 ? 0 : (adlar.some(function (a) { return a.indexOf(n) === 0; }) ? 1 : 2);
      if (n.length >= 3 && x.once.some(function (w) { return norm(w).indexOf(n) === 0; })) s = -1;
      return { x: x, s: s, i: i };
    }).filter(Boolean).sort(function (a, b) { return a.s - b.s || a.i - b.i; }).slice(0, 6);
  }

   
  var bekleyen = null;
  function bekle(dene) {
    clearInterval(bekleyen);
    var yer = location.hash, n = 0;
    bekleyen = setInterval(function () { if (++n > 40 || location.hash !== yer || dene()) clearInterval(bekleyen); }, 200);
  }
  function sekmeBas(ad) {
    var adlar = [norm(ad), norm(cevir(ad))];
    function tutar(e) {   
      var m = norm(e.textContent).trim();
      return adlar.some(function (a) { return m === a || (m.indexOf(a) === 0 && /^\s*[(\d]/.test(m.slice(a.length))); });
    }
    var acildi = false;
    bekle(function () {
      var kok = document.getElementById('icerik'); if (!kok) return false;
      var l = kok.querySelectorAll('[role=tab], .segment button, .sekmeler button');
      for (var i = 0; i < l.length; i++) if (tutar(l[i])) { l[i].click(); return true; }
      var daha = kok.querySelector('.daha-fazla-sekme[aria-expanded="false"]');
      if (daha && !acildi) { acildi = true; daha.click(); }
      return false;
    });
  }
  function git(x) {
    clearInterval(bekleyen);
    if (location.hash === x.href) window.dispatchEvent(new Event('hashchange')); else MM.git(x.href);
    if (x.sekme) sekmeBas(x.sekme);
  }
   
  function sorabilir() { return bolumler().some(function (m) { return m.id === 'asistan'; }); }
  function sor(soru) {
    git({ href: '#asistan' });
    bekle(function () {
      var g = document.querySelector('#icerik input[maxlength="1000"]');
      if (!g) return false;
      g.value = String(soru).slice(0, 1000); g.focus(); return true;
    });
  }

   
  function anaAlani() {
    var h = MM.gr.h;
    var kap = h('div', { sinif: 'ks-ana' }, [
      h('button', { type: 'button', sinif: 'ks-ara', 'aria-haspopup': 'dialog', onclick: function () { MM.araAc(); } }, [MM.gr.ikon('arama', 20), h('span', { metin: 'Ne arıyorsunuz?' })])]);
    var l = sik();
    if (l.length) kap.appendChild(h('nav', { sinif: 'ks-sik', 'aria-label': 'Sık arananlar' }, l.map(function (x) {
      return h('button', { type: 'button', sinif: 'ks-dugme', onclick: function () { git(x); } }, [MM.modulIkon(x.modul), h('span', { metin: x.ad })]);
    })));
    return kap;
  }

  MM.kisayol = { liste: liste, bolumler: tumBolumler, sik: sik, varMi: function (href) { return liste().some(function (x) { return x.href === href; }); }, ara: ara, git: git, sor: sor, sorabilir: sorabilir, anaAlani: anaAlani };
})();
