

var SURUM = 'mm-v3-fis-80-203';   
var KABUK = ["./", "index.html", "web-koruma.js", "yeni-gorunum.js", "yeni-gorunum.css", "kisayol.js", "kisayol.css", "nakliye-plan.js", "m-nakliye-plan.css", "tokens.css", "app.css", "bilesen.css", "kabuk.css", "m-ana.css", "m-makine.css", "m-dokuma-detay.css", "modul-dokuma-detay.js", "m-eldiven.css", "m-siparis.css", "m-dmo.css", "m-dmo-siparis.css", "modul-dmo-siparis.js", "m-dmo-nakliyat.css", "modul-dmo-nakliyat.js", "tr-il-harita.js", "m-takvim.css", "m-yeni.css", "m-tanitim.css", "m-s41.css", "m-s42.css", "m-sterilizasyon.css", "m-uretim-plan.css", "modul-uretim-plan.js", "m-ges.css", "m-banka-sunum.css", "modul-ges.js", "modul-banka-sunum.js", "m-ihale.css", "m-nakliye-s49.css", "m-makine-ek.css", "m-muhasebe-s49.css", "m-mesaj.css", "mesaj-istemci.js", "modul-mesaj.js", "modul-makine-ek.js", "modul-sterilizasyon.js", "modul-ihale.js", "modul-kalite-yukle.js", "bildirim.js", "modul-nakliye-yukle.js", "m-barkod.css", "modul-barkod.js", "vendor/zxing/zxing-library.min.js", "modul-mali.js", "modul-stok.js", "modul-musteri.js", "modul-sikayet.js", "giris.css", "m-uyum.css", "tarayici-kontrol.js", "giris.js", "vendor/msal-browser.min.js", "eldiven-harita/harita.html", "eldiven-harita/harita.js", "eldiven-harita/echarts-shim.js", "vendor/OrbitControls.js", "vendor/echarts-world.js", "vendor/eldiven-font/font.css", "dil.js", "android-uyum.js", "arama.js", "grafik.js", "modul-yeni.js", "modul-muhasebe.js", "ozet.js", "kabuk-ek.js", "modul-tanitim.js", "yukleme-kontrol.js", "acilis.js", "app.js", "veri.js", "ayar.js", "modul-fabrika.js", "pano-kabuk.html", "pano-kabuk.js", "pano-en.js", "modul-eldiven.js", "modul-siparis.js", "modul-dmo.js", "modul-takvim.js", "modul-nakliye.js", "modul-yonetim.js", "modul-ana.js", "manifest.webmanifest", "icon.svg", "marka/logo.svg", "marka/logo-koyu.svg", "marka/logo-isaret.svg", "marka/ikon-192.png", "marka/ikon-512.png", "vendor/jose/LICENSE.md", "vendor/jose/index.js", "vendor/jose/jwe/compact/decrypt.js", "vendor/jose/jwe/compact/encrypt.js", "vendor/jose/jwe/flattened/decrypt.js", "vendor/jose/jwe/flattened/encrypt.js", "vendor/jose/jwe/general/decrypt.js", "vendor/jose/jwe/general/encrypt.js", "vendor/jose/jwk/embedded.js", "vendor/jose/jwk/thumbprint.js", "vendor/jose/jwks/local.js", "vendor/jose/jwks/remote.js", "vendor/jose/jws/compact/sign.js", "vendor/jose/jws/compact/verify.js", "vendor/jose/jws/flattened/sign.js", "vendor/jose/jws/flattened/verify.js", "vendor/jose/jws/general/sign.js", "vendor/jose/jws/general/verify.js", "vendor/jose/jwt/decrypt.js", "vendor/jose/jwt/encrypt.js", "vendor/jose/jwt/produce.js", "vendor/jose/jwt/sign.js", "vendor/jose/jwt/unsecured.js", "vendor/jose/jwt/verify.js", "vendor/jose/key/export.js", "vendor/jose/key/generate_key_pair.js", "vendor/jose/key/generate_secret.js", "vendor/jose/key/import.js", "vendor/jose/lib/aesgcmkw.js", "vendor/jose/lib/buffer_utils.js", "vendor/jose/lib/cek.js", "vendor/jose/lib/check_iv_length.js", "vendor/jose/lib/check_key_type.js", "vendor/jose/lib/check_p2s.js", "vendor/jose/lib/crypto_key.js", "vendor/jose/lib/decrypt_key_management.js", "vendor/jose/lib/encrypt_key_management.js", "vendor/jose/lib/epoch.js", "vendor/jose/lib/format_pem.js", "vendor/jose/lib/invalid_key_input.js", "vendor/jose/lib/is_disjoint.js", "vendor/jose/lib/is_jwk.js", "vendor/jose/lib/is_object.js", "vendor/jose/lib/iv.js", "vendor/jose/lib/jwt_claims_set.js", "vendor/jose/lib/private_symbols.js", "vendor/jose/lib/secs.js", "vendor/jose/lib/validate_algorithms.js", "vendor/jose/lib/validate_crit.js", "vendor/jose/package.json", "vendor/jose/runtime/aeskw.js", "vendor/jose/runtime/asn1.js", "vendor/jose/runtime/base64url.js", "vendor/jose/runtime/bogus.js", "vendor/jose/runtime/check_cek_length.js", "vendor/jose/runtime/check_key_length.js", "vendor/jose/runtime/decrypt.js", "vendor/jose/runtime/digest.js", "vendor/jose/runtime/ecdhes.js", "vendor/jose/runtime/encrypt.js", "vendor/jose/runtime/fetch_jwks.js", "vendor/jose/runtime/generate.js", "vendor/jose/runtime/get_sign_verify_key.js", "vendor/jose/runtime/is_key_like.js", "vendor/jose/runtime/jwk_to_key.js", "vendor/jose/runtime/key_to_jwk.js", "vendor/jose/runtime/normalize_key.js", "vendor/jose/runtime/pbes2kw.js", "vendor/jose/runtime/random.js", "vendor/jose/runtime/rsaes.js", "vendor/jose/runtime/runtime.js", "vendor/jose/runtime/sign.js", "vendor/jose/runtime/subtle_dsa.js", "vendor/jose/runtime/subtle_rsaes.js", "vendor/jose/runtime/timing_safe_equal.js", "vendor/jose/runtime/verify.js", "vendor/jose/runtime/webcrypto.js", "vendor/jose/util/base64url.js", "vendor/jose/util/decode_jwt.js", "vendor/jose/util/decode_protected_header.js", "vendor/jose/util/errors.js", "vendor/jose/util/runtime.js", "wa-bag.js", "wa-kod.mjs", "wa-sifre.mjs", "wa.js"];

