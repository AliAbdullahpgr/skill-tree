import { AbsoluteFill, Img, Series, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Captions } from './Captions';
import { Scene } from './Scene';
import { fonts } from './fonts';
import { FPS, FULL, at, frame, pad, sec, shots, type SceneName } from './lib';

// Scene lengths in seconds. Narration drives the beats inside each scene through `at()`.
export const LENGTHS: Record<SceneName, number> = { hook: 6, board: 9.5, rating: 10.5, locked: 15, library: 8, learn: 7.5, end: 5 };
const ORDER: SceneName[] = ['hook', 'board', 'rating', 'locked', 'library', 'learn', 'end'];
export const TOTAL = ORDER.reduce((sum, name) => sum + LENGTHS[name], 0);
const STARTS = Object.fromEntries(ORDER.map((name, i) => [name, ORDER.slice(0, i).reduce((sum, n) => sum + LENGTHS[n], 0)])) as Record<SceneName, number>;

// Positions read from the screenshots (CSS px at 1920×1080).
const NEXTJS_NODE = { x: 775, y: 470, w: 90, h: 90 };
const PATH_AREA = { x: 480, y: 60, w: 440, h: 560 }; // Linux → Container Fundamentals → Kubernetes beside the card
const LINUX_NODE = { x: 513, y: 84, w: 100, h: 100 };
const FRONTEND_CLUSTER = { x: 540, y: 320, w: 160, h: 260 };
const HEADER_STATUS = { x: 1340, y: 8, w: 220, h: 36 };

function Hook() {
  return <Scene name="hook" length={LENGTHS.hook}
    layers={[{ src: 'landing', from: 0 }]}
    camera={[{ t: 0, camera: { cx: 960, cy: 560, scale: 1.04 } }, { t: 0.2, camera: { cx: 990, cy: 590, scale: 1.22 }, move: 5.6 }]}
    spots={[{ rect: pad(shots.landing.nodes!.react, 26), from: at('hook', 'map'), to: LENGTHS.hook - 0.2, radius: 60 }]} />;
}

function Board() {
  const move = at('board', 'Move');
  return <Scene name="board" length={LENGTHS.board} chip={{ index: 1, label: 'Explore the board' }}
    layers={[
      { src: 'atlas', from: 0, to: 3.6 },
      { src: 'landing', from: 3.6, to: move + 0.7, fade: 0.4, slideOut: 0.7 },
      { src: 'backend', from: move, slideIn: 0.7 },
    ]}
    camera={[
      { t: 0, camera: FULL },
      { t: 1.0, camera: frame(FRONTEND_CLUSTER, 180, 2.2), move: 2.4 },
      { t: 3.6, camera: FULL, move: 0.01 },
    ]}
    spots={[
      { rect: pad(shots.atlas.frontend, 10), from: 1.6, to: 3.55 },
      { rect: pad(shots.backend.realm, 6), from: at('board', 'follows'), to: LENGTHS.board - 0.2 },
    ]}
    sfx={[{ src: 'whoosh', at: move, volume: 0.35 }]} />;
}

function Rating() {
  const one = at('rating', 'one'), stars = at('rating', 'stars'), learning = at('rating', 'learning'), saves = at('rating', 'saves');
  const card = shots['rate-0'].card, starBox = shots['rate-0'].stars;
  return <Scene name="rating" length={LENGTHS.rating} chip={{ index: 2, label: 'Rate in one click' }}
    layers={[
      { src: 'rate-0', from: 0, to: one },
      { src: 'rate-1', from: one, to: stars },
      { src: 'rate-2', from: stars, to: learning },
      { src: 'rate-3', from: learning },
    ]}
    camera={[
      { t: 0, camera: FULL },
      { t: 0.25, camera: frame({ x: NEXTJS_NODE.x, y: card.y, w: card.x + card.w - NEXTJS_NODE.x, h: 560 }, 50), move: 1.1 },
      { t: one - 0.5, camera: frame(starBox, 90, 2.2), move: 0.8 },
      { t: saves, camera: frame(HEADER_STATUS, 40, 2.4), move: 1.0 },
    ]}
    spots={[
      { rect: pad(NEXTJS_NODE, 4), from: 0.5, to: one - 0.3, radius: 50 },
      { rect: pad(starBox, 4), from: one - 0.2, to: saves },
      { rect: pad(shots['rate-0'].saved, 8), from: saves + 0.6, to: LENGTHS.rating - 0.2, radius: 10 },
    ]}
    sfx={[{ src: 'click', at: one, volume: 0.6 }, { src: 'click', at: stars, volume: 0.6 }, { src: 'click', at: learning, volume: 0.6 }]} />;
}

function Locked() {
  const k = at('locked', 'Kubernetes'), start = at('locked', 'start'), follow = at('locked', 'Follow'), or = at('locked', 'or'), and = at('locked', 'and');
  const card = shots['locked-card'];
  return <Scene name="locked" length={LENGTHS.locked} chip={{ index: 3, label: 'Locks that explain themselves' }}
    layers={[
      { src: 'locked-card', from: 0, to: or },
      { src: 'locked-know', from: or, to: and, fade: 0.3 },
      { src: 'unlock', from: and, fade: 0.5 },
    ]}
    camera={[
      { t: 0, camera: FULL },
      { t: 0.4, camera: frame(card.note, 70, 2.2), move: 1.0 },
      { t: k, camera: frame(card.prereq, 80, 2.2), move: 0.8 },
      { t: start - 0.1, camera: frame(PATH_AREA, 40, 1.8), move: 1.1 },
      { t: or, camera: frame(shots['locked-know'].note, 70, 2.2), move: 1.0 },
      { t: and, camera: FULL, move: 0.6 },
      { t: and + 0.8, camera: frame(shots.unlock.content, 140, 1.5), move: 4 },
    ]}
    spots={[
      { rect: pad(card.note, 4), from: 1.0, to: k + 0.2 },
      { rect: pad(card.prereq, 4), from: k + 0.6, to: start },
      { rect: LINUX_NODE, from: start + 0.3, to: follow, radius: 50 },
      { rect: PATH_AREA, from: follow, to: or, radius: 24 },
      { rect: pad(shots['locked-know'].note, 4), from: or + 0.8, to: and },
    ]}
    sfx={[{ src: 'whoosh', at: start - 0.1, volume: 0.3 }, { src: 'chime', at: and + 0.3, volume: 0.55 }]} />;
}

