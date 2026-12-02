import { Composition } from 'remotion';
import { Demo, TOTAL } from './Demo';
import { FPS, HEIGHT, WIDTH, sec } from './lib';

export function Root() {
  return <Composition id="SkillWeaveDemo" component={Demo} durationInFrames={sec(TOTAL)} fps={FPS} width={WIDTH} height={HEIGHT} />;
}
