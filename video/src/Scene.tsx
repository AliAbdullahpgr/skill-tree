import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { FPS, HEIGHT, VOICE_DELAY, WIDTH, cameraAt, sec, windowOpacity, type CameraKey, type Rect, type SceneName } from './lib';
import { fonts } from './fonts';

/** A screenshot shown from `from` to `to` seconds; `slide` makes it enter (or leave) like a board pan. */
export type ShotLayer = { src: string; from: number; to?: number; fade?: number; slideIn?: number; slideOut?: number };
/** A dimmed-surroundings highlight around `rect` (screenshot coordinates) for a time window. */
export type Spot = { rect: Rect; from: number; to: number; radius?: number };
export type Sfx = { src: string; at: number; volume?: number };

type Props = {
  name: SceneName; length: number; layers: ShotLayer[]; camera: CameraKey[]; spots?: Spot[]; sfx?: Sfx[];
  chip?: { label: string; index: number }; children?: React.ReactNode;
};

function Layer({ layer, t, length }: { layer: ShotLayer; t: number; length: number }) {
  const to = layer.to ?? length;
  if (t < layer.from - 0.01 || t > to + 0.01) return null;
  const fade = layer.fade ?? 0;
  let opacity = 1, x = 0;
  if (fade) opacity = interpolate(t, [layer.from, layer.from + fade], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (layer.slideIn) x = interpolate(t, [layer.from, layer.from + layer.slideIn], [WIDTH, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: t2 => 1 - (1 - t2) ** 3 });
  if (layer.slideOut) x = interpolate(t, [to - layer.slideOut, to], [0, -WIDTH], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: t2 => 1 - (1 - t2) ** 3 });
  return <Img src={staticFile(`shots/${layer.src}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT, opacity, transform: `translateX(${x}px)` }} />;
}

export function Scene({ name, length, layers, camera, spots = [], sfx = [], chip, children }: Props) {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cam = cameraAt(camera, t);
  // Dip from and to the background between scenes.
  const sceneOpacity = interpolate(t, [0, 0.3, length - 0.3, length], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ backgroundColor: '#05070b', opacity: sceneOpacity }}>
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT, transformOrigin: '0 0', transform: `translate(${WIDTH / 2 - cam.cx * cam.scale}px, ${HEIGHT / 2 - cam.cy * cam.scale}px) scale(${cam.scale})` }}>
        {layers.map((layer, i) => <Layer key={i} layer={layer} t={t} length={length} />)}
        {spots.map((spot, i) => {
          const opacity = windowOpacity(t, spot.from, spot.to);
          if (!opacity) return null;
          const r = spot.radius ?? 14;
          return <div key={i} style={{ position: 'absolute', left: spot.rect.x, top: spot.rect.y, width: spot.rect.w, height: spot.rect.h, borderRadius: r, opacity,
            boxShadow: '0 0 0 4000px rgba(3, 6, 12, 0.62), 0 0 0 2px rgba(232, 200, 139, 0.85), 0 0 36px 6px rgba(232, 200, 139, 0.25)' }} />;
        })}
      </div>
    </AbsoluteFill>
    {children}
    {chip && <Chip label={chip.label} index={chip.index} t={t} length={length} />}
    <Sequence from={sec(VOICE_DELAY)}><Audio src={staticFile(`voice/${name}.mp3`)} /></Sequence>
    {sfx.map((effect, i) => <Sequence key={i} from={sec(effect.at)}><Audio src={staticFile(`sfx/${effect.src}.wav`)} volume={effect.volume ?? 0.5} /></Sequence>)}
  </AbsoluteFill>;
}

function Chip({ label, index, t, length }: { label: string; index: number; t: number; length: number }) {
  const opacity = windowOpacity(t, 0.25, length - 0.2, 0.4);
  const y = interpolate(t, [0.25, 0.75], [-14, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // Lower left, above the captions: clear of the header, panels and spotlights the camera zooms into.
  return <div style={{ position: 'absolute', bottom: 156, left: 48, transform: `translateY(${-y}px)`, opacity, display: 'flex', alignItems: 'center', gap: 14,
    padding: '12px 22px 12px 14px', borderRadius: 999, background: 'rgba(12, 17, 26, 0.88)', border: '1px solid rgba(232, 200, 139, 0.45)', boxShadow: '0 10px 40px rgba(0,0,0,0.45)' }}>
    <span style={{ fontFamily: fonts.sans, fontSize: 18, fontWeight: 700, color: '#0b0f16', background: '#e8c88b', borderRadius: 999, width: 34, height: 34, display: 'grid', placeItems: 'center' }}>{index}</span>
    <span style={{ fontFamily: fonts.sans, fontSize: 26, fontWeight: 600, color: '#eef1f8', letterSpacing: 0.2 }}>{label}</span>
  </div>;
}
