'use client';
import { Fragment } from 'react';
import View from './View';
import Link from 'next/link';
import Agent from './Agent';
import Nav from './Nav';

// x, y, size (px at 1440), shape, turn, opacity, tile colour, agent, pose, face, keep on phones
const T: any[][] = [
  [-2, 25, 124, 1.05, 12, 1, '#dfe0ff', 'blank', 'look', '', 0],
  [15, 20, 116, 1, 24, 1, '#ffdde1', 'guard', 'idle', '', 1],
  [33, 12, 92, 1, -34, 0.3, '#fbdfec', 'reporter', 'idle', '', 0],
  [56, 13, 58, 1, 8, 0.3, '#d9f1ff', 'sweeper', 'idle', '', 0],
  [74, 17, 110, 1, -16, 0.85, '#fff3c4', 'host', 'cheer', '', 0],
  [87, 16, 124, 1, -14, 1, '#d9f1ff', 'scout', 'scan', '', 1],
  [11.5, 47, 104, 1.2, 3, 0.6, '#efe4fd', 'chief', 'idle', '', 0],
  [-3, 60, 112, 0.95, -4, 1, '#1d1830', 'coder', 'write', '', 0],
  [89.5, 45, 88, 0.68, 4, 1, '#e6ddcb', 'leonardo', 'write', '', 0],
  [75, 54, 100, 0.9, 12, 0.45, '#ffdde1', 'guard', 'look', 'cool', 0],
  [15, 76, 88, 1, -22, 1, '#cdf3ee', 'keeper', 'lock', '', 1],
  [1, 85, 104, 1.1, -18, 1, '#fbdfec', 'reporter', 'cheer', '', 0],
  [29.5, 72, 78, 1.25, -28, 0.4, '#fff3c4', 'host', 'sleep', '', 0],
  [68, 78, 84, 1, 42, 0.55, '#dfe0ff', 'blank', 'idle', 'wink', 0],
  [40, 87, 92, 0.8, 20, 0.4, '#e6ddcb', 'leonardo', 'idle', '', 0],
  [54.5, 91, 104, 1.05, -10, 0.8, '#efe4fd', 'scholar', 'jump', '', 0],
  [84, 74, 134, 1, 14, 1, '#d9f1ff', 'sweeper', 'walk', '', 1],
  [96, 88, 110, 1, -12, 1, '#fff3c4', 'chief', 'cheer', '', 0],
];
const B = ['#0000ff', '#00b39f', '#ed2b83', '#29b6ff', '#ffc800', '#f52232', '#8235e8', '#ffa3b5'],
  G = ['#dfe0ff', '#cdf3ee', '#fbdfec', '#d9f1ff', '#fff3c4', '#ffdde1', '#efe4fd', '#ffe6ea'];
const HATS = ['antenna', 'beret', 'cap', 'crown', 'headset', 'beanie', 'guard', 'none'],
  FITS = ['tie', 'badge', 'coat', 'apron', 'plain'];
// the box types one line after another, a new one every 3 seconds; phones get lines that fit
const EVERY = 3000,
  TYPE = 1100,
  WIPE = 350;
