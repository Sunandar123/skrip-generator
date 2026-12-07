{
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  const btn = document.getElementById('installBtn');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let ev = null;
  const toast = msg => {
    let t = document.getElementById('pwaToast');
    if (!t) { t = document.createElement('div'); t.id = 'pwaToast'; t.className = 'pwa-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => t.hidden = true, 6000);
  };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; if (btn) btn.hidden = false; });
  addEventListener('appinstalled', () => { if (btn) btn.hidden = true; toast('Skrip Generat terpasang di layar utama'); });
  if (btn && ios && !standalone) btn.hidden = false;
  if (btn) btn.addEventListener('click', async () => {
    if (ev) { ev.prompt(); const r = await ev.userChoice; ev = null; if (r.outcome === 'accepted') btn.hidden = true; }
    else if (ios) toast('Di Safari: ketuk tombol Bagikan, lalu pilih "Tambah ke Layar Utama"');
    else toast('Buka menu browser (⋮), lalu pilih "Install aplikasi" atau "Tambahkan ke layar utama"');
  });
}
