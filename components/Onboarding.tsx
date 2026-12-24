'use client';
import { Fragment } from 'react';
import View from './View';
import Link from 'next/link';
import Agent from './Agent';
import { call, forget, say } from './client';
import { AGES, GENDERS, SIZES, ROLES, GOALS, HEARD, USERNAME } from '@/server/src/options';

const FACES = [
  ['host', 'Host', '#fff3c4'],
  ['scholar', 'Scholar', '#efe4fd'],
  ['reporter', 'Reporter', '#fbdfec'],
  ['leonardo', 'Leonardo', '#f3eee2'],
  ['sweeper', 'Sweeper', '#d9f1ff'],
  ['guard', 'Guard', '#ffdde1'],
];
const NONE = { first: '', last: '', age: '', gender: '', username: '', face: 'host', space: '', size: '', role: '', goals: [], heard: '' };

export default class Onboarding extends View {
  constructor(p) {
    super(p);
    this.state = { ...NONE, step: 1, busy: false, error: '' };
    this.top = (el) => {
      this.el = el;
    };
  }
  async componentDidMount() {
    const r = await call('GET', 'setup');
    if (r.status === 401) return location.replace('/signup');
    if (!r.ok) return this.setState({ error: say(r.error) });
    if (r.setup) this.setState(r.setup);
  }
  async next() {
    const { step, busy, first, last, age, gender, username, face, space, size, role, goals, heard } = this.state;
    if (busy) return;
    if (step === 3 || step === 6) {
      this.setState({ busy: true, error: '' });
      const r =
        step === 3
          ? await call('GET', 'setup/free?username=' + username)
          : await call('PUT', 'setup', { first, last, age, gender, username, face, space, size, role, goals, heard });
      this.setState({ busy: false });
      if (r.status === 401) return location.replace('/login');
      if (!r.ok) return this.go(r.error === 'taken' ? 3 : step, say(r.error)); // ชื่อถูกใช้ไประหว่างกรอก: กลับไปแก้ที่ข้อ 3
      if (step === 6) forget();
    }
    this.go(step + 1);
  }
  go(step, error = '') {
    this.setState({ step, error });
    setTimeout(() => {
      if (this.el && this.el.getBoundingClientRect().top < 0) this.el.scrollIntoView();
    }, 60);
  }
  view() {
    const s = this.state,
      n = s.step,
      set = (k) => (e) => this.setState({ [k]: e.target.value });
    const opts = (list, k) =>
      list.map((t) => {
        const many = Array.isArray(s[k]),
          on = many ? s[k].includes(t) : s[k] === t;
        return {
          t,
          on,
          bg: on ? '#17171a' : '#ffffff',
          ink: on ? '#ffffff' : '#17171a',
          line: on ? '#17171a' : '#cfcec9',
          pick: () =>
            this.setState({ [k]: many ? (on ? s[k].filter((x) => x !== t) : s[k].length < 3 ? s[k].concat(t) : s[k]) : on ? '' : t }),
        };
      });
    const first = s.first.trim(),
      userOk = USERNAME.test(s.username);
    const ok = [false, !!first, true, userOk, !!s.space.trim() && !!s.size, !!s.role, true][n];
    const face = FACES.find((f) => f[0] === s.face);
    const scenes: any[] = [
      null,
      {
        who: 'host',
        bg: '#ffe07a',
        pose: first ? 'cheer' : 'idle',
        face: first ? 'smile' : 'wink',
        say: first ? `Nice to meet you, ${first}!` : 'Hi! I’m Host. And you are?',
      },
      {
        who: 'reporter',
        bg: '#f9c3dc',
        pose: 'write',
        face: '',
        say: s.age || s.gender ? 'Noted. You can change this later.' : 'I’ll take notes. Skip whatever you like.',
      },
      {
        who: s.face,
        bg: face[2],
        pose: userOk ? 'cheer' : 'look',
        face: '',
        say: s.error
          ? 'Someone got there first. Try another.'
          : userOk
            ? `@${s.username}. That suits us.`
            : 'Pick a face. I’m trying yours on.',
      },
      {
        who: 'sweeper',
        bg: '#b9e6ff',
        pose: ok ? 'cheer' : 'idle',
        face: '',
        say: s.space.trim() ? `${s.space.trim()} is swept and ready.` : 'I’m tidying a room for you.',
      },
      {
        who: 'scholar',
        bg: '#dcc8fb',
        pose: s.role ? 'write' : 'look',
        face: '',
        say: s.goals.length
          ? 'I know just the agents for that.'
          : s.role
            ? 'Good. And what should we take off your plate?'
            : 'Tell me the job. I’ll study up.',
      },
      {
        who: 'guard',
        bg: '#ffb9c1',
        pose: s.heard ? 'cheer' : 'idle',
        face: s.heard ? 'smile' : 'angry',
        say: s.heard ? 'Checks out. Go right in.' : 'Halt! Who sent you here?',
      },
      { bg: '#8fd8ff', say: `Welcome to the team, ${first || 'friend'}!` },
    ];
    const skip = (n === 2 && !s.age && !s.gender) || (n === 6 && !s.heard);
    return {
      top: this.top,
      first: s.first,
      last: s.last,
      user: s.username,
      ws: s.space,
      setFirst: set('first'),
      setLast: set('last'),
      setWs: set('space'),
      setUser: (e) => this.setState({ error: '', username: e.target.value.toLowerCase().replace(/\s/g, '_') }),
      userNote: !s.username || userOk ? '3 to 20 letters, numbers or _' : 'Use 3 to 20 English letters, numbers or _',
      userInk: !s.username || userOk ? '#6a6a73' : '#b4232c',
      ages: opts(AGES, 'age'),
      genders: opts(GENDERS, 'gender'),
      sizes: opts(SIZES, 'size'),
      roles: opts(ROLES, 'role'),
      goals: opts(GOALS, 'goals'),
      heards: opts(HEARD, 'heard'),
      faces: FACES.map(([who, t, bg]) => ({
        who,
        t,
        bg,
        on: s.face === who,
        line: s.face === who ? '#17171a' : bg,
        pick: () => this.setState({ face: who }),
      })),
      s1: n === 1,
      s2: n === 2,
      s3: n === 3,
      s4: n === 4,
      s5: n === 5,
      s6: n === 6,
      done: n === 7,
      asking: n < 7,
      ok,
      no: !ok,
      canBack: n > 1,
      back: () => this.go(n - 1),
      next: () => this.next(),
      busy: s.busy,
      error: s.error,
      edit: () => this.go(1),
      nextT: s.busy ? 'One moment' : skip ? 'Skip' : n === 6 ? 'Finish' : 'Next',
      where: `Step ${n} of 6`,
      dots: [1, 2, 3, 4, 5, 6].map((i) => ({ w: i === n ? '36px' : '12px', c: i <= n ? '#17171a' : '#dddcd7' })),
      sc: scenes[n],
      call: first || 'friend',
      sum: [
        ['Name', `${first} ${s.last}`.trim()],
        ['Username', s.username && '@' + s.username],
        ['Workspace', s.space && `${s.space}, ${s.size === 'Just me' ? 'just me' : s.size + ' people'}`],
        ['Role', s.role],
        ['Help with', s.goals.join(', ')],
      ]
        .filter((r) => r[1])
        .map(([k, v]) => ({ k, v })),
      crew: ['guard', 'scholar', 'leonardo', 'reporter', 'host', 'sweeper'].map((who, i) => ({
        who,
        pose: i % 3 === 1 ? 'jump' : 'cheer',
      })),
    };
  }

