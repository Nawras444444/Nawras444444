// All times are in seconds of the real voiceover (public/audio/voiceover.mp3, 141.4s),
// taken from word-level timestamps of the recording.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const f = (s: number) => Math.round(s * FPS);
export const DURATION = f(141.67);

// Section boundaries (seconds). Index 5 is the outro.
export const SECTIONS = [0, 27.0, 53.9, 78.3, 104.8, 133.3, DURATION / FPS];

// Screen-shake hits (seconds): stamps and impacts.
export const SHAKES = [11.3, 17.78, 49.0, 96.6, 115.0, 127.22];
