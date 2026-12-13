import React, { useEffect, useRef, useState } from 'react';
import HalftoneReveal from './components/HalftoneReveal';
import MarvelIntro from './components/MarvelIntro';
import GooeyNav from './components/GooeyNav';
import SpecularButton from './components/SpecularButton';
import GlowCursor from './components/GlowCursor';
import FlexCarousel from './components/FlexCarousel';
import LanguageToggle from './components/LanguageToggle';
import { TRANSLATIONS, RELEASE } from './translations';

// ── Teks raksasa di hero (ubah di sini)
const TITLE = 'DOOMSDAY'.split('');

// ── Foto hero: "before" = tampilan awal (Iron Man), "after" = setelah diklik (Dr. Doom).
// Ganti dengan file kamu sendiri (PNG/WebP transparan, rasio 1024x1178) di folder public/.
const PHOTO_BEFORE = '/hero-before.webp';
const PHOTO_AFTER = '/hero-after.webp';

// ── Warna aura kursor: merah saat Iron Man, hijau saat Doom
const AURA = {
  before: { light: '#e11d1d', dark: '#ff4d4d', particles: ['#ffffff', '#ff4d4d', '#e62429', '#ffb3b3'] },
  after: { light: '#0aa65b', dark: '#2bff95', particles: ['#ffffff', '#2bd67b', '#2bff95', '#c8ffe0'] },
};

const ACCENT = { backgroundImage: 'linear-gradient(90deg,#b91c1c,#ef4444)' };       // di latar terang
const ACCENT_DARK = { backgroundImage: 'linear-gradient(90deg,#2bd67b,#c8ffe0)' };   // di latar gelap
const DISPLAY = "'Anton','Impact',sans-serif";

// ── Sumber baca komik: tambah/ubah sesuai kebutuhan. url(q) menerima kata kunci pencarian komik.
const COMIC_SOURCES = [
  { label: 'Marvel Unlimited', url: () => 'https://www.marvel.com/unlimited' },
  { label: 'Marvel.com', url: (q) => `https://www.marvel.com/search?query=${encodeURIComponent(q)}` },
  { label: 'Kindle / Amazon', url: (q) => `https://www.amazon.com/s?k=${encodeURIComponent(q)}` },
  { label: 'Google Play Books', url: (q) => `https://play.google.com/store/search?q=${encodeURIComponent(q)}&c=books` },
];
const COVER_TONES = [['#0b1f17', '#2bd67b'], ['#1a0a0c', '#e62429'], ['#10151b', '#a7b4c2'], ['#1b1405', '#f1b92b']];