  render() {
    const v = this.view();
    return (
      <div
        style={{ color: '#17171a', width: '100%', minHeight: 'calc(100vh / var(--zoom, 1))', background: '#ffffff', display: 'flex', flexWrap: 'wrap-reverse' }}
      >
        <main
          ref={v.top}
          style={{
            boxSizing: 'border-box',
            flex: '1 1 460px',
            minWidth: '0',
            minHeight: '640px',
            padding: '24px clamp(16px, 3vw, 40px) 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minHeight: '34px' }}>
            <Link href="/" aria-label="GHOLA home" style={{ display: 'block', lineHeight: '0' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#0000ff', display: 'block', flex: 'none' }}>
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" shapeRendering="crispEdges">
                  <path fill="#fff" d="M6 8h4v4H6zM14 8h4v4h-4z" />
                  <path fill="#000" d="M7 9h2v2H7zM15 9h2v2h-2zM6 14h12v2H6zM7 16h10v1H7zM9 17h6v2H9z" />
                </svg>
              </span>
            </Link>
            {v.asking && (
              <>
                <div role="img" aria-label={v.where} style={{ flex: '1', display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                  {v.dots.map((d, i) => (
                    <Fragment key={i}>
                      <span style={{ width: d.w, height: '12px', background: d.c }}></span>
                    </Fragment>
                  ))}
                </div>
              </>
            )}
          </div>
          <div style={{ width: 'min(440px, 100%)', margin: 'auto', display: 'grid', gap: '20px' }}>
            {v.s1 && (
              <>
                <section style={{ display: 'grid', gap: '18px' }}>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    <h1
                      style={{
                        margin: '0',
                        fontSize: 'clamp(24px, 2.2vw, 28px)',
                        fontWeight: '600',
                        letterSpacing: '-0.045em',
                        lineHeight: '1.06',
                        textWrap: 'balance',
                      }}
                    >
                      What should we call you?
                    </h1>
                    <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#55555e', textWrap: 'pretty' }}>
                      Your agents will use this name when they talk to you.
                    </p>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '16px' }}>
                    <div style={{ display: 'grid', gap: '8px' }}>
                      <label htmlFor="ob-first" style={{ fontSize: '14px', fontWeight: '600' }}>
                        First name
                      </label>
                      <input
                        id="ob-first"
                        maxLength={60}
                        autoComplete="given-name"
                        placeholder=""
                        value={v.first}
                        onChange={v.setFirst}
                        style={{
                          boxSizing: 'border-box',
                          width: '100%',
                          minHeight: '42px',
                          borderRadius: '10px',
                          border: '1px solid #d9d8d3',
                          background: '#ffffff',
                          padding: '0 13px',
                          fontSize: '15px',
                          color: '#17171a',
                        }}
                      />
                    </div>
                    <div style={{ display: 'grid', gap: '8px' }}>
                      <label htmlFor="ob-last" style={{ fontSize: '14px', fontWeight: '600' }}>
                        Last name <span style={{ fontWeight: '400', color: '#6a6a73' }}>(optional)</span>
                      </label>
                      <input
                        id="ob-last"
                        maxLength={60}
                        autoComplete="family-name"
                        placeholder=""
                        value={v.last}
                        onChange={v.setLast}
                        style={{
                          boxSizing: 'border-box',
                          width: '100%',
                          minHeight: '42px',
                          borderRadius: '10px',
                          border: '1px solid #d9d8d3',
                          background: '#ffffff',
                          padding: '0 13px',
                          fontSize: '15px',
                          color: '#17171a',
                        }}
                      />
                    </div>
                  </div>
                </section>
              </>
            )}
            {v.s2 && (
              <>
                <section style={{ display: 'grid', gap: '18px' }}>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    <h1
                      style={{
                        margin: '0',
                        fontSize: 'clamp(24px, 2.2vw, 28px)',
                        fontWeight: '600',
                        letterSpacing: '-0.045em',
                        lineHeight: '1.06',
                        textWrap: 'balance',
                      }}
                    >
                      A little about you
                    </h1>
                    <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#55555e', textWrap: 'pretty' }}>
                      This helps us set the right tone. Leave out anything you’d rather not share.
                    </p>
                  </div>
                  <fieldset style={{ border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                    <legend style={{ padding: '0', marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>
                      Your age <span style={{ fontWeight: '400', color: '#6a6a73' }}>(optional)</span>
                    </legend>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {v.ages.map((o, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            onClick={o.pick}
                            aria-pressed={o.on}
                            style={{
                              minHeight: '36px',
                              padding: '0 13px',
                              borderRadius: '10px',
                              border: `1px solid ${o.line}`,
                              background: o.bg,
                              color: o.ink,
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {o.t}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset style={{ border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                    <legend style={{ padding: '0', marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>
                      Your gender <span style={{ fontWeight: '400', color: '#6a6a73' }}>(optional)</span>
                    </legend>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {v.genders.map((o, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            onClick={o.pick}
                            aria-pressed={o.on}
                            style={{
                              minHeight: '36px',
                              padding: '0 13px',
                              borderRadius: '10px',
                              border: `1px solid ${o.line}`,
                              background: o.bg,
                              color: o.ink,
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {o.t}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                </section>
              </>
            )}
            {v.s3 && (
              <>
                <section style={{ display: 'grid', gap: '18px' }}>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    <h1
                      style={{
                        margin: '0',
                        fontSize: 'clamp(24px, 2.2vw, 28px)',
                        fontWeight: '600',
                        letterSpacing: '-0.045em',
                        lineHeight: '1.06',
                        textWrap: 'balance',
                      }}
                    >
                      Choose your username
                    </h1>
                    <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#55555e', textWrap: 'pretty' }}>
                      This is how the community finds you and your agents.
                    </p>
                  </div>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <label htmlFor="ob-user" style={{ fontSize: '14px', fontWeight: '600' }}>
                      Username
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span
                        aria-hidden="true"
                        style={{ position: 'absolute', left: '14px', top: '10px', fontSize: '15px', color: '#6a6a73' }}
                      >
                        @
                      </span>
                      <input
                        id="ob-user"
                        maxLength={20}
                        autoComplete="username"
                        placeholder=""
                        value={v.user}
                        onChange={v.setUser}
                        style={{
                          boxSizing: 'border-box',
                          width: '100%',
                          minHeight: '42px',
                          borderRadius: '10px',
                          border: '1px solid #d9d8d3',
                          background: '#ffffff',
                          padding: '0 13px',
                          fontSize: '15px',
                          color: '#17171a',
                          paddingLeft: '34px',
                        }}
                      />
                    </div>
                    <p style={{ margin: '0', fontSize: '13px', color: v.userInk }}>{v.userNote}</p>
                  </div>
                  <fieldset style={{ border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                    <legend style={{ padding: '0', marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>Your character</legend>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
                      {v.faces.map((f, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            onClick={f.pick}
                            aria-pressed={f.on}
                            aria-label={f.t}
                            style={{
                              height: '82px',
                              padding: '0',
                              borderRadius: '10px',
                              border: `3px solid ${f.line}`,
                              background: f.bg,
                              overflow: 'hidden',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'flex-end',
                              cursor: 'pointer',
                            }}
                          >
                            <Agent who={f.who} w="70px" />
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                </section>
              </>
            )}
            {v.s4 && (
              <>
                <section style={{ display: 'grid', gap: '18px' }}>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    <h1
                      style={{
                        margin: '0',
                        fontSize: 'clamp(24px, 2.2vw, 28px)',
                        fontWeight: '600',
                        letterSpacing: '-0.045em',
                        lineHeight: '1.06',
                        textWrap: 'balance',
                      }}
                    >
                      Set up your workspace
                    </h1>
                    <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#55555e', textWrap: 'pretty' }}>
                      The home for your agents, their training and your team.
                    </p>
                  </div>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <label htmlFor="ob-ws" style={{ fontSize: '14px', fontWeight: '600' }}>
                      Workspace name
                    </label>
                    <input
                      id="ob-ws"
                      maxLength={80}
                      autoComplete="organization"
                      placeholder="Your company or project"
                      value={v.ws}
                      onChange={v.setWs}
                      style={{
                        boxSizing: 'border-box',
                        width: '100%',
                        minHeight: '42px',
                        borderRadius: '10px',
                        border: '1px solid #d9d8d3',
                        background: '#ffffff',
                        padding: '0 13px',
                        fontSize: '15px',
                        color: '#17171a',
                      }}
                    />
                  </div>
                  <fieldset style={{ border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                    <legend style={{ padding: '0', marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>Company size</legend>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {v.sizes.map((o, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            onClick={o.pick}
                            aria-pressed={o.on}
                            style={{
                              minHeight: '36px',
                              padding: '0 13px',
                              borderRadius: '10px',
                              border: `1px solid ${o.line}`,
                              background: o.bg,
                              color: o.ink,
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {o.t}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                </section>
              </>
            )}
            {v.s5 && (
              <>
                <section style={{ display: 'grid', gap: '18px' }}>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    <h1
                      style={{
                        margin: '0',
                        fontSize: 'clamp(24px, 2.2vw, 28px)',
                        fontWeight: '600',
                        letterSpacing: '-0.045em',
                        lineHeight: '1.06',
                        textWrap: 'balance',
                      }}
                    >
                      What do you work as?
                    </h1>
                    <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#55555e', textWrap: 'pretty' }}>
                      We’ll suggest agents that fit the job.
                    </p>
                  </div>
                  <fieldset style={{ border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                    <legend style={{ padding: '0', marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>Your role</legend>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {v.roles.map((o, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            onClick={o.pick}
                            aria-pressed={o.on}
                            style={{
                              minHeight: '36px',
                              padding: '0 13px',
                              borderRadius: '10px',
                              border: `1px solid ${o.line}`,
                              background: o.bg,
                              color: o.ink,
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {o.t}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset style={{ border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                    <legend style={{ padding: '0', marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>
                      What should your agents help with? <span style={{ fontWeight: '400', color: '#6a6a73' }}>(up to 3)</span>
                    </legend>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {v.goals.map((o, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            onClick={o.pick}
                            aria-pressed={o.on}
                            style={{
                              minHeight: '36px',
                              padding: '0 13px',
                              borderRadius: '10px',
                              border: `1px solid ${o.line}`,
                              background: o.bg,
                              color: o.ink,
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {o.t}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                </section>
              </>
            )}
            {v.s6 && (
              <>
                <section style={{ display: 'grid', gap: '18px' }}>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    <h1
                      style={{
                        margin: '0',
                        fontSize: 'clamp(24px, 2.2vw, 28px)',
                        fontWeight: '600',
                        letterSpacing: '-0.045em',
                        lineHeight: '1.06',
                        textWrap: 'balance',
                      }}
                    >
                      How did you hear about us?
                    </h1>
                    <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#55555e', textWrap: 'pretty' }}>
                      Last question, then you’re in.
                    </p>
                  </div>
                  <fieldset style={{ border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                    <legend style={{ padding: '0', marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>
                      Pick one <span style={{ fontWeight: '400', color: '#6a6a73' }}>(optional)</span>
                    </legend>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {v.heards.map((o, i) => (
                        <Fragment key={i}>
                          <button
                            type="button"
                            onClick={o.pick}
                            aria-pressed={o.on}
                            style={{
                              minHeight: '36px',
                              padding: '0 13px',
                              borderRadius: '10px',
                              border: `1px solid ${o.line}`,
                              background: o.bg,
                              color: o.ink,
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {o.t}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                </section>
              </>
            )}
            {v.done && (
              <>
                <section style={{ display: 'grid', gap: '18px' }}>
                  <h1
                    style={{
                      margin: '0',
                      fontSize: 'clamp(28px, 2.8vw, 34px)',
                      fontWeight: '600',
                      letterSpacing: '-0.045em',
                      lineHeight: '1.05',
                      textWrap: 'balance',
                    }}
                  >
                    You’re in, {v.call}
                  </h1>
                  <dl style={{ margin: '0', display: 'grid', borderTop: '1px solid #e4e3df' }}>
                    {v.sum.map((r, i) => (
                      <Fragment key={i}>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '130px minmax(0, 1fr)',
                            gap: '16px',
                            padding: '14px 0',
                            borderBottom: '1px solid #e4e3df',
                            fontSize: '14px',
                          }}
                        >
                          <dt style={{ color: '#6a6a73' }}>{r.k}</dt>
                          <dd style={{ margin: '0', fontWeight: '500', overflowWrap: 'anywhere' }}>{r.v}</dd>
                        </div>
                      </Fragment>
                    ))}
                  </dl>
                  <Link
                    href="/my-agents"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 16px',
                      borderRadius: '10px',
                      background: '#17171a',
                      color: '#ffffff',
                      fontWeight: '600',
                      textDecoration: 'none',
                      border: '0',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      minHeight: '42px',
                      fontSize: '15px',
                    }}
                  >
                    Create my first agent
                  </Link>
                  <button
                    type="button"
                    onClick={v.edit}
                    style={{
                      minHeight: '34px',
                      border: '0',
                      background: 'none',
                      fontWeight: '600',
                      fontSize: '14px',
                      color: '#55555e',
                      cursor: 'pointer',
                    }}
                  >
                    Change my answers
                  </button>
                </section>
              </>
            )}
            {v.error && (
              <p role="alert" style={{ margin: '0', fontSize: '14px', color: '#b4232c' }}>
                {v.error}
              </p>
            )}
            {v.asking && (
              <>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {v.canBack && (
                    <>
                      <button
                        type="button"
                        onClick={v.back}
                        aria-label="Back"
                        style={{
                          flex: 'none',
                          width: '64px',
                          height: '64px',
                          borderRadius: '50%',
                          border: '1px solid #d9d8d3',
                          background: '#ffffff',
                          cursor: 'pointer',
                          display: 'grid',
                          placeItems: 'center',
                          padding: '0',
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="#17171a" strokeWidth="2.2">
                          <path d="M15 5l-7 7 7 7" />
                        </svg>
                      </button>
                    </>
                  )}
                  {v.ok && (
                    <>
                      <button
                        type="button"
                        onClick={v.next}
                        aria-busy={v.busy}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0 16px',
                          borderRadius: '10px',
                          background: '#17171a',
                          color: '#ffffff',
                          fontWeight: '600',
                          textDecoration: 'none',
                          border: '0',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          flex: '1',
                          minHeight: '42px',
                          fontSize: '15px',
                        }}
                      >
                        {v.nextT}
                      </button>
                    </>
                  )}
                  {v.no && (
                    <>
                      <button
                        type="button"
                        disabled
                        style={{
                          width: '100%',
                          minHeight: '42px',
                          borderRadius: '10px',
                          border: '0',
                          background: '#f0efec',
                          color: '#6f6e6a',
                          fontWeight: '600',
                          fontSize: '15px',
                          flex: '1',
                        }}
                      >
                        Next
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </main>
        <aside
          style={{
            flex: '1 1 460px',
            minWidth: '0',
            minHeight: '260px',
            background: v.sc.bg,
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '18px',
          }}
        >
          <p
            role="status"
            style={{
              position: 'relative',
              boxSizing: 'border-box',
              margin: '32px 24px 0',
              maxWidth: 'min(440px, calc(100% - 48px))',
              background: '#ffffff',
              padding: '20px 26px',
              fontSize: 'clamp(18px, 1.7vw, 24px)',
              fontWeight: '500',
              lineHeight: '1.35',
              textAlign: 'center',
              overflowWrap: 'anywhere',
              boxShadow: '0 -6px 0 #ffffff, 0 6px 0 #ffffff, -6px 0 0 #ffffff, 6px 0 0 #ffffff',
            }}
          >
            {v.sc.say}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                bottom: '-18px',
                width: '12px',
                height: '12px',
                marginLeft: '-6px',
                background: '#ffffff',
              }}
            ></span>
          </p>
          {v.asking && (
            <>
              <Agent who={v.sc.who} pose={v.sc.pose} face={v.sc.face} w="clamp(140px, 22vw, 320px)" />
            </>
          )}
          {v.done && (
            <>
              <div
                style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', width: 'min(400px, 70%)', marginTop: '20px' }}
              >
                {v.crew.map((c, i) => (
                  <Fragment key={i}>
                    <Agent who={c.who} pose={c.pose} w="100%" />
                  </Fragment>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>
    );
  }
}
