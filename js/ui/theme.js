// Tema de lectura: claro u oscuro y tamaño de letra. Se guarda en el dispositivo.
// El tamaño se controla solo con la letra base de la página; el navegador no la vuelve a ampliar por su cuenta.
const SIZES = [15, 17, 19, 21, 24];
const get = (k, d) => { try { return localStorage[k] || d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage[k] = v; } catch (e) { /* sin almacenamiento */ } };

function apply() {
  const root = document.documentElement;
  root.dataset.theme = get('vp_theme', 'light');
  root.style.fontSize = (+get('vp_fs', 17)) + 'px';
}

export function initTheme() {
  apply();
  const btn = document.getElementById('btnTheme'), dn = document.getElementById('fsDown'), up = document.getElementById('fsUp');
  if (!btn || !dn || !up) return;
  const idx = () => { const i = SIZES.indexOf(+get('vp_fs', 17)); return i < 0 ? 1 : i; };
  const paint = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    btn.textContent = dark ? '☀️ Modo claro' : '🌙 Modo oscuro';
    btn.title = dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
    dn.disabled = idx() <= 0;
    up.disabled = idx() >= SIZES.length - 1;
  };
  const step = d => { put('vp_fs', SIZES[Math.min(SIZES.length - 1, Math.max(0, idx() + d))]); apply(); paint(); };
  btn.onclick = () => { put('vp_theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); apply(); paint(); };
  dn.onclick = () => step(-1);
  up.onclick = () => step(1);
  paint();
}
