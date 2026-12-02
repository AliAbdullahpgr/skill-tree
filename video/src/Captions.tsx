import { useCurrentFrame } from 'remotion';
import { FPS, VOICE_DELAY, voices, type SceneName, type Word } from './lib';
import { fonts } from './fonts';

type Timed = Word & { at: number };
// Break narration into short caption lines at natural pauses, at most seven words each.
function lines(words: Timed[]) {
  const result: Timed[][] = [];
  let line: Timed[] = [];
  words.forEach((word, i) => {
    line.push(word);
    const next = words[i + 1];
    const pause = next ? next.start - word.end : Infinity;
    if (!next || pause > 0.16 || line.length >= 7) { result.push(line); line = []; }
  });
  return result;
}

// Word boundaries carry no punctuation; restore it from the script so captions read naturally.
function punctuated(scene: SceneName): Word[] {
  const tokens = voices[scene].text.split(/\s+/);
  let cursor = 0;
  const bare = (s: string) => s.toLowerCase().replace(/[^a-z0-9'.-]/g, '').replace(/\.$/, '');
  return voices[scene].words.map(word => {
    const index = tokens.findIndex((token, i) => i >= cursor && bare(token) === bare(word.text));
    if (index < 0) return word;
    cursor = index + 1;
    return { ...word, text: tokens[index] };
  });
}

/** Word-timed captions for the whole video. `starts` gives each scene's start time in seconds. */
export function Captions({ starts }: { starts: Partial<Record<SceneName, number>> }) {
  const t = useCurrentFrame() / FPS;
  const all = (Object.entries(starts) as [SceneName, number][]).flatMap(([scene, start]) =>
    lines(punctuated(scene).map(w => ({ ...w, at: start + VOICE_DELAY }))));
  const current = all.find(line => {
    const first = line[0].at + line[0].start, last = line[line.length - 1].at + line[line.length - 1].end;
    return t >= first - 0.12 && t <= last + 0.35;
  });
  if (!current) return null;
  return <div style={{ position: 'absolute', bottom: 64, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ maxWidth: 1400, padding: '14px 28px', borderRadius: 16, background: 'rgba(5, 8, 13, 0.82)', border: '1px solid rgba(165, 202, 255, 0.18)', boxShadow: '0 12px 40px rgba(0,0,0,0.5)' }}>
      <span style={{ fontFamily: fonts.sans, fontSize: 40, fontWeight: 600, lineHeight: 1.25 }}>
        {current.map((word, i) => {
          const spoken = t >= word.at + word.start;
          return <span key={i} style={{ color: spoken ? '#ffffff' : 'rgba(205, 216, 235, 0.45)', transition: 'none' }}>{word.text}{i < current.length - 1 ? ' ' : ''}</span>;
        })}
      </span>
    </div>
  </div>;
}