function Library() {
  const browse = at('library', 'browse'), see = at('library', 'see');
  const lib = shots.library, hist = shots.history, search = shots.search;
  return <Scene name="library" length={LENGTHS.library} chip={{ index: 4, label: 'Search, browse, look back' }}
    layers={[
      { src: 'search', from: 0, to: browse },
      { src: 'library', from: browse, to: see, fade: 0.3 },
      { src: 'history', from: see, fade: 0.3 },
    ]}
    camera={[
      { t: 0, camera: FULL },
      { t: 0.2, camera: frame({ ...search.search, h: search.results.y + search.results.h - search.search.y, x: search.results.x, w: search.results.w }, 70, 2.2), move: 0.8 },
      { t: browse, camera: FULL, move: 0.01 },
      { t: browse + 0.1, camera: frame({ x: lib.heading.x, y: lib.heading.y - 50, w: lib.heading.w, h: 300 }, 40, 1.8), move: 1.0 },
      { t: see, camera: FULL, move: 0.01 },
      { t: see + 0.1, camera: frame({ ...hist.list, h: 420 }, 40, 1.8), move: 1.0 },
    ]}
    spots={[
      { rect: pad(search.results, 4), from: 0.9, to: browse },
      { rect: { x: lib.heading.x - 8, y: lib.heading.y - 8, w: lib.heading.w + 16, h: 260 }, from: browse + 0.8, to: see },
    ]}>
    <Keycap />
  </Scene>;
}

function Keycap() {
  const t = useCurrentFrame() / FPS;
  const opacity = interpolate(t, [0.25, 0.5, 1.7, 2.0], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const press = interpolate(t, [0.55, 0.65, 0.8], [0, 6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <div style={{ position: 'absolute', left: 120, top: 420, opacity, display: 'flex', alignItems: 'center', gap: 22 }}>
    <div style={{ width: 120, height: 120, borderRadius: 22, background: 'linear-gradient(#232c3b, #141a24)', border: '2px solid rgba(165,202,255,0.35)', boxShadow: `0 ${10 - press}px 0 #0a0e15, 0 20px 50px rgba(0,0,0,0.5)`, transform: `translateY(${press}px)`, display: 'grid', placeItems: 'center', fontFamily: fonts.sans, fontSize: 64, fontWeight: 700, color: '#eef1f8' }}>/</div>
    <span style={{ fontFamily: fonts.sans, fontSize: 34, fontWeight: 600, color: '#eef1f8', textShadow: '0 4px 20px #000' }}>to search</span>
  </div>;
}

function Learn() {
  const guides = at('learn', 'roadmap.sh');
  const learn = shots.learn;
  return <Scene name="learn" length={LENGTHS.learn} chip={{ index: 5, label: 'Learn the next step' }}
    layers={[{ src: 'learn', from: 0 }]}
    camera={[
      { t: 0, camera: frame(learn.card, 40, 1.4) },
      { t: guides - 0.3, camera: frame(learn.links, 60, 2.2), move: 1.0 },
    ]}
    spots={[{ rect: pad(learn.links, 6), from: guides + 0.5, to: LENGTHS.learn - 0.2 }]} />;
}

function End() {
  const t = useCurrentFrame() / FPS;
  const logo = interpolate(t, [0.2, 0.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tag = interpolate(t, [1.2, 1.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const url = interpolate(t, [2.0, 2.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <Scene name="end" length={LENGTHS.end} layers={[]} camera={[{ t: 0, camera: FULL }]}>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #1b2940 0%, #05070b 70%)', justifyContent: 'center', alignItems: 'center', gap: 34, flexDirection: 'column' }}>
      <Img src={staticFile('logo.webp')} style={{ width: 760, opacity: logo, transform: `scale(${0.96 + logo * 0.04})` }} />
      <span style={{ fontFamily: fonts.serif, fontSize: 64, color: '#e8c88b', opacity: tag }}>Map what you know.</span>
      <span style={{ fontFamily: fonts.sans, fontSize: 30, color: '#9faec5', opacity: url, letterSpacing: 0.5 }}>github.com/AliAbdullahpgr/skill-tree</span>
    </AbsoluteFill>
  </Scene>;
}

const COMPONENTS: Record<SceneName, () => React.ReactElement> = { hook: Hook, board: Board, rating: Rating, locked: Locked, library: Library, learn: Learn, end: End };

export function Demo() {
  return <AbsoluteFill style={{ backgroundColor: '#05070b' }}>
    <Series>
      {ORDER.map(name => { const Component = COMPONENTS[name]; return <Series.Sequence key={name} durationInFrames={sec(LENGTHS[name])}><Component /></Series.Sequence>; })}
    </Series>
    {/* The end card already shows its line on screen, so captions stop before it. */}
    <Captions starts={Object.fromEntries(ORDER.filter(name => name !== 'end').map(name => [name, STARTS[name]]))} />
  </AbsoluteFill>;
}
