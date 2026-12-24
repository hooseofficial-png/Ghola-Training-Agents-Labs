'use client';
import { Fragment } from 'react';
import View from './View';
import Agent from './Agent';
import Nav from './Nav';

const WORK = [
  ['Answer questions', 'From the knowledge you give it', 'scholar', 'write', '', '#efe4fd', 'It’s on page 12 of your manual.'],
  ['Summarise', 'Turns long text into the key points', 'reporter', 'write', '', '#fbdfec', 'Forty pages. Three things matter.'],
  ['Draft', 'Writes documents, messages and scripts', 'leonardo', 'write', '', '#f3eee2', 'First sketch is ready. Tear it apart.'],
  [
    'Pull out details',
    'Lists the names, dates and numbers in a text',
    'scout',
    'scan',
    '',
    '#d9f1ff',
    'Found the date, the total and the name.',
  ],
  ['Suggest ideas', 'Offers several takes from its own angle', 'chief', 'jump', '', '#ffe6ea', 'What if we did the opposite?'],
  ['Check work', 'Finds mistakes, conflicts and gaps', 'coder', 'look', 'doubt', '#e3e3ea', 'Page 2 and page 5 disagree.'],
];
const PAGE = [
  ['Walk around', 'Strolls along the edge of your page', 'sweeper', 'walk', '', '#d9f1ff', 'Just passing through.'],
  ['Greet', 'Says hello when someone opens the page', 'host', 'cheer', 'wink', '#fff3c4', 'Welcome! What brings you in?'],
  ['Lock the screen', 'Asks for a 6-digit code before opening', 'keeper', 'lock', '', '#cdf3ee', 'Six digits, please.'],
  [
    'Watch for trouble',
    'Notices odd clicking, bulk copying and trick prompts',
    'guard',
    'alert',
    'shout',
    '#ffdde1',
    'Hey! That’s a lot of copying.',
  ],
  [
    'Spot private data',
    'Looks for emails, phone numbers and keys left visible',
    'scout',
    'scan',
    'shock',
    '#d9f1ff',
    'There’s a phone number showing here.',
  ],
  ['Remind you to rest', 'Suggests a break every 30 minutes', 'reporter', 'sleep', '', '#fbdfec', 'Half an hour already. Rest your eyes.'],
  ['Report', 'Logs what happened and passes it on', 'guard', 'write', 'smile', '#ffdde1', 'All of it is in the log.'],
];
export default class Ability extends View {
  constructor(p) {
    super(p);
    this.state = { tab: 0, i: 0 };
    this.stage = (el) => {
      this.el = el;
    };
  }
  view() {
    const { tab, i } = this.state,
      set = tab ? PAGE : WORK,
      [, , who, pose, face, tint, say] = set[i];
    return {
      stage: this.stage,
      now: { who, pose, face, tint, say },
      list: set.map(([t, d, , , , c], k) => ({
        t,
        d,
        on: k === i,
        bg: k === i ? c : 'transparent',
        pick: () => {
          this.setState({ i: k });
          setTimeout(() => {
            if (this.el && this.el.getBoundingClientRect().bottom < 200) this.el.scrollIntoView();
          }, 60);
        },
      })),
      tabs: ['Does the work', 'Lives on your page'].map((t, k) => ({
        t,
        on: k === tab,
        bg: k === tab ? '#17171a' : '#f3f1ed',
        ink: k === tab ? '#ffffff' : '#17171a',
        pick: () => this.setState({ tab: k, i: 0 }),
      })),
    };
  }

  render() {
    const v = this.view();
    return (
      <div style={{ color: '#17171a', background: '#ffffff', width: '100%', minHeight: 'calc(100vh / var(--zoom, 1))', display: 'flex', flexDirection: 'column' }}>
        <Nav at="/ability" />
        <main
          style={{
            boxSizing: 'border-box',
            width: '100%',
            maxWidth: '1080px',
            margin: '0 auto',
            padding: '28px clamp(16px, 3vw, 32px) 64px',
            display: 'grid',
            gap: '24px',
            paddingBottom: '48px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <h1
              style={{ margin: '0', fontSize: 'clamp(24px, 2.4vw, 30px)', fontWeight: '600', letterSpacing: '-0.05em', lineHeight: '1.04' }}
            >
              Ability
            </h1>
            <div role="group" aria-label="Kind of ability" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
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
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap-reverse', gap: '20px 32px', alignItems: 'stretch' }}>
            <ul style={{ flex: '1 1 380px', minWidth: '0', listStyle: 'none', margin: '0', padding: '0', alignSelf: 'flex-end' }}>
              {v.list.map((a, i) => (
                <Fragment key={i}>
                  <li>
                    <button
                      type="button"
                      onClick={a.pick}
                      aria-pressed={a.on}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        border: '0',
                        borderRadius: '10px',
                        background: a.bg,
                        color: '#17171a',
                        padding: '10px 14px',
                        cursor: 'pointer',
                        display: 'grid',
                        gap: '2px',
                      }}
                    >
                      <span style={{ fontSize: '17px', fontWeight: '600', letterSpacing: '-0.03em' }}>{a.t}</span>
                      <span style={{ fontSize: '14px', color: '#4b4b53', lineHeight: '1.4' }}>{a.d}</span>
                    </button>
                  </li>
                </Fragment>
              ))}
            </ul>
            <div
              ref={v.stage}
              style={{
                flex: '1.3 1 420px',
                minWidth: '0',
                minHeight: '420px',
                borderRadius: '16px',
                background: v.now.tint,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '14px',
              }}
            >
              <p
                role="status"
                style={{
                  margin: '36px 24px 0',
                  maxWidth: 'min(420px, calc(100% - 60px))',
                  background: '#ffffff',
                  padding: '12px 16px',
                  fontSize: '16px',
                  fontWeight: '500',
                  lineHeight: '1.35',
                  textAlign: 'center',
                  boxShadow: '0 -6px 0 #ffffff, 0 6px 0 #ffffff, -6px 0 0 #ffffff, 6px 0 0 #ffffff',
                }}
              >
                {v.now.say}
              </p>
              <Agent who={v.now.who} pose={v.now.pose} face={v.now.face} w="min(300px, 70vw)" />
            </div>
          </div>
        </main>
      </div>
    );
  }
}
