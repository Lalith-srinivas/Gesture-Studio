/**
 * FlappyBird.jsx — Production-ready Flappy Bird game
 *
 * INTEGRATION:
 *   1. Copy this file into your src/components/ folder
 *   2. Import: import FlappyBird from './components/FlappyBird'
 *   3. Use: <FlappyBird />
 *
 * GESTURE INTEGRATION (future):
 *   - Call flap() from anywhere via the exported ref:
 *       const birdRef = useRef();
 *       <FlappyBird onReady={(flap) => (birdRef.current = flap)} />
 *       birdRef.current?.flap(); // call on pinch gesture detect
 */

import { useEffect, useRef, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useHandTracking } from "../hooks/useHandTracking";
import { GESTURES } from "../utils/gestureDetector";
import { playPinchSound, playFailSound, resumeAudio } from "../utils/soundEffects";
import { usePlayer } from "../hooks/usePlayer";
import { useTrackSoloGame } from "../hooks/useTrackSoloGame";
import PostGameProgression from "../components/PostGameProgression";
import AdSlot from "../components/ads/AdSlot";
import AnimeCam from "../components/AnimeCam";
import GameManual from "../components/GameManual";

/* ─── Constants ─────────────────────────────────────────── */
const BASE_W = 480;
const BASE_H = 640;

const GRAVITY = 0.32;
const FLAP_FORCE = -8.0;
const PIPE_SPEED = 2.5;
const PIPE_INTERVAL = 1600; // ms
const PIPE_GAP = 175;
const PIPE_WIDTH = 64;
const BIRD_RADIUS = 18;
const GROUND_H = 72;
const MAX_FALL_SPEED = 10; // terminal velocity cap

/* ─── Helpers ────────────────────────────────────────────── */
function getScale(canvas) {
  return canvas.width / BASE_W;
}

function randomGapY(scale) {
  const gapH = PIPE_GAP * scale;
  const minY = 80 * scale;
  const maxY = canvas_h(scale) - GROUND_H * scale - gapH - 80 * scale;
  return minY + Math.random() * (maxY - minY);
}
function canvas_h(scale) {
  return BASE_H * scale;
}

