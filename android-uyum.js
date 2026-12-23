




(function () {
  'use strict';
  var MM = window.MM = window.MM || {};
  var ua = navigator.userAgent || '';
  function t(s) { return (MM.t ? MM.t(s) : s); }

   
  var olay = null, kuruldu = false, kutular = [];
  var android = /Android/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var capacitor = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  function standalone() { try { return !!((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone); } catch (e) { return false; } }
  function yonergeGerek() { return android && !olay && /SamsungBrowser|Firefox|OPR\/|EdgA|UCBrowser|MiuiBrowser|Vivaldi/i.test(ua); }
  function gizli() { return ios || capacitor || kuruldu || standalone(); }

  function doldur(k) {
    k.textContent = '';
    if (gizli()) { k.hidden = true; return; }
    if (olay) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mm-yukle-dugme'; b.textContent = t('Uygulamayı yükle');
      b.addEventListener('click', yukle);
      k.appendChild(b); k.hidden = false;
    } else if (yonergeGerek()) {
      var p = document.createElement('p');
      p.className = 'mm-yukle-not'; p.textContent = t('Uygulamayı yüklemek için: Menü → Ana ekrana ekle');
      k.appendChild(p); k.hidden = false;
    } else k.hidden = true;
  }
  function guncelle() { kutular = kutular.filter(function (k) { return document.body.contains(k); }); kutular.forEach(doldur); }
  function yukle() {
    var o = olay; if (!o) return;
    olay = null; guncelle();   
    try { o.prompt(); if (o.userChoice && o.userChoice.then) o.userChoice.then(function (s) { if (s && s.outcome === 'accepted') { kuruldu = true; guncelle(); } }, function () { }); } catch (e) { }
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); olay = e; guncelle(); });
  window.addEventListener('appinstalled', function () { kuruldu = true; olay = null; guncelle(); });
  try { var mq = window.matchMedia('(display-mode: standalone)'); if (mq.addEventListener) mq.addEventListener('change', guncelle); } catch (e) { }

  MM.yukle = {
    dugme: function () {   
      var k = document.createElement('div'); k.className = 'mm-yukle'; kutular.push(k); doldur(k); return k;
    }
  };

   
  function sheet() { var s = document.getElementById('diger-sheet'); return s && !s.hidden && s.parentNode ? s : null; }
  function esc(el) { return function () { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }; }
  function katmanlar() {   
    var l = [], e;
    if ((e = document.querySelector('.bk-katman'))) l.push({ kapat: esc(e) });
    if ((e = document.querySelector('.dm-gorsel-katman'))) l.push({ kapat: esc(e) });
    if ((e = document.getElementById('tanitim'))) l.push({ kapat: esc(e) });
    if ((e = document.querySelector('.palet-kap'))) l.push({ kapat: esc(e) });
    if (document.querySelector('.zil-kap')) l.push({ kapat: esc(document) });
    if ((e = sheet())) l.push({ kapat: (function (s) { return function () { var d = document.querySelector('.menu-diger'); if (d) d.click(); else s.hidden = true; }; })(e) });
    return l;
  }
  var isaret = false, plan = null;
  function denetle() {
    var n = katmanlar().length;
    if (n > 0 && !isaret) { try { history.pushState({ mmk: 1 }, '', location.href); isaret = true; } catch (e) { } }
    else if (n === 0 && isaret) {
      clearTimeout(plan);   
      plan = setTimeout(function () {
        if (katmanlar().length) return;
        if (isaret && history.state && history.state.mmk) { isaret = false; history.back(); } else isaret = false;
      }, 80);
    }
  }
  function izle() {
    try { new MutationObserver(denetle).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); } catch (e) { }
  }
  window.addEventListener('popstate', function (e) {
    var l = katmanlar();
    if (l.length) { isaret = false; l[0].kapat(); setTimeout(denetle, 30); return; }   
    if (e.state && e.state.mmk) { isaret = false; history.back(); }   
  });
  if (document.body) izle(); else document.addEventListener('DOMContentLoaded', izle);
})();
 