var KOK_YOL = new URL('./', self.registration.scope).pathname;
var KABUK_YOL = {};
KABUK.forEach(function (p) { if (p !== './') KABUK_YOL[new URL(p, self.registration.scope).pathname] = 1; });
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SURUM).then(function (c) { return Promise.all(KABUK.map(function (p) { return c.add(new Request(p, { cache: 'reload' })).catch(function () {}); })); })    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== SURUM; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if (e.data === 'temizle') e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (/\/wa-[^/]+\.json(?:$|:)/i.test(u.pathname)) return;
  if (r.method !== 'GET' || u.origin !== location.origin) return;   
  if (/[?&](code|state|error|session_state|client_info)=/.test(u.search)) return;   
  if (/(^|\.)(blob\.core\.windows\.net|webpubsub\.azure\.com|azurewebsites\.net|communication\.azure\.com)$/i.test(u.hostname) || /[?&]sig=/.test(u.search)) return;   
  if (u.pathname.indexOf('/meet/') >= 0) return;                  
  if (u.pathname.indexOf('/demo/') >= 0) return;                 
  if (u.pathname.indexOf('/ornek/') >= 0) return;               
  

  var kokMu = r.mode === 'navigate' && (u.pathname === KOK_YOL || u.pathname === KOK_YOL + 'index.html');   
  var kabukMu = kokMu || KABUK_YOL[u.pathname];
  if (kabukMu) {
    e.respondWith(caches.match(kokMu ? 'index.html' : r, { ignoreSearch: u.pathname.indexOf('/eldiven-harita/') >= 0 }).then(function (m) { return m || agdan(r, u); }));
    return;
  }
  e.respondWith(agdan(r, u));
});
function agdan(r, u) {
  return (
    fetch(r).then(function (cevap) {
      if (!cevap.ok) throw new Error('http ' + cevap.status);   
      var kopya = cevap.clone();
      caches.open(SURUM).then(function (c) { c.put(r, kopya); });
      return cevap;
    }).catch(function () {
      return caches.match(r, { ignoreSearch: u.pathname.indexOf('/eldiven-harita/') >= 0 }).then(function (m) {   
        if (m) return m;
        if (r.mode === 'navigate') return caches.match('index.html');   
        return Response.error();
      });
    })
  );
}