const LINES = [
  'An agent that answers customers',
  'Create your own agentics for your workspace',
  'Train deep with your own knowledge',
  'Turn your manual into a teammate',
  'Put an agent on your own website',
];
const SHORT = ['Answers customers', 'For your workspace', 'Learns your work', 'Knows your manual', 'Lives on your site'];
export default class Landing extends View {
  constructor(p) {
    super(p);
    this.state = { n: 0, hop: false, narrow: null };
    this.box = (el) => {
      this.el = el;
    };
    this.idea = (el) => {
      this.input = el;
    };
    this.cta = (el) => {
      this.start = el;
    };
  }
  componentDidMount() {
    const fit = () => {
      if (!this.el) return;
      const n = this.el.clientWidth < 760;
      if (n !== this.state.narrow) this.setState({ narrow: n });
    };
    this.ro = new ResizeObserver(fit);
    if (this.el) this.ro.observe(this.el);
    fit();
    this.still = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.t0 = performance.now();
    this.typing = setInterval(() => this.type(), 40);
  }
  type() {
    if (!this.input || this.input.value) return;
    const list = this.state.narrow ? SHORT : LINES,
      ms = performance.now() - this.t0,
      at = ms % EVERY,
      line = list[Math.floor(ms / EVERY) % list.length];
    const part = this.still.matches ? 1 : at < TYPE ? at / TYPE : at > EVERY - WIPE ? (EVERY - at) / WIPE : 1;
    const caret = !this.still.matches && (part < 1 || at % 800 < 400) ? '|' : '';
    const text = line.slice(0, Math.ceil(line.length * part)) + caret;
    if (this.input.placeholder !== text) this.input.placeholder = text;
  }
  componentWillUnmount() {
    if (this.ro) this.ro.disconnect();
    clearInterval(this.typing);
    clearTimeout(this.hopT);
  }
  view() {
    const { n, hop, narrow } = this.state,
      b = (n + 4) % 8;
    const phone = [
      [-4, 13],
      [80, 12],
      [4, 84],
      [72, 82],
    ];
    const tiles = (narrow === null ? [] : narrow ? T.filter((t) => t[10]) : T).map(([x, y, s, a, r, o, bg, who, pose, face], i) => {
      const k = narrow ? 0.68 : 1,
        [px, py] = narrow ? phone[i] : [x, y];
      return {
        x: px + '%',
        y: py + '%',
        s: Math.round(s * k) + 'px',
        a,
        r: r + 'deg',
        o,
        bg,
        who,
        pose,
        face,
        w: Math.round(Math.min(s, s / a) * k * 0.98) + 'px',
        d: 5 + ((i * 7) % 5) + 's',
      };
    });
    const mine = {
      bg: G[b],
      pose: hop ? 'jump' : 'idle',
      look: {
        body: B[b],
        suit: B[(b + 5 + n) % 8] === B[b] ? '#1d2b5c' : B[(b + 5 + n) % 8],
        trim: B[(b + 1) % 8],
        hat: HATS[n % 8],
        outfit: FITS[n % 5],
        tool: 'none',
      },
    };
    return {
      box: this.box,
      idea: this.idea,
      cta: this.cta,
      tiles,
      mine,
      stop: (e) => {
        e.preventDefault();
        if (this.start) this.start.click();
      },
      shuffle: () => {
        clearTimeout(this.hopT);
        this.setState({ n: n + 1, hop: true });
        this.hopT = setTimeout(() => this.setState({ hop: false }), 720);
      },
      picks: [
        { who: 'leonardo', name: 'Leonardo da Vinci', job: 'Creative work', bg: '#f3eee2' },
        { who: 'scholar', name: 'Scholar', job: 'Answers from your manual', bg: '#efe4fd' },
        { who: 'reporter', name: 'Reporter', job: 'Progress and deadlines', bg: '#fbdfec' },
        { who: 'sweeper', name: 'Sweeper', job: 'Unused and duplicate files', bg: '#d9f1ff' },
      ],
    };
  }