// Muncul halus saat masuk layar
function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : 'translateY(32px)',
        transition: `opacity .9s ease ${delay}ms, transform .9s cubic-bezier(.2,.8,.2,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// Header section yang seragam
function SectionHead({ dark = false, accent, sub, right, className = '', small = false, children }) {
  return (
    <Reveal className={className}>
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div className="max-w-4xl">
          <h2
            className={`${small ? 'text-3xl md:text-5xl' : 'text-5xl md:text-7xl'} uppercase tracking-[0.01em] leading-[1.04] ${dark ? 'text-white' : 'text-zinc-900'}`}
            style={{ fontFamily: DISPLAY }}
          >
            {children}{' '}
            <span className="text-transparent bg-clip-text pr-1" style={dark ? ACCENT_DARK : ACCENT}>{accent}</span>
          </h2>
          {sub && <p className={`mt-5 text-base md:text-lg max-w-xl ${dark ? 'text-white/55' : 'text-zinc-500'}`}>{sub}</p>}
        </div>
        {right}
      </div>
    </Reveal>
  );
}

// Hitung mundur ke tanggal rilis (komponen sendiri supaya App tidak re-render tiap detik)
function Countdown({ c, compact = false }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, new Date(RELEASE.date).getTime() - now);
  if (left === 0) {
    return <div className="font-mono text-sm font-semibold tracking-wider text-black">{c.live}</div>;
  }
  const s = Math.floor(left / 1000);
  const parts = [
    [Math.floor(s / 86400), c.d],
    [Math.floor((s % 86400) / 3600), c.h],
    [Math.floor((s % 3600) / 60), c.m],
    [s % 60, c.s],
  ];
  return (
    <div>
      <div className="flex gap-2 md:gap-3">
        {parts.map(([v, l]) => (
          <div key={l} className={`text-center border border-black/20 bg-white/40 backdrop-blur-sm ${compact ? 'px-2 py-1' : 'px-2.5 py-1.5 md:px-3 md:py-2'}`}>
            <div className="font-mono font-bold tabular-nums leading-none text-lg md:text-2xl text-black">{String(v).padStart(2, '0')}</div>
            <div className="mt-1 font-mono text-[0.55rem] md:text-[0.62rem] tracking-widest uppercase text-black/50">{l}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 font-mono text-[0.65rem] md:text-xs text-black/55">{c.label}</div>
    </div>
  );
}

// Timeline cerita: garis lurus atas→bawah yang terisi mengikuti scroll
function StoryTimeline({ items = [] }) {
  const wrap = useRef(null);
  const fill = useRef(null);
  const head = useRef(null);
  const itemRefs = useRef([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let last = -1;
    const onScroll = () => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const y = Math.min(r.height, Math.max(0, window.innerHeight * 0.62 - r.top));
      if (fill.current) fill.current.style.height = y + 'px';
      if (head.current) {
        head.current.style.transform = `translate(-50%, ${y}px)`;
        head.current.style.opacity = y > 0 && y < r.height ? 1 : 0;
      }
      let n = 0;
      itemRefs.current.forEach((it) => { if (it && it.offsetTop + 14 <= y) n++; });
      if (n !== last) { last = n; setActive(n); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [items]);

  return (
    <div ref={wrap} className="relative">
      <div aria-hidden="true" className="absolute top-0 bottom-0 left-2 md:left-[13.25rem] w-px bg-white/10">
        <div ref={fill} className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] rounded-full" style={{ height: 0, background: 'linear-gradient(to bottom, #16a34a, #c8ffe0)' }} />
        <div ref={head} className="absolute top-0 left-1/2 -mt-1.5 w-3 h-3 rounded-full bg-emerald-200" style={{ opacity: 0, boxShadow: '0 0 18px 4px rgba(43,214,123,.7)' }} />
      </div>

      {items.map((e, i) => {
        const on = i < active;
        return (
          <div
            key={e.role + i}
            ref={(el) => (itemRefs.current[i] = el)}
            className="relative pl-10 md:pl-0 md:grid md:grid-cols-[12rem_1fr] md:gap-x-10 pb-14 md:pb-20 last:pb-0"
            style={{ opacity: on ? 1 : 0.3, transform: on ? 'translateY(0)' : 'translateY(14px)', transition: 'opacity .7s ease, transform .7s cubic-bezier(.2,.8,.2,1)' }}
          >
            <span
              aria-hidden="true"
              className="absolute top-1.5 left-0 md:left-[12.75rem] w-4 h-4 rounded-full border-2 transition-all duration-500"
              style={{ background: on ? '#86efac' : '#050507', borderColor: on ? '#86efac' : 'rgba(255,255,255,.25)', boxShadow: on ? '0 0 16px rgba(43,214,123,.8)' : 'none' }}
            />
            <span className="block text-sm font-mono tracking-[0.15em] text-white/45 md:text-right pt-2 mb-3 md:mb-0">{e.year}</span>
            <div>
              <h3 className="text-3xl md:text-5xl uppercase tracking-[0.01em] text-white" style={{ fontFamily: DISPLAY }}>{e.role}</h3>
              <div className="mt-1 text-sm md:text-base text-emerald-200/70">{e.org}</div>
              <p className="mt-4 text-base md:text-lg leading-relaxed text-white/55 max-w-2xl">{e.desc}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {e.tags.map((t) => (
                  <span key={t} className="px-3 py-1 rounded-full border border-white/15 text-[0.7rem] font-mono text-white/60">{t}</span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Teks raksasa yang otomatis pas selebar layar
function FitText({ text }) {
  const box = useRef(null);
  const span = useRef(null);
  useEffect(() => {
    const fit = () => {
      const b = box.current, sp = span.current;
      if (!b || !sp) return;
      b.style.fontSize = '100px';
      const w = sp.getBoundingClientRect().width || 1;
      b.style.fontSize = (100 * b.clientWidth) / w + 'px';
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return (
    <div
      ref={box}
      aria-hidden="true"
      className="w-full flex justify-center whitespace-nowrap select-none"
      style={{
        fontFamily: DISPLAY,
        letterSpacing: '0.01em',
        lineHeight: 0.9,
        background: 'linear-gradient(to bottom, rgba(43,214,123,.9) 0%, rgba(43,214,123,.35) 50%, rgba(43,214,123,0) 100%)',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        color: 'transparent',
      }}
    >
      <span ref={span} className="inline-block">{text}</span>
    </div>
  );
}

const RING_C = 2 * Math.PI * 44;
// Kartu "How to Watch": badge + cincin yang menggambar diri + langkah singkat + tombol buka situs
function WatchCard({ it, i, tags, cta }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const delay = (i % 4) * 90;

  return (
    <div
      ref={ref}
      className="h-full"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : 'translateY(36px)',
        transition: `opacity .8s ease ${delay}ms, transform .8s cubic-bezier(.2,.8,.2,1) ${delay}ms`,
      }}
    >
      <div className="group relative h-full overflow-hidden rounded-2xl bg-white border border-black/[0.08] p-5 md:p-6 flex flex-col shadow-[0_10px_30px_rgba(0,0,0,.05)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_50px_rgba(0,0,0,.12)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `radial-gradient(circle at 50% 0%, ${it.color}26, transparent 70%)` }} />

        <div className="relative flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#eeeeec" strokeWidth="6" />
              <circle
                cx="50" cy="50" r="44" fill="none" stroke={it.color} strokeWidth="6" strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={shown ? 0 : RING_C}
                style={{ transition: `stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1) ${delay}ms` }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center font-display text-lg text-zinc-900" style={{ fontFamily: DISPLAY }}>{it.badge}</div>
          </div>
          <div>
            <h3 className="text-lg md:text-xl font-bold leading-tight text-zinc-900">{it.name}</h3>
            <span className="mt-1.5 inline-block px-2.5 py-0.5 rounded-full text-[0.65rem] font-semibold" style={{ color: it.color, background: `${it.color}18` }}>{tags[it.kind]}</span>
          </div>
        </div>

        <p className="relative mt-4 text-sm text-zinc-500 leading-relaxed">{it.note}</p>

        <ol className="relative mt-4 space-y-2 text-sm text-zinc-700 list-decimal list-inside marker:font-mono marker:text-zinc-400">
          {it.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>

        <a
          href={it.url}
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-auto pt-5 inline-flex items-center gap-2 text-sm font-semibold text-zinc-900 hover:text-red-600 transition-colors"
        >
          <span className="px-4 h-10 inline-flex items-center rounded-full bg-zinc-900 text-white group-hover:bg-red-600 transition-colors">{cta} ↗</span>
        </a>
      </div>
    </div>
  );
}

// Sampul komik buatan CSS (tanpa gambar): titik halftone + tahun besar
function ComicCover({ tone, year, label }) {
  const [bg, ac] = COVER_TONES[tone % COVER_TONES.length];
  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: `linear-gradient(160deg, ${bg}, #050507)` }}>
      <div aria-hidden="true" className="absolute inset-0 opacity-60" style={{ backgroundImage: `radial-gradient(${ac}55 1.4px, transparent 1.6px)`, backgroundSize: '14px 14px', maskImage: 'linear-gradient(135deg, transparent 10%, #000 90%)', WebkitMaskImage: 'linear-gradient(135deg, transparent 10%, #000 90%)' }} />
      <div aria-hidden="true" className="absolute -right-4 -bottom-6 text-[9rem] md:text-[10rem] leading-none select-none transition-transform duration-700 group-hover:-translate-y-2" style={{ fontFamily: DISPLAY, color: ac, opacity: 0.9 }}>{year}</div>
      <div className="absolute left-4 top-4 px-2.5 py-1 text-[0.65rem] font-mono font-bold tracking-widest text-black" style={{ background: ac }}>{label}</div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [introFinished, setIntroFinished] = useState(false);
  const [active, setActive] = useState('hero');
  const [menu, setMenu] = useState(false);
  const [doom, setDoom] = useState(false);               // false = foto awal, true = setelah diklik
  const nameRef = useRef(null);
  const heroRef = useRef(null);
  const cardRef = useRef(null);
  const [photoLocked, setPhotoLocked] = useState(false); // true saat hero fokus ke foto -> halftone dimatikan

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'id' : 'en'));
  const aura = doom ? AURA.after : AURA.before;
  const heroWords = doom ? t.hero.wordsAfter : t.hero.wordsBefore;

  // Highlight link navbar sesuai section yang terlihat
  useEffect(() => {
    const ids = [...t.nav.map((n) => n.id), 'contact'];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' }
    );
    ids.forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)));
    return () => io.disconnect();
  }, [t.nav]);

  // Pas-kan ukuran judul raksasa ke ~94% lebar layar
  useEffect(() => {
    const fit = () => {
      const h1 = nameRef.current;
      if (!h1) return;
      h1.style.fontSize = '100px';
      const w = h1.firstElementChild.getBoundingClientRect().width || 1;
      const size = Math.min((100 * window.innerWidth * 0.94) / w, window.innerHeight * 0.42);
      h1.style.fontSize = `${size}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  // Scroll-focus: latar jadi hitam, foto zoom ke wajah (nilai ditulis ke CSS var, tanpa re-render)
  useEffect(() => {
    const wrap = heroRef.current;
    if (!wrap) return;
    let cur = 0, target = 0, raf = 0, locked = false;
    const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const calc = () => {
      const max = Math.max(1, wrap.offsetHeight - window.innerHeight);
      target = clamp(-wrap.getBoundingClientRect().top / max);
    };
    const apply = () => {
      const card = cardRef.current;
      if (!card) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      const cw = card.offsetWidth, ch = card.offsetHeight;
      const S = Math.min(1.2, (0.96 * vw) / cw);
      const topY = 0.107 * vh;
      const tyF = topY - (vh - ch / 2) + (S * ch) / 2;
      const q = clamp((cur - 0.05) / 0.75), e = ease(q);
      const sc = 1 + (S - 1) * e;
      wrap.style.setProperty('--sx', cur.toFixed(4));
      wrap.style.setProperty('--cs', sc.toFixed(4));
      wrap.style.setProperty('--cty', (tyF * e).toFixed(1) + 'px');
      wrap.style.setProperty('--bgo', clamp(cur / 0.3).toFixed(3));
    };
    const loop = () => {
      raf = 0;
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.0008) cur = target;
      apply();
      const l = cur > 0.03;
      if (l !== locked) { locked = l; setPhotoLocked(l); }
      if (cur !== target) raf = requestAnimationFrame(loop);
    };
    const onScroll = () => { calc(); if (!raf) raf = requestAnimationFrame(loop); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Tema kursor: 'dark' (cahaya menyala) di section gelap, 'light' (efek tinta) di section terang
  const [cursorTheme, setCursorTheme] = useState('light');
  const [coarsePointer] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);
  useEffect(() => {
    const DARK = new Set(['about', 'story', 'contact']);
    let x = window.innerWidth / 2, y = window.innerHeight / 2, raf = 0, current = 'light';
    const pick = () => {
      raf = 0;
      const section = document.elementFromPoint(x, y)?.closest?.('section, footer');
      let th = 'light';
      if (section) {
        if (section.id === 'hero') th = parseFloat(section.style.getPropertyValue('--bgo') || '0') > 0.5 ? 'dark' : 'light';
        else if (DARK.has(section.id)) th = 'dark';
      }
      if (th !== current) { current = th; setCursorTheme(th); }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(pick); };
    const onMove = (e) => { x = e.clientX; y = e.clientY; schedule(); };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('scroll', schedule); cancelAnimationFrame(raf); };
  }, []);

  const wordStyle = (i) => introFinished
    ? { animation: `wordUp .9s cubic-bezier(.2,.8,.2,1) ${800 + i * 60}ms both` }
    : { transform: 'translateY(115%)' };

  return (
    <div className="relative min-h-screen bg-[#f3f0e9] text-[#111] font-body overflow-x-clip selection:bg-black selection:text-white">
      {/* Aura kursor: merah (Iron Man) / hijau (Doom) */}
      <GlowCursor
        color={aura[cursorTheme]}
        theme={cursorTheme}
        intensity={1.3}
        trailWidth={3}
        linger={1.4}
        glow={1.2}
        clickBurst
        quality={coarsePointer || window.innerWidth < 768 ? 'low' : 'high'}
        enabled={introFinished && !coarsePointer}
        style={{ position: 'fixed', inset: 0, zIndex: 9990, pointerEvents: 'none' }}
      />
      {!introFinished && <MarvelIntro onFinish={() => setIntroFinished(true)} oncePerSession={false} />}

      {/* ── NAVBAR ── */}
      <header
        className="fixed top-4 md:top-6 inset-x-0 z-40 px-4 md:px-10 flex items-center justify-between pointer-events-none"
        style={{
          transform: introFinished ? 'translateY(0)' : 'translateY(-140%)',
          opacity: introFinished ? 1 : 0,
          transition: 'transform 1s cubic-bezier(.2,.8,.2,1) .1s, opacity .6s ease .1s',
        }}
      >
        <a
          href="#hero"
          aria-label="Home"
          className="pointer-events-auto w-12 h-12 rounded-full bg-black text-white grid place-items-center shadow-lg hover:scale-105 transition-all duration-500"
          style={{ boxShadow: `0 0 0 2px ${aura.dark}, 0 0 22px ${aura.dark}66`, fontFamily: DISPLAY, fontSize: '1.35rem' }}
        >
          D
        </a>

        <div className="pointer-events-auto hidden lg:block absolute left-1/2 -translate-x-1/2">
          <GooeyNav items={t.nav} activeId={active} colors={aura.particles} />
        </div>

        <div className="pointer-events-auto flex items-center gap-2 md:gap-3">
          <LanguageToggle lang={lang} onToggle={toggleLang} />
          <SpecularButton href="#watch" className="hidden sm:inline-flex">
            {t.contactBtn} <span aria-hidden>↗</span>
          </SpecularButton>
          <button
            onClick={() => setMenu((m) => !m)}
            aria-label="Menu"
            className="lg:hidden w-12 h-12 rounded-full bg-white/80 backdrop-blur-xl border border-black/10 shadow-lg grid place-items-center text-lg hover:scale-105 active:scale-95 transition-all"
          >
            {menu ? '✕' : '☰'}
          </button>
        </div>

        {menu && (
          <div className="pointer-events-auto lg:hidden absolute top-16 right-4 left-4 p-2 rounded-3xl bg-white/90 backdrop-blur-xl border border-black/10 shadow-xl flex flex-col">
            {t.nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={() => setMenu(false)} className={`px-5 py-3 rounded-2xl text-sm font-semibold ${active === n.id ? 'bg-black text-white' : 'text-zinc-700'}`}>
                {n.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section id="hero" ref={heroRef} className="relative h-[200vh]">
        <div
          className="sticky top-0 isolate h-screen overflow-hidden bg-[#f3f0e9]"
          style={{ transform: 'scale(calc(1 + 0.16 * (1 - var(--intro-p, 0))))', willChange: 'transform' }}
        >
          {/* latar hitam yang muncul saat scroll */}
          <div className="absolute inset-0 bg-[#0e0d12] pointer-events-none" style={{ opacity: 'var(--bgo, 0)' }} />

          {/* cahaya latar: merah <-> hijau mengikuti foto */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ opacity: doom ? 0 : 1, transition: 'opacity .9s ease', background: 'radial-gradient(ellipse 60% 55% at 50% 72%, rgba(230,36,41,.28), transparent 70%)' }} />
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ opacity: doom ? 1 : 0, transition: 'opacity .9s ease', background: 'radial-gradient(ellipse 60% 55% at 50% 72%, rgba(43,214,123,.28), transparent 70%)' }} />

          {/* Foto halftone */}
          <div
            className="absolute inset-0 flex justify-center items-end"
            style={{
              clipPath: 'inset(calc(100% * (1 - var(--intro-p, 0))) 0 0 0)',
              filter: 'blur(calc(10px * (1 - var(--intro-p, 0))))',
              WebkitMaskImage: 'linear-gradient(to bottom, #000 calc(100% - var(--bgo, 0) * 34%), transparent 100%)',
              maskImage: 'linear-gradient(to bottom, #000 calc(100% - var(--bgo, 0) * 34%), transparent 100%)',
            }}
          >
            <div
              ref={cardRef}
              style={{
                transformOrigin: '50% 50%',
                transform: 'translate3d(0, var(--cty, 0px), 0) scale(var(--cs, 1))',
                willChange: 'transform',
              }}
            >
              <HalftoneReveal
                srcA={PHOTO_BEFORE}
                srcB={PHOTO_AFTER}
                aspect="1024 / 1178"
                ready={introFinished}
                disabled={photoLocked}
                onChange={(i) => setDoom(i === 1)}
                label={doom ? t.hero.hintAfter : t.hero.hintBefore}
                className="h-[64vh] md:h-[86vh]"
              />
            </div>
          </div>

          {/* Deskripsi (kiri) + hitung mundur */}
          <div
            className="absolute z-10 left-5 md:left-12 top-24 md:top-[18%] max-w-[17rem] md:max-w-[25rem]"
            style={{
              opacity: 'clamp(0, calc(1 - var(--sx, 0) * 5), 1)',
              transform: 'translate3d(calc(var(--sx, 0) * -110px), 0, 0)',
            }}
          >
            <div
              className="h-[3px] rounded-full mb-4 md:mb-6 origin-left transition-colors duration-700"
              style={{
                width: '3.2rem',
                background: doom ? '#0aa65b' : '#e11d1d',
                transform: introFinished ? 'scaleX(1)' : 'scaleX(0)',
                transition: `transform .9s cubic-bezier(.2,.8,.2,1) ${introFinished ? 700 : 0}ms, background-color .7s ease`,
              }}
            />
            <p className="text-[1.55rem] md:text-[2.2rem] leading-[1.14] font-bold tracking-[-0.02em]">
              {heroWords.map(([w, key], i) => (
                <span key={`${lang}-${doom}-${i}`} className="inline-block mr-[0.26em]" style={{ overflow: 'visible clip', paddingBottom: '0.08em' }}>
                  <span className={`inline-block ${key ? 'text-black' : 'text-zinc-500'}`} style={wordStyle(i)}>{w}</span>
                </span>
              ))}
            </p>
            <div className="mt-5 md:mt-8" style={{ opacity: introFinished ? 1 : 0, transition: 'opacity .8s ease 1.9s' }}>
              <Countdown c={t.hero.countdown} compact />
            </div>
          </div>

          {/* Teks vertikal kanan: berubah mengikuti foto */}
          <div
            className="absolute z-10 right-4 md:right-14 top-24 md:top-[12%] flex gap-3 md:gap-5 select-none text-black"
            style={{
              clipPath: introFinished ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
              transition: `clip-path 2.2s cubic-bezier(.65,0,.2,1) ${introFinished ? 700 : 0}ms`,
              opacity: 'clamp(0, calc(1 - var(--sx, 0) * 5), 1)',
              transform: 'translate3d(calc(var(--sx, 0) * 110px), 0, 0)',
            }}
          >
            <span
              key={`v-${doom}-${lang}`}
              style={{
                writingMode: 'vertical-rl',
                fontFamily: DISPLAY,
                fontSize: 'clamp(1.9rem, min(4.4vw, 5.6vh), 4.8rem)',
                letterSpacing: '0.08em',
                lineHeight: 1,
                animation: 'fadeIn .7s ease both',
              }}
            >
              {doom ? t.hero.verticalAfter : t.hero.verticalBefore}
            </span>
            <span className="w-[2px] rounded-full transition-colors duration-700" style={{ background: doom ? '#0aa65b' : '#e11d1d' }} aria-hidden="true" />
          </div>

          {/* Judul besar: putih + mix-blend-difference */}
          <h1
            ref={nameRef}
            aria-label="DOOMSDAY"
            className="absolute inset-x-0 bottom-[-0.07em] z-20 flex justify-center text-white mix-blend-difference select-none pointer-events-none"
            style={{
              fontFamily: DISPLAY,
              letterSpacing: '0.01em',
              lineHeight: 1,
              opacity: 'clamp(0, calc(1 - var(--sx, 0) * 6), 1)',
              transform: 'translate3d(0, calc(var(--sx, 0) * 22vh), 0)',
            }}
          >
            <span className="inline-flex" aria-hidden="true">
              {TITLE.map((ch, i) => (
                <span key={i} className="inline-block" style={{ overflow: 'visible clip' }}>
                  <span
                    className="inline-block"
                    style={{
                      transform: introFinished ? 'translateY(0)' : 'translateY(115%)',
                      transition: `transform 1.1s cubic-bezier(.2,.8,.2,1) ${introFinished ? 250 + i * 110 : 0}ms`,
                    }}
                  >
                    {ch}
                  </span>
                </span>
              ))}
            </span>
          </h1>

          {/* petunjuk klik */}
          <div
            key={`hint-${doom}-${lang}`}
            className="absolute z-30 left-1/2 -translate-x-1/2 bottom-5 md:bottom-7 pointer-events-none flex items-center gap-2 px-4 py-2 rounded-full bg-black/80 text-white text-[0.7rem] md:text-xs font-mono"
            style={{
              opacity: introFinished ? 'clamp(0, calc(1 - var(--sx, 0) * 8), 1)' : 0,
              animation: introFinished ? 'fadeIn .7s ease 2.2s both' : 'none',
            }}
          >
            <span className="w-2 h-2 rounded-full" style={{ background: aura.dark, animation: 'pulseDot 1.4s ease-in-out infinite' }} />
            {doom ? t.hero.hintAfter : t.hero.hintBefore}
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section
        id="about"
        className="relative scroll-mt-0 overflow-hidden text-white px-6 md:px-16 pt-32 md:pt-44 pb-24 md:pb-36"
        style={{ background: 'linear-gradient(to bottom, #0e0d12 0, #050507 14rem, #050507 100%)' }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px)', backgroundSize: '24px 24px', maskImage: 'radial-gradient(ellipse at 30% 45%, #000 15%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at 30% 45%, #000 15%, transparent 70%)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 bottom-0 w-[36rem] h-[36rem] rounded-full blur-3xl opacity-40" style={{ background: 'radial-gradient(closest-side, rgba(43,214,123,.25), transparent)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-20 w-[30rem] h-[30rem] rounded-full blur-3xl opacity-30" style={{ background: 'radial-gradient(closest-side, rgba(230,36,41,.22), transparent)' }} />

        <div className="relative max-w-6xl mx-auto">
          <SectionHead dark small accent={t.about.headAccent} className="mb-14 md:mb-20">
            {t.about.headPrefix}
          </SectionHead>

          <div className="grid md:grid-cols-[1.2fr_1fr] gap-10 md:gap-16 items-start">
            <Reveal delay={120}>
              <div className="space-y-6 text-lg md:text-xl leading-relaxed text-white/60 max-w-xl">
                <p>{t.about.p1}</p>
                <p>{t.about.p2}</p>
              </div>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#comics" className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white text-black text-sm font-semibold hover:bg-emerald-200 transition-colors">
                  {t.about.viewProjects} <span aria-hidden>→</span>
                </a>
                <a href="#watch" className="inline-flex items-center h-12 px-6 rounded-full border border-white/20 text-white/80 text-sm font-semibold hover:bg-white/10 hover:text-white transition-colors">
                  {t.contactBtn}
                </a>
              </div>
            </Reveal>

            <Reveal delay={220}>
              <dl className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm">
                {t.about.info.map((i, idx) => (
                  <div key={i.k} className={`flex items-center justify-between gap-6 px-6 py-5 ${idx ? 'border-t border-white/10' : ''}`}>
                    <dt className="text-xs font-mono tracking-[0.12em] text-white/40">{i.k}</dt>
                    <dd className="text-sm md:text-base font-semibold text-white/90 text-right">{i.v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── HOW TO WATCH ── */}
      <section
        id="watch"
        className="relative scroll-mt-0 overflow-hidden py-24 md:py-36 px-6 md:px-16"
        style={{ background: 'linear-gradient(to bottom, #ffffff, #f3f0e9)' }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.5]" style={{ backgroundImage: 'radial-gradient(rgba(0,0,0,.07) 1px, transparent 1px)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)' }} />

        <div className="relative max-w-6xl mx-auto">
          <SectionHead accent={t.watch.accent} sub={t.watch.sub} className="mb-14 md:mb-20">
            {t.watch.head}
          </SectionHead>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {t.watch.items.map((it, i) => (
              <WatchCard
                key={it.id}
                it={it}
                i={i}
                cta={t.watch.cta}
                tags={{ cinema: t.watch.tagCinema, stream: t.watch.tagStream, buy: t.watch.tagBuy, read: t.watch.tagRead }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── COMICS ── */}
      <section id="comics" className="scroll-mt-0 py-24 md:py-32 px-6 md:px-16" style={{ background: 'linear-gradient(to bottom, #f3f0e9, #e4e0d6)' }}>
        <div className="max-w-6xl mx-auto">
          <SectionHead
            accent={t.comics.accent}
            sub={t.comics.note}
            className="mb-10 md:mb-14"
            right={
              <a href="https://www.marvel.com/unlimited" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 pl-6 pr-1.5 h-12 rounded-full bg-zinc-900 text-white text-sm font-semibold hover:bg-red-600 transition-colors">
                {t.comics.viewAll}
                <span className="w-9 h-9 rounded-full bg-white text-zinc-900 grid place-items-center text-base">↗</span>
              </a>
            }
          >
            {t.comics.head}
          </SectionHead>

          <div className="grid md:grid-cols-2 gap-5 md:gap-6">
            {t.comics.items.map((p, i) => (
              <Reveal key={p.title} delay={(i % 2) * 120}>
                <article className="group rounded-3xl bg-white p-3 shadow-[0_10px_30px_rgba(0,0,0,.06)] hover:shadow-[0_18px_40px_rgba(0,0,0,.1)] transition-shadow">
                  <div className="h-52 md:h-60 rounded-2xl overflow-hidden">
                    <ComicCover tone={p.tone} year={p.year} label={p.team} />
                  </div>
                  <div className="px-2 pt-4 pb-2">
                    <h3 className="text-lg md:text-xl font-bold leading-snug text-zinc-900">{p.title}</h3>
                    <p className="mt-1 text-sm text-zinc-500">{p.note}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="text-[0.7rem] font-mono text-zinc-400 mr-1">{t.comics.readLabel}</span>
                      {(p.links || COMIC_SOURCES.map((s) => ({ label: s.label, url: s.url(p.q) }))).map((l) => (
                        <a
                          key={l.label}
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[0.7rem] font-semibold text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                        >
                          {l.label} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY ── */}
      <section id="gallery" className="scroll-mt-0 bg-white py-24 md:py-36 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 md:px-16 mb-8 md:mb-12">
          <SectionHead accent={t.gallery.accent} sub={t.gallery.sub}>
            {t.gallery.head}
          </SectionHead>
        </div>

        <div className="w-full h-[560px] md:h-[640px] relative">
          <FlexCarousel
            items={t.gallery.items}
            preset="liquid"
            intro="rise"
            cardHeight={0.55}
            gap={16}
            radius={18}
            squeeze={0.2}
            focusOnClick
            captions
            autoplay
            interval={4}
          />
        </div>
      </section>

      {/* ── STORY (kronik komik) ── */}
      <section id="story" className="scroll-mt-0 relative overflow-hidden text-white bg-[#050507] px-6 md:px-16 py-24 md:py-36">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-1/3 w-[36rem] h-[36rem] rounded-full blur-3xl opacity-40" style={{ background: 'radial-gradient(closest-side, rgba(43,214,123,.22), transparent)' }} />
        <div className="relative max-w-6xl mx-auto">
          <SectionHead dark accent={t.story.accent} sub={t.story.sub} className="mb-12 md:mb-16">
            {t.story.head}
          </SectionHead>

          <StoryTimeline items={t.story.items} />
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer id="contact" className="relative overflow-hidden bg-[#050507] text-white border-t border-white/10 px-6 md:px-16 pt-24 md:pt-32">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 w-[46rem] h-[26rem] rounded-full blur-3xl opacity-40" style={{ background: 'radial-gradient(closest-side, rgba(43,214,123,.28), transparent)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.07) 1px, transparent 1px)', backgroundSize: '24px 24px', maskImage: 'radial-gradient(ellipse at 50% 0%, #000 10%, transparent 65%)', WebkitMaskImage: 'radial-gradient(ellipse at 50% 0%, #000 10%, transparent 65%)' }} />

        <div className="relative max-w-6xl mx-auto">
          <Reveal>
            <h2 className="text-6xl sm:text-7xl md:text-[7rem] uppercase tracking-[0.01em] leading-[1.02]" style={{ fontFamily: DISPLAY }}>
              {t.footer.ctaHead1}<br />
              <span className="text-transparent bg-clip-text pr-1" style={ACCENT_DARK}>{t.footer.ctaAccent}</span>
            </h2>
            <p className="mt-6 text-base md:text-lg text-white/55 max-w-xl">{t.footer.ctaSub}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#watch" className="inline-flex items-center gap-3 h-14 pl-8 pr-2 rounded-full bg-white text-black font-semibold hover:bg-emerald-200 transition-colors">
                {t.footer.ctaBtn}
                <span className="w-10 h-10 rounded-full bg-black text-white grid place-items-center">↗</span>
              </a>
              <a href="#hero" className="inline-flex items-center h-14 px-8 rounded-full border border-white/20 text-white/80 font-semibold hover:bg-white/10 hover:text-white transition-colors">
                {t.footer.backToTop}
              </a>
            </div>
          </Reveal>

          <div className="mt-20 md:mt-28 grid sm:grid-cols-3 gap-10 border-t border-white/10 pt-12">
            <div>
              <h4 className="text-xs font-mono tracking-[0.15em] text-white/35 mb-5">{t.footer.menuTitle}</h4>
              <ul className="space-y-3">
                {t.nav.map((n) => (
                  <li key={n.id}><a href={`#${n.id}`} className="text-white/70 hover:text-white transition-colors">{n.label}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-mono tracking-[0.15em] text-white/35 mb-5">{t.footer.socialTitle}</h4>
              <ul className="space-y-3">
                {t.links.map(([l, u]) => (
                  <li key={l}><a href={u} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 text-white/70 hover:text-white transition-colors">{l} <span className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all">↗</span></a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-mono tracking-[0.15em] text-white/35 mb-5">{t.footer.contactTitle}</h4>
              <ul className="space-y-3 text-white/70">
                {t.footer.info.map((x) => <li key={x}>{x}</li>)}
                <li className="inline-flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.8)]" /> {t.footer.status}</li>
              </ul>
            </div>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-white/35">
            <span>{t.footer.rights}</span>
            <span>{t.footer.madeWith}</span>
          </div>
        </div>

        <div className="relative mt-10 md:mt-14 -mb-[0.04em] pointer-events-none">
          <FitText text="DOOMSDAY" />
        </div>
      </footer>
    </div>
  );
}
