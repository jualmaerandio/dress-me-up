
import { StyleOption } from './types';

export const STYLES: StyleOption[] = [
  {
    id: 'harry_potter',
    label: 'Harry Potter',
    icon: '🪄',
    description: 'Wizarding robes and enchanted castle backgrounds.',
    prompt: 'Transform the subject into a wizard/witch in the Harry Potter universe. Clothing: authentic Hogwarts-style wizarding robes with layered magical garments. Environment: An enchanted library or candle-lit castle classroom. Lighting: warm, cinematic, magical atmosphere. CRITICAL: DO NOT ALTER THE FACE. THE FACE MUST REMAIN 100% IDENTICAL TO THE ORIGINAL IMAGE IN EVERY DETAIL.'
  },
  {
    id: 'james_bond',
    label: 'James Bond',
    icon: '🕴️',
    description: 'Elegant tuxedos and sophisticated luxury environments.',
    prompt: 'Transform the subject into an elegant spy inspired by James Bond. Clothing: a perfectly tailored black tuxedo or luxury evening formal attire. Environment: A high-end casino, a luxury hotel lobby, or a sophisticated midnight cityscape. Lighting: high-contrast, polished, cinematic elegance. CRITICAL: DO NOT ALTER THE FACE. THE FACE MUST REMAIN 100% IDENTICAL TO THE ORIGINAL IMAGE.'
  },
  {
    id: 'anime',
    label: 'Anime Style',
    icon: '🌸',
    description: 'Anime-inspired clothing and environments (realistic face).',
    prompt: 'Apply an anime aesthetic to the body and background ONLY. Clothing: stylized anime-inspired adventurer or urban outfits. Environment: Vibrant, colorful anime-style scenery (nature or futuristic city). Lighting: stylized, bright, energetic. CRITICAL: THE FACE MUST REMAIN 100% PHOTOREALISTIC AND IDENTICAL TO THE ORIGINAL. DO NOT CONVERT THE FACE TO ANIME STYLE.'
  },
  {
    id: 'black_ink',
    label: 'Black Ink',
    icon: '🖋️',
    description: 'High-contrast graphic ink illustration (realistic face).',
    prompt: 'Transform the background and clothing into a high-contrast black ink illustration. Style: Hand-drawn graphic novel, bold ink strokes, hatching. CRITICAL: THE FACE MUST REMAIN PHOTOREALISTIC, COLORED NATURALLY, AND 100% IDENTICAL TO THE ORIGINAL. THE FACE SHOULD LOOK PERFECTLY INTEGRATED INTO THE INK ILLUSTRATION AS IF PHOTOGRAPHED WITHIN IT.'
  },
  {
    id: 'disney_pixar',
    label: 'Disney/Pixar',
    icon: '🧸',
    description: '3D animated clothing and environments (realistic face).',
    prompt: 'Transform the clothing and environment into a Disney-Pixar inspired 3D animation style. Style: Rounded soft shapes, vibrant textures, studio-quality lighting. Environment: Colorful, narrative-driven animation backdrop. CRITICAL: THE FACE MUST REMAIN PHOTOREALISTIC AND 100% IDENTICAL TO THE ORIGINAL PHOTO. NO CARTOON STYLIZATION ON FACIAL FEATURES.'
  }
];

export const ASPECT_RATIOS: { label: string; value: string }[] = [
  { label: '1:1 Square', value: '1:1' },
  { label: '3:4 Portrait', value: '3:4' },
  { label: '4:3 Classic', value: '4:3' },
  { label: '9:16 Story', value: '9:16' },
  { label: '16:9 Landscape', value: '16:9' }
];
