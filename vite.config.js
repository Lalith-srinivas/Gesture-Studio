import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROUTES = [
  {
    path: '/about',
    canonical: 'https://www.gesturestudio.in/about',
    title: 'About Us | Gesture Studio - Vision AI Gaming Platform',
    description: 'Learn about Gesture Studio: our mission, real-time MediaPipe hand tracking technology, privacy-first on-device AI vision, and creator Lalith Srinivas.',
  },
  {
    path: '/contact',
    canonical: 'https://www.gesturestudio.in/contact',
    title: 'Contact Us | Gesture Studio Support & Feedback',
    description: 'Contact Gesture Studio support, submit feedback, report bugs, or reach platform owner Lalith Srinivas.',
  },
  {
    path: '/privacy-policy',
    canonical: 'https://www.gesturestudio.in/privacy-policy',
    title: 'Privacy Policy | Gesture Studio',
    description: 'Privacy Policy for Gesture Studio. Learn how your account data, local camera tracking, and game scores are protected.',
  },
  {
    path: '/terms',
    canonical: 'https://www.gesturestudio.in/terms',
    title: 'Terms of Use | Gesture Studio',
    description: 'Terms of Use for Gesture Studio. Read our rules of play, account guidelines, acceptable use policies, and legal terms.',
  },
  {
    path: '/gesture-academy',
    canonical: 'https://www.gesturestudio.in/gesture-academy',
    title: 'Gesture Academy - Learn Hand Gestures | Gesture Studio',
    description: 'Master hand gesture controls with interactive webcam tutorials at Gesture Academy.',
  },
  {
    path: '/fruit-ninja',
    canonical: 'https://www.gesturestudio.in/fruit-ninja',
    title: 'Fruit Slash - Free Webcam Hand Gesture Game | Gesture Studio',
    description: 'Slice juicy airborne fruits in real-time with finger swipes in your browser with zero downloads!',
  },
  {
    path: '/hill-climb',
    canonical: 'https://www.gesturestudio.in/hill-climb',
    title: 'Crazy Road - Webcam Motion Driving Game | Gesture Studio',
    description: 'Navigate lanes and dodge highway traffic using hand gestures at Gesture Studio.',
  },
  {
    path: '/flappy-bird',
    canonical: 'https://www.gesturestudio.in/flappy-bird',
    title: 'Flappy Wings - Hand Gesture Arcade Game | Gesture Studio',
    description: 'Flap through pipes with pinch gestures or air taps in your browser at Gesture Studio.',
  },
  {
    path: '/archery',
    canonical: 'https://www.gesturestudio.in/archery',
    title: 'Archery Challenge - Gesture Bow & Arrow Game | Gesture Studio',
    description: 'Draw back your bowstring with pinch gestures, aim, and strike moving targets at Gesture Studio.',
  },
  {
    path: '/bird-hunter',
    canonical: 'https://www.gesturestudio.in/bird-hunter',
    title: 'Bird Hunter - Hand Gesture Slingshot Game | Gesture Studio',
    description: 'Pull back slingshot with pinch gestures, aim at unpredictable birds, and unleash combo trick shots!',
  },
  {
    path: '/space-shooter',
    canonical: 'https://www.gesturestudio.in/space-shooter',
    title: 'Space Shooter - Motion Controlled Galaxy Game | Gesture Studio',
    description: 'Survive endless waves of galactic invaders with your index finger and pinch EMP blasts.',
  },
  {
    path: '/stickman-showdown',
    canonical: 'https://www.gesturestudio.in/stickman-showdown',
    title: 'Stickman Showdown - 1v1 Multiplayer Archery | Gesture Studio',
    description: 'Duel friends and rivals in real-time 1v1 webcam motion archery combat across floating arenas!',
  },
  {
    path: '/leaderboard',
    canonical: 'https://www.gesturestudio.in/leaderboard',
    title: 'Leaderboard - Global Player Rankings | Gesture Studio',
    description: 'View global player rankings, high scores, and competitive leaderboards across all gesture games.',
  },
  {
    path: '/achievements',
    canonical: 'https://www.gesturestudio.in/achievements',
    noindex: true,
    title: 'Achievements - Unlock Medals & Trophies | Gesture Studio',
    description: 'Track your gaming achievements, badges, and milestones on Gesture Studio.',
  },
  {
    path: '/profile',
    canonical: 'https://www.gesturestudio.in/profile',
    noindex: true,
    title: 'Player Profile | Gesture Studio',
    description: 'Manage your Gesture Studio player profile, custom avatars, level progression, and stats.',
  },
  {
    path: '/friends',
    canonical: 'https://www.gesturestudio.in/friends',
    noindex: true,
    title: 'Friends & Social - Connect & Challenge | Gesture Studio',
    description: 'Connect with friends, send match invites, send coin gifts, and challenge rivals on Gesture Studio.',
  },
];

