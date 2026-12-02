import { loadFont as loadManrope } from '@remotion/google-fonts/Manrope';
import { loadFont as loadMarcellus } from '@remotion/google-fonts/Marcellus';

// The app's own type: Manrope for UI text, Marcellus for headings.
const manrope = loadManrope('normal', { weights: ['400', '600', '700'], subsets: ['latin'] });
const marcellus = loadMarcellus('normal', { weights: ['400'], subsets: ['latin'] });

export const fonts = { sans: manrope.fontFamily, serif: marcellus.fontFamily };
