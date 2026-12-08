import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';

const GAME_ICONS = {
  'fruit-ninja': '🍉',
  'hill-climb': '🏎️',
  'space-shooter': '🚀',
  'flappy-bird': '🐦',
  'archery': '🏹',
  'bird-hunter': '🦅',
  'stickman-showdown': '⚔️',
};

/**
 * GameManual.jsx
 * -----------------------------------------------------------------------------
 * Visible, responsive, Neo-Brutalist game player bar (with Fullscreen toggle)
 * and technical manual rendered directly beneath active game canvases.
 */
export default function GameManual({
  gameId,
  title,
  subtitle,
  badge,
  badgeBg = 'bg-neo-yellow',
  accentBg = 'bg-[#FFE600]',
  overview,
  controls = [],
  scoring = [],
  rules = [],
  visionAI = {},
  troubleshooting = [],
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const triggerResize = useCallback(() => {
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 60);
  }, []);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    document.body.classList.add('gs-game-fullscreen');
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // CSS fullscreen still works even if native Fullscreen API is unavailable
    }
    triggerResize();
  }, [triggerResize]);

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);
    document.body.classList.remove('gs-game-fullscreen');
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore
    }
    triggerResize();
  }, [triggerResize]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
        document.body.classList.remove('gs-game-fullscreen');
        triggerResize();
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isFullscreen) {
        exitFullscreen();
      }
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('gs-game-fullscreen');
    };
  }, [isFullscreen, exitFullscreen, triggerResize]);

  const scrollToGame = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const gameIcon = GAME_ICONS[gameId] || '🎮';

  return (
    <section
      aria-label={`${title} Player Manual and Game Guide`}
      className="w-full max-w-5xl mx-auto mt-4 mb-16 px-3 sm:px-6 font-sans text-black select-text pointer-events-auto"
    >
      {/* ── Poki-Style Game Player Bar (Game Name + Fullscreen Toggle) ────── */}
      <div className="bg-white border-3 sm:border-4 border-black shadow-neo-lg px-4 py-3 mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 sm:w-11 sm:h-11 ${badgeBg} border-2 border-black shadow-neo-xs flex items-center justify-center text-xl sm:text-2xl shrink-0`}>
            {gameIcon}
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-black text-base sm:text-xl uppercase tracking-tight text-black truncate leading-tight">
              {title}
            </h2>
            <p className="font-mono text-[10px] sm:text-xs font-bold text-zinc-500 uppercase tracking-wider truncate">
              by Gesture Studio
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={enterFullscreen}
          aria-label={`Play ${title} in Fullscreen`}
          title="Fullscreen Mode"
          className="px-3 py-2 sm:px-4 sm:py-2 bg-neo-yellow hover:bg-amber-300 text-black border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs active:translate-x-0.5 active:translate-y-0.5 transition-transform cursor-pointer flex items-center gap-2 shrink-0"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="square"
            strokeLinejoin="miter"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
          </svg>
          <span className="hidden sm:inline">FULLSCREEN</span>
        </button>
      </div>

      {/* ── Fullscreen Exit (X) Floating Button ──────────────────────────── */}
      {isFullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <button
            type="button"
            onClick={exitFullscreen}
            aria-label="Exit Fullscreen"
            title="Exit Fullscreen (Esc)"
            className="fixed top-3 right-3 z-[10000] w-10 h-10 bg-neo-yellow hover:bg-red-500 hover:text-white text-black border-3 border-black shadow-neo font-mono font-black text-lg flex items-center justify-center cursor-pointer active:translate-x-0.5 active:translate-y-0.5 transition-colors"
          >
            ✕
          </button>,
          document.body
        )}
      {/* ── Top Header Bar with Jump to Play & Quick Navigation ────────────── */}
      <div className="bg-white border-3 sm:border-4 border-black shadow-neo-lg p-5 sm:p-7 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 sm:border-b-3 border-black pb-4 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2.5 py-1 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs ${badgeBg}`}>
              {badge}
            </span>
            <span className="px-2.5 py-1 bg-white border-2 border-black font-mono font-bold text-xs uppercase text-zinc-600">
              OFFICIAL GAME MANUAL
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={scrollToGame}
              type="button"
              className="px-3 py-1.5 bg-neo-lime hover:bg-lime-400 text-black border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs active:translate-x-0.5 active:translate-y-0.5 transition-transform cursor-pointer"
            >
              ▲ JUMP TO PLAY
            </button>
            <Link
              to="/"
              className="px-3 py-1.5 bg-white hover:bg-zinc-100 text-black border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs active:translate-x-0.5 active:translate-y-0.5 transition-transform"
            >
              ← ALL GAMES
            </Link>
          </div>
        </div>

        <h2 className="font-display font-black text-2xl sm:text-4xl uppercase tracking-tight text-black mb-2 leading-tight">
          {title}
        </h2>
        <p className="font-mono text-xs sm:text-sm font-bold text-zinc-600 uppercase tracking-wider mb-4">
          {subtitle}
        </p>
        <p className="text-zinc-800 text-sm sm:text-base leading-relaxed font-medium">
          {overview}
        </p>
      </div>

      {/* ── Controls Matrix (Webcam Gestures vs. Keyboard / Touch) ─────────── */}
      <div className="bg-white border-3 sm:border-4 border-black shadow-neo-lg p-5 sm:p-7 mb-6">
        <div className="flex items-center gap-2 border-b-2 sm:border-b-3 border-black pb-3 mb-5">
          <span className="w-8 h-8 bg-neo-yellow border-2 border-black shadow-neo-xs flex items-center justify-center font-black text-base">
            🎮
          </span>
          <h3 className="font-display font-black text-xl sm:text-2xl uppercase tracking-tight text-black">
            Controls &amp; Input Methods
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {controls.map((ctrl, i) => (
            <div
              key={i}
              className="p-4 bg-neo-cream border-2 border-black shadow-neo-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-display font-black text-sm uppercase text-black flex items-center gap-1.5">
                    <span className="text-xl">{ctrl.emoji}</span>
                    <span>{ctrl.action}</span>
                  </span>
                  <span className="px-2 py-0.5 bg-white border border-black font-mono font-bold text-[10px] uppercase text-zinc-700">
                    {ctrl.type}
                  </span>
                </div>
                <div className="space-y-1 text-xs font-mono">
                  <div>
                    <strong className="text-black uppercase">Webcam Gesture:</strong>{' '}
                    <span className="text-zinc-800">{ctrl.gesture}</span>
                  </div>
                  <div>
                    <strong className="text-black uppercase">Alternative Input:</strong>{' '}
                    <span className="text-zinc-800">{ctrl.alternative}</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 pt-2 border-t border-black/20 text-xs text-zinc-700 font-medium">
                {ctrl.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Scoring, Multipliers & Gameplay Rules ──────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Rules & Conditions */}
        <div className="bg-white border-3 sm:border-4 border-black shadow-neo-lg p-5 sm:p-7">
          <div className="flex items-center gap-2 border-b-2 sm:border-b-3 border-black pb-3 mb-4">
            <span className="w-7 h-7 bg-neo-pink border-2 border-black shadow-neo-xs flex items-center justify-center font-black text-sm text-white">
              📋
            </span>
            <h3 className="font-display font-black text-lg sm:text-xl uppercase tracking-tight text-black">
              Rules &amp; Failure Conditions
            </h3>
          </div>
          <ul className="space-y-2.5 font-mono text-xs sm:text-sm text-zinc-800 font-medium">
            {rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-red-500 font-black">✖</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Scoring Breakdown */}
        <div className="bg-white border-3 sm:border-4 border-black shadow-neo-lg p-5 sm:p-7">
          <div className="flex items-center gap-2 border-b-2 sm:border-b-3 border-black pb-3 mb-4">
            <span className="w-7 h-7 bg-neo-cyan border-2 border-black shadow-neo-xs flex items-center justify-center font-black text-sm text-black">
              ⭐
            </span>
            <h3 className="font-display font-black text-lg sm:text-xl uppercase tracking-tight text-black">
              Scoring &amp; Point Values
            </h3>
          </div>
          <div className="space-y-2 font-mono text-xs sm:text-sm">
            {scoring.map((scoreItem, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 bg-zinc-50 border border-black/20"
              >
                <span className="font-bold text-zinc-800">{scoreItem.item}</span>
                <span className="font-black text-black bg-neo-yellow px-2 py-0.5 border border-black shadow-neo-xs">
                  {scoreItem.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Vision AI & Camera Environment Setup ───────────────────────────── */}
      {visionAI && (
        <div className="bg-white border-3 sm:border-4 border-black shadow-neo-lg p-5 sm:p-7 mb-6">
          <div className="flex items-center gap-2 border-b-2 sm:border-b-3 border-black pb-3 mb-4">
            <span className="w-7 h-7 bg-[#818CF8] border-2 border-black shadow-neo-xs flex items-center justify-center font-black text-sm text-white">
              👁️
            </span>
            <h3 className="font-display font-black text-lg sm:text-xl uppercase tracking-tight text-black">
              Computer Vision &amp; Camera Calibration
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="p-3 bg-zinc-50 border border-black/30">
              <strong className="block text-black uppercase mb-1">Tracked Landmarks:</strong>
              <span className="text-zinc-700">{visionAI.landmarks}</span>
            </div>
            <div className="p-3 bg-zinc-50 border border-black/30">
              <strong className="block text-black uppercase mb-1">Optimal Distance:</strong>
              <span className="text-zinc-700">{visionAI.distance || '1.5 – 3 feet (45 – 90 cm)'}</span>
            </div>
            <div className="p-3 bg-zinc-50 border border-black/30">
              <strong className="block text-black uppercase mb-1">Lighting Needs:</strong>
              <span className="text-zinc-700">{visionAI.lighting || 'Front-facing light; avoid backlights'}</span>
            </div>
          </div>

          {visionAI.notes && (
            <p className="mt-3 font-mono text-xs text-zinc-600 font-medium">
              💡 <strong className="text-black">Tracking Tip:</strong> {visionAI.notes}
            </p>
          )}
        </div>
      )}

      {/* ── Troubleshooting & Technical FAQ ────────────────────────────────── */}
      {troubleshooting && troubleshooting.length > 0 && (
        <div className="bg-[#FFFDF5] border-3 sm:border-4 border-black shadow-neo-lg p-5 sm:p-7 mb-6">
          <div className="flex items-center gap-2 border-b-2 sm:border-b-3 border-black pb-3 mb-4">
            <span className="w-7 h-7 bg-amber-400 border-2 border-black shadow-neo-xs flex items-center justify-center font-black text-sm text-black">
              🛠️
            </span>
            <h3 className="font-display font-black text-lg sm:text-xl uppercase tracking-tight text-black">
              Troubleshooting &amp; Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-3 font-mono text-xs sm:text-sm">
            {troubleshooting.map((t, idx) => (
              <div key={idx} className="p-3.5 bg-white border-2 border-black shadow-neo-xs">
                <strong className="block text-black uppercase mb-1 text-xs sm:text-sm">
                  Q: {t.q}
                </strong>
                <p className="text-zinc-700 leading-relaxed font-medium">
                  A: {t.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Footer Navigation & Breadcrumbs ────────────────────────────────── */}
      <footer className="text-center font-mono text-xs text-zinc-600 pt-4 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="hover:text-black uppercase underline font-bold">Home</Link>
        <span>•</span>
        <Link to="/about" className="hover:text-black uppercase underline font-bold">About Platform</Link>
        <span>•</span>
        <Link to="/contact" className="hover:text-black uppercase underline font-bold">Contact &amp; Support</Link>
        <span>•</span>
        <Link to="/gesture-academy" className="hover:text-black uppercase underline font-bold">Gesture Academy</Link>
        <span>•</span>
        <Link to="/leaderboard" className="hover:text-black uppercase underline font-bold">Leaderboards</Link>
        <span>•</span>
        <Link to="/privacy-policy" className="hover:text-black uppercase underline font-bold">Privacy Policy</Link>
      </footer>
    </section>
  );
}
