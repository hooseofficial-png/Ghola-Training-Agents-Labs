'use client';
import { Fragment } from 'react';
import View from './View';
import Agent from './Agent';
import Nav from './Nav';
import Note from './Note';
import { call, say, session } from './client';

// ตัวตั้งต้นของ GHOLA ใน qs_public_agents: ผู้เยี่ยมชมเห็นชุดนี้ ของสมาชิกเห็นเมื่อเข้าสู่ระบบ
const STARTERS = [
  ['leonardo', 'Leonardo da Vinci', 'Looks at your work through observation and experiment', 'Creative', '#f3eee2', 'idle'],
  ['guard', 'Mod Security Guard', 'Watches the door, checks codes and asks who’s there', 'System care', '#ffdde1', 'idle'],
  ['sweeper', 'Sweeper', 'Finds old files and leftover data worth clearing', 'System care', '#d9f1ff', 'walk'],
  ['scholar', 'Scholar', 'Answers from your manual, and says where it looked', 'Training', '#efe4fd', 'idle'],
  ['reporter', 'Reporter', 'Sums up the work and reminds you what’s due', 'Projects', '#fbdfec', 'idle'],
  ['host', 'Host', 'Welcomes new customers and asks what they need', 'Sales', '#fff3c4', 'cheer'],
].map(([who, name, job, group, bg, pose]) => ({
  key: 'quasar.' + who,
  who,
  look: undefined,
  name,
  job,
  group,
  bg,
  pose,
  by: 'GHOLA',
  liked: false,
}));
const GROUP = {
  ดูแลระบบ: 'System care',
  Production: 'Creative',
  'R&D · Training': 'Training',
  'Project management': 'Projects',
  ธุรกิจและการขาย: 'Sales',
  Assistance: 'Assistance',
  'Human resource': 'HR',
  เทคนิค: 'Technical',
};
const TINT = ['#fbdfec', '#efe4fd', '#fff3c4', '#d9f1ff', '#cdf3ee', '#ffdde1'];

