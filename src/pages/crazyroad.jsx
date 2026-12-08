import { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useHandTracking } from '../hooks/useHandTracking';
import { GESTURES } from '../utils/gestureDetector';
import {
  startCarEngineSound,
  updateCarEnginePitch,
  stopCarEngineSound,
  playDashSound,
  playCrashSound,
  resumeAudio
} from '../utils/soundEffects';
import { usePlayer } from '../hooks/usePlayer';
import { useTrackSoloGame } from '../hooks/useTrackSoloGame';
import { useMultiplayer } from '../context/MultiplayerContext';
import GameModeModal from '../components/multiplayer/GameModeModal';
import MultiplayerLobbyModal from '../components/multiplayer/MultiplayerLobbyModal';
import MultiplayerResultModal from '../components/multiplayer/MultiplayerResultModal';
import MultiplayerVSHUD from '../components/multiplayer/MultiplayerVSHUD';
import { createPRNG } from '../utils/prng';
import PostGameProgression from '../components/PostGameProgression';
import AdSlot from '../components/ads/AdSlot';
import AnimeCam from '../components/AnimeCam';
import GameManual from '../components/GameManual';

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS & GAME CONFIG
// ═══════════════════════════════════════════════════════════════════════════════

const LANE_COUNT = 3;
const BASE_SPEED = 8;
const BOOST_SPEED = 16;
const BOOST_DURATION = 3500;
const HIGH_SCORE_KEY = 'traffic_rider_high_score';

// ═══════════════════════════════════════════════════════════════════════════════
// INPUT MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

function createInputManager() {
  const sources = [];
  const state = { lane: 1, boost: false };

  return {
    addSource(src) { sources.push(src); },
    update() {
      for (const src of sources) {
        const s = src.read();
        if (s.lane !== undefined) state.lane = s.lane;
        if (s.boost) state.boost = true;
      }
    },
    getState() {
      const res = { ...state };
      state.boost = false;
      return res;
    },
  };
}

function createKeyboardSource() {
  let lane = 1;
  let boost = false;

  const onDown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === '1') lane = 0;
    if (e.key === 'ArrowUp' || e.key === '2') lane = 1;
    if (e.key === 'ArrowRight' || e.key === '3') lane = 2;
    if (e.key === 'b' || e.key === 'B' || e.key === ' ') boost = true;
  };

  window.addEventListener('keydown', onDown);
  return {
    read() {
      const b = boost;
      boost = false;
      return { lane, boost: b };
    },
    destroy() { window.removeEventListener('keydown', onDown); },
  };
}

