(function (MM) {
  'use strict';
  const { h, t } = MM;
  
  let yukleme;
  function zxingYukle() {
    if (window.ZXing) return Promise.resolve(window.ZXing);
    if (!yukleme) yukleme = new Promise((tamam, hata) => {
      const betik = document.createElement('script');
      betik.src = 'vendor/zxing/zxing-library.min.js';
      betik.async = true;
      betik.onerror = () => { yukleme = null; hata(Error('Karekod yüklenemedi')); };
      betik.onload = () => window.ZXing ? tamam(window.ZXing) : betik.onerror();
      document.head.appendChild(betik);
    });
    return yukleme;
  }
  MM.waCihaz = oid => import('./wa-sifre.mjs').then(m => m.oturum(oid));
  MM.waBag = function (panel, cihaz, hata, geri, yaz, yenile, bagli) {
    const dugme = (ad, tik, sinif = '') => h('button', {
      type: 'button', sinif: 'ms-cip ' + sinif, metin: t(ad), onclick: tik
    });
    const alan = h('div', { sinif: 'wa-bag' });
    const bilgi = h('p', { role: 'status' });
    const baslik = h('h2');
    panel.textContent = '';
    panel.append(h('div', { sinif: 'ms-ust-cubuk ms-sohbet-ust' }, [geri, 'WhatsApp']), alan);
    alan.append(baslik, bilgi);
    const sinir = h('small', { metin: t('En çok 5 cihaz bağlanabilir. Yeni cihaz en eskisinin yerini alır.') });
    if (bagli) {
      baslik.textContent = t('Bağlı cihazlar');
      bilgi.textContent = t('Kaybolan veya kullanmadığınız cihazın erişimini buradan kaldırın.');
      alan.appendChild(sinir);
      const sirali = [...cihaz.cihazlar].sort((a, b) => Number(b.id === cihaz.id) - Number(a.id === cihaz.id));
      for (const c of sirali) {
        const ad = c.ad + (c.id === cihaz.id ? ' · ' + t('Bu cihaz') : '');
        const tarih = new Date(c.gun + 'T00:00:00Z').toLocaleDateString(window.MM_LOC, { timeZone: 'UTC' });
        alan.appendChild(h('div', { sinif: 'wa-cihaz' }, [
          h('span', {}, [ad, h('br'), t('Bağlandı:') + ' ' + tarih]),
          dugme('Erişimi kaldır', async e => {
            e.currentTarget.disabled = true;
            try {
              await yaz('wa-cikar-' + c.cikar + '.json', { cikar: c.cikar });
              bilgi.textContent = t('Çıkarma isteği gönderildi.');
              yenile();
            } catch { bilgi.textContent = t('İstek tamamlanamadı.'); }
          })
        ]));
      }
      return;
    }
    if (cihaz?.bagli) {
      baslik.textContent = 'WhatsApp';
      bilgi.textContent = t(hata === 'kaldirildi' ? 'Bu cihazın bağlantısı kaldırılmış' :
        'Şu an okunamıyor. Bağlantınız duruyor.');
      alan.append(dugme('Yeniden dene', () => yenile('oku'), 'ms-cip-sec wa-tekrar'),
        dugme('Yeniden bağla', () => yenile('yeniden'), 'wa-yeniden'), sinir);
      return;
    }
    baslik.textContent = t("WhatsApp'ı bağla");
    if (!cihaz) {
      bilgi.textContent = t(hata === 'ayar' ? 'Güvenli bağlantı henüz yapılandırılmadı.' :
        'Bu tarayıcı güvenli cihaz kaydını desteklemiyor.');
      return;
    }
    const b = cihaz.bekleyen;
    if (hata || !b || b.bitis <= Date.now()) {
      const doldu = !hata && !!b;
      if (doldu) baslik.textContent = t('Kodun süresi doldu');
      else bilgi.textContent = t('İstek tamamlanamadı.');
      alan.appendChild(dugme(doldu ? 'Yeni kod al' : 'Başvuruyu tamamla', () => yenile('kod'), 'ms-cip-sec wa-tekrar'));
      return;
    }
    bilgi.textContent = t('Yalnızca şirketin WhatsApp hattıyla kendi yazışmanız burada görünür. Diğer sohbetleriniz görünmez.');
    const hat = window.MM_AYAR.waHat;
    const hatVar = typeof hat === 'string' && /^[1-9][0-9]{6,14}$/.test(hat);
    if (hatVar) {
      const href = 'https://wa.me/' + hat + '?text=' + encodeURIComponent(b.metin);
      const telefon = b.r.tur === 'telefon';
      if (telefon) alan.appendChild(h('p', { metin: t('Açılan mesajı değiştirmeden gönderin, sonra buraya dönün.') }));
      else {
        const kare = h('div', { sinif: 'wa-kare' });
        alan.appendChild(kare);
        zxingYukle().then(Z => {
          if (!kare.isConnected) return;
          const svg = new Z.BrowserQRCodeSvgWriter().write(href, 240, 240);
          svg.setAttribute('viewBox', '0 0 240 240');
          kare.append(svg, h('span', { metin: t('Telefonunuzun kamerasıyla okutun, açılan hazır mesajı gönderin.') }));
        }).catch(() => { kare.hidden = true; });
      }
      alan.appendChild(h('a', { sinif: telefon ? 'ms-cip ms-cip-sec' : 'ms-cip',
        metin: t(telefon ? "WhatsApp'ta aç" : 'Bu bilgisayarda aç'), href, rel: 'noreferrer noopener', target: '_blank',
        onclick: e => { if (Date.now() >= b.bitis) { e.preventDefault(); yenile(); } } }));
    }
    const sure = h('strong');
    alan.append(sure, h('details', { sinif: 'wa-elle' }, [
      h('summary', { metin: t('Kodu elle gönder') }),
      hatVar ? h('p', {}, [t('Bu kodu yalnızca şirket hattına gönderin:'), h('br'),
        h('bdi', { dir: 'ltr', metin: '+' + hat.replace(/^(90)([0-9]{3})([0-9]{3})([0-9]{2})([0-9]{2})$/, '$1 $2 $3 $4 $5') })
      ]) : h('p', { metin: t('Bu kodu yalnızca şirket hattına gönderin.') }),
      h('p', { metin: t('Başka kimseyle paylaşmayın.') }),
      h('code', { sinif: 'wa-kod', metin: b.metin, dir: 'ltr', 'data-wa-metin': true }),
      dugme('Kodu kopyala', async e => {
        const el = e.currentTarget;
        if (Date.now() >= b.bitis) return yenile();
        try { await navigator.clipboard.writeText(b.metin); el.textContent = t('Kopyalandı'); }
        catch { el.textContent = t('Kodu seçip kopyalayın.'); }
      })
    ]), sinir);
    const say = () => {
      const sn = Math.ceil((b.bitis - Date.now()) / 1000);
      if (sn <= 0) return yenile();
      sure.textContent = t('Kalan süre') + ' · ' + Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0');
    };
    say();
    return say;
  };
})(window.MM);