const ROUTE_CONTENTS = {
  '/about': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <span style="background:#000;color:#FFF;padding:4px 10px;font-size:12px;font-weight:800;font-family:monospace;">ABOUT PLATFORM</span>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FFF;border:3px solid #000;padding:32px;margin-bottom:32px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFE600;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">ABOUT US</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:16px 0 12px 0;">Reimagining Arcade Gaming Through Vision AI</h1>
        <p style="font-size:16px;color:#3f3f46;margin-bottom:20px;">
          Gesture Studio (<strong>www.gesturestudio.in</strong>) is an open-access, browser-powered gaming platform engineered by <strong>Lalith Srinivas</strong>. We harness state-of-the-art computer vision to turn standard consumer webcams into high-precision, low-latency motion controllers—without requiring specialized hardware, downloads, or third-party sensor peripherals.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(160px, 1fr));gap:12px;background:#FFFDF5;border:2px solid #000;padding:16px;text-align:center;">
          <div><div style="font-size:24px;font-weight:900;">7+</div><div style="font-size:11px;color:#71717a;font-weight:700;">MOTION GAMES</div></div>
          <div><div style="font-size:24px;font-weight:900;">21</div><div style="font-size:11px;color:#71717a;font-weight:700;">HAND LANDMARKS</div></div>
          <div><div style="font-size:24px;font-weight:900;">60 FPS</div><div style="font-size:11px;color:#71717a;font-weight:700;">REAL-TIME SPEED</div></div>
          <div><div style="font-size:24px;font-weight:900;">0 MB</div><div style="font-size:11px;color:#71717a;font-weight:700;">HARDWARE INSTALL</div></div>
        </div>
      </div>

      <article style="background:#FFF;border:3px solid #000;padding:28px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:22px;font-weight:900;text-transform:uppercase;margin:0 0 12px 0;">1. Our Story & Purpose</h2>
        <p style="font-size:15px;color:#3f3f46;margin-bottom:12px;">
          For decades, motion-controlled interactive entertainment was gatekept by expensive console accessories: depth-sensing bars, IR wands, and tethered VR rigs. The core mission of Gesture Studio is democratizing motion gaming: providing high-octane, controller-free entertainment straight in Google Chrome, Microsoft Edge, Mozilla Firefox, and Apple Safari with instant one-click accessibility.
        </p>
        <p style="font-size:15px;color:#3f3f46;margin:0;">
          Every title on Gesture Studio is built from the ground up for instantaneous engagement. Players can slice flying fruits with finger strikes, pilot galactic starships through enemy formations, weave through three-lane highway traffic, flap through perilous pipes, and challenge friends to 1v1 aerial archery duels using natural hand gestures.
        </p>
      </article>

      <article style="background:#FFF;border:3px solid #000;padding:28px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:22px;font-weight:900;text-transform:uppercase;margin:0 0 12px 0;">2. The Technology Behind The Platform</h2>
        <p style="font-size:15px;color:#3f3f46;margin-bottom:16px;">
          Gesture Studio merges cutting-edge open web standards into a seamless, high-performance runtime:
        </p>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div style="padding:14px;border:2px solid #000;background:#FFFDF5;">
            <strong style="display:block;font-size:15px;margin-bottom:4px;">🤖 Google MediaPipe Vision AI</strong>
            <span style="font-size:13px;color:#52525b;">Deep neural networks extract 21 3D Cartesian coordinates for wrist, knuckles, joints, and fingertips directly from optical webcam video streams, accurately identifying pinches, closed fists, peace signs, and pointing gestures.</span>
          </div>
          <div style="padding:14px;border:2px solid #000;background:#FFFDF5;">
            <strong style="display:block;font-size:15px;margin-bottom:4px;">⚡ WebAssembly & WebGL Acceleration</strong>
            <span style="font-size:13px;color:#52525b;">Machine learning model inference is compiled down to high-efficiency WebAssembly (WASM). Live video filtering runs directly on your device GPU via WebGL shaders, achieving sub-16ms latency.</span>
          </div>
          <div style="padding:14px;border:2px solid #000;background:#FFFDF5;">
            <strong style="display:block;font-size:15px;margin-bottom:4px;">🔒 100% Client-Side Privacy Guarantee</strong>
            <span style="font-size:13px;color:#52525b;">Camera frames are analyzed on-the-fly entirely in temporary browser memory. Zero visual frames ever leave your computer or touch external servers.</span>
          </div>
        </div>
      </article>

      <article style="background:#FFF;border:3px solid #000;padding:28px;margin-bottom:32px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:22px;font-weight:900;text-transform:uppercase;margin:0 0 12px 0;">3. Lead Developer & Support</h2>
        <p style="font-size:15px;color:#3f3f46;margin-bottom:12px;">
          Gesture Studio is actively developed and maintained by <strong>Lalith Srinivas</strong>. Feedback, questions, game ideas, and partnership inquiries are warmly welcomed at <a href="mailto:webryza@gmail.com" style="color:#000;font-weight:800;text-decoration:underline;">webryza@gmail.com</a>.
        </p>
        <p style="font-size:14px;color:#52525b;margin:0;">
          Explore our <a href="/contact" style="color:#000;font-weight:700;text-decoration:underline;">Contact Desk</a> or return to our <a href="/" style="color:#000;font-weight:700;text-decoration:underline;">Games Arcade</a>.
        </p>
      </article>
    </main>
  `,
  '/contact': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <span style="background:#000;color:#FFF;padding:4px 10px;font-size:12px;font-weight:800;font-family:monospace;">SUPPORT DESK</span>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FFF;border:3px solid #000;padding:32px;margin-bottom:32px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFE600;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">HELP & INQUIRIES</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:16px 0 12px 0;">Get In Touch With Gesture Studio</h1>
        <p style="font-size:16px;color:#3f3f46;margin-bottom:20px;">
          Have questions regarding webcam gesture tracking, want to report a gameplay bug, suggest a new game title, or discuss business partnerships? We are here to help.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:16px;background:#FFFDF5;border:2px solid #000;padding:16px;">
          <div><span style="font-size:11px;color:#71717a;font-weight:700;display:block;">LEAD DEVELOPER</span><strong style="font-size:15px;">Lalith Srinivas</strong></div>
          <div><span style="font-size:11px;color:#71717a;font-weight:700;display:block;">DIRECT INBOX</span><a href="mailto:webryza@gmail.com" style="color:#000;font-weight:800;text-decoration:underline;font-size:15px;">webryza@gmail.com</a></div>
          <div><span style="font-size:11px;color:#71717a;font-weight:700;display:block;">RESPONSE WINDOW</span><strong style="font-size:15px;">Within 24–48 Hours</strong></div>
        </div>
      </div>

      <div style="background:#FFF;border:3px solid #000;padding:28px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:22px;font-weight:900;text-transform:uppercase;margin:0 0 12px 0;">Frequently Asked Inquiries</h2>
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div style="border-left:4px solid #FFE600;padding-left:14px;">
            <strong style="font-size:15px;display:block;margin-bottom:4px;">Webcam not starting or showing black screen?</strong>
            <p style="font-size:13px;color:#52525b;margin:0;">Check your browser's address bar permissions to ensure camera access is set to 'Allow'. Close any other video apps (Zoom, Teams, Discord) using the camera.</p>
          </div>
          <div style="border-left:4px solid #FFE600;padding-left:14px;">
            <strong style="font-size:15px;display:block;margin-bottom:4px;">Lag or low FPS during gameplay?</strong>
            <p style="font-size:13px;color:#52525b;margin:0;">Ensure Hardware Acceleration is enabled in your browser settings (chrome://settings/system). Good lighting also improves detection speed significantly.</p>
          </div>
          <div style="border-left:4px solid #FFE600;padding-left:14px;">
            <strong style="font-size:15px;display:block;margin-bottom:4px;">Want to suggest a new game mode?</strong>
            <p style="font-size:13px;color:#52525b;margin:0;">Email us your gameplay concept at webryza@gmail.com! We regularly build and release new community-voted gesture games.</p>
          </div>
        </div>
      </div>
    </main>
  `,
  '/privacy-policy': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <span style="background:#000;color:#FFF;padding:4px 10px;font-size:12px;font-weight:800;font-family:monospace;">LEGAL</span>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FFF;border:3px solid #000;padding:32px;margin-bottom:32px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFE600;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">PRIVACY STATEMENT</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:16px 0 12px 0;">Privacy Policy for Gesture Studio</h1>
        <p style="font-size:15px;color:#3f3f46;margin-bottom:16px;">
          Last updated: September 18, 2026. Gesture Studio is dedicated to protecting player privacy. This policy outlines our on-device computing approach and data policies.
        </p>
        <h2 style="font-size:20px;font-weight:800;margin:16px 0 8px 0;">1. On-Device Camera Stream Processing</h2>
        <p style="font-size:14px;color:#52525b;margin-bottom:12px;">
          All video streams captured through your webcam are analyzed in real time exclusively on your client device using MediaPipe neural networks. <strong>No video feeds, snapshots, or biometric data are transmitted to or stored on external servers.</strong>
        </p>
        <h2 style="font-size:20px;font-weight:800;margin:16px 0 8px 0;">2. Cookies & Third-Party Advertising</h2>
        <p style="font-size:14px;color:#52525b;margin-bottom:12px;">
          We use Google AdSense to serve advertisements on our platform. Google may use cookies (including the DoubleClick cookie) to serve ads based on prior visits to this or other websites. Users may opt out of personalized advertising by visiting Google Ads Settings.
        </p>
        <h2 style="font-size:20px;font-weight:800;margin:16px 0 8px 0;">3. Contacting Us</h2>
        <p style="font-size:14px;color:#52525b;margin:0;">
          For inquiries regarding this privacy statement, please email Lalith Srinivas at <a href="mailto:webryza@gmail.com" style="color:#000;font-weight:700;">webryza@gmail.com</a>.
        </p>
      </div>
    </main>
  `,
  '/terms': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <span style="background:#000;color:#FFF;padding:4px 10px;font-size:12px;font-weight:800;font-family:monospace;">TERMS</span>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FFF;border:3px solid #000;padding:32px;margin-bottom:32px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFE600;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">LEGAL TERMS</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:16px 0 12px 0;">Terms of Use</h1>
        <p style="font-size:15px;color:#3f3f46;margin-bottom:16px;">
          Welcome to Gesture Studio. By accessing and using www.gesturestudio.in, you agree to these Terms of Use.
        </p>
        <h2 style="font-size:20px;font-weight:800;margin:16px 0 8px 0;">1. Free Access & Fair Play</h2>
        <p style="font-size:14px;color:#52525b;margin-bottom:12px;">
          All arcade titles, leaderboard systems, and multiplayer modes are provided free for personal entertainment. Players agree not to exploit automated bots or tamper with scores.
        </p>
        <h2 style="font-size:20px;font-weight:800;margin:16px 0 8px 0;">2. Intellectual Property</h2>
        <p style="font-size:14px;color:#52525b;margin-bottom:12px;">
          All code, visuals, and custom game assets on Gesture Studio are proprietary property of Lalith Srinivas and Gesture Studio.
        </p>
        <h2 style="font-size:20px;font-weight:800;margin:16px 0 8px 0;">3. Contact</h2>
        <p style="font-size:14px;color:#52525b;margin:0;">
          Contact us at <a href="mailto:webryza@gmail.com" style="color:#000;font-weight:700;">webryza@gmail.com</a> for any licensing or legal queries.
        </p>
      </div>
    </main>
  `,
  '/fruit-ninja': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FECDD3;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">WEBCAM MOTION GAME</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Fruit Slash (Arcade Blade)</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          Fruit Slash is an in-browser motion slicing game powered by webcam computer vision. Swipe your index finger across airborne watermelons, oranges, pineapples, and strawberries while dodging explosive bombs in thin air!
        </p>
      </div>
      <article style="background:#FFF;border:3px solid #000;padding:24px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;margin:0 0 10px 0;">How to Play With Hand Gestures</h2>
        <ul style="padding-left:20px;margin-bottom:14px;color:#3f3f46;">
          <li><strong>Point & Swipe:</strong> Point your index finger toward your camera and make quick slashing motions through airborne fruits.</li>
          <li><strong>Combos:</strong> Slice 3 or more fruits in a single rapid motion to score combo bonus points and trigger visual multipliers.</li>
          <li><strong>Avoid Bombs:</strong> Slicing a bomb triggers 3 seconds of slow-motion. Slicing 3 bombs results in an instant game over.</li>
          <li><strong>Lives:</strong> You have 10 lives. Each missed fruit that falls off the bottom costs 1 life.</li>
        </ul>
        <p style="font-size:14px;color:#71717a;margin:0;">
          Explore other games on Gesture Studio: <a href="/hill-climb" style="color:#000;font-weight:700;">Crazy Road</a>, <a href="/space-shooter" style="color:#000;font-weight:700;">Space Shooter</a>, or read our <a href="/about" style="color:#000;font-weight:700;">About Page</a>.
        </p>
      </article>
    </main>
  `,
  '/hill-climb': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FEF08A;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">GESTURE RACING</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Crazy Road - Highway Traffic Dodge</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          Crazy Road is a high-speed motion driving game where your webcam tracks your hand to steer through dense highway traffic. Weave across 3 lanes, gather energy batteries, and trigger nitro speed boosts!
        </p>
      </div>
      <article style="background:#FFF;border:3px solid #000;padding:24px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;margin:0 0 10px 0;">Controls & Gameplay</h2>
        <ul style="padding-left:20px;margin-bottom:14px;color:#3f3f46;">
          <li><strong>Steering:</strong> Shift your hand left or right horizontally across your camera field of view to switch lanes.</li>
          <li><strong>Nitro Boost:</strong> Close your hand into a fist or double-pinch to unleash high-speed nitro bursts.</li>
          <li><strong>1v1 Multiplayer:</strong> Challenge rivals to real-time drag races with live synchronization.</li>
        </ul>
      </article>
    </main>
  `,
  '/space-shooter': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#DDD6FE;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">SPACE ARCADE</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Space Shooter - Galactic Hand Defender</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          Pilot an interstellar starfighter using computer vision motion tracking. Aim your ship using your fingertip, unleash auto-lasers, and charge screen-clearing EMP shockwaves using pinch gestures.
        </p>
      </div>
      <article style="background:#FFF;border:3px solid #000;padding:24px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;margin:0 0 10px 0;">Tactical Controls</h2>
        <ul style="padding-left:20px;margin-bottom:14px;color:#3f3f46;">
          <li><strong>Steering:</strong> Point your index finger to glide your starship across the screen.</li>
          <li><strong>EMP Shockwave:</strong> Pinch index finger and thumb together to detonate all incoming missiles and enemy drones.</li>
          <li><strong>Powerups:</strong> Collect plasma shields and rapid-fire upgrades dropped by destroyed flagships.</li>
        </ul>
      </article>
    </main>
  `,
  '/flappy-bird': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#BBF7D0;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">RETRO ARCADE</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Flappy Wings - Air Tap Flap</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          The classic pipe-dodging retro challenge reimagined for touchless motion control. Pinch your fingers together or tap the air to flap wings, maintain altitude, and clear tight gaps.
        </p>
      </div>
      <article style="background:#FFF;border:3px solid #000;padding:24px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;margin:0 0 10px 0;">How to Flap</h2>
        <p style="font-size:15px;color:#3f3f46;">
          Pinch your thumb and index finger together to trigger an instant wing flap. Keep a steady rhythm to navigate the pipe passages.
        </p>
      </article>
    </main>
  `,
  '/archery': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FED7AA;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">PRECISION BOW</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Archery Challenge</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          Experience real-time bow drawing physics using hand gestures. Pinch to grasp the bowstring, pull backward to adjust tension, aim at moving circular targets and balloons, and release to fire arrows.
        </p>
      </div>
      <article style="background:#FFF;border:3px solid #000;padding:24px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;margin:0 0 10px 0;">Controls &amp; Scoring</h2>
        <ul style="padding-left:20px;margin-bottom:14px;color:#3f3f46;">
          <li><strong>Draw &amp; Aim:</strong> Pinch your thumb and index finger to grab the bowstring, drag backward to build power, and release to loose an arrow.</li>
          <li><strong>Mouse Fallback:</strong> Click and drag anywhere on the canvas to pull the bowstring and release to shoot.</li>
          <li><strong>Scoring:</strong> Bullseye center hits grant maximum points; consecutive hits build accuracy streaks across moving targets and wind conditions.</li>
        </ul>
        <p style="font-size:14px;color:#71717a;margin:0;">
          Explore more games: <a href="/bird-hunter" style="color:#000;font-weight:700;">Bird Hunter</a>, <a href="/stickman-showdown" style="color:#000;font-weight:700;">Stickman Showdown</a>, or <a href="/about" style="color:#000;font-weight:700;">About Us</a>.
        </p>
      </article>
    </main>
  `,
  '/bird-hunter': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#BAE6FD;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">SLINGSHOT HUNT</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Bird Hunter - Slingshot Arcade</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          Pinch to pull back your virtual slingshot rubber band, lead moving bird targets across open skies, and release to score combo trick shots.
        </p>
      </div>
      <article style="background:#FFF;border:3px solid #000;padding:24px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;margin:0 0 10px 0;">Controls &amp; Mechanics</h2>
        <ul style="padding-left:20px;margin-bottom:14px;color:#3f3f46;">
          <li><strong>Slingshot Pull:</strong> Pinch your thumb and index finger over the slingshot pouch, pull back to set angle and velocity, and open your fingers to launch.</li>
          <li><strong>Mouse Fallback:</strong> Click and drag from the slingshot anchor to aim along the trajectory preview and release to fire.</li>
          <li><strong>Combo Shots:</strong> Lead fast-moving birds across the sky and chain consecutive hits for score multipliers.</li>
        </ul>
        <p style="font-size:14px;color:#71717a;margin:0;">
          Explore more games: <a href="/archery" style="color:#000;font-weight:700;">Archery Challenge</a>, <a href="/fruit-ninja" style="color:#000;font-weight:700;">Fruit Slash</a>, or <a href="/about" style="color:#000;font-weight:700;">About Us</a>.
        </p>
      </article>
    </main>
  `,
  '/stickman-showdown': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#C7D2FE;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">1v1 MULTIPLAYER ARENA</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Stickman Showdown - 1v1 Archery Duel</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          Battle friends or online rivals in real-time 2-player aerial archery duels across floating sky islands using motion gestures.
        </p>
      </div>
      <article style="background:#FFF;border:3px solid #000;padding:24px;margin-bottom:24px;box-shadow:4px 4px 0 #000;">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;margin:0 0 10px 0;">Dual-Hand &amp; Keyboard Controls</h2>
        <ul style="padding-left:20px;margin-bottom:14px;color:#3f3f46;">
          <li><strong>Dual-Hand Gesture Mode:</strong> Use your left hand to move and jump across sky islands, and your right hand to draw and loose arrows.</li>
          <li><strong>Keyboard &amp; Mouse Fallback:</strong> Move with A/D, jump with W or Space, switch weapons with 1–5, and aim/shoot with your mouse.</li>
          <li><strong>1v1 Online Duels:</strong> Challenge friends via room codes or quick-match lobbies synchronized over WebSockets.</li>
        </ul>
        <p style="font-size:14px;color:#71717a;margin:0;">
          Explore more games: <a href="/fruit-ninja" style="color:#000;font-weight:700;">Fruit Slash</a>, <a href="/space-shooter" style="color:#000;font-weight:700;">Space Shooter</a>, or <a href="/about" style="color:#000;font-weight:700;">About Us</a>.
        </p>
      </article>
    </main>
  `,
  '/gesture-academy': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
        <a href="/leaderboard" style="color:#000;text-decoration:none;">Leaderboard</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#E0E7FF;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">INTERACTIVE TRAINING</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Gesture Academy - Master Touchless Controls</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          The official training ground for Gesture Studio. Learn and calibrate hand gestures including pointing, pinching, fists, peace signs, and open palms with real-time AI visual feedback.
        </p>
      </div>
    </main>
  `,
  '/leaderboard': `
    <header style="background:#FFE600;padding:16px 24px;border-bottom:3px solid #000;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
      <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#000;font-weight:900;font-size:16px;">
        <img src="/gesturestudio.png" alt="Gesture Studio Logo" width="30" height="30" />
        <span>← BACK TO HOME</span>
      </a>
      <nav style="display:flex;gap:12px;font-weight:700;font-size:13px;">
        <a href="/about" style="color:#000;text-decoration:none;">About Us</a>
        <a href="/contact" style="color:#000;text-decoration:none;">Contact</a>
      </nav>
    </header>
    <main style="max-width:880px;margin:32px auto;padding:0 20px;font-family:sans-serif;color:#18181b;line-height:1.7;">
      <div style="background:#FEF08A;border:3px solid #000;padding:32px;margin-bottom:28px;box-shadow:4px 4px 0 #000;">
        <span style="background:#FFF;padding:4px 10px;border:2px solid #000;font-size:11px;font-weight:900;text-transform:uppercase;">HALL OF FAME</span>
        <h1 style="font-size:36px;font-weight:900;text-transform:uppercase;margin:14px 0 10px 0;">Gesture Studio Global Leaderboards</h1>
        <p style="font-size:16px;color:#27272a;margin-bottom:16px;">
          View high scores and global player rankings across all games. Score points in Fruit Slash, Crazy Road, Space Shooter, and Archery Challenge to climb the tiers!
        </p>
      </div>
    </main>
  `,
  '/achievements': `
    <main style="max-width:720px;margin:48px auto;padding:24px;font-family:sans-serif;text-align:center;">
      <h1 style="font-size:28px;font-weight:900;text-transform:uppercase;">Gesture Studio Achievements</h1>
      <p style="color:#52525b;">Player milestone badges and unlockable achievements. <a href="/">Return to Gesture Studio Home</a>.</p>
    </main>
  `,
  '/profile': `
    <main style="max-width:720px;margin:48px auto;padding:24px;font-family:sans-serif;text-align:center;">
      <h1 style="font-size:28px;font-weight:900;text-transform:uppercase;">Player Profile</h1>
      <p style="color:#52525b;">Manage your Gesture Studio player stats and preferences. <a href="/">Return to Gesture Studio Home</a>.</p>
    </main>
  `,
  '/friends': `
    <main style="max-width:720px;margin:48px auto;padding:24px;font-family:sans-serif;text-align:center;">
      <h1 style="font-size:28px;font-weight:900;text-transform:uppercase;">Friends &amp; Social</h1>
      <p style="color:#52525b;">Connect with friends for 1v1 multiplayer matches. <a href="/">Return to Gesture Studio Home</a>.</p>
    </main>
  `
};

