/**
 * Synthesised interface sound.
 *
 * No audio files: six short tones generated on demand weigh nothing, never 404, and can be
 * tuned without a round trip to an asset pipeline.
 *
 * Off by default, and deliberately so. Browsers block audio until the visitor interacts, and
 * a site that makes noise uninvited is a site people close. The toggle is theirs to turn on.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;

function ensure(): boolean {
  if (!enabled) return false;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return true;
}

type Voice = { f: number; to?: number; dur: number; type?: OscillatorType; gain?: number };

function play({ f, to, dur, type = 'sine', gain = 1 }: Voice) {
  if (!ensure() || !ctx || !master) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  // Short attack, exponential tail: a linear fade clicks audibly at the end.
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const cineAudio = {
  isOn: () => enabled,
  setOn(on: boolean) {
    enabled = on;
    if (on) { ensure(); play({ f: 420, to: 760, dur: 0.16, gain: 0.5 }); }
  },
  hover() { play({ f: 1180, dur: 0.055, type: 'triangle', gain: 0.22 }); },
  hoverSoft() { play({ f: 760, dur: 0.05, type: 'sine', gain: 0.16 }); },
  click() { play({ f: 640, to: 320, dur: 0.14, type: 'triangle', gain: 0.5 }); },
  advance() { play({ f: 300, to: 520, dur: 0.2, type: 'sine', gain: 0.4 }); },
};