export default class Community extends View {
  constructor(p) {
    super(p);
    this.state = { tab: 'All', q: '', all: STARTERS, signed: false, error: '' };
  }
  componentDidMount() {
    this.load();
  }
  async load() {
    this.setState({ error: '' });
    if (!(await session()).signed) return;
    const r = await call('GET', 'community');
    if (!r.ok) return this.setState({ signed: true, error: say(r.error) });
    this.setState({
      signed: true,
      all: r.agents.map((x, i) => {
        const own = STARTERS.find((s) => s.key === x.key);
        return own
          ? { ...own, liked: x.liked }
          : {
              key: x.key,
              look: x.a.look,
              name: x.a.name,
              job: x.a.tag || x.a.desc,
              group: GROUP[x.a.group],
              bg: TINT[i % TINT.length],
              pose: 'idle',
              by: x.by,
              liked: x.liked,
            };
      }),
    });
  }
  async like(a) {
    if (!this.state.signed) return location.assign('/signup');
    const mark = (liked) => this.setState((s) => ({ all: s.all.map((x) => (x.key === a.key ? { ...x, liked } : x)) }));
    mark(!a.liked);
    const r = await call('PUT', 'community/react', { id: a.key, kind: 'like', on: !a.liked });
    if (!r.ok) {
      mark(a.liked);
      this.setState({ error: say(r.error) });
    }
  }
  view() {
    const { tab, q, all, signed, error } = this.state,
      k = q.trim().toLowerCase();
    const list = all
      .filter((a) => (tab === 'All' || a.group === tab) && (a.name + ' ' + a.job).toLowerCase().includes(k))
      .map((a) => ({ ...a, on: a.liked, heart: a.liked ? '#f52232' : '#8a8a93', like: () => this.like(a) }));
    return {
      list,
      q,
      error,
      use: signed ? '/labs#community' : '/signup',
      none: !list.length,
      setQ: (e) => this.setState({ q: e.target.value }),
      clear: () => this.setState({ q: '', tab: 'All' }),
      tabs: ['All', ...new Set<string>(all.map((a) => a.group))].map((t) => ({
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
      <div style={{ color: '#17171a', background: '#ffffff', width: '100%', minHeight: 'calc(100vh / var(--zoom, 1))' }}>
        <Nav at="/community" />
        <main
          style={{
            boxSizing: 'border-box',
            width: '100%',
            maxWidth: '1080px',
            margin: '0 auto',
            padding: '28px clamp(16px, 3vw, 32px) 64px',
            display: 'grid',
            gap: '24px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <h1
              style={{ margin: '0', fontSize: 'clamp(24px, 2.4vw, 30px)', fontWeight: '600', letterSpacing: '-0.05em', lineHeight: '1.04' }}
            >
              Community
            </h1>
            <label
              htmlFor="find"
              style={{
                flex: '0 1 380px',
                minWidth: 'min(260px, 100%)',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                minHeight: '40px',
                padding: '0 13px',
                borderRadius: '10px',
                background: '#f3f1ed',
              }}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="#55555e" strokeWidth="2.2">
                <circle cx="10.500" cy="10.500" r="7" />
                <path d="M16 16l5 5" />
              </svg>
              <input
                id="find"
                aria-label="Search agents"
                placeholder="Search agents"
                value={v.q}
                onChange={v.setQ}
                style={{
                  flex: '1',
                  minWidth: '0',
                  border: '0',
                  background: 'none',
                  fontSize: '14px',
                  borderRadius: '6px',
                  outlineOffset: '6px',
                }}
              />
            </label>
          </div>
          <div role="group" aria-label="Kind of work" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {v.tabs.map((o, i) => (
              <Fragment key={i}>
                <button
                  type="button"
                  onClick={o.pick}
                  aria-pressed={o.on}
                  style={{
                    minHeight: '34px',
                    padding: '0 13px',
                    borderRadius: '10px',
                    border: '0',
                    background: o.bg,
                    color: o.ink,
                    fontWeight: '500',
                    fontSize: '14px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {o.t}
                </button>
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))', gap: '20px 16px' }}>
            {v.list.map((a, i) => (
              <Fragment key={i}>
                <article className="card" style={{ display: 'grid', gridTemplateRows: 'auto 1fr auto', gap: '10px' }}>
                  <div
                    style={{
                      height: '148px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: a.bg,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'flex-end',
                    }}
                  >
                    <Agent who={a.who} look={a.look} pose={a.pose} w="118px" />
                  </div>
                  <div style={{ display: 'grid', gap: '4px' }}>
                    <h2 style={{ margin: '0', fontSize: '16px', fontWeight: '600', letterSpacing: '-0.02em' }}>{a.name}</h2>
                    <p style={{ margin: '0', fontSize: '14px', color: '#55555e', lineHeight: '1.4' }} className="two-lines">
                      {a.job}
                    </p>
                    <p style={{ margin: '0', fontSize: '13px', color: '#6a6a73' }}>By {a.by}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a
                      href={v.use}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        minHeight: '34px',
                        padding: '0 13px',
                        borderRadius: '10px',
                        background: '#f3f1ed',
                        color: '#17171a',
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '14px',
                      }}
                    >
                      Use this agent
                    </a>
                    <button
                      type="button"
                      onClick={a.like}
                      aria-pressed={a.on}
                      aria-label={`Like ${a.name}`}
                      style={{
                        width: '34px',
                        height: '34px',
                        border: '0',
                        borderRadius: '50%',
                        background: '#f3f1ed',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                        padding: '0',
                      }}
                    >
                      <svg viewBox="0 0 9 8" width="20" height="18" aria-hidden="true" shapeRendering="crispEdges">
                        <path fill={a.heart} d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
                      </svg>
                    </button>
                  </div>
                </article>
              </Fragment>
            ))}
          </div>
          {v.none && <Note who="scout" pose="scan" face="doubt" text="No agent matches that" act="Show all agents" onAct={v.clear} />}
          {v.error && (
            <p role="alert" style={{ margin: '0', color: '#b4232c', fontSize: '14px' }}>
              {v.error}
            </p>
          )}
        </main>
      </div>
    );
  }
}