function createHandTrackingSource(handStateRef) {
  return {
    read() {
      const h = handStateRef.current;
      if (!h || !h.detected) return {};

      let lane;
      if (h.gesture === GESTURES.DRAW) lane = 0;      // ☝️ First lane
      else if (h.gesture === GESTURES.STOP) lane = 1;  // ✋ Second lane
      else if (h.gesture === GESTURES.ROCK) lane = 2;  // 🤟 Third lane

      return {
        lane,
        boost: h.gesture === GESTURES.PAN, // ✊ Fist: Boost
      };
    }
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE FACTORY
// ═══════════════════════════════════════════════════════════════════════════════

function createGameState() {
  const savedHigh = parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);
  return {
    player: {
      lane: 1,
      targetX: 0,
      x: 0,
      y: 0,
      width: 48,
      height: 92,
      lives: 3,
    },
    traffic: [],
    coins: [],
    speed: BASE_SPEED,
    score: 0,
    highScore: savedHigh,
    boostActive: false,
    boostTimer: 0,
    boostCharge: 100,
    roadOffset: 0,
    over: false,
    running: false,
    tick: 0,
  };
}

function spawnTrafficVehicle(canvasWidth, prng = null) {
  const scale = canvasWidth / 460;
  const roadMargin = 50 * scale;
  const playableWidth = canvasWidth - roadMargin * 2;
  const laneWidth = playableWidth / LANE_COUNT;
  const rand = prng ? prng.random : Math.random;
  const lane = Math.floor(rand() * LANE_COUNT);
  const types = ['sports_orange', 'taxi'];
  const type = types[Math.floor(rand() * types.length)];

  return {
    lane,
    x: roadMargin + lane * laneWidth + laneWidth / 2,
    y: -120 * scale,
    width: 48 * scale,
    height: 92 * scale,
    speed: (2 + rand() * 2.5) * scale,
    type,
  };
}

function spawnCoin(canvasWidth, prng = null) {
  const scale = canvasWidth / 460;
  const roadMargin = 50 * scale;
  const playableWidth = canvasWidth - roadMargin * 2;
  const laneWidth = playableWidth / LANE_COUNT;
  const rand = prng ? prng.random : Math.random;
  const lane = Math.floor(rand() * LANE_COUNT);

  return {
    x: roadMargin + lane * laneWidth + laneWidth / 2,
    y: -40 * scale,
    radius: 12 * scale,
    collected: false,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROCEDURAL CANVAS RENDERERS (CAR & ENVIRONMENT GRAPHICS)
// ═══════════════════════════════════════════════════════════════════════════════

function drawSportsCar(ctx, x, y, width, height, mainColor, accentColor, showHeadlights) {
  ctx.save();
  ctx.translate(x, y);

  // Rear Headlight Glow / Tail Beam
  if (showHeadlights) {
    const beamGrad = ctx.createLinearGradient(0, height / 2, 0, height / 2 + 70);
    beamGrad.addColorStop(0, 'rgba(255, 200, 100, 0.4)');
    beamGrad.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = beamGrad;

    ctx.beginPath();
    ctx.moveTo(-width * 0.35, height / 2);
    ctx.lineTo(-width * 0.6, height / 2 + 70);
    ctx.lineTo(-width * 0.1, height / 2 + 70);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width * 0.35, height / 2);
    ctx.lineTo(width * 0.1, height / 2 + 70);
    ctx.lineTo(width * 0.6, height / 2 + 70);
    ctx.closePath();
    ctx.fill();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(-width / 2 - 2, -height / 2 + 4, width + 4, height, 18);
  ctx.fill();

  // Side Mirrors
  ctx.fillStyle = mainColor;
  ctx.fillRect(-width / 2 - 5, -height * 0.1, 6, 10);
  ctx.fillRect(width / 2 - 1, -height * 0.1, 6, 10);

  // Main Chassis
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, 16);
  ctx.fill();

  // Dual Racing Stripes
  ctx.fillStyle = accentColor;
  ctx.fillRect(-6, -height / 2, 4, height);
  ctx.fillRect(2, -height / 2, 4, height);

  // Windshield & Cabin Top
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-width * 0.38, -height * 0.28, width * 0.76, height * 0.52, 10);
  ctx.fill();

  // Roof Surface
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.roundRect(-width * 0.3, -height * 0.1, width * 0.6, height * 0.26, 6);
  ctx.fill();
  ctx.fillStyle = accentColor;
  ctx.fillRect(-6, -height * 0.1, 4, height * 0.26);
  ctx.fillRect(2, -height * 0.1, 4, height * 0.26);

  // Front Headlights
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.ellipse(-width * 0.35, -height / 2 + 5, 5, 3, 0.2, 0, Math.PI * 2);
  ctx.ellipse(width * 0.35, -height / 2 + 5, 5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Tail Lights
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-width * 0.38, height / 2 - 4, 10, 4);
  ctx.fillRect(width * 0.38 - 10, height / 2 - 4, 10, 4);

  ctx.restore();
}

function drawTaxi(ctx, x, y, width, height) {
  ctx.save();
  ctx.translate(x, y);

  // Tail Beams
  const beamGrad = ctx.createLinearGradient(0, height / 2, 0, height / 2 + 65);
  beamGrad.addColorStop(0, 'rgba(255, 230, 150, 0.35)');
  beamGrad.addColorStop(1, 'rgba(255, 230, 150, 0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(-width * 0.4, height / 2, width * 0.8, 65);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(-width / 2 - 2, -height / 2 + 4, width + 4, height, 14);
  ctx.fill();

  // Body
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, 12);
  ctx.fill();

  // Hood Text & Checker
  ctx.fillStyle = '#172554';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CRAZY', 0, -height * 0.32);

  // Checker Pattern Rear
  ctx.fillStyle = '#000';
  for (let i = -12; i <= 8; i += 8) {
    ctx.fillRect(i, height * 0.38, 4, 4);
    ctx.fillRect(i + 4, height * 0.42, 4, 4);
  }

  // Cabin & Roof
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-width * 0.38, -height * 0.22, width * 0.76, height * 0.48, 8);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.roundRect(-width * 0.3, -height * 0.08, width * 0.6, height * 0.22, 4);
  ctx.fill();

  ctx.restore();
}

