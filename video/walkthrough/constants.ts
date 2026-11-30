// Centralized timing, layout, and script data for the 115s SunoASHA product walkthrough.

export const WT_WIDTH = 1920;
export const WT_HEIGHT = 1080;
export const WT_FPS = 30;
export const WT_TOTAL_FRAMES = 3450; // 115.0 seconds @ 30 fps

// Split-stage layout geometry
export const WT_LEFT_STAGE_WIDTH = Math.round(WT_WIDTH * 0.42); // 806px
export const WT_RIGHT_STAGE_WIDTH = WT_WIDTH - WT_LEFT_STAGE_WIDTH; // 1114px
export const WT_PHONE_WIDTH = 410;
export const WT_PHONE_HEIGHT = 840;
export const WT_VIEWPORT_WIDTH = 380; // 410 - 2*14 bezel - 2 border
export const WT_VIEWPORT_HEIGHT = 768; // 840 - 2*14 - 2 - 42 top cutout

// Scene frame boundaries (exact 30fps schedule)
export const WT_SCENE1_START = 0;
export const WT_SCENE1_DURATION = 450; // 0:00 - 0:15

export const WT_SCENE2_START = 450;
export const WT_SCENE2_DURATION = 900; // 0:15 - 0:45

export const WT_SCENE3_START = 1350;
export const WT_SCENE3_DURATION = 900; // 0:45 - 1:15

export const WT_SCENE4_START = 2250;
export const WT_SCENE4_DURATION = 750; // 1:15 - 1:40

export const WT_SCENE5_START = 3000;
export const WT_SCENE5_DURATION = 450; // 1:40 - 1:55

// Synchronized local frames (relative to each Scene start) and global audio cue frames

// Scene 1: Problem & Zero-Config Startup
export const WT_S1_CARD2_IN = 55;
export const WT_S1_LOCKUP_IN = 110;
export const WT_S1_TERMINAL_IN = 240;
export const WT_S1_HEADER_BADGE_IN = 280;

// Scene 2: Voice Capture, Read-Back & 3 Outputs (local frames 0..900)
export const WT_S2_TAP_MIC_LOCAL = 60;
export const WT_S2_TAP_MIC_GLOBAL = WT_SCENE2_START + WT_S2_TAP_MIC_LOCAL; // 510 (17.0s)
export const WT_S2_SPEECH_START_LOCAL = 72;
export const WT_S2_SPEECH_END_LOCAL = 230;
export const WT_S2_READBACK_IN_LOCAL = 265;
export const WT_S2_READBACK_SPEAK_GLOBAL = WT_SCENE2_START + 285; // 735 (24.5s)
export const WT_S2_TAP_CONFIRM_LOCAL = 480;
export const WT_S2_TAP_CONFIRM_GLOBAL = WT_SCENE2_START + WT_S2_TAP_CONFIRM_LOCAL; // 930 (31.0s)
export const WT_S2_TAP_COPY_LOCAL = 700;
export const WT_S2_TAP_COPY_GLOBAL = WT_SCENE2_START + WT_S2_TAP_COPY_LOCAL; // 1150 (38.33s)

// Scene 3: Missing-Field Voice Prompt & Plausibility Guardrail (local frames 0..900)
export const WT_S3_TAP_DEMO1_LOCAL = 60;
export const WT_S3_TAP_DEMO1_GLOBAL = WT_SCENE3_START + WT_S3_TAP_DEMO1_LOCAL; // 1410 (47.0s)
export const WT_S3_MISSING_BANNER_LOCAL = 125;
export const WT_S3_ASK_WEIGHT_GLOBAL = WT_SCENE3_START + 210; // 1560 (52.0s)
export const WT_S3_REPLY_18KG_LOCAL = 345;
export const WT_S3_REPLY_18KG_GLOBAL = WT_SCENE3_START + WT_S3_REPLY_18KG_LOCAL; // 1695 (56.5s)
export const WT_S3_WARN_BANNER_LOCAL = 405;
export const WT_S3_WARN_ALERT_GLOBAL = WT_SCENE3_START + WT_S3_WARN_BANNER_LOCAL; // 1755 (58.5s)
export const WT_S3_TAP_FIX_LOCAL = 660;
export const WT_S3_TAP_FIX_GLOBAL = WT_SCENE3_START + WT_S3_TAP_FIX_LOCAL; // 2010 (67.0s)
export const WT_S3_REPLY_28KG_GLOBAL = WT_SCENE3_START + 690; // 2040 (68.0s)
export const WT_S3_FIXED_OK_LOCAL = 740;
export const WT_S3_FIXED_CHIME_GLOBAL = WT_SCENE3_START + WT_S3_FIXED_OK_LOCAL; // 2090 (69.67s)

// Scene 4: NHM Follow-Up Schedule & Offline/Bilingual Mode (local frames 0..750)
export const WT_S4_TAP_TODAY_LOCAL = 45;
export const WT_S4_TAP_TODAY_GLOBAL = WT_SCENE4_START + WT_S4_TAP_TODAY_LOCAL; // 2295 (76.5s)
export const WT_S4_TODAY_READY_LOCAL = 65;
export const WT_S4_TAP_LANG_LOCAL = 420;
export const WT_S4_TAP_LANG_GLOBAL = WT_SCENE4_START + WT_S4_TAP_LANG_LOCAL; // 2670 (89.0s)

// Scene 5: Stateless Architecture & Closing Lockup (local frames 0..450)
export const WT_S5_LOCKUP_LOCAL = 240;
export const WT_S5_LOCKUP_GLOBAL = WT_SCENE5_START + WT_S5_LOCKUP_LOCAL; // 3240 (108.0s)

// Exact domain & transcript strings rendered in scenes
export const WT_S2_TRANSCRIPT = 'रमेश की बेटी आरुषि, 5 माह, वज़न 6.4 किलो, टीका पूरा';
export const WT_S2_READBACK = 'सुना गया: आरुषि, उम्र 5 माह, वज़न 6.4 किलो, टीकाकरण पूर्ण।';
export const WT_S2_REGISTER_LINE = 'आरुषि | 5 माह | 6.4 kg | टीका पूर्ण';

export const WT_S3_TRANSCRIPT = 'सुनीता का नवजात लड़का, आज तीसरा दिन';
export const WT_S3_FOLLOWUP_QUESTION = 'बच्चे का वज़न कितना है?';
export const WT_S3_WARNING_TEXT = 'नवजात शिशु के लिए 18 kg असामान्य है (सामान्य: 1.5–5.5 kg)';

const hiSegmenter = new Intl.Segmenter('hi', { granularity: 'grapheme' });

/**
 * Slices Devanagari/Latin text by Unicode grapheme cluster so Hindi matras never split mid-typing.
 */
export function sliceGraphemes(text: string, count: number): string {
  if (count <= 0) return '';
  const clusters = Array.from(hiSegmenter.segment(text), (seg) => seg.segment);
  if (count >= clusters.length) return text;
  return clusters.slice(0, count).join('');
}

export function graphemeLength(text: string): number {
  return Array.from(hiSegmenter.segment(text)).length;
}
