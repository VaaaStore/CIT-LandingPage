import React, { useEffect, useRef, useState } from 'react';

// =========================================================================
// INTRO: kotak merah + tulisan MARVEL -> zoom masuk -> merah memudar -> hero.
// Ubah durasi (ms) di sini.
// =========================================================================
export const INTRO_TIMINGS = {
  WIPE_START: 350,     // kotak merah menyapu dari kiri
  WIPE_DUR: 700,
  LETTERS_START: 900,  // huruf muncul satu-satu
  LETTER_STEP: 110,
  LETTER_DUR: 420,
  HOLD_UNTIL: 2300,    // jeda sebelum zoom
  ZOOM_DUR: 1400,      // kotak membesar sampai menutupi layar, lalu memudar
};

// Teks logo. Kalau punya file logo resmi, taruh di public/marvel-logo.svg lalu
// kirim prop logoSrc="/marvel-logo.svg" dari App.jsx (teks di bawah akan diganti gambar).
export const INTRO_BRAND = 'MARVEL';

function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t;
  const Y = (t) => ((ay * t + by) * t + cy) * t;
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = X(t) - x;
      if (Math.abs(d) < 1e-5) break;
      const s = dX(t);
      if (Math.abs(s) < 1e-6) break;
      t -= d / s;
    }
    return Y(t);
  };
}
const easeWipe = bezier(0.65, 0, 0.2, 1);
const easeLetter = bezier(0.2, 0.8, 0.3, 1);
const easeZoom = bezier(0.7, 0, 0.3, 1);
const clamp = (v) => Math.min(1, Math.max(0, v));

export default function MarvelIntro({ onFinish, oncePerSession = false, logoSrc = null }) {
  const [done, setDone] = useState(false);
  const rootRef = useRef(null);
  const boxRef = useRef(null);
  const wipeRef = useRef(null);
  const letterRefs = useRef([]);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const letters = INTRO_BRAND.split('');

  useEffect(() => {
    const root = document.documentElement;
    const T = INTRO_TIMINGS;

    const skip =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (oncePerSession && sessionStorage.getItem('has_seen_intro') === 'true');
    if (skip) {
      root.style.setProperty('--intro-p', '1');
      setDone(true);
      finishRef.current?.();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    root.style.setProperty('--intro-p', '0');

    const t0 = performance.now();
    const end = T.HOLD_UNTIL + T.ZOOM_DUR;
    let raf;

    const tick = (now) => {
      const t = now - t0;

      // 1) kotak merah menyapu dari kiri
      const w = easeWipe(clamp((t - T.WIPE_START) / T.WIPE_DUR));
      if (wipeRef.current) wipeRef.current.style.clipPath = `inset(0 ${(1 - w) * 100}% 0 0)`;

      // 2) huruf naik satu-satu
      letterRefs.current.forEach((el, i) => {
        if (!el) return;
        const p = easeLetter(clamp((t - T.LETTERS_START - i * T.LETTER_STEP) / T.LETTER_DUR));
        el.style.opacity = p;
        el.style.transform = `translateY(${(1 - p) * 60}%)`;
      });

      // 3) zoom: kotak membesar menutupi layar, lalu semuanya memudar -> hero
      const p = clamp((t - T.HOLD_UNTIL) / T.ZOOM_DUR);
      const q = easeZoom(p);
      const scale = 1 + Math.pow(q, 2.2) * 70;
      if (boxRef.current) boxRef.current.style.transform = `scale(${scale})`;
      if (rootRef.current) rootRef.current.style.opacity = 1 - clamp((p - 0.55) / 0.45);
      root.style.setProperty('--intro-p', q.toFixed(4)); // dipakai hero untuk scale/clip

      if (t < end) {
        raf = requestAnimationFrame(tick);
      } else {
        root.style.setProperty('--intro-p', '1');
        document.body.style.overflow = prevOverflow;
        if (oncePerSession) sessionStorage.setItem('has_seen_intro', 'true');
        setDone(true);
        finishRef.current?.();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [oncePerSession]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none bg-black grid place-items-center overflow-hidden"
    >
      <div ref={boxRef} className="will-change-transform" style={{ transformOrigin: '50% 50%' }}>
        <div
          ref={wipeRef}
          className="relative bg-[#e62429] grid place-items-center overflow-hidden"
          style={{ width: 'min(72vw, 440px)', aspectRatio: '2.6 / 1', clipPath: 'inset(0 100% 0 0)' }}
        >
          {logoSrc ? (
            <img src={logoSrc} alt="" className="w-[84%] h-auto" />
          ) : (
            <div
              className="flex font-display text-white leading-none select-none"
              style={{ fontSize: 'min(17vw, 104px)', letterSpacing: '0.01em' }}
            >
              {letters.map((ch, i) => (
                <span key={i} className="inline-block overflow-hidden" style={{ paddingTop: '0.04em' }}>
                  <span ref={(el) => (letterRefs.current[i] = el)} className="inline-block" style={{ opacity: 0 }}>
                    {ch}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