function drawRoadsideTrees(ctx, width, height, roadOffset) {
  const scale = width / 460;
  const treeSpacing = 70 * scale;
  const bushR1 = 14 * scale;
  const bushR2 = 10 * scale;
  const leftX = 22 * scale;
  const rightX = width - 22 * scale;

  for (let y = -treeSpacing + (roadOffset % treeSpacing); y < height + treeSpacing; y += treeSpacing) {
    // Left Grass Bushes
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(leftX, y, bushR1, 0, Math.PI * 2);
    ctx.arc(leftX - 8 * scale, y + 8 * scale, bushR2, 0, Math.PI * 2);
    ctx.fill();

    // Right Grass Bushes
    ctx.beginPath();
    ctx.arc(rightX, y + 35 * scale, bushR1, 0, Math.PI * 2);
    ctx.arc(rightX + 8 * scale, y + 43 * scale, bushR2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function TrafficRiderGame() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isModeParam = searchParams.get('mode') === 'multiplayer';

  const {
    matchState,
    seed,
    sendScore,
    submitFinalScore,
    matchResult,
    opponent,
    opponentScore,
    opponentExtra,
    leaveRoom,
    resetState: resetMultiplayerState,
  } = useMultiplayer();

  const [isMultiplayer, setIsMultiplayer] = useState(isModeParam);
  const [showModeModal, setShowModeModal] = useState(!isModeParam);
  const [showLobbyModal, setShowLobbyModal] = useState(isModeParam);
  const [mpTimeLeft, setMpTimeLeft] = useState(60);

  const prngRef = useRef(null);
  const mpTimerRef = useRef(null);
  const isMultiplayerRef = useRef(isMultiplayer);
  useEffect(() => { isMultiplayerRef.current = isMultiplayer; }, [isMultiplayer]);

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const handOverlayRef = useRef(null);
  const gsRef = useRef(createGameState());
  const inputRef = useRef(null);
  const rafRef = useRef(null);
  const handStateRef = useRef({ detected: false, gesture: GESTURES.NONE });

  const [activeGesture, setActiveGesture] = useState(GESTURES.NONE);
  const [isPlaying, setIsPlaying] = useState(false);
  const isPlayingRef = useRef(isPlaying);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  // Track active solo gameplay in presence engine (blocks incoming match invites while racing)
  useTrackSoloGame('Crazy Road', !isMultiplayer && isPlaying);

  const { recordGameResult, allGameStats } = usePlayer();
  const [highScore, setHighScore] = useState(() => {
    const remote = allGameStats?.['hill-climb']?.bestScore || 0;
    const local = parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);
    return Math.max(remote, local);
  });
  const [lastProgressionResult, setLastProgressionResult] = useState(null);
  const sessionRecordedRef = useRef(false);

  // Automatically open lobby & hide mode selection whenever invited or in multiplayer
  useEffect(() => {
    const isMp = isModeParam || (matchState && matchState !== 'IDLE');
    if (isMp) {
      setIsMultiplayer(true);
      setShowModeModal(false);
      if (matchState !== 'PLAYING' && matchState !== 'FINISHED') {
        setShowLobbyModal(true);
      }
    }
  }, [isModeParam, matchState]);

  // If match finishes, stop the car & game loop immediately
  useEffect(() => {
    if (isMultiplayer && (matchState === 'FINISHED' || matchResult)) {
      const gs = gsRef.current;
      gs.running = false;
      gs.over = true;
      setIsPlaying(false);
      stopCarEngineSound();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (mpTimerRef.current) clearInterval(mpTimerRef.current);
    }
  }, [isMultiplayer, matchState, matchResult]);

  // Stable ref so tick loop and timers can call endGame without stale closures
  const endGameRef = useRef(null);

  // Sync high score from Firestore allGameStats across all devices/origins
  useEffect(() => {
    const firestoreBest = allGameStats?.['hill-climb']?.bestScore || 0;
    if (firestoreBest > 0) {
      setHighScore((prev) => {
        const higher = Math.max(prev, firestoreBest);
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(higher));
        } catch {}
        if (gsRef.current) gsRef.current.highScore = higher;
        return higher;
      });
    }
  }, [allGameStats]);

  // HUD DOM Refs
  const scoreRef = useRef(null);
  const highScoreRef = useRef(null);
  const boostPercentRef = useRef(null);
  const needleRef = useRef(null);
  const overlayRef = useRef(null);
  const olTitleRef = useRef(null);
  const olSubRef = useRef(null);

  useHandTracking({
    videoRef,
    overlayCanvasRef: handOverlayRef,
    onGesture: (gesture, tip, dims, landmarks) => {
      const s = handStateRef.current;
      s.detected = tip !== null;
      s.gesture = gesture;
    }
  });

  const updateHUD = useCallback(() => {
    const gs = gsRef.current;
    if (scoreRef.current) scoreRef.current.textContent = Math.floor(gs.score);
    if (highScoreRef.current) highScoreRef.current.textContent = gs.highScore;

    const charge = Math.floor(gs.boostCharge);
    if (boostPercentRef.current) boostPercentRef.current.textContent = `${charge}%`;

    // Rotate speedometer needle (-90deg to 90deg)
    if (needleRef.current) {
      const deg = -90 + (charge / 100) * 180;
      needleRef.current.style.transform = `rotate(${deg}deg)`;
    }
  }, []);

  const saveHighScore = useCallback((score) => {
    const currentHigh = parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);
    if (score > currentHigh) {
      localStorage.setItem(HIGH_SCORE_KEY, Math.floor(score).toString());
      setHighScore(Math.floor(score));
      return true;
    }
    return false;
  }, []);

  const endGame = useCallback((reason = 'crash') => {
    setIsPlaying(false);
    playCrashSound();
    stopCarEngineSound();
    const gs = gsRef.current;
    gs.over = true;
    gs.running = false;
    if (mpTimerRef.current) clearInterval(mpTimerRef.current);

    const isNewHigh = saveHighScore(gs.score);
    const finalScore = Math.floor(gs.score);

    if (isMultiplayerRef.current) {
      submitFinalScore(finalScore, reason);
      return;
    }

    if (olTitleRef.current) olTitleRef.current.textContent = '💥 CRASH!';
    if (olSubRef.current) olSubRef.current.textContent = `${isNewHigh ? 'New High Score:' : 'Final Score:'} ${finalScore}`;
    if (overlayRef.current) overlayRef.current.style.display = 'flex';

    if (!sessionRecordedRef.current) {
      sessionRecordedRef.current = true;
      recordGameResult({
        gameId: 'hill-climb',
        score: finalScore,
        sessionId: `cr_${Date.now()}_${Math.random()}`,
      }).then((res) => {
        if (res) setLastProgressionResult(res);
      });
    }
  }, [saveHighScore, recordGameResult, submitFinalScore]);

  useEffect(() => {
    endGameRef.current = endGame;
  }, [endGame]);

  // ═══════════════════════════════════════════════════════════════════════════════
  // GAME LOOP
  // ═══════════════════════════════════════════════════════════════════════════════

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const gs = gsRef.current;

    if (!gs.running) return;

    inputRef.current.update();
    const input = inputRef.current.getState();

    const scale = canvas.width / 460;
    const roadMargin = 50 * scale;
    const playableWidth = canvas.width - roadMargin * 2;
    const laneWidth = playableWidth / LANE_COUNT;

    // 1. Steering
    gs.player.lane = Math.max(0, Math.min(LANE_COUNT - 1, input.lane));
    gs.player.targetX = roadMargin + gs.player.lane * laneWidth + laneWidth / 2;
    gs.player.x += (gs.player.targetX - gs.player.x) * 0.22;
    gs.player.y = canvas.height - 110 * scale;
    gs.player.width = 48 * scale;
    gs.player.height = 92 * scale;

    // 2. Boost Mechanics
    if (input.boost && gs.boostCharge >= 100 && !gs.boostActive) {
      playDashSound();
      gs.boostActive = true;
      gs.boostTimer = Date.now();
    }

    if (gs.boostActive) {
      gs.speed = BOOST_SPEED * scale;
      gs.boostCharge = Math.max(0, 100 - ((Date.now() - gs.boostTimer) / BOOST_DURATION) * 100);
      if (Date.now() - gs.boostTimer >= BOOST_DURATION) {
        gs.boostActive = false;
      }
    } else {
      gs.speed = BASE_SPEED * scale;
      if (gs.boostCharge < 100) gs.boostCharge = Math.min(100, gs.boostCharge + 0.12);
    }

    // Engine Pitch update
    updateCarEnginePitch(gs.speed / (BASE_SPEED * scale));

    // 3. Score & Progress
    gs.roadOffset = (gs.roadOffset + gs.speed) % (60 * scale);
    gs.score += (gs.speed / scale) * 0.05;

    // Stream score & position to opponent in real time
    if (isMultiplayerRef.current && gs.tick % 10 === 0) {
      sendScore(Math.floor(gs.score), {
        lane: gs.player.lane,
        boost: gs.boostActive,
      });
    }

    // 4. Spawners (Synchronized in multiplayer via PRNG seed)
    if (gs.tick % 45 === 0) {
      gs.traffic.push(spawnTrafficVehicle(canvas.width, prngRef.current));
    }
    if (gs.tick % 80 === 0) {
      gs.coins.push(spawnCoin(canvas.width, prngRef.current));
    }

    // 5. Traffic Updates
    for (let i = gs.traffic.length - 1; i >= 0; i--) {
      const v = gs.traffic[i];
      v.y += gs.speed - v.speed;

      // Collision Check
      const p = gs.player;
      const hit = Math.abs(p.x - v.x) < (p.width + v.width) / 2 - 6 * scale &&
                  Math.abs(p.y - v.y) < (p.height + v.height) / 2 - 8 * scale;

      if (hit && !gs.boostActive) {
        endGame('crash');
        return;
      }

      if (v.y > canvas.height + 150 * scale) gs.traffic.splice(i, 1);
    }

    // 6. Coin Updates
    for (let i = gs.coins.length - 1; i >= 0; i--) {
      const c = gs.coins[i];
      c.y += gs.speed;

      if (!c.collected && Math.hypot(gs.player.x - c.x, gs.player.y - c.y) < 32 * scale) {
        c.collected = true;
        gs.score += 25;
        gs.coins.splice(i, 1);
      } else if (c.y > canvas.height + 50 * scale) {
        gs.coins.splice(i, 1);
      }
    }

    // ═══════════════════════════════════════════════════════════════════════════════
    // RENDER SCENE
    // ═══════════════════════════════════════════════════════════════════════════════

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Green Grass Sides
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Road Base Asphalt
    ctx.fillStyle = '#262626';
    ctx.fillRect(roadMargin, 0, playableWidth, canvas.height);

    // Double Solid Yellow Outer Lines
    ctx.fillStyle = '#eab308';
    ctx.fillRect(roadMargin - 12 * scale, 0, 4 * scale, canvas.height);
    ctx.fillRect(roadMargin - 4 * scale, 0, 4 * scale, canvas.height);
    ctx.fillRect(canvas.width - roadMargin, 0, 4 * scale, canvas.height);
    ctx.fillRect(canvas.width - roadMargin + 8 * scale, 0, 4 * scale, canvas.height);

    // White Dashed Lane Dividers
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(3, 6 * scale);
    ctx.lineCap = 'butt';
    ctx.setLineDash([35 * scale, 35 * scale]);
    ctx.lineDashOffset = -gs.roadOffset;

    for (let l = 1; l < LANE_COUNT; l++) {
      const lx = roadMargin + l * laneWidth;
      ctx.beginPath();
      ctx.moveTo(lx, -60 * scale);
      ctx.lineTo(lx, canvas.height + 60 * scale);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Trees/Bushes
    drawRoadsideTrees(ctx, canvas.width, canvas.height, gs.roadOffset);

    // Coins
    for (const c of gs.coins) {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Traffic Cars
    for (const v of gs.traffic) {
      if (v.type === 'taxi') {
        drawTaxi(ctx, v.x, v.y, v.width, v.height);
      } else {
        drawSportsCar(ctx, v.x, v.y, v.width, v.height, '#f97316', '#ffffff', true);
      }
    }

    // Opponent Ghost Car (Multiplayer 1v1 Live)
    if (isMultiplayerRef.current && opponent) {
      const oppLane = opponentExtra?.lane ?? 1;
      const oppTargetX = roadMargin + oppLane * laneWidth + laneWidth / 2;
      if (gs.oppGhostX === undefined) gs.oppGhostX = oppTargetX;
      gs.oppGhostX += (oppTargetX - gs.oppGhostX) * 0.22;

      // Relative Y position based on score difference:
      // Positive score difference (opponent leading) pushes them ahead on screen
      const scoreDiff = (opponentScore || 0) - gs.score;
      const clampedOffset = Math.max(-100 * scale, Math.min(80 * scale, -scoreDiff * 0.6 * scale));
      const oppY = gs.player.y + clampedOffset;

      ctx.save();
      ctx.globalAlpha = 0.65;
      if (opponentExtra?.boost) {
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 18;
      }
      drawSportsCar(ctx, gs.oppGhostX, oppY, gs.player.width, gs.player.height, '#2563eb', '#ffffff', false);

      // Label above ghost car
      const oppName = (opponent?.username || 'RIVAL').slice(0, 10).toUpperCase();
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(gs.oppGhostX - 28 * scale, oppY - gs.player.height / 2 - 16 * scale, 56 * scale, 13 * scale);
      ctx.fillStyle = '#93c5fd';
      ctx.font = `bold ${Math.max(8, Math.round(9 * scale))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`⚔️ ${oppName}`, gs.oppGhostX, oppY - gs.player.height / 2 - 6 * scale);
      ctx.restore();
    }

    // Player Car (Red Sports Car)
    ctx.save();
    if (gs.boostActive) {
      ctx.globalAlpha = 0.85;
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 20;
    }
    drawSportsCar(ctx, gs.player.x, gs.player.y, gs.player.width, gs.player.height, '#dc2626', '#ffffff', true);
    ctx.restore();

    gs.tick++;
    updateHUD();
    rafRef.current = requestAnimationFrame(gameLoop);
  }, [endGame, updateHUD, sendScore, opponent, opponentScore, opponentExtra]);

  const startGame = useCallback(() => {
    resumeAudio();
    startCarEngineSound();
    sessionRecordedRef.current = false;
    setLastProgressionResult(null);
    gsRef.current = createGameState();
    gsRef.current.running = true;
    setIsPlaying(true);
    if (overlayRef.current) overlayRef.current.style.display = 'none';
    rafRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop]);

  // Synchronize multiplayer game start and 60-second timer
  useEffect(() => {
    if (isMultiplayer && matchState === 'PLAYING' && !isPlayingRef.current) {
      setShowLobbyModal(false);
      if (seed) {
        prngRef.current = createPRNG(seed);
      }
      setMpTimeLeft(60);
      startGame();

      if (mpTimerRef.current) clearInterval(mpTimerRef.current);
      mpTimerRef.current = setInterval(() => {
        setMpTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(mpTimerRef.current);
            endGameRef.current?.('time_up');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (mpTimerRef.current) clearInterval(mpTimerRef.current);
    };
  }, [isMultiplayer, matchState, seed, startGame]);

  // Responsive canvas sizing
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const isMobile = window.innerWidth < 640;
    const ASPECT = 460 / 640; // width / height
    const padX = isMobile ? 16 : 48;
    const maxW = Math.min(window.innerWidth - padX, 560);
    const maxH = Math.min(Math.round(window.innerHeight * 0.72), 700);

    let w, h;
    if (maxW / maxH > ASPECT) {
      // Height-limited
      h = Math.max(420, maxH);
      w = h * ASPECT;
    } else {
      // Width-limited
      w = maxW;
      h = w / ASPECT;
    }

    canvas.width = Math.round(w);
    canvas.height = Math.round(h);
    container.style.width = `${Math.round(w)}px`;
    container.style.height = `${Math.round(h)}px`;
  }, []);

  useEffect(() => {
    resizeCanvas();

    const manager = createInputManager();
    const kb = createKeyboardSource();
    const hand = createHandTrackingSource(handStateRef);
    manager.addSource(kb);
    manager.addSource(hand);
    inputRef.current = manager;

    const gestureSync = setInterval(() => {
      setActiveGesture(handStateRef.current.gesture);
    }, 100);

    window.addEventListener('resize', resizeCanvas);

    return () => {
      stopCarEngineSound();
      kb.destroy();
      clearInterval(gestureSync);
      window.removeEventListener('resize', resizeCanvas);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [resizeCanvas]);

  return (
    <div className="w-full min-h-screen bg-neo-dots text-black flex flex-col items-center pt-4 pb-12 px-2 sm:px-4 select-none font-sans relative">
      {/* Back button */}
      <button
        onClick={() => {
          if (isMultiplayer) {
            leaveRoom();
            resetMultiplayerState();
          }
          stopCarEngineSound();
          navigate('/');
        }}
        className="absolute top-4 left-4 sm:top-6 sm:left-6 neo-btn-white px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-mono font-black uppercase z-50 flex items-center gap-1.5 pointer-events-auto"
        title="Back to Home"
      >
        <span>←</span> HOME
      </button>

      <div ref={containerRef} data-game-arena="true" className="relative border-4 border-black shadow-neo-2xl bg-black overflow-hidden flex items-center justify-center">
        
        {/* Multiplayer 1v1 VS HUD */}
        {isMultiplayer && isPlaying && (
          <MultiplayerVSHUD timeLeft={mpTimeLeft} showLives={false} />
        )}

        {/* Top-Left Score Overlay (Solo Mode) */}
        {!isMultiplayer && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 bg-neo-yellow border-3 border-black shadow-neo px-2.5 py-1 sm:px-3 sm:py-1.5 flex flex-col items-start">
            <div className="font-display font-black text-base sm:text-lg text-black leading-tight">
              SCORE: <span ref={scoreRef}>0</span>
            </div>
            <div className="font-mono text-[9px] sm:text-[10px] font-bold text-zinc-800 uppercase">
              HIGH: <span ref={highScoreRef}>{highScore}</span>
            </div>
          </div>
        )}

        {/* Bottom-Right Speedometer / Boost Dial */}
        <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 w-24 sm:w-28 bg-[#FFFDF5] border-3 border-black shadow-neo p-1.5 sm:p-2 flex flex-col items-center">
          <div className="relative w-16 sm:w-20 h-9 sm:h-11 border-t-4 border-l-4 border-r-4 border-black rounded-t-full bg-neo-lime/30 mt-1 flex justify-center">
            {/* Needle */}
            <div
              ref={needleRef}
              className="absolute bottom-0 w-1 h-7 sm:h-9 bg-neo-red border-l border-r border-black origin-bottom"
              style={{ transform: 'rotate(-90deg)', transition: 'transform 0.1s linear' }}
            />
          </div>
          <div ref={boostPercentRef} className="font-display font-black text-xs text-black mt-0.5 sm:mt-1">100%</div>
          <div className="font-mono text-[7px] sm:text-[8px] font-black uppercase text-zinc-600">BOOST CHARGE</div>
        </div>

        {/* Camera Tracking Feeds */}
        <video ref={videoRef} autoPlay playsInline muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', opacity: 0.04, pointerEvents: 'none' }} />
        <canvas ref={handOverlayRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: 'scaleX(-1)', pointerEvents: 'none' }} />
        
        {/* Main Canvas */}
        <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />

        {/* Start / Game Over Overlay */}
        <div ref={overlayRef} className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center z-20 p-2 sm:p-4 overflow-y-auto">
          <div className="neo-box-lg bg-[#FFFDF5] p-4 sm:p-7 text-center max-w-xs sm:max-w-sm w-full flex flex-col items-center max-h-[88vh] overflow-y-auto my-auto overscroll-contain">
            <h1 ref={olTitleRef} className="font-display font-black text-2xl sm:text-3xl text-black uppercase tracking-tight mb-1 shrink-0">
              🏎️ CRAZY ROAD
            </h1>
            <p ref={olSubRef} className="font-mono text-xs font-bold text-zinc-700 my-1.5 sm:my-3 shrink-0">
              DODGE TRAFFIC & BOOST TO WIN!
            </p>
            <div className="w-full shrink-0">
              <PostGameProgression result={lastProgressionResult} />
            </div>

            {lastProgressionResult && (
              <div className="w-full my-2 flex justify-center shrink-0">
                <AdSlot placement="game-over" format="banner" className="max-w-[280px] sm:max-w-[340px] max-h-[55px] sm:max-h-[90px]" />
              </div>
            )}

            <div className="flex flex-col gap-2 w-full mt-2 shrink-0 pb-1">
              <button onClick={startGame} className="neo-btn-primary w-full py-2.5 sm:py-3 text-sm sm:text-base uppercase tracking-wider">
                {isMultiplayer ? "RACE AGAIN ➔" : "RACE NOW ➔"}
              </button>

              <button
                onClick={() => {
                  setIsMultiplayer(true);
                  setShowLobbyModal(true);
                }}
                className="w-full py-2 sm:py-2.5 bg-neo-pink hover:bg-rose-300 text-black border-2 sm:border-3 border-black font-mono font-black text-xs uppercase shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5"
              >
                <span>⚔️</span>
                <span>SWITCH TO MULTIPLAYER (1v1)</span>
              </button>

              <button
                onClick={() => {
                  if (isMultiplayer) {
                    leaveRoom();
                    resetMultiplayerState();
                  }
                  stopCarEngineSound();
                  navigate('/');
                }}
                className="w-full py-2 sm:py-2.5 bg-white hover:bg-zinc-100 text-black border-2 sm:border-3 border-black font-mono font-black text-xs uppercase shadow-neo-sm active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5"
              >
                <span>←</span>
                <span>BACK TO HOME</span>
              </button>
            </div>
          </div>
        </div>

        {/* Floating Gesture Indicators */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col gap-1 sm:gap-1.5 z-10 pointer-events-none">
          <div className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-mono font-bold uppercase border-2 border-black transition-all ${activeGesture === GESTURES.DRAW ? 'bg-neo-yellow text-black shadow-neo-sm scale-105' : 'bg-white/80 text-zinc-700'}`}>
            ☝️ Lane 1
          </div>
          <div className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-mono font-bold uppercase border-2 border-black transition-all ${activeGesture === GESTURES.STOP ? 'bg-neo-yellow text-black shadow-neo-sm scale-105' : 'bg-white/80 text-zinc-700'}`}>
            ✋ Lane 2
          </div>
          <div className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-mono font-bold uppercase border-2 border-black transition-all ${activeGesture === GESTURES.ROCK ? 'bg-neo-yellow text-black shadow-neo-sm scale-105' : 'bg-white/80 text-zinc-700'}`}>
            🤟 Lane 3
          </div>
          <div className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-mono font-bold uppercase border-2 border-black transition-all ${activeGesture === GESTURES.PAN ? 'bg-neo-pink text-black shadow-neo-sm scale-105' : 'bg-white/80 text-zinc-700'}`}>
            ✊ Boost
          </div>
        </div>

      </div>

      {/* Picture-in-Picture Anime Camera Feed */}
      <div className="fixed bottom-4 right-4 w-28 h-20 sm:w-32 sm:h-24 border-[3px] border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] z-40 overflow-hidden pointer-events-none">
        <AnimeCam videoRef={videoRef} />
      </div>

      {/* ── Mode Selection Modal (Single Player vs Multiplayer) ─────── */}
      <GameModeModal
        isOpen={showModeModal}
        onClose={() => setShowModeModal(false)}
        onSelectSinglePlayer={() => {
          setIsMultiplayer(false);
          setShowModeModal(false);
        }}
        onSelectMultiplayer={() => {
          setIsMultiplayer(true);
          setShowModeModal(false);
          setShowLobbyModal(true);
        }}
        gameTitle="Crazy Road"
      />

      {/* ── Multiplayer Lobby Modal (Random / Friends / Stakes) ─────── */}
      <MultiplayerLobbyModal
        isOpen={isMultiplayer && showLobbyModal}
        onClose={() => {
          setShowLobbyModal(false);
          setShowModeModal(true);
          setIsMultiplayer(false);
          setIsPlaying(false);
        }}
        gameId="hill-climb"
        gameTitle="Crazy Road"
      />

      {/* ── Multiplayer Result Modal ─────────────────────────────────── */}
      <MultiplayerResultModal
        isOpen={isMultiplayer && Boolean(matchResult)}
        onReturnToLobby={() => {
          resetMultiplayerState();
          setIsMultiplayer(false);
          setShowModeModal(true);
          setIsPlaying(false);
        }}
      />

      {/* ── Scrollable Verified Game Manual & Technical Guide ── */}
      <GameManual
        gameId="crazyroad"
        title="Crazy Road (Traffic Highway Racer)"
        subtitle="High-Speed 3-Lane Reflex Highway with Gesture Steering & Nitro Boost"
        badge="ARCADE RACING"
        badgeBg="bg-neo-lime"
        overview="Crazy Road puts you behind the wheel of a high-speed sports car on a bustling multi-lane highway. Using discrete hand gestures recognized via your webcam, you shift between three highway lanes to weave through oncoming traffic, collect golden score coins (+25 points each), and build nitro meter charge. Surviving continuous traffic increases your speed multiplier, while reckless driving or rear-ending civilian vehicles triggers an immediate collision."
        controls={[
          {
            emoji: '☝️',
            action: 'Shift to Lane 1 (Left)',
            type: 'Steering',
            gesture: '☝️ DRAW (Single Index Finger Raised)',
            alternative: 'Key 1 or Left Arrow (←)',
            detail: 'Smoothly steers your vehicle into the leftmost highway lane (Lane 0).',
          },
          {
            emoji: '✋',
            action: 'Shift to Lane 2 (Center)',
            type: 'Steering',
            gesture: '✋ STOP (Open Palm Facing Camera)',
            alternative: 'Key 2 or Up Arrow (↑)',
            detail: 'Positions your vehicle in the central cruising lane (Lane 1).',
          },
          {
            emoji: '🤟',
            action: 'Shift to Lane 3 (Right)',
            type: 'Steering',
            gesture: '🤟 ROCK (Rock / Horns Sign)',
            alternative: 'Key 3 or Right Arrow (→)',
            detail: 'Steers your vehicle into the rightmost overtaking lane (Lane 2).',
          },
          {
            emoji: '✊',
            action: 'Engage Nitro Boost',
            type: 'Turbo Propulsion',
            gesture: '✊ PAN / Closed Fist',
            alternative: 'Spacebar or B Key',
            detail: 'Activates high-velocity turbo speed (16 px/frame for 3,500ms) once boost charge reaches 100%.',
          },
        ]}
        scoring={[
          { item: 'Survival Travel Distance', points: 'Continuous (proportional to vehicle speed)' },
          { item: 'Golden Coin Pickups', points: '+25 Points each' },
          { item: 'Nitro Boost Travel', points: '2x Speed Progression Multiplier' },
          { item: '1v1 Multiplayer Match Win', points: '+200 Bonus XP & Victory Trophy' },
        ]}
        rules={[
          'Colliding with any civilian traffic vehicle triggers an immediate crash and ends your solo run.',
          'Nitro boost requires a full 100% boost charge meter before it can be engaged.',
          'In 1v1 Multiplayer, you race for 60 seconds against a live rival; the driver with the highest score or the survivor of an opponent crash wins.',
        ]}
        visionAI={{
          landmarks: '21 Hand Landmarks (analyzed for single finger extension, open palm spread, rock conformation, and closed fist)',
          distance: '1.5 – 3 feet (45 – 90 cm) centered with camera',
          lighting: 'Bright frontal lighting; avoid strong backlight from windows',
          notes: 'Keep hand upright in front of the lens. Gestures are debounced every 100ms for stable lane positioning without jitter.',
        }}
        troubleshooting={[
          {
            q: 'Why is the car not switching lanes when I show my hand?',
            a: 'Check the floating gesture indicator in the upper right. Ensure your hand is within the camera frame and cleanly matches ☝️ (Index), ✋ (Palm), or 🤟 (Rock).',
          },
          {
            q: 'Can I play Crazy Road using my keyboard if my webcam is busy?',
            a: 'Yes. Steer using the 1, 2, and 3 number keys or Left / Up / Right arrow keys, and trigger your nitro boost with Spacebar or B.',
          },
          {
            q: 'How does the Nitro meter recharge?',
            a: 'The turbo boost meter fills steadily as you drive without crashing. Once it hits 100%, form a closed fist (✊) or press Spacebar.',
          },
        ]}
      />
    </div>
  );
}