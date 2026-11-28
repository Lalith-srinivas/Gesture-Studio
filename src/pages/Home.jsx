import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayer } from '../hooks/usePlayer';
import { useGestureAcademy } from '../hooks/useGestureAcademy';
import AuthModal from '../components/AuthModal';
import ProfileDropdown from '../components/ProfileDropdown';
import AdSlot from '../components/ads/AdSlot';
import { useMusic } from '../context/MusicContext';

const GAMES = [
  {
    to: '/fruit-ninja',
    id: 'fruit-ninja',
    emoji: '🍉',
    tag: '⚔️ 1v1 MULTIPLAYER & SOLO',
    title: 'Fruit Slash (Arcade Blade)',
    desc: 'Slice juicy airborne fruits in real-time with finger swipes. Avoid bombs, trigger slow-motion combos, or duel live in 1v1 coin wager matches!',
    bg: 'bg-[#FECDD3]',
    accent: 'bg-[#FB7185]',
    badgeBg: 'bg-[#FDA4AF]',
    buttonBg: 'bg-[#E11D48] hover:bg-[#BE123C] text-white',
    badgeText: 'text-black',
  },
  {
    to: '/hill-climb',
    id: 'hill-climb',
    emoji: '🏎️',
    tag: '⚔️ 1v1 MULTIPLAYER & SOLO',
    title: 'Crazy Road',
    desc: 'Navigate lanes and dodge highway traffic using gestures. Build up nitro boost or battle rivals in real-time 1v1 coin wager races!',
    bg: 'bg-[#FEF08A]',
    accent: 'bg-[#FACC15]',
    badgeBg: 'bg-[#FDE047]',
    buttonBg: 'bg-[#CA8A04] hover:bg-[#A16207] text-white',
    badgeText: 'text-black',
  },
  {
    to: '/flappy-bird',
    id: 'flappy-bird',
    emoji: '🐦',
    tag: 'RETRO ARCADE',
    title: 'Flappy Wings (Retro Arcade)',
    desc: 'Flap through pipes with pinch gestures or keyboard taps. Aim for the highest high score record!',
    bg: 'bg-[#BBF7D0]',
    accent: 'bg-[#4ADE80]',
    badgeBg: 'bg-[#86EFAC]',
    buttonBg: 'bg-[#16A34A] hover:bg-[#15803D] text-white',
    badgeText: 'text-black',
  },
  {
    to: '/archery',
    id: 'archery',
    emoji: '🏹',
    tag: 'PRECISION BOW',
    title: 'Archery Challenge',
    desc: 'Draw back your bowstring with pinch gestures, aim, and strike moving targets and dynamic powerup bubbles!',
    bg: 'bg-[#FED7AA]',
    accent: 'bg-[#F97316]',
    badgeBg: 'bg-[#FDBA74]',
    buttonBg: 'bg-[#EA580C] hover:bg-[#C2410C] text-white',
    badgeText: 'text-black',
  },
  {
    to: '/bird-hunter',
    id: 'bird-hunter',
    emoji: '🦅',
    tag: 'SLINGSHOT HUNT',
    title: 'Bird Hunter',
    desc: 'Pull back the slingshot with pinch gestures, aim at unpredictable birds, and unleash combo trick shots!',
    bg: 'bg-[#BAE6FD]',
    accent: 'bg-[#38BDF8]',
    badgeBg: 'bg-[#7DD3FC]',
    buttonBg: 'bg-[#0284C7] hover:bg-[#0369A1] text-white',
    badgeText: 'text-black',
  },
  {
    to: '/space-shooter',
    id: 'space-shooter',
    emoji: '🚀',
    tag: 'SPACE ARCADE',
    title: 'Space Shooter',
    desc: 'Survive endless waves of galactic invaders! Steer with your index finger, trigger EMP blasts with pinch, and conquer the cosmos!',
    bg: 'bg-[#DDD6FE]',
    accent: 'bg-[#A78BFA]',
    badgeBg: 'bg-[#C4B5FD]',
    buttonBg: 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white',
    badgeText: 'text-black',
  },
  {
    to: '/stickman-showdown',
    id: 'stickman-showdown',
    emoji: '⚔️',
    tag: '⚔️ 1v1 MULTIPLAYER ARENA',
    title: 'Stickman Showdown',
    desc: 'Battle live against friends or random rivals in real-time 2-player aerial archery duels across floating sky islands!',
    bg: 'bg-[#C7D2FE]',
    accent: 'bg-[#818CF8]',
    badgeBg: 'bg-[#A5B4FC]',
    buttonBg: 'bg-[#4F46E5] hover:bg-[#4338CA] text-white',
    badgeText: 'text-black',
  },
];

