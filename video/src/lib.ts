import { Easing, interpolate } from 'remotion';
import hook from '../public/voice/hook.json';
import board from '../public/voice/board.json';
import rating from '../public/voice/rating.json';
import locked from '../public/voice/locked.json';
import library from '../public/voice/library.json';
import learn from '../public/voice/learn.json';
import end from '../public/voice/end.json';
import shotsJson from '../public/shots/shots.json';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
/** Seconds of silence before narration starts in each scene. */
export const VOICE_DELAY = 0.35;

export type Rect = { x: number; y: number; w: number; h: number };
export type Word = { text: string; start: number; end: number };
export type Voice = { text: string; words: Word[]; duration: number };

export const voices = { hook, board, rating, locked, library, learn, end } as Record<string, Voice>;
export type SceneName = keyof typeof voices;
export const shots = shotsJson as unknown as Record<string, Record<string, Rect> & { nodes?: Record<string, Rect> }>;

export const sec = (seconds: number) => Math.round(seconds * FPS);

/** Scene-relative time (seconds) at which narration says `word` (nth occurrence). */
export function at(scene: SceneName, word: string, nth = 0): number {
  const matches = voices[scene].words.filter(w => w.text.toLowerCase() === word.toLowerCase());
  const found = matches[nth];
  if (!found) throw new Error(`"${word}" not found in ${scene} narration`);
  return VOICE_DELAY + found.start;
}

/** Union of rectangles. */
export function union(...rects: Rect[]): Rect {
  const x = Math.min(...rects.map(r => r.x)), y = Math.min(...rects.map(r => r.y));
  const right = Math.max(...rects.map(r => r.x + r.w)), bottom = Math.max(...rects.map(r => r.y + r.h));
  return { x, y, w: right - x, h: bottom - y };
}
export const pad = (r: Rect, p: number): Rect => ({ x: r.x - p, y: r.y - p, w: r.w + p * 2, h: r.h + p * 2 });

export type Camera = { cx: number; cy: number; scale: number };
export const FULL: Camera = { cx: WIDTH / 2, cy: HEIGHT / 2, scale: 1 };

/** A camera that frames `rect` with `margin` px around it, never showing past the screenshot edges. */
export function frame(rect: Rect, margin = 60, maxScale = 2.6): Camera {
  const scale = Math.max(1, Math.min(maxScale, WIDTH / (rect.w + margin * 2), HEIGHT / (rect.h + margin * 2)));
  const halfW = WIDTH / 2 / scale, halfH = HEIGHT / 2 / scale;
  const cx = Math.min(WIDTH - halfW, Math.max(halfW, rect.x + rect.w / 2));
  const cy = Math.min(HEIGHT - halfH, Math.max(halfH, rect.y + rect.h / 2));
  return { cx, cy, scale };
}

export type CameraKey = { t: number; camera: Camera; move?: number };

/** Holds each key until the next key's move begins, then eases over `move` seconds (default 0.9). */
export function cameraAt(keys: CameraKey[], seconds: number): Camera {
  let current = keys[0].camera;
  for (let i = 1; i < keys.length; i++) {
    const key = keys[i];
    const duration = key.move ?? 0.9;
    if (seconds <= key.t) break;
    const progress = interpolate(seconds, [key.t, key.t + duration], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
    // Zoom in log space so moves feel even at every scale.
    const from = current, to = key.camera;
    const scale = Math.exp(Math.log(from.scale) + (Math.log(to.scale) - Math.log(from.scale)) * progress);
    current = { cx: from.cx + (to.cx - from.cx) * progress, cy: from.cy + (to.cy - from.cy) * progress, scale };
  }
  return current;
}

/** 0→1→0 visibility for a window, with soft edges. */
export function windowOpacity(seconds: number, from: number, to: number, fade = 0.35) {
  if (to <= from) return 0;
  fade = Math.min(fade, (to - from) / 2 - 0.001); // short windows get proportionally shorter fades
  return interpolate(seconds, [from, from + fade, to - fade, to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
}