  render() {
    const v = this.view();
    return (
      <div ref={v.box} style={{ color: '#17171a', background: '#f7f6f3', width: '100%', overflow: 'hidden' }}>
        <section style={{ position: 'relative', overflow: 'hidden', minHeight: '860px', display: 'flex', flexDirection: 'column' }}>
          {v.tiles.map((t, i) => (
            <Fragment key={i}>
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: t.x,
                  top: t.y,
                  width: t.s,
                  aspectRatio: t.a,
                  opacity: t.o,
                  transform: `rotate(${t.r})`,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '18%',
                    overflow: 'hidden',
                    background: t.bg,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-end',
                    animation: `drift ${t.d} ease-in-out infinite alternate`,
                  }}
                >
                  <Agent who={t.who} pose={t.pose} face={t.face} w={t.w} />
                </div>
              </div>
            </Fragment>
          ))}
          <Nav />
          <div
            style={{
              position: 'relative',
              flex: '1',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '36px',
              padding: '40px 16px 96px',
              textAlign: 'center',
            }}
          >
            <h1
              style={{
                margin: '0',
                fontSize: 'clamp(42px, 6.3vw, 92px)',
                fontWeight: '600',
                letterSpacing: '-0.055em',
                lineHeight: '1.06',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <span>Create your</span>
              <span style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0 0.28em' }}>
                <span>Agentics agents</span>
                <span aria-hidden="true" style={{ display: 'inline-flex', fontSize: 'inherit' }}>
                  <span
                    style={{
                      width: '1.02em',
                      height: '1.02em',
                      borderRadius: '0.24em',
                      background: '#efe4fd',
                      overflow: 'hidden',
                      transform: 'rotate(-5deg)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'flex-end',
                    }}
                  >
                    <Agent who="scholar" w="0.98em" />
                  </span>
                  <span
                    style={{
                      width: '1.02em',
                      height: '1.02em',
                      marginLeft: '-0.2em',
                      borderRadius: '0.24em',
                      background: v.mine.bg,
                      border: '3px solid #f7f6f3',
                      overflow: 'hidden',
                      transform: 'rotate(5deg)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'flex-end',
                    }}
                  >
                    <Agent look={v.mine.look} pose={v.mine.pose} w="0.98em" />
                  </span>
                </span>
              </span>
            </h1>
            <form
              onSubmit={v.stop}
              style={{
                boxSizing: 'border-box',
                width: 'min(720px, 100%)',
                padding: '9px',
                borderRadius: '999px',
                background: '#efeeea',
                border: '1px solid #dfddd7',
                display: 'flex',
                gap: '8px',
              }}
            >
              <label
                htmlFor="idea"
                style={{
                  flex: '1',
                  minWidth: '0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'clamp(8px, 1vw, 14px)',
                  background: '#ffffff',
                  borderRadius: '999px',
                  padding: '0 clamp(16px, 2vw, 26px)',
                  minHeight: '70px',
                }}
              >
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" shapeRendering="crispEdges" style={{ flex: 'none' }}>
                  <path
                    fill="#74747d"
                    d="M4 18h3v3H4zM7 15h3v3H7zM10 12h3v3h-3zM13 9h3v3h-3zM16 6h3v3h-3zM18 1h2v4h-2zM20 9h3v2h-3zM10 4h3v2h-3z"
                  />
                </svg>
                <input
                  id="idea"
                  aria-label="What should your agent do?"
                  ref={v.idea}
                  placeholder="An agent that answers customers"
                  style={{
                    flex: '1',
                    minWidth: '0',
                    width: '100%',
                    border: '0',
                    outlineOffset: '8px',
                    background: 'none',
                    fontSize: 'clamp(16px, 1.5vw, 21px)',
                    color: '#17171a',
                  }}
                />
              </label>
              <button
                type="button"
                onClick={v.shuffle}
                aria-label="Try another look for your agent"
                title="Try another look"
                style={{
                  flex: 'none',
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  border: '0',
                  background: '#ffffff',
                  cursor: 'pointer',
                  padding: '0',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <svg viewBox="0 0 12 12" width="38" height="38" aria-hidden="true" shapeRendering="crispEdges">
                  <path fill="#ffc800" d="M5 0h2v2H5z" />
                  <path fill="#f52232" d="M8 2h2v2H8z" />
                  <path fill="#ed2b83" d="M10 5h2v2h-2z" />
                  <path fill="#8235e8" d="M8 8h2v2H8z" />
                  <path fill="#0000ff" d="M5 10h2v2H5z" />
                  <path fill="#29b6ff" d="M2 8h2v2H2z" />
                  <path fill="#00b39f" d="M0 5h2v2H0z" />
                  <path fill="#965b36" d="M2 2h2v2H2z" />
                </svg>
              </button>
            </form>
            <Link
              ref={v.cta}
              href="/signup"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '999px',
                background: '#17171a',
                color: '#ffffff',
                fontWeight: '600',
                textDecoration: 'none',
                border: '0',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                minHeight: '64px',
                padding: '0 34px',
                fontSize: '18px',
              }}
            >
              Create an agent for free
            </Link>
          </div>
          <a
            href="#how"
            aria-label="See how it works"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: '24px',
              marginLeft: '-24px',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: '#ffffff',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="#17171a" strokeWidth="2.2">
              <path d="M5 9l7 7 7-7" />
            </svg>
          </a>
        </section>
        <section id="how" style={{ background: '#ffffff', padding: 'clamp(64px, 8vw, 120px) clamp(16px, 5vw, 72px)' }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'grid', gap: '56px' }}>
            <h2
              style={{
                margin: '0',
                fontSize: 'clamp(34px, 4.4vw, 60px)',
                fontWeight: '600',
                letterSpacing: '-0.045em',
                lineHeight: '1.04',
                textWrap: 'balance',
                maxWidth: '16ch',
              }}
            >
              From blank face to working teammate
            </h2>
            <ol
              style={{
                listStyle: 'none',
                margin: '0',
                padding: '0',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
                gap: '40px 28px',
              }}
            >
              <li style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div
                  style={{
                    background: '#dfe0ff',
                    borderRadius: '24px',
                    height: '280px',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                  }}
                >
                  <Agent who="blank" w="230px" />
                </div>
                <h3 style={{ margin: '0', fontSize: '24px', fontWeight: '600', letterSpacing: '-0.02em' }}>Give it a face</h3>
                <p
                  style={{
                    margin: '-8px 0 0',
                    fontSize: '17px',
                    lineHeight: '1.5',
                    color: '#55555e',
                    maxWidth: '34ch',
                    textWrap: 'pretty',
                  }}
                >
                  Pick the colour, hat, outfit and expression. Name it and write down its job.
                </p>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div
                  style={{
                    background: '#efe4fd',
                    borderRadius: '24px',
                    height: '280px',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                  }}
                >
                  <Agent who="scholar" w="230px" pose="write" />
                </div>
                <h3 style={{ margin: '0', fontSize: '24px', fontWeight: '600', letterSpacing: '-0.02em' }}>Teach it your work</h3>
                <p
                  style={{
                    margin: '-8px 0 0',
                    fontSize: '17px',
                    lineHeight: '1.5',
                    color: '#55555e',
                    maxWidth: '34ch',
                    textWrap: 'pretty',
                  }}
                >
                  Add your documents and examples, then train it and see how it scores.
                </p>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div
                  style={{
                    background: '#fff3c4',
                    borderRadius: '24px',
                    height: '280px',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                  }}
                >
                  <Agent who="host" w="230px" pose="cheer" />
                </div>
                <h3 style={{ margin: '0', fontSize: '24px', fontWeight: '600', letterSpacing: '-0.02em' }}>Put it to work</h3>
                <p
                  style={{
                    margin: '-8px 0 0',
                    fontSize: '17px',
                    lineHeight: '1.5',
                    color: '#55555e',
                    maxWidth: '34ch',
                    textWrap: 'pretty',
                  }}
                >
                  Give it a key and call it from your own site or app. Pause it any time.
                </p>
              </li>
            </ol>
          </div>
        </section>
        <section style={{ background: '#ffdde1', padding: '0 clamp(16px, 5vw, 72px)' }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '24px 64px' }}>
            <div style={{ flex: '1 1 380px', minWidth: '0', padding: '72px 0', display: 'grid', gap: '24px', justifyItems: 'start' }}>
              <h2
                style={{
                  margin: '0',
                  fontSize: 'clamp(34px, 4.4vw, 60px)',
                  fontWeight: '600',
                  letterSpacing: '-0.045em',
                  lineHeight: '1.04',
                  textWrap: 'balance',
                }}
              >
                Every ability has a switch
              </h2>
              <p style={{ margin: '0', fontSize: '19px', lineHeight: '1.5', maxWidth: '40ch', textWrap: 'pretty' }}>
                Turn on what an agent may do: answer, summarise, check documents, or stand guard on your page. What you leave off, it can’t
                do.
              </p>
              <Link
                href="/ability"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '52px',
                  padding: '0 28px',
                  borderRadius: '999px',
                  background: '#17171a',
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '16px',
                  textDecoration: 'none',
                  border: '0',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                See all abilities
              </Link>
            </div>
            <div
              style={{
                flex: '1 1 340px',
                minWidth: '0',
                alignSelf: 'flex-end',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-end',
              }}
            >
              <Agent who="guard" w="min(420px, 78vw)" pose="alert" face="shout" />
            </div>
          </div>
        </section>
        <section style={{ background: '#ffffff', padding: 'clamp(64px, 8vw, 120px) clamp(16px, 5vw, 72px)' }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'grid', gap: '48px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <h2
                style={{
                  margin: '0',
                  fontSize: 'clamp(34px, 4.4vw, 60px)',
                  fontWeight: '600',
                  letterSpacing: '-0.045em',
                  lineHeight: '1.04',
                  textWrap: 'balance',
                  maxWidth: '15ch',
                }}
              >
                Start from one the community made
              </h2>
              <Link
                href="/community"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '52px',
                  padding: '0 28px',
                  borderRadius: '999px',
                  background: '#17171a',
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '16px',
                  textDecoration: 'none',
                  border: '0',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Open Community
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '32px 24px' }}>
              {v.picks.map((p, i) => (
                <Fragment key={i}>
                  <Link href="/community" style={{ textDecoration: 'none', color: '#17171a', display: 'grid', gap: '14px' }}>
                    <span
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'flex-end',
                        height: '220px',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        background: p.bg,
                      }}
                    >
                      <Agent who={p.who} w="180px" />
                    </span>
                    <span style={{ display: 'grid', gap: '2px' }}>
                      <strong style={{ fontSize: '19px', fontWeight: '600' }}>{p.name}</strong>
                      <span style={{ color: '#55555e', fontSize: '16px' }}>{p.job}</span>
                    </span>
                  </Link>
                </Fragment>
              ))}
            </div>
          </div>
        </section>
        <section
          style={{
            background: '#8fd8ff',
            padding: 'clamp(64px, 7vw, 100px) 16px 0',
            textAlign: 'center',
            display: 'grid',
            gap: '32px',
            justifyItems: 'center',
          }}
        >
          <h2
            style={{
              margin: '0',
              fontWeight: '600',
              letterSpacing: '-0.045em',
              lineHeight: '1.04',
              textWrap: 'balance',
              fontSize: 'clamp(40px, 6vw, 84px)',
            }}
          >
            Meet your first agent
          </h2>
          <Link
            href="/signup"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '999px',
              background: '#17171a',
              color: '#ffffff',
              fontWeight: '600',
              textDecoration: 'none',
              border: '0',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              minHeight: '64px',
              padding: '0 34px',
              fontSize: '18px',
            }}
          >
            Create an agent for free
          </Link>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', marginTop: '16px', maxWidth: '100%' }}>
            <Agent who="guard" w="clamp(84px, 13vw, 190px)" pose="idle" />
            <Agent who="scholar" w="clamp(84px, 13vw, 190px)" pose="write" />
            <Agent who="host" w="clamp(84px, 13vw, 190px)" pose="cheer" />
            <Agent who="leonardo" w="clamp(84px, 13vw, 190px)" pose="idle" />
            <Agent who="reporter" w="clamp(84px, 13vw, 190px)" pose="cheer" flip />
            <Agent who="sweeper" w="clamp(84px, 13vw, 190px)" pose="walk" flip />
          </div>
        </section>
        <footer
          style={{
            background: '#17171a',
            color: '#ffffff',
            padding: '36px clamp(16px, 5vw, 72px)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px 32px',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontWeight: '700',
              fontSize: '20px',
              letterSpacing: '-0.03em',
              marginRight: 'auto',
            }}
          >
            <span style={{ width: '32px', height: '32px', borderRadius: '9px', background: '#0000ff', display: 'block', flex: 'none' }}>
              <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true" shapeRendering="crispEdges">
                <path fill="#fff" d="M6 8h4v4H6zM14 8h4v4h-4z" />
                <path fill="#000" d="M7 9h2v2H7zM15 9h2v2h-2zM6 14h12v2H6zM7 16h10v1H7zM9 17h6v2H9z" />
              </svg>
            </span>
            GHOLA
          </span>
          <Link href="/my-agents" style={{ color: '#ffffff', textDecoration: 'none', padding: '10px 0' }}>
            My agents
          </Link>
          <Link href="/ability" style={{ color: '#ffffff', textDecoration: 'none', padding: '10px 0' }}>
            Ability
          </Link>
          <Link href="/community" style={{ color: '#ffffff', textDecoration: 'none', padding: '10px 0' }}>
            Community
          </Link>
          <Link href="/login" style={{ color: '#ffffff', textDecoration: 'none', padding: '10px 0' }}>
            Log in
          </Link>
        </footer>
      </div>
    );
  }
}
