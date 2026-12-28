import { generalDecrypt, compactVerify } from './vendor/jose/index.js';
import { adlar, baglamaMesaji, cihazAdi } from './wa-kod.mjs';

// Yalnız güvenilir uygulama derlemesinde Studio'nun açık JWK değeri konur.
const STUDIO = {"crv": "P-256", "kty": "EC", "x": "_pGVZs7YbgXd0pDHfT4bUDBPWiqYD3DZNXkKZCNHlE8", "y": "nxJBBUGNA-4y34tCAOoRmzmfPJzG13fwMpSUIZBSm4E"};
const ecdh = { name: 'ECDH', namedCurve: 'P-256' };
export const anahtar = () => crypto.subtle.generateKey(ecdh, false, ['deriveBits']);

export async function istek(oid, cift, tur, an = Date.now(), ad = cihazAdi(navigator)) {
  const { kty, crv, x, y } = await crypto.subtle.exportKey('jwk', cift.publicKey);
  const rastgele = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
  const r = { surum: 1, acik: { kty, crv, x, y }, rastgele, tur, ad, zaman: new Date(an).toISOString() };
  const metin = await baglamaMesaji(oid, r);
  return { r, metin, kod: metin.split('\n')[2], bitis: an + 600000 };
}

function dogrula(kosul) {
  if (!kosul) throw Error('Yayın doğrulanamadı');
}

export async function ac(zarf, ozel, imza, oid, ad, simdi = Date.now) {
  dogrula(zarf?.recipients?.length <= 5 && !ozel.extractable);
  const { plaintext } = await generalDecrypt(zarf, ozel, {
    keyManagementAlgorithms: ['ECDH-ES+A256KW'], contentEncryptionAlgorithms: ['A256GCM']
  });
  const metin = new TextDecoder('utf-8', { fatal: true });
  const { payload } = await compactVerify(metin.decode(plaintext).trimEnd(), imza, { algorithms: ['ES256'] });
  const y = JSON.parse(metin.decode(payload));
  const m = /^wa-(durum|liste|akis|sonuc)(?:-([a-f0-9]{32}))?\.json$/.exec(ad);
  const an = Date.parse(y.zaman), yas = simdi() - an;
  dogrula(m && y.oid === oid && y.tur === m[1] && y.istek === (m[2] || '') &&
    Number.isSafeInteger(y.sira) && y.sira > 0 && yas >= -60000 && yas < 120000 &&
    new Date(an).toISOString() === y.zaman);
  return y;
}

// Okuma ve değiştirme aynı işlemde. Başka sekme artan sırayı geri alamaz.
export function depo(oid) {
  return new Promise((coz, ret) => {
    const is = indexedDB.open('mm-wa', 1);
    is.onupgradeneeded = () => is.result.createObjectStore('cihaz');
    is.onerror = is.onblocked = () => ret(Error('Cihaz kaydı açılamadı'));
    is.onsuccess = () => {
      const db = is.result;
      db.onversionchange = () => db.close();
      coz({ kapat: () => db.close(), isle: fn => new Promise((tamam, hata) => {
        const tx = db.transaction('cihaz', 'readwrite'), tablo = tx.objectStore('cihaz');
        const oku = tablo.get(oid);
        let kayit;
        oku.onsuccess = () => {
          try {
            kayit = fn ? fn(oku.result) : oku.result;
            if (fn && kayit) tablo.put(kayit, oid);
          } catch { tx.abort(); }
        };
        tx.oncomplete = () => tamam(kayit);
        tx.onabort = () => hata(Error('Cihaz kaydı doğrulanamadı'));
      }) });
    };
  });
}

export function ilerlet(k, id, ad, y) {
  dogrula(k && k.id === id && y.sira >= (k.sira[ad] || 0));
  k.sira[ad] = y.sira;
  if (y.tur === 'durum') {
    dogrula(y.cihazlar.some(c => c.id === id) && y.cihazlar.every(c => adlar.includes(c.ad)));
    k.onay = (k.onay || []).filter(i => y.cihazlar.some(c => c.id === i));
    k.bekleyen = null;
    delete k.yaziliyor;
  }
  return k;
}

export function onayKaydet(k, id, hedef) {
  dogrula(k?.id === id);
  if (!k.onay.includes(hedef)) k.onay.push(hedef);
  return k;
}

export async function oturum(oid) {
  if (!globalThis.crypto?.subtle || !globalThis.indexedDB || !globalThis.CryptoKey) {
    throw Error('destek');
  }
  if (!STUDIO || STUDIO.d) throw Error('ayar');
  const imza = await crypto.subtle.importKey('jwk', STUDIO, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const db = await depo(oid);
  let k = await db.isle();
  const gecerli = x => x?.bekleyen?.bitis > Date.now() && adlar.includes(x.bekleyen.r.ad);
  if (k?.bekleyen && !gecerli(k)) k.bekleyen.bitis = 0;
  return {
    get id() { return k?.id; },
    get bagli() { return !!k && !k.bekleyen; },
    get bekleyen() { return k?.yaziliyor ? null : k?.bekleyen; },
    kapat: db.kapat,
    get onay() { return k?.onay || []; },
    async onayla(hedef) {
      const id = k.id;
      k = await db.isle(x => onayKaydet(x, id, hedef));
    },
    async baslat(yaz, yeniden = false) {
      dogrula(!this.bagli || yeniden === true);
      const once = k?.id;
      const cift = await anahtar();
      const ad = cihazAdi(navigator);
      const tur = ad === 'iPad' || /Android|iPhone|Mobile/i.test(navigator.userAgent) ? 'telefon' : 'bilgisayar';
      const b = await istek(oid, cift, tur, Date.now(), ad);
      // Başka sekmedeki geçerli isteği koru. Kesilen yazmayı aynı adla tamamla.
      k = await db.isle(x => {
        if (gecerli(x)) return x;
        dogrula(x?.id === once && (!x || x.bekleyen || yeniden === true));
        return { id: b.r.rastgele, ozel: cift.privateKey, bekleyen: b, yaziliyor: true, sira: {} };
      });
      dogrula(k?.bekleyen && k.ozel instanceof CryptoKey && !k.ozel.extractable);
      if (!k.yaziliyor) return;
      const id = k.id;
      await yaz('wa-bagla-' + id + '.json', k.bekleyen.r);
      k = await db.isle(x => {
        dogrula(x?.id === id);
        delete x.yaziliyor;
        return x;
      });
    },
    async oku(ad, zarf) {
      if (!zarf || !k) return null;
      const { id, ozel } = k;
      const y = await ac(zarf, ozel, imza, oid, ad);
      k = await db.isle(x => ilerlet(x, id, ad, y));
      if (y.tur === 'durum') this.cihazlar = y.cihazlar;
      return y.veri;
    }
  };
}
