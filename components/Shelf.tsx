'use client';
import View from './View';
import Agent from './Agent';

const SETS = {
  login: [
    { who: 'scholar', pose: 'write', bg: '#efe4fd' },
    { who: 'host', pose: 'cheer', bg: '#fff3c4', name: 'Host, greets every new customer.' },
    { who: 'reporter', pose: 'idle', bg: '#fbdfec' },
  ],
  signup: [
    { who: 'reporter', pose: 'idle', bg: '#fbdfec' },
    { who: 'leonardo', pose: 'write', bg: '#e6ddcb', name: 'Leonardo, sketches before he answers.' },
    { who: 'sweeper', pose: 'walk', bg: '#d9f1ff' },
  ],
  reset: [
    { who: 'sweeper', pose: 'idle', bg: '#d9f1ff' },
    { who: 'guard', pose: 'lock', bg: '#ffdde1', name: 'Security guard, keeps the keys.' },
    { who: 'scholar', pose: 'look', bg: '#efe4fd' },
  ],
};
export default class Shelf extends View {
  view() {
    const s = SETS[this.props.show] || SETS.login;
    return { top: s[0], mid: s[1], end: s[2] };
  }

  render() {
    const v = this.view();
    return (
      <aside
        aria-label="Agents from the community"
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
          gap: '24px',
        }}
      >
        <div
          style={{
            flex: 'none',
            width: '36%',
            aspectRatio: '1.7',
            borderRadius: '6px',
            background: v.top.bg,
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
          }}
        >
          <Agent who={v.top.who} pose={v.top.pose} w="clamp(110px, 12vw, 180px)" />
        </div>
        <div
          style={{
            flex: 'none',
            width: '56%',
            aspectRatio: '0.86',
            borderRadius: '6px',
            background: v.mid.bg,
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
          }}
        >
          <Agent who={v.mid.who} pose={v.mid.pose} w="clamp(180px, 25vw, 400px)" />
        </div>
        <div
          style={{
            flex: 'none',
            width: '21%',
            aspectRatio: '0.9',
            borderRadius: '6px',
            background: v.end.bg,
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
          }}
        >
          <Agent who={v.end.who} pose={v.end.pose} w="clamp(70px, 9vw, 130px)" />
        </div>
        <p
          style={{ position: 'absolute', left: '32px', bottom: '28px', margin: '0', fontSize: '14px', lineHeight: '1.4', maxWidth: '28%' }}
        >
          {v.mid.name}
          <br />
          Made by GHOLA
        </p>
      </aside>
    );
  }
}
