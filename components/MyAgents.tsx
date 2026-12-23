'use client';
import { Fragment } from 'react';
import View from './View';
import Agent from './Agent';
import Nav from './Nav';
import Note from './Note';
import { call, say } from './client';

const DOT = { Active: '#00a05a', Training: '#e0a800', Paused: '#a7acb8' };
const POSE = { Active: 'idle', Training: 'write', Paused: 'sleep' };
const TINT = ['#fbdfec', '#efe4fd', '#fff3c4', '#d9f1ff', '#cdf3ee', '#ffdde1'];
const LAB = '/labs';

export default class MyAgents extends View {
  constructor(p) {
    super(p);
    this.state = { tab: 'All', all: null, error: '' };
  }
  componentDidMount() {
    this.load();
  }
  async load() {
    this.setState({ error: '' });
    const r = await call('GET', 'boot');
    if (r.status === 401) return location.replace('/login');
    if (!r.ok) return this.setState({ error: say(r.error) });
    this.setState({
      all: r.agents.map((a, i) => {
        const st = a.running ? 'Training' : a.active === false ? 'Paused' : 'Active';
        return { name: a.name, job: a.tag || a.role, look: a.look, st, dot: DOT[st], pose: POSE[st], bg: TINT[i % TINT.length] };
      }),
    });
  }
  view() {
    const { tab, all, error } = this.state;
    return {
      list: (all ?? []).filter((a) => tab === 'All' || a.st === tab),
      loading: !all && !error,
      error,
      retry: () => this.load(),
      showNew: !!all && tab === 'All',
      tabs: ['All', 'Active', 'Training', 'Paused'].map((t) => ({
        t,
        on: t === tab,
        bg: t === tab ? '#17171a' : '#f3f1ed',
        ink: t === tab ? '#ffffff' : '#17171a',
        pick: () => this.setState({ tab: t }),
      })),
    };
  }

  render() {
    const v = this.view();
    return (
      <div style={{ color: '#17171a', background: '#ffffff', width: '100%', minHeight: '100vh' }}>
        <Nav at="/my-agents" signed />
        <main
          style={{
            boxSizing: 'border-box',
            width: '100%',
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '40px clamp(16px, 3vw, 40px) 96px',
            display: 'grid',
            gap: '40px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <h1
              style={{ margin: '0', fontSize: 'clamp(40px, 5.4vw, 76px)', fontWeight: '600', letterSpacing: '-0.05em', lineHeight: '1.04' }}
            >
              My agents
            </h1>
            <a
              href={LAB}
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
              New agent
            </a>
          </div>
          <div role="group" aria-label="Show agents by status" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {v.tabs.map((o, i) => (
              <Fragment key={i}>
                <button
                  type="button"
                  onClick={o.pick}
                  aria-pressed={o.on}
                  style={{
                    minHeight: '44px',
                    padding: '0 18px',
                    borderRadius: '999px',
                    border: '0',
                    background: o.bg,
                    color: o.ink,
                    fontWeight: '500',
                    fontSize: '16px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {o.t}
                </button>
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(270px, 100%), 1fr))', gap: '36px 24px' }}>
            {v.list.map((a, i) => (
              <Fragment key={i}>
                <article style={{ display: 'grid', gap: '14px', alignContent: 'start' }}>
                  <div
                    style={{
                      height: '230px',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      background: a.bg,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'flex-end',
                    }}
                  >
                    <Agent who={a.who} look={a.look} pose={a.pose} w="184px" />
                  </div>
                  <div style={{ display: 'grid', gap: '4px' }}>
                    <h2 style={{ margin: '0', fontSize: '20px', fontWeight: '600', letterSpacing: '-0.02em' }}>{a.name}</h2>
                    <p className="two-lines" style={{ margin: '0', fontSize: '16px', color: '#55555e', lineHeight: '1.4' }}>
                      {a.job}
                    </p>
                    <p
                      style={{ margin: '6px 0 0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: '500' }}
                    >
                      <span style={{ width: '10px', height: '10px', background: a.dot }}></span>
                      {a.st}
                    </p>
                  </div>
                </article>
              </Fragment>
            ))}
            {v.showNew && (
              <>
                <a
                  href={LAB}
                  style={{
                    height: '230px',
                    borderRadius: '16px',
                    border: '2px dashed #b9b9c2',
                    boxSizing: 'border-box',
                    textDecoration: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                    alignContent: 'center',
                    gap: '14px',
                    fontSize: '17px',
                    fontWeight: '600',
                    color: '#17171a',
                  }}
                >
                  <svg viewBox="0 0 6 6" width="36" height="36" aria-hidden="true" shapeRendering="crispEdges">
                    <path fill="#17171a" d="M2 0h2v2h2v2H4v2H2V4H0V2h2z" />
                  </svg>
                  New agent
                </a>
              </>
            )}
          </div>
          {v.loading && <Note who="scout" pose="scan" text="Finding your agents" />}
          {v.error && <Note who="scout" pose="idle" face="doubt" text={v.error} act="Try again" onAct={v.retry} />}
        </main>
      </div>
    );
  }
}
