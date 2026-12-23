'use client';
import View from './View';
import { AG } from '@/public/ghola/engine.js';
import { LOOKS } from '@/server/src/options';

export default class Agent extends View {
  constructor(p) {
    super(p);
    this.t = Math.floor(Math.random() * 30);
    this.el = null;
    this.cv = (el) => {
      this.el = el;
      if (el) this.paint();
    };
  }
  paint() {
    if (!this.el) return;
    const k = LOOKS[this.props.who] || LOOKS.host,
      look = this.props.look || k;
    AG.draw(this.el.getContext('2d'), look, {
      pose: this.props.pose || 'idle',
      face: this.props.face || k.face || 'smile',
      t: this.mq && this.mq.matches ? 0 : this.t,
    });
  }
  componentDidMount() {
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.timer = setInterval(() => {
      if (!this.mq.matches) this.t++;
      this.paint();
    }, 120);
    this.paint();
  }
  componentDidUpdate() {
    this.paint();
  }
  componentWillUnmount() {
    clearInterval(this.timer);
  }
  view() {
    return { cv: this.cv, w: this.props.w || '100%', flip: this.props.flip ? -1 : 1, label: (this.props.who || 'host') + ' agent' };
  }

  render() {
    const v = this.view();
    return (
      <div style={{ width: v.w, lineHeight: '0', transform: `scaleX(${v.flip})` }}>
        <canvas
          ref={v.cv}
          width={AG.W}
          height={AG.H}
          role="img"
          aria-label={v.label}
          style={{ display: 'block', width: '100%', height: 'auto', imageRendering: 'pixelated' }}
        ></canvas>
      </div>
    );
  }
}