function generateRoutePagesPlugin() {
  return {
    name: 'generate-route-pages',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const template = fs.readFileSync(indexPath, 'utf-8');

      for (const route of ROUTES) {
        let routeHtml = template;

        // Replace canonical URL
        routeHtml = routeHtml.replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
          `<link rel="canonical" href="${route.canonical}" />`
        );

        // Replace Open Graph URL
        routeHtml = routeHtml.replace(
          /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
          `<meta property="og:url" content="${route.canonical}" />`
        );

        // Replace Twitter URL
        routeHtml = routeHtml.replace(
          /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
          `<meta name="twitter:url" content="${route.canonical}" />`
        );

        // Replace Title if provided
        if (route.title) {
          routeHtml = routeHtml.replace(
            /<title>.*?<\/title>/i,
            `<title>${route.title}</title>`
          );
          routeHtml = routeHtml.replace(
            /<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i,
            `<meta name="title" content="${route.title}" />`
          );
          routeHtml = routeHtml.replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
            `<meta property="og:title" content="${route.title}" />`
          );
          routeHtml = routeHtml.replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
            `<meta name="twitter:title" content="${route.title}" />`
          );
        }

        // Replace Description if provided
        if (route.description) {
          routeHtml = routeHtml.replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
            `<meta name="description" content="${route.description}" />`
          );
          routeHtml = routeHtml.replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
            `<meta property="og:description" content="${route.description}" />`
          );
          routeHtml = routeHtml.replace(
            /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
            `<meta name="twitter:description" content="${route.description}" />`
          );
        }

        // Mark personal utility pages as noindex
        if (route.noindex) {
          routeHtml = routeHtml.replace(
            /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
            '<meta name="robots" content="noindex, follow" />'
          );
        }

        // Inject page-specific semantic HTML body for crawlers if defined
        if (ROUTE_CONTENTS[route.path]) {
          routeHtml = routeHtml.replace(
            /<div id="root">[\s\S]*?<\/div>(\s*<\/body>)/i,
            `<div id="root">${ROUTE_CONTENTS[route.path]}</div>$1`
          );
        }

        const cleanSlug = route.path.replace(/^\/+/, '');
        const targetDir = path.join(distDir, cleanSlug);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, 'index.html'), routeHtml, 'utf-8');
        fs.writeFileSync(path.join(distDir, `${cleanSlug}.html`), routeHtml, 'utf-8');
      }
      console.log(`[generateRoutePagesPlugin] Generated static SEO pages for ${ROUTES.length} routes.`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), generateRoutePagesPlugin()],
});