;(function uygula(liste) {
  if (!document.documentElement.classList.contains('mm-eski-android') ||
      (typeof CSS!=='undefined' && CSS.supports && CSS.supports('selector(:has(*))'))) return;
  const isaret='data-mm-uyum-konu';
  let bekliyor=false;
  function tara() {
    bekliyor=false;
    for (const [sec,args,ad] of liste) {
      const adaylar=new Set(document.querySelectorAll(sec));
      for (const el of document.querySelectorAll('.'+ad)) {
        if (!adaylar.has(el)) el.classList.remove(ad);
      }
      for (const el of adaylar) {
        const eski=el.getAttribute(isaret);
        el.setAttribute(isaret,ad);
        try {
          const varMi=args.some(arg=>document.querySelector('['+isaret+'="'+ad+'"] '+arg));
          if (el.classList.contains(ad)!==varMi) el.classList.toggle(ad,varMi);
        } finally {
          if (eski===null) el.removeAttribute(isaret);
          else el.setAttribute(isaret,eski);
        }
      }
    }
    gozlem.takeRecords();
  }
  const gozlem=new MutationObserver(()=>{
    if (!bekliyor) {
      bekliyor=true;
      requestAnimationFrame(tara);
    }
  });
  gozlem.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
  tara();
})([
  [
    ".icerik > :not(.mk-sayfa) table.tablo-siralanir tr:not(.acik)",
    [
      "td[colspan]"
    ],
    "uyum-h1"
  ],
  [
    ".sekmeler",
    [
      ".sekme-sira"
    ],
    "uyum-h2"
  ],
  [
    "#icerik[data-modul=\"dmo\"] .tazelik-rozet",
    [
      ".dm-veri-saat"
    ],
    "uyum-h3"
  ],
  [
    ".icerik",
    [
      ".eld-harita-cerceve"
    ],
    "uyum-h4"
  ],
  [
    "html",
    [
      ".ms-ekran-sohbet"
    ],
    "uyum-h5"
  ],
  [
    "body",
    [
      ".ms-ekran-sohbet"
    ],
    "uyum-h6"
  ],
  [
    "body",
    [
      ".asistan-sayfa"
    ],
    "uyum-h7"
  ],
  [
    "body",
    [
      ".asistan-sayfa"
    ],
    "uyum-h8"
  ],
  [
    "html",
    [
      ".asistan-ms"
    ],
    "uyum-h9"
  ],
  [
    "body",
    [
      ".asistan-ms"
    ],
    "uyum-h10"
  ],
  [
    ".icerik",
    [
      ".ms-bolme"
    ],
    "uyum-h11"
  ],
  [
    ".icerik",
    [
      ".asistan-sayfa"
    ],
    "uyum-h12"
  ],
  [
    ".ms-karsi",
    [
      "+ .ms-karsi"
    ],
    "uyum-h13"
  ],
  [
    ".ms-ben",
    [
      "+ .ms-ben"
    ],
    "uyum-h14"
  ],
  [
    ".ms-karsi",
    [
      "+ .ms-karsi"
    ],
    "uyum-h15"
  ],
  [
    ".ms-ben",
    [
      "+ .ms-ben"
    ],
    "uyum-h16"
  ],
  [
    "body",
    [
      ".ms-kok.ms-ekran-liste:not(.ms-sol-bolme)"
    ],
    "uyum-h17"
  ],
  [
    ".ms-m > .ms-metin",
    [
      "+ .ms-meta"
    ],
    "uyum-h18"
  ],
  [
    ".ms-ben > .ms-metin",
    [
      "+ .ms-meta"
    ],
    "uyum-h19"
  ],
  [
    ".ms-m",
    [
      ".ms-meta .ms-etiket-duz"
    ],
    "uyum-h20"
  ],
  [
    ".ms-m.uyum-h20.uyum-h20 > .ms-metin",
    [
      "+ .ms-meta"
    ],
    "uyum-h21"
  ],
  [
    ".ms-m-emoji > .ms-metin",
    [
      "+ .ms-meta"
    ],
    "uyum-h22"
  ],
  [
    "#icerik[data-modul=\"muhasebe\"] .tq-kpi",
    [
      "> .ms-fk"
    ],
    "uyum-h23"
  ],
  [
    "#icerik[data-modul=\"dmo\"] .kirinti",
    [
      "a ~ a"
    ],
    "uyum-h24"
  ],
  [
    "#icerik[data-modul=\"sikayet\"] .kirinti",
    [
      "a ~ a"
    ],
    "uyum-h25"
  ],
  [
    "#icerik[data-modul=\"siparis\"] .kirinti",
    [
      "a ~ a"
    ],
    "uyum-h26"
  ],
  [
    ".fin-ust",
    [
      "+ div > .hz-bsatir-etkin"
    ],
    "uyum-h27"
  ],
  [
    ".hz-bh",
    [
      ".hz-kredi-banka-durum"
    ],
    "uyum-h28"
  ],
  [
    ".icerik .hz .iki-kolon",
    [
      "> .hz-acilir-kart + .hz-acilir-kart"
    ],
    "uyum-h29"
  ],
  [
    ".icerik .hz .iki-kolon",
    [
      "> .hz-acilir-kart + .hz-acilir-kart"
    ],
    "uyum-h30"
  ],
  [
    ".yg #icerik[data-modul=\"dmo\"] .dm-pn-kart .dm-mk-oranlar.kucuk",
    [
      ".dm-mk-oran:only-child"
    ],
    "uyum-h31"
  ],
  [
    ".yg #icerik[data-modul=\"dmo-nakliyat\"] .dn-ihale",
    [
      ".dn-kalan.gec"
    ],
    "uyum-h32"
  ],
  [
    ".yg #icerik[data-modul=\"dmo-nakliyat\"] .dn-ihale",
    [
      ".dn-kalan.yakin"
    ],
    "uyum-h33"
  ],
  [
    ".yg #icerik[data-modul=\"makineler\"] section.me-ek > div.me-ek:first-child > .kart2",
    [
      ".me-canli"
    ],
    "uyum-h34"
  ],
  [
    ".yg #icerik[data-modul=\"makineler\"] section.me-ek > div.me-ek:first-child > .kart2",
    [
      ".me-canli"
    ],
    "uyum-h35"
  ],
  [
    ".yg #icerik[data-yg] .kpi",
    [
      ".kpi-i"
    ],
    "uyum-h36"
  ],
  [
    ".yg #icerik[data-yg] .sayfa-basi .kirinti",
    [
      "a"
    ],
    "uyum-h37"
  ],
  [
    ".yg #icerik:is([data-modul=\"kalite\"], [data-modul=\"isg\"]) .tq-liste > div",
    [
      "> .tq-kart"
    ],
    "uyum-h38"
  ],
  [
    ".yg #icerik:is([data-modul=\"kalite\"], [data-modul=\"isg\"]) .tq-liste > div",
    [
      "> .tq-kart"
    ],
    "uyum-h39"
  ]
]);
 