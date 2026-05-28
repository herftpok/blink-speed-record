/* ============================================================
 * blink — экран рекорда скорости
 * ============================================================ */

/* ---------- iOS-style share sheet ---------- */
const iosShare = document.getElementById('iosShare');

function openShare() {
  if (!iosShare) return;
  iosShare.classList.add('open');
  iosShare.setAttribute('aria-hidden', 'false');
  if (navigator.vibrate) navigator.vibrate(8);
}
function closeShare() {
  if (!iosShare) return;
  iosShare.classList.remove('open');
  iosShare.setAttribute('aria-hidden', 'true');
}

document.querySelector('.cta-btn')?.addEventListener('click', openShare);
document.querySelectorAll('[data-share-close]').forEach((el) =>
  el.addEventListener('click', closeShare)
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeShare();
});

document.querySelector('.square-btn-close')?.addEventListener('click', () => {
  if (navigator.vibrate) navigator.vibrate(6);
});

/* По умолчанию экран отрисован в финальном состоянии — гарантирует
 * корректный screenshot/preview без JS. Анимации включаются, когда JS жив. */
/* ---------- Ждём загрузку всех изображений перед показом ---------- */
function waitForImages() {
  const imgs = Array.from(document.images);
  return Promise.all(imgs.map((img) => {
    if (img.complete && img.naturalWidth > 0) return Promise.resolve();
    return new Promise((res) => {
      const done = () => {
        img.removeEventListener('load', done);
        img.removeEventListener('error', done);
        res();
      };
      img.addEventListener('load', done);
      img.addEventListener('error', done);
    });
  }));
}

document.addEventListener('DOMContentLoaded', async () => {
  // Safety-timeout 15с — на случай, если какой-то ассет завис
  const safety = new Promise((r) => setTimeout(r, 15000));
  await Promise.race([waitForImages(), safety]);

  document.documentElement.classList.add('loaded');
  fitScreen();

  // Анимации стартуют сразу после реveal — пользователь видит сначала
  // статичный кадр, затем motion в нём
  requestAnimationFrame(() => {
    document.documentElement.classList.add('is-animated');
  });

  if (location.hash === '#share') setTimeout(openShare, 400);
});

/* ---------- fitScreen: вписываем 390×844 прототип в viewport ---------- */
function fitScreen() {
  const screen = document.querySelector('.screen');
  if (!screen) return;
  const W = 390, H = 844, PAD = 32; // отступ по краям

  // На desktop (≥980) layout — row, телефон в натуральном размере
  if (window.innerWidth >= 980) {
    screen.style.transform = '';
    screen.style.marginBottom = '';
    screen.style.transformOrigin = '';
    return;
  }

  const wScale = (window.innerWidth - PAD) / W;
  const hScale = (window.innerHeight - PAD) / H;
  const scale = Math.min(1, wScale, hScale);

  screen.style.transformOrigin = 'top center';
  screen.style.transform = `scale(${scale})`;
  // компенсируем «пустоту» в потоке: visual-bottom = real-bottom * scale
  screen.style.marginBottom = `${-H * (1 - scale)}px`;
}
window.addEventListener('resize', fitScreen);
window.addEventListener('orientationchange', fitScreen);
