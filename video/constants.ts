export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;
export const REEL_FPS = 60;
export const REEL_TOTAL_FRAMES = 1920; // 32s @ 60fps

export const SCENE1_START = 0;
export const SCENE1_DURATION = 240; // 0:00 - 0:04
export const SCENE2_START = 240;
export const SCENE2_DURATION = 360; // 0:04 - 0:10
export const SCENE3_START = 600;
export const SCENE3_DURATION = 300; // 0:10 - 0:15
export const SCENE4_START = 900;
export const SCENE4_DURATION = 420; // 0:15 - 0:22
export const SCENE5_START = 1320;
export const SCENE5_DURATION = 300; // 0:22 - 0:27
export const SCENE6_START = 1620;
export const SCENE6_DURATION = 300; // 0:27 - 0:32

// Synchronized choreography + SFX cue frames (global timeline)
export const SCENE1_FOLDER_FRAME = 165;
export const CLICK_SCENE1_FRAME = 198;
export const SCENE2_ZOOM_FRAME = 400;
export const COUNTER_START_FRAME = 648;
export const COUNTER_END_FRAME = 808;
export const VERIFY_CHIME_FRAME = 810;
export const CLICK_SCENE4_FRAME = 1110;
export const CLICK_SCENE5_FRAME = 1438;
export const SCENE6_LOCKUP_FRAME = 1770;

export const SPRING_CRISP = {
  mass: 0.8,
  stiffness: 180,
  damping: 22,
} as const;

export const COLORS = {
  bg: '#F7F6F2',
  surface: '#FFFFFF',
  mist: '#ECEAE2',
  border: '#E2E0D8',
  borderStrong: '#D5D2C8',
  teal: '#0F4C45',
  tealDark: '#0A3631',
  tealSoft: '#E3ECEA',
  terracotta: '#C85A32',
  terracottaSoft: '#FBF0EC',
  terracottaRing: '#F3D7CD',
  success: '#1E6F50',
  successBg: '#EAF4EF',
  ink: '#161918',
  muted: '#525855',
} as const;

export const FONT_FAMILY_LATIN = "'Plus Jakarta Sans', system-ui, sans-serif";
export const FONT_FAMILY_HINDI =
  "'Noto Sans Devanagari', 'Plus Jakarta Sans', system-ui, sans-serif";
