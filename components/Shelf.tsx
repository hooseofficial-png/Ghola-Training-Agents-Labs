'use client';
import View from './View';
import Agent from './Agent';

// ตัวละครฝั่งขวาของหน้าบัญชี: กดเปลี่ยนตัวได้ มีเสียง 8 บิตเมื่อผู้ใช้กดเอง
const ROSTER = [
  { who: 'host', name: 'Host', line: 'greets every new customer.', bg: '#fff3c4', pose: 'cheer' },
  { who: 'scholar', name: 'Scholar', line: 'answers from your manual.', bg: '#efe4fd', pose: 'write' },
  { who: 'reporter', name: 'Reporter', line: 'keeps an eye on deadlines.', bg: '#fbdfec', pose: 'idle' },
  { who: 'leonardo', name: 'Leonardo', line: 'sketches before he answers.', bg: '#e6ddcb', pose: 'write' },
  { who: 'sweeper', name: 'Sweeper', line: 'clears out old files.', bg: '#d9f1ff', pose: 'walk' },
  { who: 'guard', name: 'Security guard', line: 'keeps the keys.', bg: '#ffdde1', pose: 'lock' },
  { who: 'scout', name: 'Scout', line: 'finds what you lost.', bg: '#dff0ff', pose: 'scan' },
  { who: 'keeper', name: 'Keeper', line: 'guards your knowledge.', bg: '#cdf3ee', pose: 'lock' },
  { who: 'chief', name: 'Chief', line: 'runs the team.', bg: '#ffe6ea', pose: 'cheer' },
  { who: 'coder', name: 'Coder', line: 'writes the script.', bg: '#e3f8dd', pose: 'write' },
];
const START = { login: 0, signup: 3, reset: 5 };
const NOTES = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319];
const AUTO = 5000;
const MUTE = 'ghola-mute';
const BOX = {
  flex: 'none',
  border: '0',
  padding: '0',
  borderRadius: '12px',
  overflow: 'hidden',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-end',
  cursor: 'pointer',
  transition: 'background-color .25s',
} as const;
const ROUND = {
  width: '34px',
  height: '34px',
  borderRadius: '50%',
  border: '1px solid #dfddd7',
  background: '#ffffff',
  color: '#17171a',
  display: 'grid',
  placeItems: 'center',
  cursor: 'pointer',
  padding: '0',
} as const;

export default class Shelf extends View {
  constructor(p) {
    super(p);
    this.state = { i: START[p.show] ?? 0, hop: false, mute: false };
  }
  componentDidMount() {
    try {
      this.setState({ mute: localStorage.getItem(MUTE) === '1' });
    } catch {}
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.auto = setInterval(() => this.move(1), AUTO);
  }
  componentWillUnmount() {
    clearInterval(this.auto);
    clearTimeout(this.hopT);
    this.audio?.close();
  }
  move(step) {
    clearTimeout(this.hopT);
    this.setState((s) => ({ i: (s.i + step + ROSTER.length) % ROSTER.length, hop: false }));
  }
  // ผู้ใช้กดเอง: หยุดเล่นอัตโนมัติ เปลี่ยนตัว แล้วเล่นเสียงของตัวนั้น
  pick(step) {
    clearInterval(this.auto);
    this.move(step);
    this.play((this.state.i + step + ROSTER.length) % ROSTER.length);
  }
  poke() {
    clearInterval(this.auto);
    clearTimeout(this.hopT);
    this.setState({ hop: true });
    this.hopT = setTimeout(() => this.setState({ hop: false }), 720);
    this.play(this.state.i);
  }
  play(n, force = false) {
    if (this.state.mute && !force) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    this.audio ||= new Ctx();
    this.audio.resume();
    const t = this.audio.currentTime;
    [1, 1.5].forEach((ratio, k) => {
      const osc = this.audio.createOscillator(),
        gain = this.audio.createGain(),
        at = t + k * 0.07;
      osc.type = 'square';
      osc.frequency.setValueAtTime(NOTES[n] * ratio, at);
      gain.gain.setValueAtTime(0.06, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.11);
      osc.connect(gain).connect(this.audio.destination);
      osc.start(at);
      osc.stop(at + 0.12);
    });
  }
  sound() {
    const mute = !this.state.mute;
    this.setState({ mute });
    try {
      localStorage.setItem(MUTE, mute ? '1' : '0');
    } catch {}
    if (!mute) this.play(this.state.i, true);
  }
  tile(a, width, ratio, w, onClick, label, delay, hop = false) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        style={{ ...BOX, width, aspectRatio: ratio, background: a.bg, animation: `drift ${delay}s ease-in-out infinite alternate` }}
      >
        <span key={a.who} style={{ display: 'flex', justifyContent: 'center', width: '100%', animation: 'pop .3s ease-out' }}>
          <Agent who={a.who} pose={hop ? 'jump' : a.pose} w={w} />
        </span>
      </button>
    );
  }

  render() {
    const { i, hop, mute } = this.state,
      n = ROSTER.length,
      prev = ROSTER[(i + n - 1) % n],
      mid = ROSTER[i],
      next = ROSTER[(i + 1) % n];
    return (
      <aside
        aria-label="Meet the agents"
        style={{
          color: '#17171a',
          position: 'absolute',
          inset: '0',
          boxSizing: 'border-box',
          background: '#f3f1ed',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '18px',
          paddingBottom: '88px',
        }}
      >
        {this.tile(prev, '26%', '1.7', 'clamp(70px, 7vw, 100px)', () => this.pick(-1), `Show ${prev.name}`, 3.4)}
        {this.tile(mid, '40%', '0.86', 'clamp(110px, 12vw, 190px)', () => this.poke(), `Say hi to ${mid.name}`, 4.2, hop)}
        {this.tile(next, '15%', '0.9', 'clamp(44px, 5vw, 70px)', () => this.pick(1), `Show ${next.name}`, 2.8)}
        <div
          style={{
            position: 'absolute',
            left: '24px',
            right: '24px',
            bottom: '22px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <p style={{ margin: '0', fontSize: '14px', lineHeight: '1.4', minWidth: '0' }}>
            <strong>{mid.name}</strong>, {mid.line}
            <br />
            Made by GHOLA
          </p>
          <div style={{ display: 'flex', gap: '6px', flex: 'none' }}>
            <button type="button" onClick={() => this.pick(-1)} aria-label="Previous agent" style={ROUND}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" onClick={() => this.pick(1)} aria-label="Next agent" style={ROUND}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <button type="button" onClick={() => this.sound()} aria-label="Sound effects" aria-pressed={!mute} style={ROUND}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 9h4l5-4v14l-5-4H4z" />
                <path d={mute ? 'M16 9l5 6M21 9l-5 6' : 'M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11'} />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    );
  }
}