const GESTURE_GUIDES = [
  { emoji: '☝️', name: 'Index Point', use: 'Fruit Slash blade · Space Shooter steering · Crazy Road Lane 1' },
  { emoji: '✋', name: 'Open Palm', use: 'Crazy Road Lane 2 · Neutral tracking readiness' },
  { emoji: '🤟', name: 'Rock Sign', use: 'Crazy Road Lane 3 · Pause / Resume in Space & Archery' },
  { emoji: '🤏', name: 'Pinch Fingers', use: 'Flappy Wings flap · Bow draw · Slingshot aim · EMP blast' },
  { emoji: '✊', name: 'Closed Fist', use: 'Crazy Road Nitro boost · Cancel aim in Archery & Bird Hunter' },
  { emoji: '✌️', name: 'Victory Sign', use: 'Stickman Showdown cycle arrow ammunition' },
];

const FAQS = [
  {
    q: 'Do I need to buy specialized motion controllers, cameras, or VR headsets?',
    a: 'No. Gesture Studio runs 100% inside your web browser. Any standard laptop webcam, USB desktop webcam, or built-in smartphone front camera works immediately with zero downloads, specialized hardware, or third-party device drivers.',
  },
  {
    q: 'Does Gesture Studio record, store, or transmit my webcam video?',
    a: 'Never. Video frames captured by your browser are processed on-device in temporary memory using Google MediaPipe WebAssembly neural networks. No video streams, photos, or biometric face/hand recordings are ever uploaded, recorded, or transmitted to any server.',
  },
  {
    q: 'What should I do if my hand gestures are not registering accurately?',
    a: 'Position yourself 1.5 to 3 feet (45–90 cm) in front of the lens in a well-lit room. Ensure your hand contrasts clearly with your background and avoid bright light sources (such as an open window or unshaded lamp) directly behind you.',
  },
  {
    q: 'Can I still play if my webcam is unavailable or in low light?',
    a: 'Yes! Every game on Gesture Studio includes complete alternative controls. You can use standard keyboard keys (WASD, Arrow keys, Spacebar, 1-3 number keys), mouse clicking/dragging, or mobile multi-touch virtual pads.',
  },
  {
    q: 'How does the real-time 1v1 multiplayer work?',
    a: 'Multiplayer titles like Stickman Showdown, Fruit Slash, and Crazy Road synchronize game state across players using low-latency WebSocket connections. You can enter random public matchmaking or generate a private invite code to challenge friends.',
  },
  {
    q: 'Which web browsers are supported?',
    a: 'Gesture Studio supports all modern browsers with WebAssembly and WebGL enabled, including Google Chrome, Microsoft Edge, Mozilla Firefox, Brave, and Apple Safari on both desktop and mobile operating systems.',
  },
];