/* ─── Drawing helpers ────────────────────────────────────── */
function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* ─── Main Component ─────────────────────────────────────── */
export default function FlappyBird({ onReady }) {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const lastPipeRef = useRef(0);
  const lastTimeRef = useRef(0);
  const videoRef = useRef(null);
  const lastPinchRef = useRef(0);
  const lastGestureRef = useRef(false);
  const [uiState, setUiState] = useState("idle"); // idle | playing | dead
  useTrackSoloGame("Flappy Wings", uiState === "playing");
  const [currentGesture, setCurrentGesture] = useState(GESTURES.NONE);
  const { recordGameResult, allGameStats } = usePlayer();
  const [lastProgressionResult, setLastProgressionResult] = useState(null);
  const sessionRecordedRef = useRef(false);

  // Sync high score from Firestore allGameStats across all devices/origins
  useEffect(() => {
    const remote = allGameStats?.['flappy-bird']?.bestScore || 0;
    if (remote > 0) {
      try {
        const local = parseInt(localStorage.getItem("flappy_hs") || "0", 10);
        if (remote > local) localStorage.setItem("flappy_hs", String(remote));
      } catch {}
    }
  }, [allGameStats]);

  /* ── Init game state ── */
  function createState(scale) {
    return {
      scale,
      bird: {
        x: BASE_W * 0.25 * scale,
        y: (BASE_H / 2) * scale,
        vy: 0,
        angle: 0,
      },
      pipes: [],
      score: 0,
      phase: "idle", // idle | playing | dead
    };
  }

  /* ── triggerFlap — PUBLIC API for gesture integration ── */
  const triggerFlap = useCallback(() => {
    resumeAudio();
    const s = stateRef.current;
    if (!s) return;
    if (s.phase === "idle") {
      s.phase = "playing";
      setUiState("playing");
    }
    if (s.phase === "playing") {
      playPinchSound();
      s.bird.vy = FLAP_FORCE * s.scale;
    }
  }, []);

  /* ── Expose flap to parent via onReady ── */
  useEffect(() => {
    onReady?.(triggerFlap);
  }, [triggerFlap, onReady]);

  /* ── Resize canvas ── */
  function resizeCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const maxW = Math.min(parent.clientWidth, BASE_W);
    const scale = maxW / BASE_W;
    canvas.width = maxW;
    canvas.height = BASE_H * scale;
    if (stateRef.current) {
      stateRef.current.scale = scale;
      // reposition bird proportionally on resize only
      stateRef.current.bird.x = BASE_W * 0.25 * scale;
    }
    return scale;
  }

  /* ── Spawn pipe ── */
  function spawnPipe(scale) {
    const gapY = randomGapY(scale);
    const gapH = PIPE_GAP * scale;
    return {
      x: BASE_W * scale,
      topH: gapY,
      botY: gapY + gapH,
      botH: BASE_H * scale - (gapY + gapH) - GROUND_H * scale,
      passed: false,
    };
  }

  /* ── Collision ── */
  function checkCollision(bird, pipes, scale) {
    const bx = bird.x;
    const by = bird.y;
    const br = BIRD_RADIUS * scale * 0.75; // slightly forgiving
    const pw = PIPE_WIDTH * scale;
    const ground = BASE_H * scale - GROUND_H * scale;
    if (by + br >= ground) return true;
    if (by - br <= 0) return true;
    for (const p of pipes) {
      if (bx + br > p.x && bx - br < p.x + pw) {
        if (by - br < p.topH || by + br > p.botY) return true;
      }
    }
    return false;
  }

  /* ── UPDATE ── */
  function update(now) {
    const s = stateRef.current;
    if (!s || s.phase !== "playing") return;
    const dt = Math.min((now - lastTimeRef.current) / 16.67, 2); // cap at 2x frame
    const { scale } = s;

    // Bird physics
    s.bird.vy += GRAVITY * scale * dt;
    s.bird.vy = Math.min(s.bird.vy, MAX_FALL_SPEED * scale); // terminal velocity
    s.bird.y += s.bird.vy * dt;
    s.bird.angle = Math.max(-30, Math.min(85, (s.bird.vy / (scale * 6)) * 45));

    // Spawn pipes
    if (now - lastPipeRef.current > PIPE_INTERVAL) {
      s.pipes.push(spawnPipe(scale));
      lastPipeRef.current = now;
    }

    // Move pipes & score
    for (const p of s.pipes) {
      p.x -= PIPE_SPEED * scale * dt;
      if (!p.passed && p.x + PIPE_WIDTH * scale < s.bird.x) {
        p.passed = true;
        s.score++;
      }
    }

    // Cull off-screen pipes
    s.pipes = s.pipes.filter((p) => p.x + PIPE_WIDTH * scale > -20);

    // Collision
    if (checkCollision(s.bird, s.pipes, scale)) {
      playFailSound();
      s.phase = "dead";
      setUiState("dead");
      saveHighScore(s.score);
      if (!sessionRecordedRef.current) {
        sessionRecordedRef.current = true;
        recordGameResult({
          gameId: 'flappy-bird',
          score: s.score,
          sessionId: `flappy_${Date.now()}_${Math.random()}`,
        }).then((res) => {
          if (res) setLastProgressionResult(res);
        });
      }
    }
  }

  /* ── RENDER ── */
  function render() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const s = stateRef.current;
    const W = canvas.width;
    const H = canvas.height;
    const scale = s?.scale ?? 1;

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0d1b2a");
    sky.addColorStop(1, "#1a3a5c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars (static, seeded)
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 137.5) % 1) * W || ((i * 53) % W);
      const sy = ((i * 97.3) % 0.75) * H || ((i * 31) % (H * 0.6));
      const sr = (i % 3 === 0 ? 1.5 : 1) * scale;
      ctx.beginPath();
      ctx.arc(
        Math.abs(Math.sin(i * 2.4) * W),
        Math.abs(Math.cos(i * 1.7) * H * 0.65),
        sr * 0.5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    if (!s) return;

    // Pipes
    for (const p of s.pipes) {
      const pw = PIPE_WIDTH * scale;
      const capH = 20 * scale;
      const capW = pw + 10 * scale;

      // Pipe gradient
      const pipeFill = ctx.createLinearGradient(p.x, 0, p.x + pw, 0);
      pipeFill.addColorStop(0, "#2ecc71");
      pipeFill.addColorStop(0.4, "#27ae60");
      pipeFill.addColorStop(1, "#1e8449");

      ctx.fillStyle = pipeFill;
      // Top pipe body
      ctx.fillRect(p.x, 0, pw, p.topH - capH);
      // Top pipe cap
      drawRoundRect(ctx, p.x - 5 * scale, p.topH - capH, capW, capH, 4 * scale);
      ctx.fill();
      // Bottom pipe body
      ctx.fillRect(p.x, p.botY + capH, pw, p.botH);
      // Bottom pipe cap
      drawRoundRect(ctx, p.x - 5 * scale, p.botY, capW, capH, 4 * scale);
      ctx.fill();

      // Pipe highlight
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(p.x + 6 * scale, 0, 8 * scale, p.topH - capH);
      ctx.fillRect(p.x + 6 * scale, p.botY + capH, 8 * scale, p.botH);
    }

    // Ground
    const groundY = H - GROUND_H * scale;
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, H);
    groundGrad.addColorStop(0, "#5d4037");
    groundGrad.addColorStop(0.3, "#795548");
    groundGrad.addColorStop(1, "#4e342e");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, W, GROUND_H * scale);
    // Grass strip
    ctx.fillStyle = "#4caf50";
    ctx.fillRect(0, groundY, W, 8 * scale);
    ctx.fillStyle = "#66bb6a";
    ctx.fillRect(0, groundY, W, 4 * scale);

    // Bird
    ctx.save();
    ctx.translate(s.bird.x, s.bird.y);
    ctx.rotate((s.bird.angle * Math.PI) / 180);
    const br = BIRD_RADIUS * scale;

    // Body
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    const birdGrad = ctx.createRadialGradient(-br * 0.2, -br * 0.2, br * 0.1, 0, 0, br);
    birdGrad.addColorStop(0, "#ffe082");
    birdGrad.addColorStop(0.6, "#ffb300");
    birdGrad.addColorStop(1, "#e65100");
    ctx.fillStyle = birdGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = scale;
    ctx.stroke();

    // Wing
    ctx.beginPath();
    ctx.ellipse(-br * 0.3, br * 0.2, br * 0.5, br * 0.25, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffa000";
    ctx.fill();

    // Eye
    ctx.beginPath();
    ctx.arc(br * 0.45, -br * 0.2, br * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(br * 0.52, -br * 0.18, br * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = "#1a1a1a";
    ctx.fill();

    // Beak
    ctx.beginPath();
    ctx.moveTo(br * 0.7, br * 0.1);
    ctx.lineTo(br * 1.2, br * 0.25);
    ctx.lineTo(br * 0.7, br * 0.4);
    ctx.fillStyle = "#ef6c00";
    ctx.fill();

    ctx.restore();

    // Score HUD
    const score = s.score;
    const highScore = getHighScore();
    ctx.textAlign = "center";
    ctx.font = `bold ${28 * scale}px 'Segoe UI', sans-serif`;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillText(score, W / 2 + 2 * scale, 52 * scale + 2 * scale);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(score, W / 2, 52 * scale);

    ctx.font = `${13 * scale}px 'Segoe UI', sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillText(`Best: ${highScore}`, W / 2, 72 * scale);
  }

  /* ── GAME LOOP ── */
  function loop(now) {
    lastTimeRef.current = lastTimeRef.current || now;
    update(now);
    render();
    lastTimeRef.current = now;
    rafRef.current = requestAnimationFrame(loop);
  }

  /* ── High Score ── */
  function getHighScore() {
    try {
      const local = parseInt(localStorage.getItem("flappy_hs") || "0", 10);
      const remote = allGameStats?.['flappy-bird']?.bestScore || 0;
      return Math.max(local, remote);
    } catch {
      return 0;
    }
  }
  function saveHighScore(score) {
    try {
      const prev = getHighScore();
      if (score > prev) localStorage.setItem("flappy_hs", String(score));
    } catch {}
  }

  const handOverlayRef = useRef(null);
  const [handDetected, setHandDetected] = useState(false);

  const handleGesture = useCallback((gesture, indexTip, dims, landmarks) => {
    setHandDetected(!!landmarks || !!indexTip);
    setCurrentGesture(gesture);

    const isAction = gesture === GESTURES.PINCH || gesture === GESTURES.PAN || gesture === GESTURES.DRAW;

    if (isAction) {
      if (!lastGestureRef.current) {
        lastGestureRef.current = true;
        const s = stateRef.current;
        if (s?.phase === "playing") {
          triggerFlap();
        } else {
          startGame();
        }
      }
    } else {
      // Clear action state immediately so next pinch/tap triggers a new flap
      lastGestureRef.current = false;
    }
  }, [triggerFlap]);

  useHandTracking({
    videoRef,
    overlayCanvasRef: handOverlayRef,
    onGesture: handleGesture,
  });

  /* ── Start / Restart ── */
  function startGame() {
    resumeAudio();
    sessionRecordedRef.current = false;
    setLastProgressionResult(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scale = resizeCanvas() || stateRef.current?.scale || 1;
    stateRef.current = createState(scale);
    lastPipeRef.current = performance.now() + 1200; // delay first pipe
    lastTimeRef.current = 0;
    setUiState("playing");
    stateRef.current.phase = "playing";
  }

  function restartGame() {
    startGame();
  }

  /* ── Setup effects ── */
  useEffect(() => {
    const scale = resizeCanvas();
    stateRef.current = createState(scale);

    // Input handlers
    const onKey = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        triggerFlap();
      }
    };
    const onClick = () => triggerFlap();
    window.addEventListener("keydown", onKey);
    canvasRef.current?.addEventListener("click", onClick);
    canvasRef.current?.addEventListener("touchstart", onClick, { passive: true });

    // Resize
    const onResize = () => resizeCanvas();
    window.addEventListener("resize", onResize);

    // Start loop
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      canvasRef.current?.removeEventListener("click", onClick);
      canvasRef.current?.removeEventListener("touchstart", onClick);
    };
  }, []);

  const highScore = getHighScore();
  const isFlapping = currentGesture === GESTURES.PINCH || currentGesture === GESTURES.PAN;

  return (
    <div className="w-full min-h-screen bg-neo-dots text-black flex flex-col items-center pt-4 pb-12 px-2 sm:px-4 select-none relative font-sans">
      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 neo-btn-white px-3 py-2 text-xs font-mono font-black uppercase z-50 flex items-center gap-1.5"
        title="Back to Home"
      >
        <span>←</span>
        <span>HOME</span>
      </button>

      {/* Gesture hints overlay */}
      <div className="fixed bottom-[130px] right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {[
          { emoji: '✋', label: 'Ready', active: !isFlapping && currentGesture !== GESTURES.NONE },
          { emoji: '🤏', label: 'Flap', active: isFlapping },
        ].map((h) => (
          <div
            key={h.label}
            className={`
              flex items-center gap-2 px-3 py-1.5 text-xs font-mono font-black uppercase
              border-2 border-black transition-all duration-150 shadow-neo-sm
              ${h.active 
                ? 'bg-neo-yellow text-black scale-105 translate-x-[-2px]' 
                : 'bg-white text-zinc-700'}
            `}
          >
            <span className="text-sm">{h.emoji}</span>
            <span>{h.label}</span>
          </div>
        ))}
      </div>

      {/* Hidden webcam element for MediaPipe tracking */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position: 'fixed',
          opacity: 0,
          pointerEvents: 'none',
          width: 1,
          height: 1,
          zIndex: -10,
        }}
      />

      {/* Pip Anime Camera */}
      <div
        style={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          width: 130,
          height: 98,
          border: '3px solid #000000',
          boxShadow: '4px 4px 0px 0px #000000',
          zIndex: 50,
          background: '#000',
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <AnimeCam videoRef={videoRef} overlayCanvasRef={handOverlayRef} />
      </div>

      <div data-game-arena="true" className="relative w-full max-w-[480px] border-4 border-black shadow-neo-2xl bg-black">
        <canvas
          ref={canvasRef}
          className="block w-full cursor-pointer touch-none"
          style={{ imageRendering: "pixelated" }}
        />

        {/* Start overlay */}
        {uiState === "idle" && (
          <Overlay>
            <div className="neo-box-lg p-6 sm:p-8 max-w-xs sm:max-w-sm w-full mx-4 text-center bg-neo-cream flex flex-col items-center">
              <div className="w-14 h-14 bg-neo-yellow border-2 border-black shadow-neo-sm flex items-center justify-center text-3xl mb-3">
                🐦
              </div>
              <h1 className="font-display font-black text-3xl uppercase tracking-tight text-black mb-1">
                Flappy Wings
              </h1>
              <p className="font-mono text-xs font-bold text-zinc-700 mb-4 uppercase">
                SPACE · TAP · PINCH TO FLAP
              </p>
              {highScore > 0 && (
                <div className="neo-tag bg-neo-yellow mb-5">
                  ★ BEST SCORE: {highScore}
                </div>
              )}
              <button
                id="flappy-action-btn"
                onClick={startGame}
                className="neo-btn-primary w-full py-3 text-base uppercase"
              >
                ▶ START FLAPPING
              </button>
            </div>
          </Overlay>
        )}

        {/* Game Over overlay */}
        {uiState === "dead" && (
          <Overlay>
            <div className="neo-box-lg p-4 sm:p-7 max-w-xs sm:max-w-sm w-full mx-auto text-center bg-[#FFFDF5] flex flex-col items-center max-h-[88vh] overflow-y-auto my-auto overscroll-contain">
              <div className="w-11 h-11 sm:w-14 sm:h-14 bg-neo-red text-white border-2 border-black shadow-neo-sm flex items-center justify-center text-2xl sm:text-3xl mb-1.5 sm:mb-3 shrink-0">
                💥
              </div>
              <h2 className="font-display font-black text-xl sm:text-2xl uppercase tracking-tight text-neo-red mb-1 shrink-0">
                GAME OVER
              </h2>
              
              <div className="my-2 sm:my-3 p-2.5 sm:p-4 bg-neo-yellow border-2 border-black shadow-neo-sm w-full shrink-0">
                <div className="font-mono text-[10px] font-black uppercase text-black">SCORE</div>
                <div className="font-display font-black text-4xl sm:text-5xl text-black">
                  {stateRef.current?.score ?? 0}
                </div>
                <div className="font-mono text-[11px] sm:text-xs font-bold text-zinc-800 mt-0.5">
                  BEST: {getHighScore()}
                </div>
              </div>

              <div className="w-full shrink-0">
                <PostGameProgression result={lastProgressionResult} />
              </div>

              {/* Game Over Ad Space with safe buffer before CTA buttons */}
              <div className="w-full my-2 flex justify-center shrink-0">
                <AdSlot placement="game-over" format="banner" className="max-w-[280px] sm:max-w-[340px] max-h-[55px] sm:max-h-[90px]" />
              </div>

              <div className="flex flex-col gap-2 w-full mt-2 shrink-0 pb-1">
                <button
                  id="flappy-action-btn"
                  onClick={restartGame}
                  className="neo-btn-primary w-full py-2.5 sm:py-3 text-sm sm:text-base uppercase"
                >
                  ↺ PLAY AGAIN
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="w-full py-2 sm:py-2.5 bg-white hover:bg-zinc-100 text-black border-2 sm:border-3 border-black font-mono font-black text-xs uppercase shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>←</span>
                  <span>BACK TO HOME</span>
                </button>
              </div>
            </div>
          </Overlay>
        )}
      </div>

      <div className="mt-4 neo-tag bg-white font-mono text-xs text-black">
        TIP: PINCH FINGERS OR HIT SPACE TO FLAP
      </div>

      {/* ── Scrollable Verified Game Manual & Technical Guide ── */}
      <GameManual
        gameId="flappy-bird"
        title="Flappy Wings"
        subtitle="Physics-Based Airborne Obstacle Navigation with Pinch Gestures"
        badge="ARCADE ENDLESS"
        badgeBg="bg-neo-yellow"
        overview="Flappy Wings challenges players to guide a persistent avian hero through an endless corridor of subterranean pipe obstacles. Powered by Newtonian gravity (0.32 px/f² constant downward acceleration) and instantaneous flap impulses (-8.0 px/f vertical velocity), every wing stroke must be calculated with precision. Flap upward using a rapid thumb-to-index pinch or closed fist gesture tracked live by your webcam, or rely on tactile mouse clicks, screen taps, or keyboard spacebar inputs."
        controls={[
          {
            emoji: '🤏',
            action: 'Flap Wings (Upward Lift)',
            type: 'Vertical Propulsion',
            gesture: '🤏 PINCH (Thumb & Index tap) or ✊ Closed Fist',
            alternative: 'Spacebar, ArrowUp (↑), or Screen Tap / Click',
            detail: 'Applies an immediate vertical upward impulse (FLAP_FORCE: -8.0) to counteract downward gravity.',
          },
          {
            emoji: '▶️',
            action: 'Launch Flight Session',
            type: 'Game State',
            gesture: 'Open Hand to Pinch',
            alternative: 'Click "Start Flapping" or press Spacebar',
            detail: 'Transitions bird from hovering start state into active obstacle corridor.',
          },
        ]}
        scoring={[
          { item: 'Pipe Obstacle Traversal', points: '+1 Point per cleared pipe pair' },
          { item: 'Personal Best Record', points: 'Automatically saved and synced to cloud player profile' },
        ]}
        rules={[
          'Contact with the upper or lower pipe structures causes an instant fatal collision.',
          'Touching the moving ground terrain boundary (height: 72px) immediately ends the flight run.',
          'Downward gravity accelerates continuously up to terminal velocity (10 px/f cap).',
        ]}
        visionAI={{
          landmarks: 'Landmark 4 (Thumb Tip) and Landmark 8 (Index Tip) for Euclidean pinch distance; all 5 fingertips relative to palm base for fist detection',
          distance: '1.5 – 3 feet (45 – 90 cm) centered in front of camera',
          lighting: 'Balanced frontal illumination with clean background contrast',
          notes: 'Pinch triggers on rapid close/release cycles. Keep your hand steady and upright in front of the lens.',
        }}
        troubleshooting={[
          {
            q: 'Why does the bird immediately fall to the ground when starting?',
            a: 'Gravity is active the moment gameplay begins. Trigger your first pinch or press the Spacebar immediately after clicking start.',
          },
          {
            q: 'Why are my pinches not registering?',
            a: 'Watch the live gesture indicator badge in the lower right. If it stays white, bring your hand closer to the camera lens or increase room lighting.',
          },
          {
            q: 'Can I play with my mouse or touchpad?',
            a: 'Yes. Simply click or tap anywhere on the game canvas to flap.',
          },
        ]}
      />
    </div>
  );
}

function Overlay({ children }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto z-40">
      {children}
    </div>
  );
}
