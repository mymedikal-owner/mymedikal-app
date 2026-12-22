


(function () {
  'use strict';
  var MM = window.MM, h = MM.h, G = MM.gr, EN = window.MM_LOC === 'en-GB';
  function L(tr, en) { return EN ? en : tr; }
  function seri(iso) { var p = String(iso).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5; }
  function bugun() { return seri(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())); }
  function tarih(iso) { if (!iso) return '—'; var p = String(iso).split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function ilAd(a) { return String(a || '').split(' ').map(function (x) { return x.charAt(0).toLocaleUpperCase('tr') + x.slice(1).toLocaleLowerCase('tr'); }).join(' '); }
  function ond(n) { return n == null ? '—' : Number(n).toLocaleString(EN ? 'en-GB' : 'tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function gun(n) { return n + ' ' + L('gün', n === 1 ? 'day' : 'days'); }
  function ortGun(n) { return ond(n) + '\u00a0' + L('gün', 'days'); }   
  function sip(n) { return G.say(n) + ' ' + L('sipariş', n === 1 ? 'order' : 'orders'); }
  function durum(k) { return k < 0 ? 'gec' : (k <= 3 ? 'yakin' : (k <= 7 ? 'hafta' : 'sonra')); }
  function kalanMetin(k) { return k < 0 ? L(-k + ' gün geçti', gun(-k) + ' past') : (k === 0 ? L('Bugün', 'Today') : L(k + ' gün var', gun(k) + ' left')); }
  function rozet(k) { return h('span', { sinif: 'np-rozet ' + durum(k), metin: kalanMetin(k) }); }
  function dayanakMetin(x) { return x.dayanak === 'il' ? null : (x.n ? L('Az kayıt (' + x.n + ' sevk), tahmini süre', 'Few records (' + x.n + '), estimated time') : L('Kayıt yok, tahmini süre', 'No records, estimated time')); }
  function sureSinif(d) { return d == null ? 'yok' : (d < 4 ? 'np1' : (d < 7 ? 'np2' : (d < 10 ? 'np3' : 'np4'))); }

  function gorur() { var V = window.MMVeri; return !!V && !(V.kisitli && V.kisitli()) && V.ozelErisim('dmo') && (MM.modulListe || []).some(function (m) { return m.id === 'dmo'; }); }

   
  function topla(l) {
    var m = {}, c = [];
    l.slice().sort(function (a, b) { return a.cikis_son < b.cikis_son ? -1 : (a.cikis_son > b.cikis_son ? 1 : 0); }).forEach(function (s) {
      var k = s.sirket + '|' + s.no, o = m[k];
      if (!o) { o = m[k] = Object.assign({}, s, { urunler: [], miktar: null }); c.push(o); }
      o.urunler.push(s); if (s.miktar != null) o.miktar = (o.miktar || 0) + s.miktar; if (s.kismi) o.kismi = true; if (s.birim !== o.birim) o.birimFark = true;
    });
    c.forEach(function (o) { if (o.birimFark) o.miktar = null; });   
    return c;
  }
  function urunSatir(o) { var cok = o.urunler.length > 1; return o.urunler.map(function (u) { return (u.urun || '—') + (cok && u.miktar != null ? ' · ' + G.say(u.miktar) + ' ' + (u.birim || '') : '') + (u.son_teslim !== o.son_teslim ? ' · ' + L('son teslim ', 'deadline ') + tarih(u.son_teslim) : ''); }); }

  function planBolumu(v, st, ciz) {
    var bu = bugun(), sure = {}, kap = h('div', { sinif: 'np-bolum' }), hepsi = v.siparisler.map(function (s) { return { s: s, k: Math.round(seri(s.cikis_son) - bu) }; });
    v.iller.forEach(function (x) { sure[x.il] = x; });
    hepsi.sort(function (a, b) { return a.k - b.k || b.s.plan_gun - a.s.plan_gun || String(a.s.no).localeCompare(String(b.s.no)); });
    var say = { gec: 0, yakin: 0, hafta: 0, sonra: 0 }; hepsi.forEach(function (x) { say[durum(x.k)]++; });
    var kutu = function (id, ad, alt, d, ikon) { return { baslik: ad, deger: String(say[id]), birim: L('sipariş', 'orders'), durum: say[id] ? d : null, ikon: ikon, alt: alt, tikla: function () { st.durum = st.durum === id ? '' : id; ciz(); } }; };
    kap.appendChild(G.ozetSerit([
      kutu('gec', L('Çıkış günü geçen', 'Ship-by date passed'), L('Güvenli çıkış günü geçti ama mal çıkışı yok. Teslim günü henüz geçmemiş olabilir.', 'The safe ship-by date has passed without dispatch. The delivery deadline may still be ahead.'), 'kritik', 'uyari'),
      kutu('yakin', L('3 gün içinde çıkmalı', 'Ship within 3 days'), L('Bugün dahil', 'Including today'), 'uyari', 'saat'),
      kutu('hafta', L('4-7 gün içinde', 'In 4-7 days'), L('Çıkış son günü 4 ile 7 gün arasında', 'Ship-by date is 4 to 7 days away'), null, 'saat'),
      kutu('sonra', L('Daha sonra', 'Later'), L('Çıkış son gününe 7 günden fazla var', 'More than 7 days to the ship-by date'), null, 'tik')], { en: 4 }));

    
    var gr = {}, sira = [];
    hepsi.forEach(function (x) { var g = gr[x.s.il]; if (!g) { g = gr[x.s.il] = { il: x.s.il, k: x.k, gec: 0, n: 0, plan: x.s.plan_gun }; sira.push(g); } g.n++; if (x.k < 0) g.gec++; });
    if (sira.length) {
      var enCok = window.matchMedia && window.matchMedia('(max-width: 599px)').matches ? 4 : 8;
      var gor = st.tumIl ? sira : sira.slice(0, enCok), iz = h('div', { sinif: 'np-iller' });
      if (st.il && !gor.some(function (g) { return g.il === st.il; })) gor = gor.concat(sira.filter(function (g) { return g.il === st.il; }));
      gor.forEach(function (g) {
        var on = st.il === g.il;
        iz.appendChild(h('button', { type: 'button', sinif: 'np-il ' + durum(g.k) + (on ? ' secili' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: function () { st.il = on ? '' : g.il; ciz(); } }, [
          h('span', { sinif: 'np-il-gun' }, [h('b', { metin: String(g.plan) }), h('small', { metin: L('gün önce', 'days before') })]),
          h('span', { sinif: 'np-il-ad', metin: ilAd(g.il) }),
          h('span', { sinif: 'np-il-alt', metin: sip(g.n) + (g.gec ? ' · ' + L(g.gec + ' geçti', g.gec + ' past') : '') }),
          rozet(g.k)]));
      });
      kap.appendChild(G.kart({ baslik: L('Önce çıkması gereken iller', 'Provinces to ship first'), alt: L('Büyük sayı: siparişin son teslim gününden kaç gün önce çıkması gerektiği. En acil il başta, ile dokununca liste süzülür.', 'Large number: days before the delivery deadline the order must leave. Most urgent first, tap a province to filter.'), sinif: 'np-kart',
        govde: h('div', null, [iz, sira.length > enCok ? h('button', { type: 'button', sinif: 'daha-fazla', 'aria-expanded': String(!!st.tumIl), metin: st.tumIl ? L('Daha az il', 'Fewer provinces') : L('Bütün iller (' + sira.length + ')', 'All provinces (' + sira.length + ')'), onclick: function () { st.tumIl = !st.tumIl; ciz(); } }) : null]) }));
    }

    var DAD = { gec: L('çıkış günü geçen', 'ship-by date passed'), yakin: L('3 gün içinde', 'within 3 days'), hafta: L('4-7 gün içinde', 'in 4-7 days'), sonra: L('daha sonra', 'later') };
    var liste = hepsi.filter(function (x) { return (!st.il || x.s.il === st.il) && (!st.durum || durum(x.k) === st.durum) && (!st.sirket || x.s.sirket === st.sirket); });
    var suz = [st.il ? ilAd(st.il) : '', st.durum ? DAD[st.durum] : '', st.sirket].filter(Boolean);
    kap.appendChild(h('div', { sinif: 'np-suz' }, [G.cipler([['', L('MY + DAY', 'MY + DAY')], ['MY', 'MY'], ['DAY', 'DAY']], st.sirket, function (d) { st.sirket = d; ciz(); }, L('Şirket', 'Company')),
      suz.length ? h('button', { type: 'button', sinif: 'cip', metin: L('Süzgeci temizle', 'Clear filter') + ': ' + suz.join(', '), onclick: function () { st.il = st.durum = st.sirket = ''; ciz(); } }) : null]));
    kap.appendChild(G.veriTablo({ ad: L('Hangi sipariş ne zaman çıkmalı', 'When each order must ship'), filtre: suz.join(', '), sayfa: 20, bos: L('Bu süzgeçte çıkış bekleyen sipariş yok.', 'No orders waiting to ship in this filter.'), satirlar: liste, kolonlar: [
      { ad: L('En geç çıkış', 'Ship by'), k: 'c', ciz: function (x) { return h('span', { sinif: 'np-cikis' }, [h('b', { metin: tarih(x.s.cikis_son) }), rozet(x.k)]); }, deger: function (x) { return x.k; }, csv: function (x) { return tarih(x.s.cikis_son); } },
      { ad: L('İl', 'Province'), k: 'i', ciz: function (x) { return h('span', null, [ilAd(x.s.il), h('span', { sinif: 'np-tel', metin: ' · ' + x.s.no })]); }, deger: function (x) { return ilAd(x.s.il); }, csv: function (x) { return ilAd(x.s.il); } },
      { ad: L('Teslimden kaç gün önce', 'Days before delivery'), k: 'p', sag: true, ciz: function (x) { return h('span', { sinif: 'np-once', title: dayanakMetin(sure[x.s.il] || x.s) }, [gun(x.s.plan_gun) + L(' önce', ' before'), x.s.dayanak === 'genel' ? h('small', { metin: L('az kayıt', 'few records') }) : null]); }, deger: function (x) { return x.s.plan_gun; }, csv: function (x) { return x.s.plan_gun; } },
      { ad: L('Son teslim', 'Delivery deadline'), k: 't', ciz: function (x) { var g = seri(x.s.son_teslim) < bu; return h('span', { sinif: 'np-son' + (g ? ' gecti' : '') }, [tarih(x.s.son_teslim), x.s.ek_sure ? h('small', { metin: L('ek süreli', 'extended') }) : null, g ? h('small', { metin: L('süresi geçti', 'passed') }) : null]); }, deger: function (x) { return x.s.son_teslim; }, csv: function (x) { return tarih(x.s.son_teslim) + (x.s.ek_sure ? ' (' + L('ek süreli', 'extended') + ')' : ''); } },
      { ad: L('Sipariş', 'Order'), k: 'n', ciz: function (x) { return h('span', null, [String(x.s.no), x.s.sirket ? h('small', { sinif: 'soluk', metin: ' ' + x.s.sirket }) : null]); }, deger: function (x) { return String(x.s.no); }, csv: function (x) { return x.s.no + (x.s.sirket ? ' ' + x.s.sirket : ''); } },
      { ad: L('Teslim yeri', 'Deliver to'), k: 'y', ciz: function (x) { return h('span', { sinif: 'np-uzun', metin: x.s.yer || '—' }); }, deger: function (x) { return x.s.yer || ''; }, csv: function (x) { return x.s.yer || ''; } },
      { ad: L('Ürün', 'Product'), k: 'u', ciz: function (x) { return h('span', { sinif: 'np-uzun' }, urunSatir(x.s).map(function (t) { return h('span', { sinif: 'np-urun', metin: t }); })); }, deger: function (x) { return x.s.urun || ''; }, csv: function (x) { return urunSatir(x.s).join('; '); } },
      { ad: L('Kalan miktar', 'Quantity left'), k: 'm', sag: true, ciz: function (x) { return h('span', null, [x.s.miktar == null ? '—' : G.say(x.s.miktar) + ' ' + (x.s.birim || ''), x.s.kismi ? h('small', { sinif: 'np-kismi', metin: L('bir kısmı çıktı', 'partly shipped') }) : null]); }, deger: function (x) { return x.s.miktar; }, csv: function (x) { return x.s.miktar == null ? '' : x.s.miktar; } }] }));
    return kap;
  }

  function sureBolumu(v, st, ciz) {
    var y = v.yontem || {}, acik = {}, kap = h('div', { sinif: 'np-bolum' }), bil = {};
    v.siparisler.forEach(function (s) { acik[s.il] = (acik[s.il] || 0) + 1; });
    v.iller.forEach(function (x) { bil[x.il] = x; });
    var olc = v.iller.filter(function (x) { return x.n >= y.en_az; }).sort(function (a, b) { return b.ort - a.ort; }), enU = olc[0];
    kap.appendChild(G.ozetSerit([
      { baslik: L('En uzun süren il', 'Slowest province'), deger: enU ? ilAd(enU.il) : '—', birim: enU ? ortGun(enU.ort) : null, ikon: 'saat', alt: enU ? L('Ortalama ' + ond(enU.ort) + ' gün, ' + enU.n + ' sevk', 'Average ' + ond(enU.ort) + ' days, ' + enU.n + ' shipments') : null },
      { baslik: L('Türkiye ortalaması', 'Overall average'), deger: ond(y.genel_ort), birim: L('gün', 'days'), ikon: 'saat', alt: L('Çıkıştan teslime takvim günü, ' + G.say(y.genel_n) + ' sevk', 'Calendar days from dispatch to delivery, ' + G.say(y.genel_n) + ' shipments') },
      { baslik: L('100 sevkten 80\'i', '80 of 100 shipments'), deger: String(y.genel_p80 == null ? '—' : y.genel_p80), birim: L('gün içinde', 'days or less'), ikon: 'tik' },
      { baslik: L('En uzun tek sevk', 'Longest single shipment'), deger: String(y.en_uzun == null ? '—' : y.en_uzun), birim: L('gün', 'days'), ikon: 'uyari' }], { en: 4 }));
    var ik = h('div', { sinif: 'np-ikili' });
    ik.appendChild(G.kart({ baslik: L('En uzun süren 10 il', '10 slowest provinces'), alt: L('Çıkıştan teslime ortalama gün. En az ' + y.en_az + ' sevki olan iller.', 'Average days from dispatch to delivery. Provinces with at least ' + y.en_az + ' shipments.'),
      govde: G.yatay(olc.slice(0, 10).map(function (x) { return { e: ilAd(x.il), alt: x.n + ' ' + L('sevk · en uzun ', 'shipments · longest ') + gun(x.en_uzun), d: x.ort, etiketDeger: ortGun(x.ort), renk: 'var(--np-' + sureSinif(x.ort) + ')' }; }), { ad: 'İl' }) }));
    var HR = window.TR_IL_HARITA;
    if (HR && HR.ciz) {
      var dr = {}, ad = function (a) { var x = bil[a]; var dy = x && x.n ? dayanakMetin(x) : null; return ilAd(a) + ': ' + (x && x.n ? L('ortalama ' + ond(x.ort) + ' gün, ' + x.n + ' sevk, teslimden ' + x.plan_gun + ' gün önce çıkmalı', 'average ' + ond(x.ort) + ' days, ' + x.n + ' shipments, ship ' + x.plan_gun + ' days before delivery') : L('sevk kaydı yok', 'no shipment records')) + (dy ? '. ' + dy : ''); };
      Object.keys(HR.iller).forEach(function (a) { var x = bil[a]; dr[a] = sureSinif(x && x.n ? x.ort : null); });
      var oz = h('p', { sinif: 'np-il-ozet', 'aria-live': 'polite', metin: st.hil ? ad(st.hil) : L('Süresini görmek için ile dokunun.', 'Tap a province to see its time.') });
      ik.appendChild(G.kart({ baslik: L('İllere varış süresi', 'Delivery time by province'), alt: L('Çıkıştan teslime ortalama güne göre renkli', 'Coloured by average days from dispatch to delivery'), govde: h('div', { sinif: 'np-harita' }, [
        HR.ciz({ durum: dr, sec: st.hil, etiket: L('İl haritası', 'Province map'), ad: ad, tikla: function (a) { st.hil = st.hil === a ? '' : a; ciz(); } }), oz,
        h('div', { sinif: 'np-lejant' }, [['np1', L('4 günden az', 'Under 4 days')], ['np2', L('4-7 gün', '4-7 days')], ['np3', L('7-10 gün', '7-10 days')], ['np4', L('10 gün ve üzeri', '10 days or more')], ['yok', L('Kayıt yok', 'No records')]].map(function (r) { return h('span', null, [h('i', { sinif: r[0] }), r[1]]); }))]) }));
    }
    kap.appendChild(ik);
    kap.appendChild(G.veriTablo({ ad: L('Bütün iller', 'All provinces'), sayfa: 20, satirlar: v.iller.slice().sort(function (a, b) { return (b.n >= y.en_az) - (a.n >= y.en_az) || (b.ort || 0) - (a.ort || 0); }), kolonlar: [
      { ad: L('İl', 'Province'), k: 'i', ciz: function (x) { var d = dayanakMetin(x); return h('span', { sinif: 'np-cikis' }, [h('b', { metin: ilAd(x.il) }), d ? h('small', { sinif: 'soluk', metin: d }) : null]); }, deger: function (x) { return ilAd(x.il); }, csv: function (x) { return ilAd(x.il); } },
      { ad: L('Ortalama', 'Average'), k: 'o', sag: true, ciz: function (x) { return x.ort == null ? '—' : ortGun(x.ort); }, deger: function (x) { return x.ort; }, csv: function (x) { return x.ort == null ? '' : x.ort; } },
      { ad: L('Teslimden kaç gün önce', 'Days before delivery'), k: 'p', sag: true, ciz: function (x) { return h('b', { metin: gun(x.plan_gun) + L(' önce', ' before') }); }, deger: function (x) { return x.plan_gun; }, csv: function (x) { return x.plan_gun; } },
      { ad: L('En uzun', 'Longest'), k: 'e', sag: true, ciz: function (x) { return x.en_uzun == null ? '—' : gun(x.en_uzun); }, deger: function (x) { return x.en_uzun; }, csv: function (x) { return x.en_uzun == null ? '' : x.en_uzun; } },
      { ad: L('Ortanca', 'Median'), k: 'm', sag: true, ciz: function (x) { return x.ortanca == null ? '—' : (x.ortanca % 1 ? ortGun(x.ortanca) : gun(x.ortanca)); }, deger: function (x) { return x.ortanca; }, csv: function (x) { return x.ortanca == null ? '' : x.ortanca; } },
      { ad: L('Ölçülen sevk', 'Shipments measured'), k: 'n', sag: true, ciz: function (x) { return G.say(x.n); }, deger: function (x) { return x.n; }, csv: function (x) { return x.n; } },
      { ad: L('Çıkış bekleyen', 'Waiting to ship'), k: 'a', sag: true, ciz: function (x) { return G.say(acik[x.il] || 0); }, deger: function (x) { return acik[x.il] || 0; }, csv: function (x) { return acik[x.il] || 0; } }] }));
    return kap;
  }

  function yontemMetni(v) {
    var y = v.yontem || {}, e = y.eksik || {}, ek = (e.il || 0) + (e.son_teslim || 0);
    return h('details', { sinif: 'acilir-bolum np-yontem' }, [h('summary', { metin: L('Nasıl hesaplanıyor?', 'How is this calculated?') }), h('p', { sinif: 'kucuk', metin: L(
      'Yalnız DMO siparişleri. Süre, malın depodan çıktığı günden DMO portalındaki teslim tarihine kadar geçen takvim günüdür (' + tarih(y.ilk) + ' ile ' + tarih(y.son) + ' arası, ' + G.say(y.genel_n) + ' sevk). Teslimden kaç gün önce çıkması gerektiği, o ildeki sevklerin %' + y.oran + '\'inin teslim edildiği gündür; yani her 5 sevkten 4\'ü bu sürede varmıştır. ' + y.en_az + '\'ten az kaydı olan ilde Türkiye geneli (' + gun(y.genel_p80) + ') ya da ilin en uzun süresi alınır, bu bir tahmindir. Ek süre verilmişse son teslim günü ek süreli tarihtir.' + (y.eksi ? ' Teslimi çıkıştan önce görünen ' + y.eksi + ' kayıt sayılmadı.' : '') + (ek ? ' İli ya da son teslim tarihi olmayan ' + ek + ' sipariş listeye giremedi.' : ''),
      'DMO orders only. Time is counted in calendar days from the day goods left the warehouse to the delivery date on the DMO portal (' + tarih(y.ilk) + ' to ' + tarih(y.son) + ', ' + G.say(y.genel_n) + ' shipments). Days before delivery is the time within which ' + y.oran + '% of shipments to that province arrived. Provinces with fewer than ' + y.en_az + ' records use the overall time (' + gun(y.genel_p80) + ') or their own longest, which is an estimate. If an extension was granted, the extended date is used.' + (y.eksi ? ' ' + y.eksi + ' records with delivery before dispatch are excluded.' : '') + (ek ? ' ' + ek + ' orders without province or deadline could not be listed.' : '')) })]);
  }

   
  function kur() {
    var st = { sek: 'plan', il: '', durum: '', sirket: '', hil: '', tumIl: false }, r = null, hata = null, istek = false, kutu = null;
    function yukle() { istek = true; hata = null; window.MMVeri.oku('dmo', 'nakliye-plan').then(function (x) { var v = x && x.veri; if (!v || !Array.isArray(v.iller) || !Array.isArray(v.siparisler)) throw new Error(L('Çıkış planı verisi beklenen biçimde değil', 'Ship plan data is not in the expected form')); r = Object.assign({}, v, { siparisler: topla(v.siparisler) }); }).catch(function (e) { hata = e; }).then(function () { istek = false; ciz(); }); }
    function ciz() {
      if (!kutu) return; kutu.textContent = '';
      if (hata) { var yok = hata.kod === 'bulunamadi'; kutu.appendChild(G.bos({ tur: yok ? 'bekle' : 'hata', baslik: yok ? L('Çıkış planı henüz hazır değil', 'Ship plan is not ready yet') : L('Çıkış planı alınamadı', 'Ship plan could not be loaded'), metin: yok ? L('Veri ilk kez üretilince burada görünür.', 'It appears here once the data is first produced.') : hata.message, eylem: { ad: L('Yeniden dene', 'Try again'), fn: function () { yukle(); ciz(); } } })); return; }
      if (!r) { kutu.appendChild(G.iskelet('kart', 3)); return; }
      var dk = MM.yasDk(r.asof), eski = dk == null || dk > 24 * 60;
      kutu.appendChild(h('div', { sinif: 'np-ust' }, [G.segment([['plan', L('Çıkacak siparişler', 'Orders to ship')], ['sure', L('İllere varış süresi', 'Delivery times')]], st.sek, function (d) { st.sek = d; ciz(); }, { ad: L('Çıkış planı bölümü', 'Ship plan section') }),
        h('span', { sinif: 'kucuk soluk', metin: L('DMO verisi: ', 'DMO data: ') + MM.yasMetin(dk) })]));
      if (eski) kutu.appendChild(h('div', { sinif: 'bant sari kucuk-bant', role: 'status', metin: L('DMO verisi 24 saatten eski. Çıkmış bir sipariş hâlâ listede görünebilir.', 'DMO data is older than 24 hours. A dispatched order may still be listed.') }));
      kutu.appendChild(st.sek === 'sure' ? sureBolumu(r, st, ciz) : planBolumu(r, st, ciz));
      kutu.appendChild(yontemMetni(r));
    }
    return { ciz: function (k) { kutu = k; if (!r && !istek && !hata) yukle(); ciz(); }, yenile: function () { if (r || hata) yukle(); } };
  }
  MM.nakliyePlan = { gorur: gorur, kur: kur, ad: L('Çıkış planı', 'Ship plan') };
})();