export default function Home() {
  const { playerData, unseenAchievementsCount, incomingFriendRequests, coins } = usePlayer();
  const { isGlobalDone } = useGestureAcademy();
  const { musicEnabled, toggleMusic } = useMusic();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  // Academy is globally complete if either the hook says so OR playerData confirms it
  const academyCompleted = isGlobalDone || playerData?.tutorialCompleted === true;
  const pendingFriendsCount = incomingFriendRequests?.length || 0;

  return (
    <div className="w-full min-h-screen bg-neo-dots text-black flex flex-col font-sans selection:bg-neo-yellow selection:text-black overflow-x-hidden">
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      
      {/* ── Top Neo Marquee Ticker & Auth Action ───────────────────────────── */}
      <div className="w-full bg-neo-yellow border-b-3 border-black py-2 flex items-center justify-between px-3 shadow-neo-sm select-none relative z-30">
        <Link to="/" className="flex items-center gap-2 mr-3 shrink-0 group">
          <img
            src="/gesturestudio.png"
            alt="Gesture Studio Logo"
            className="w-7 h-7 object-contain filter drop-shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] group-hover:scale-110 transition-transform"
          />
          <span className="font-display font-black text-xs md:text-sm uppercase tracking-tight hidden lg:inline text-black">
            GESTURE STUDIO
          </span>
        </Link>

        <div className="flex-1 overflow-hidden">
          <div className="flex whitespace-nowrap animate-marquee font-mono font-black text-xs md:text-sm tracking-wider uppercase">
            <span className="mx-4">⚡ GESTURE STUDIO ⚡</span>
            <span className="mx-4">🎓 GESTURE ACADEMY ONLINE</span>
            <span className="mx-4">✦ REAL-TIME AI HAND TRACKING ✦</span>
            <span className="mx-4">🎮 100% IN-BROWSER</span>
            <span className="mx-4">🚫 NO CONTROLLER REQUIRED</span>
            <span className="mx-4">🍉 FRUIT SLASH</span>
            <span className="mx-4">🏎️ CRAZY ROAD</span>
            <span className="mx-4">🐦 FLAPPY WINGS</span>
            <span className="mx-4">🏹 ARCHERY CHALLENGE</span>
            <span className="mx-4">🦅 BIRD HUNTER</span>
            <span className="mx-4">🚀 SPACE SHOOTER</span>
            <span className="mx-4">⚔️ STICKMAN SHOWDOWN</span>
          </div>
        </div>

        {/* Top Actions: Gesture Academy, Leaderboards, Achievements & Profile Dropdown */}
        <div className="flex items-center gap-2 shrink-0 ml-3">
          <Link
            to="/about"
            className="hidden xl:flex px-2.5 py-1 bg-[#BAE6FD] hover:bg-sky-300 text-black border-2 border-black font-mono font-black text-xs uppercase items-center gap-1 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform"
            title="About Gesture Studio"
          >
            <span>ℹ️</span>
            <span>About</span>
          </Link>

          <Link
            to="/contact"
            className="hidden xl:flex px-2.5 py-1 bg-[#FED7AA] hover:bg-orange-300 text-black border-2 border-black font-mono font-black text-xs uppercase items-center gap-1 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform"
            title="Contact & Support"
          >
            <span>✉️</span>
            <span>Contact</span>
          </Link>

          <Link
            to="/gesture-academy"
            className="hidden md:flex px-2.5 sm:px-3 py-1 bg-[#818CF8] hover:bg-[#6366F1] text-white border-2 border-black font-mono font-black text-xs uppercase items-center gap-1.5 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform"
          >
            <span>🎓</span>
            <span className="hidden sm:inline">Academy</span>
          </Link>

          <Link
            to="/leaderboard"
            className="hidden md:flex px-2.5 sm:px-3 py-1 bg-neo-yellow hover:bg-yellow-400 text-black border-2 border-black font-mono font-black text-xs uppercase items-center gap-1.5 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform"
          >
            <span>🏆</span>
            <span className="hidden sm:inline">Leaderboard</span>
          </Link>

          <Link
            to="/achievements"
            className="hidden md:flex relative px-2.5 sm:px-3 py-1 bg-[#FDE047] hover:bg-yellow-300 text-black border-2 border-black font-mono font-black text-xs uppercase items-center gap-1.5 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform"
            title="Achievements"
          >
            <span>🥇</span>
            <span className="hidden sm:inline">Achievements</span>
            {unseenAchievementsCount > 0 && (
              <span className="absolute -top-2.5 -right-2 bg-red-500 text-white border-2 border-black rounded-full min-w-[19px] h-[19px] px-1 flex items-center justify-center font-mono font-black text-[9px] shadow-sm animate-bounce z-20">
                {unseenAchievementsCount > 99 ? '99+' : unseenAchievementsCount}
              </span>
            )}
          </Link>

          <Link
            to="/friends"
            className="hidden md:flex relative px-2.5 sm:px-3 py-1 bg-[#86EFAC] hover:bg-[#4ADE80] text-black border-2 border-black font-mono font-black text-xs uppercase items-center gap-1.5 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform"
            title="Friends & Social"
          >
            <span>👥</span>
            <span className="hidden sm:inline">Friends</span>
            {pendingFriendsCount > 0 && (
              <span className="absolute -top-2.5 -right-2 bg-red-500 text-white border-2 border-black rounded-full min-w-[19px] h-[19px] px-1 flex items-center justify-center font-mono font-black text-[9px] shadow-sm animate-bounce z-20">
                {pendingFriendsCount > 99 ? '99+' : pendingFriendsCount}
              </span>
            )}
          </Link>

          {/* Player Coin Balance */}
          <Link
            to="/friends"
            className="px-2.5 sm:px-3 py-1 bg-[#FEF08A] hover:bg-yellow-300 text-black border-2 border-black font-mono font-black text-xs uppercase flex items-center gap-1.5 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform"
            title="Your Coins (Click to view Friends & Social)"
          >
            <span>🪙</span>
            <span>{coins?.toLocaleString() ?? 1000}</span>
            <span className="hidden sm:inline text-[10px] text-zinc-700">COINS</span>
          </Link>

          {/* Quick Music Toggle */}
          <button
            onClick={toggleMusic}
            className={`px-2.5 sm:px-3 py-1 border-2 border-black font-mono font-black text-xs uppercase flex items-center gap-1.5 shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-transform cursor-pointer ${
              musicEnabled ? 'bg-[#FED7AA] hover:bg-[#FDBA74] text-black' : 'bg-zinc-200 text-zinc-500 border-zinc-400'
            }`}
            title={musicEnabled ? 'Background Music: ON (Click to mute)' : 'Background Music: OFF (Click to unmute)'}
          >
            <span>{musicEnabled ? '🎵' : '🔇'}</span>
            <span className="hidden lg:inline">{musicEnabled ? 'MUSIC ON' : 'MUSIC OFF'}</span>
          </button>

          <ProfileDropdown />
        </div>
      </div>

      {/* ── Top Site Navigation Bar (High Visibility for Users, Reviewers & Crawlers) ── */}
      <nav aria-label="Main Navigation" className="w-full bg-white border-b-3 border-black px-3 sm:px-6 py-2 shadow-neo-xs select-none relative z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href="#games"
              className="px-2.5 sm:px-3 py-1 bg-neo-cream hover:bg-yellow-200 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs transition-colors flex items-center gap-1"
            >
              <span>🎮</span>
              <span>Games</span>
            </a>
            <Link
              to="/about"
              className="px-2.5 sm:px-3 py-1 bg-[#BAE6FD] hover:bg-sky-300 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs transition-colors flex items-center gap-1"
            >
              <span>ℹ️</span>
              <span>About Us</span>
            </Link>
            <Link
              to="/contact"
              className="px-2.5 sm:px-3 py-1 bg-[#FED7AA] hover:bg-orange-300 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs transition-colors flex items-center gap-1"
            >
              <span>✉️</span>
              <span>Contact Us</span>
            </Link>
            <Link
              to="/gesture-academy"
              className="px-2.5 sm:px-3 py-1 bg-[#DDD6FE] hover:bg-purple-300 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs transition-colors flex items-center gap-1"
            >
              <span>🎓</span>
              <span>Academy</span>
            </Link>
            <Link
              to="/leaderboard"
              className="px-2.5 sm:px-3 py-1 bg-[#FEF08A] hover:bg-yellow-300 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs transition-colors flex items-center gap-1"
            >
              <span>🏆</span>
              <span>Leaderboard</span>
            </Link>
            <Link
              to="/privacy-policy"
              className="hidden sm:inline-flex px-2.5 sm:px-3 py-1 bg-white hover:bg-zinc-100 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs transition-colors items-center gap-1"
            >
              <span>🔒</span>
              <span>Privacy</span>
            </Link>
            <Link
              to="/terms"
              className="hidden md:inline-flex px-2.5 sm:px-3 py-1 bg-white hover:bg-zinc-100 border-2 border-black font-mono font-black text-xs uppercase shadow-neo-xs transition-colors items-center gap-1"
            >
              <span>📜</span>
              <span>Terms</span>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono font-bold text-zinc-600 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Real-time On-Device AI</span>
            <span>·</span>
            <span>Free Webcam Arcade</span>
          </div>
        </div>
      </nav>

      {/* ── Main Container ────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex-1 flex flex-col items-center pb-28 md:pb-12 overflow-x-hidden">
        
        {/* ── Hero Section ────────────────────────────────────────────────── */}
        <div className="w-full max-w-4xl text-center mb-10 md:mb-12 relative flex flex-col items-center">
          
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 bg-white border-2 border-black shadow-neo-sm font-mono text-[11px] sm:text-xs md:text-sm font-bold uppercase tracking-wider mb-6 rotate-[-1deg] hover:rotate-0 transition-transform max-w-full">
            <span className="w-2.5 h-2.5 rounded-full bg-neo-lime border border-black animate-pulse" />
            <span>VISION AI · WEBCAM POWERED</span>
            <span className="bg-neo-pink px-1.5 py-0.2 border border-black text-[10px]">v2.0</span>
          </div>

          {/* Main Title & Brand Logo Icon */}
          <div className="relative flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-4">
            <img
              src="/gesturestudio.png"
              alt="Gesture Studio Logo"
              className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 object-contain filter drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:rotate-6 hover:scale-105 transition-all duration-200"
            />
            <div className="relative inline-block text-center sm:text-left">
              <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tight uppercase leading-[0.95] text-black">
                Gesture Studio
              </h1>
              
              {/* Sticker Badges */}
              <div className="hidden sm:block absolute -top-4 -right-10 bg-neo-cyan px-3 py-1 border-2 border-black shadow-neo-sm font-mono font-black text-xs uppercase rotate-12">
                TOUCHLESS! ✋
              </div>
              <div className="hidden sm:block absolute -bottom-3 -left-8 bg-neo-yellow px-3 py-1 border-2 border-black shadow-neo-sm font-mono font-black text-xs uppercase -rotate-6">
                AI MAGIC ✨
              </div>
            </div>
          </div>

          <p className="text-zinc-800 text-base sm:text-xl font-medium max-w-2xl mt-2 leading-relaxed">
            Play 7 touchless arcade and multiplayer games directly in your browser using standard webcam computer vision. Zero game downloads, zero specialized controllers, and 100% on-device AI hand tracking.
          </p>

          {/* Feature Quick Chips */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mt-6">
            <span className="neo-tag bg-white">📸 Zero Install</span>
            <span className="neo-tag bg-neo-yellowLight">⚡ Ultra Low Latency</span>
            <span className="neo-tag bg-neo-cyanLight">🔒 100% Client-Side Privacy</span>
            <span className="hidden md:inline-flex neo-tag bg-neo-pinkLight">🖱️ Air Cursor Enabled</span>
            <span className="inline-flex md:hidden neo-tag bg-neo-pinkLight">📱 Touch &amp; Gesture Ready</span>
          </div>
        </div>

        {/* ── Featured Gesture Academy Hero Card ──────────────────────────── */}
        <div className="w-full mb-12 bg-[#E0E7FF] border-3 md:border-4 border-black p-6 sm:p-8 shadow-neo-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group hover:shadow-neo-xl transition-all">
          {/* Subtle Decorative AR background text */}
          <div className="absolute -bottom-6 -right-6 font-display font-black text-8xl text-indigo-200/40 select-none pointer-events-none uppercase">
            ACADEMY
          </div>

          <div className="flex-1 relative z-10">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="neo-tag bg-[#A5B4FC] text-black font-black">
                NEW SYSTEM
              </span>
              <span className="neo-tag bg-white text-black font-mono">
                7 INTERACTIVE LESSONS
              </span>
              {academyCompleted ? (
                <span className="bg-neo-lime px-2 py-0.5 border-2 border-black font-mono font-black text-[10px] uppercase flex items-center gap-1 shadow-neo-xs">
                  ✅ COMPLETED
                </span>
              ) : (
                <span className="bg-neo-yellow px-2 py-0.5 border border-black font-mono font-black text-[10px] uppercase animate-pulse">
                  RECOMMENDED FIRST
                </span>
              )}
            </div>

            <h2 className="font-display font-black text-2xl sm:text-4xl text-black uppercase tracking-tight mb-2 flex items-center gap-2.5">
              <span>Gesture Academy</span>
              <span className="text-3xl">🎓</span>
            </h2>

            <p className="text-zinc-800 text-sm sm:text-base font-medium max-w-2xl leading-relaxed mb-4">
              Learn hand gestures before playing games. Master index point, pinch, peace sign, open palm, and fist controls with real-time AI computer vision and futuristic holographic feedback.
            </p>

            {/* Quick Gesture Pills */}
            <div className="flex flex-wrap gap-2 text-xs font-mono font-bold">
              <span className="bg-white border border-black px-2 py-1 shadow-neo-xs">☝️ Point</span>
              <span className="bg-white border border-black px-2 py-1 shadow-neo-xs">✌️ Peace</span>
              <span className="bg-white border border-black px-2 py-1 shadow-neo-xs">🤏 Pinch</span>
              <span className="bg-white border border-black px-2 py-1 shadow-neo-xs">✋ Palm</span>
              <span className="bg-white border border-black px-2 py-1 shadow-neo-xs">✊ Fist</span>
              <span className="bg-white border border-black px-2 py-1 shadow-neo-xs">👈 Left</span>
              <span className="bg-white border border-black px-2 py-1 shadow-neo-xs">👉 Right</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0 relative z-10">
            <Link
              to="/gesture-academy"
              className={`px-8 py-4 text-white border-3 border-black font-display font-black text-sm sm:text-base uppercase tracking-wider shadow-neo hover:shadow-neo-lg active:translate-x-1 active:translate-y-1 transition-all flex items-center justify-center gap-2 text-center ${
                academyCompleted
                  ? 'bg-[#16A34A] hover:bg-[#15803D]'
                  : 'bg-[#6366F1] hover:bg-[#4F46E5]'
              }`}
            >
              <span>{academyCompleted ? 'REVISIT ACADEMY' : 'ENTER ACADEMY'}</span>
              <span className="text-lg">➔</span>
            </Link>
            <span className="text-center font-mono text-[11px] font-bold text-zinc-600">
              {academyCompleted ? '✅ Certification earned!' : '⚡ 2-minute quick certification'}
            </span>
          </div>
        </div>

        {/* ── Responsive Ad Slot (Controlled height, zero CLS) ───────────── */}
        <div className="w-full flex justify-center mb-8">
          <AdSlot placement="home" format="responsive" className="max-w-4xl" />
        </div>

        {/* ── Games Grid ──────────────────────────────────────────────────── */}
        <nav aria-label="Popular Games Directory" id="games" className="w-full mb-14">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {GAMES.map((game) => (
              <Link
                key={game.to}
                to={game.to}
                title={`Play ${game.title} Online - Gesture Studio`}
                aria-label={`Play ${game.title} - ${game.desc}`}
                className={`
                  group relative flex flex-col justify-between p-6 md:p-7
                  border-3 md:border-4 border-black ${game.bg} shadow-neo-lg
                  transition-all duration-200
                  hover:-translate-x-1 hover:-translate-y-1 hover:shadow-neo-xl
                  active:translate-x-1 active:translate-y-1 active:shadow-neo-sm
                  overflow-hidden
                `}
              >
                {/* Top Row: Tag & Emoji Icon */}
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className={`neo-tag ${game.badgeBg} ${game.badgeText}`}>
                      {game.tag}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-white border-2 border-black shadow-neo-sm flex items-center justify-center text-2xl group-hover:scale-110 group-hover:rotate-6 transition-transform">
                      {game.emoji}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h2 className="font-display font-black text-2xl md:text-3xl text-black uppercase tracking-tight mb-2">
                    {game.title}
                  </h2>
                  <p className="text-zinc-800 text-sm font-medium leading-normal mb-6">
                    {game.desc}
                  </p>
                </div>

                {/* Action Button */}
                <div className="pt-2">
                  <div className={`
                    w-full py-3 px-4 rounded-none font-display font-black text-sm uppercase tracking-wider
                    border-2 border-black shadow-neo-sm flex items-center justify-between
                    ${game.buttonBg} transition-all group-hover:shadow-neo
                  `}>
                    <span>LAUNCH APP</span>
                    <span className="text-lg group-hover:translate-x-1 transition-transform">➔</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </nav>

        {/* ── Gesture Cheat-Sheet ─────────────────────────────────────────── */}
        <div className="w-full max-w-5xl bg-white border-3 md:border-4 border-black shadow-neo-lg p-6 sm:p-8 relative mb-12">
          
          {/* Header Accent */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b-3 border-black pb-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 bg-neo-yellow border-2 border-black shadow-neo-sm flex items-center justify-center font-black text-sm">
                🎮
              </span>
              <div>
                <h3 className="font-display font-black text-lg sm:text-xl uppercase tracking-tight">
                  Universal Gesture Guide
                </h3>
                <p className="text-xs font-mono text-zinc-600 font-semibold">
                  Recognized by the built-in MediaPipe AI model
                </p>
              </div>
            </div>
            <Link
              to="/gesture-academy"
              className="neo-tag bg-neo-lime hover:bg-lime-400 text-black border-2 border-black font-black flex items-center gap-1.5 shadow-neo-xs transition-colors"
            >
              <span>🎓 OPEN ACADEMY</span>
              <span>➔</span>
            </Link>
          </div>

          {/* Gesture Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {GESTURE_GUIDES.map((g) => (
              <div
                key={g.name}
                className="bg-neo-cream border-2 border-black shadow-neo-sm p-3.5 flex flex-col items-center text-center transition-transform hover:-translate-y-0.5"
              >
                <span className="text-3xl mb-1.5 filter drop-shadow-sm">{g.emoji}</span>
                <span className="font-display font-black text-xs sm:text-sm uppercase tracking-tight text-black mb-1">
                  {g.name}
                </span>
                <span className="font-mono text-[11px] text-zinc-700 leading-tight font-medium">
                  {g.use}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── How Touchless Vision AI Works (High-Value Editorial Content) ──── */}
        <section className="w-full max-w-5xl bg-white border-3 md:border-4 border-black shadow-neo-lg p-6 sm:p-8 mb-12 relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="neo-tag bg-neo-yellow text-black border-2 border-black font-mono text-[10px] font-black uppercase">
              DEEP TECH EXPLAINED
            </span>
            <span className="neo-tag bg-[#BAE6FD] text-black border-2 border-black font-mono text-[10px] font-black uppercase">
              100% CLIENT-SIDE AI
            </span>
          </div>

          <h2 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight mb-4">
            How Gesture Studio Transforms Your Webcam Into a Controller
          </h2>

          <p className="font-mono text-xs sm:text-sm text-zinc-700 leading-relaxed mb-6 font-medium">
            Gesture Studio is an interactive web entertainment platform powered by on-device computer vision. Combining Google MediaPipe's hand tracking neural networks with WebAssembly (WASM) and hardware-accelerated HTML5 Canvas rendering, our engine captures, infers, and tracks 21 three-dimensional skeletal joint coordinates on your hand in real time—all within standard modern web browsers without requiring external drivers, specialized depth cameras, or game downloads.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <div className="bg-[#FEF08A] border-3 border-black p-5 shadow-neo-sm">
              <span className="text-3xl block mb-2">⚡</span>
              <h3 className="font-display font-black text-base uppercase mb-1.5">
                Sub-16ms Frame Budget
              </h3>
              <p className="font-mono text-xs text-zinc-800 leading-normal font-medium">
                Inference loops execute directly on your local GPU/CPU shaders via WebAssembly, operating at up to 60 frames per second for immediate input response without cloud processing latency.
              </p>
            </div>

            <div className="bg-[#86EFAC] border-3 border-black p-5 shadow-neo-sm">
              <span className="text-3xl block mb-2">🔒</span>
              <h3 className="font-display font-black text-base uppercase mb-1.5">
                Zero Video Transmission
              </h3>
              <p className="font-mono text-xs text-zinc-800 leading-normal font-medium">
                Camera frames from <code>navigator.mediaDevices.getUserMedia()</code> are processed purely in ephemeral browser memory. Zero video streams, photos, or biometric face/hand recordings are ever stored or transmitted to external servers.
              </p>
            </div>

            <div className="bg-[#DDD6FE] border-3 border-black p-5 shadow-neo-sm">
              <span className="text-3xl block mb-2">🎯</span>
              <h3 className="font-display font-black text-base uppercase mb-1.5">
                21 3D Landmark Tracking
              </h3>
              <p className="font-mono text-xs text-zinc-800 leading-normal font-medium">
                From pinch Euclidean distance calculations in Archery and Slingshots to index finger tip tracking in Fruit Slash and Space Shooter, coordinates are computed geometrically in real time.
              </p>
            </div>
          </div>

          {/* Technical Pipeline Architecture Steps */}
          <div className="border-2 sm:border-3 border-black bg-neo-cream p-4 sm:p-5">
            <h4 className="font-display font-black text-sm uppercase tracking-wider text-black mb-3 flex items-center gap-2">
              <span>🔬</span>
              <span>The In-Browser Computer Vision Pipeline</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="bg-white border-2 border-black p-3">
                <span className="bg-neo-yellow px-1.5 py-0.5 border border-black font-black text-[10px] block w-fit mb-1">STEP 1</span>
                <strong className="block text-black uppercase mb-1">Video Ingestion</strong>
                <p className="text-zinc-700 text-[11px] leading-snug">Local camera frames stream at 30–60 FPS to an offscreen HTML5 video buffer.</p>
              </div>
              <div className="bg-white border-2 border-black p-3">
                <span className="bg-neo-cyan px-1.5 py-0.5 border border-black font-black text-[10px] block w-fit mb-1">STEP 2</span>
                <strong className="block text-black uppercase mb-1">WASM Landmark Inference</strong>
                <p className="text-zinc-700 text-[11px] leading-snug">MediaPipe ML model evaluates hand presence and calculates 21 3D joint landmark coordinates.</p>
              </div>
              <div className="bg-white border-2 border-black p-3">
                <span className="bg-neo-pink px-1.5 py-0.5 border border-black font-black text-[10px] block w-fit mb-1">STEP 3</span>
                <strong className="block text-black uppercase mb-1">Gesture Classification</strong>
                <p className="text-zinc-700 text-[11px] leading-snug">Mathematical heuristics detect pinch proximity, finger angles, closed fists, and open palms.</p>
              </div>
              <div className="bg-white border-2 border-black p-3">
                <span className="bg-neo-lime px-1.5 py-0.5 border border-black font-black text-[10px] block w-fit mb-1">STEP 4</span>
                <strong className="block text-black uppercase mb-1">Canvas Render Loop</strong>
                <p className="text-zinc-700 text-[11px] leading-snug">Game engine updates physical collisions, scores, and particles in hardware-accelerated 2D canvas.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Platform Architecture & Competitive Game Modes ─────────────── */}
        <section className="w-full max-w-5xl bg-[#FFFDF5] border-3 md:border-4 border-black shadow-neo-lg p-6 sm:p-8 mb-12 relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="neo-tag bg-[#FDA4AF] text-black border-2 border-black font-mono text-[10px] font-black uppercase">
              GAME MODES & COMMUNITY
            </span>
            <span className="neo-tag bg-neo-yellow text-black border-2 border-black font-mono text-[10px] font-black uppercase">
              CROSS-PLATFORM INPUT
            </span>
          </div>

          <h2 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight mb-4">
            Competitive Gaming: Solo, Real-Time Duels &amp; Full Input Accessibility
          </h2>

          <div className="space-y-4 font-mono text-xs sm:text-sm text-zinc-700 leading-relaxed font-medium">
            <p>
              Whether you are training motor reflexes in single-player sessions or competing against rivals across the globe, Gesture Studio delivers a robust ecosystem with complete input flexibility:
            </p>

            <ul className="list-disc pl-5 space-y-2 text-zinc-800 font-semibold">
              <li>
                <strong className="text-black font-black uppercase">Solo Arcade Challenges:</strong> Sharpen reflex speed in Fruit Slash, weave through dense highway traffic in Crazy Road, or calculate ballistic drop in Archery Challenge and Bird Hunter.
              </li>
              <li>
                <strong className="text-black font-black uppercase">Real-Time 1v1 Multiplayer:</strong> Challenge online rivals or direct friends to live aerial combat in Stickman Showdown, real-time slice battles in Fruit Slash, or drag races in Crazy Road powered by low-latency WebSocket peer synchronization.
              </li>
              <li>
                <strong className="text-black font-black uppercase">Leaderboards &amp; Cloud Progression:</strong> Global rankings, daily reward streaks, unlockable achievements, and player level progression stored securely in Cloud Firestore.
              </li>
              <li>
                <strong className="text-black font-black uppercase">Universal Input Fallbacks:</strong> If a webcam is unavailable or lighting is low, every title fully supports standard Keyboard (WASD, Arrows, Space), tactile Mouse clicking/dragging, or mobile multi-touch virtual on-screen controls.
              </li>
            </ul>
          </div>
        </section>

        {/* ── Frequently Asked Questions (FAQ Accordion) ─────────────────── */}
        <section className="w-full max-w-5xl bg-white border-3 md:border-4 border-black shadow-neo-lg p-6 sm:p-8 mb-12 relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="neo-tag bg-neo-yellow text-black border-2 border-black font-mono text-[10px] font-black uppercase">
              HELP & FAQ
            </span>
            <span className="neo-tag bg-neo-lime text-black border-2 border-black font-mono text-[10px] font-black uppercase">
              CLICK TO EXPAND
            </span>
          </div>

          <h2 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight mb-2">
            Frequently Asked Questions
          </h2>
          <p className="font-mono text-xs text-zinc-600 mb-6 font-semibold">
            Click any question below to reveal the answer.
          </p>

          <div className="space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="border-2 sm:border-3 border-black bg-white shadow-neo-sm overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className={`w-full p-4 sm:p-4.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer select-none ${
                      isOpen ? 'bg-[#FEF08A]' : 'bg-white hover:bg-zinc-50'
                    }`}
                    aria-expanded={isOpen}
                  >
                    <span className="font-display font-black text-sm sm:text-base uppercase tracking-tight text-black">
                      {faq.q}
                    </span>
                    <span
                      className={`w-7 h-7 shrink-0 border-2 border-black flex items-center justify-center font-mono font-black text-xs shadow-neo-xs transition-transform duration-200 ${
                        isOpen ? 'bg-neo-yellow rotate-180' : 'bg-neo-lime'
                      }`}
                    >
                      {isOpen ? '▲' : '▼'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="p-4 sm:p-5 border-t-2 border-black bg-neo-cream font-mono text-xs sm:text-sm text-zinc-800 leading-relaxed font-medium animate-fadeIn">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <footer className="w-full max-w-5xl border-t-3 border-black pt-8 pb-4 text-center text-xs font-mono font-bold text-zinc-700 flex flex-col items-center gap-4 select-none">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
            <Link to="/about" className="hover:text-black hover:underline uppercase transition-colors">
              About Us
            </Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-black hover:underline uppercase transition-colors">
              Contact & Support
            </Link>
            <span>•</span>
            <Link to="/gesture-academy" className="hover:text-black hover:underline uppercase transition-colors">
              Gesture Academy
            </Link>
            <span>•</span>
            <Link to="/leaderboard" className="hover:text-black hover:underline uppercase transition-colors">
              Leaderboards
            </Link>
            <span>•</span>
            <Link to="/achievements" className="hover:text-black hover:underline uppercase transition-colors">
              Achievements
            </Link>
            <span>•</span>
            <Link to="/friends" className="hover:text-black hover:underline uppercase transition-colors">
              Friends & Social
            </Link>
            <span>•</span>
            <Link to="/privacy-policy" className="hover:text-black hover:underline uppercase transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-black hover:underline uppercase transition-colors">
              Terms of Use
            </Link>
          </div>

          <div className="flex items-center gap-2 text-zinc-600 text-[11px]">
            <img src="/gesturestudio.png" alt="Gesture Studio" className="w-4 h-4 object-contain" />
            <span>© 2026 GESTURE STUDIO · CREATED BY LALITH SRINIVAS · POWERED BY MEDIAPIPE & REACT</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
