export const adlar = Object.freeze(['iPhone', 'iPad', 'Android', 'Mac', 'Windows', 'Diğer cihaz']);

export function cihazAdi({ userAgent: ua, maxTouchPoints }) {
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1)) return 'iPad';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Macintosh/i.test(ua)) return 'Mac';
  return 'Diğer cihaz';
}

// İstemci ve Studio aynı sırayı ve aynı Türkçe metni kullanır.
export async function baglamaKodu(oid, r) {
  if (!adlar.includes(r.ad)) throw Error('Geçersiz cihaz adı');
  const { kty, crv, x, y } = r.acik;
  const veri = JSON.stringify([r.surum, oid, kty, crv, x, y, r.rastgele, r.zaman, r.tur, r.ad]);
  const iz = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(veri));
  const harf = 'ACDEFGHJKMNPQRTY';
  const kod = Array.from(new Uint8Array(iz, 0, 16), b => harf[b >> 4] + harf[b & 15]).join('');
  return 'EKRAN ' + kod.match(/..../g).join('-');
}

export async function baglamaMesaji(oid, r) {
  return 'My Medikal uygulamasında WhatsApp ekranını bağlıyorum.\n' +
    'Cihaz: ' + r.ad + '. Bu isteği siz başlatmadıysanız göndermeyin.\n' + await baglamaKodu(oid, r);
}
