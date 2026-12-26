'use client';
import { Fragment } from 'react';
import View from './View';
import Link from 'next/link';
import Agent from './Agent';
import { session } from './client';

export default class Nav extends View {
  constructor(p) {
    super(p);
    this.state = { open: false, signed: false, face: '' };
  }
  componentDidMount() {
    session().then((s) => this.setState({ signed: !!s.signed, face: s.face }));
  }
  view() {
    const at = this.props.at || '',
      signed = this.props.signed || this.state.signed;
    const links = [
      ['My agents', '/my-agents'],
      ['Ability', '/ability'],
      ['Community', '/community'],
    ].map(([t, f]) => ({ t, href: f, cur: at === f ? ('page' as const) : undefined, ink: at === f ? '#17171a' : '#55555e' }));
    return {
      links,
      open: this.state.open,
      signed,
      face: this.state.face || 'host',
      guest: !signed,
      toggle: () => this.setState({ open: !this.state.open }),
    };
  }

  render() {
    const v = this.view(),
      at = this.props.at || '';
    return (
      <header
        style={{
          color: '#17171a',
          position: 'relative',
          zIndex: '5',
          boxSizing: 'border-box',
          width: '100%',
          padding: '12px clamp(16px, 3vw, 32px)',
          borderBottom: at === '' ? 'none' : '1px solid #ececf0',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <div className="nav-lead" style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <Link href="/" aria-label="GHOLA home" style={{ display: 'block', lineHeight: '0' }}>
            <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#0000ff', display: 'block', flex: 'none' }}>
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" shapeRendering="crispEdges">
                <path fill="#fff" d="M6 8h4v4H6zM14 8h4v4h-4z" />
                <path fill="#000" d="M7 9h2v2H7zM15 9h2v2h-2zM6 14h12v2H6zM7 16h10v1H7zM9 17h6v2H9z" />
              </svg>
            </span>
          </Link>

          <nav aria-label="Main" className="nav-links">
            {v.links.map((l, i) => (
              <Fragment key={i}>
                <Link
                  href={l.href}
                  aria-current={l.cur}
                  style={{
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: '500',
                    minHeight: '34px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    whiteSpace: 'nowrap',
                    color: l.ink,
                  }}
                >
                  {l.t}
                </Link>
              </Fragment>
            ))}
          </nav>
        </div>

        <Link
          href="/"
          className={v.signed ? undefined : 'nav-word'}
          style={{ fontSize: '17px', fontWeight: '700', letterSpacing: '-0.03em', textDecoration: 'none', color: '#17171a' }}
        >
          GHOLA
        </Link>

        <div style={{ flex: '1 1 0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
          {v.guest && (
            <>
              <Link
                href="/login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '10px',
                  fontWeight: '600',
                  fontSize: '14px',
                  textDecoration: 'none',
                  border: '0',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  minHeight: '36px',
                  padding: '0 14px',
                  background: '#ffffff',
                  color: '#17171a',
                  boxShadow: 'inset 0 0 0 1.5px #17171a',
                }}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '10px',
                  background: '#17171a',
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '14px',
                  textDecoration: 'none',
                  border: '0',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  minHeight: '36px',
                  padding: '0 14px',
                }}
              >
                Sign up
              </Link>
            </>
          )}
          {v.signed && (
            <>
              <a href="/labs#account" aria-label="Your account">
                <span
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '10px',
                    background: '#fff3c4',
                    overflow: 'hidden',
                    display: 'block',
                  }}
                >
                  <Agent who={v.face} w="44px" />
                </span>
              </a>
            </>
          )}

          <button
            className="nav-more"
            onClick={v.toggle}
            aria-expanded={v.open}
            aria-label="Menu"
            style={{ width: '34px', height: '34px', border: '0', background: 'none', padding: '10px', cursor: 'pointer' }}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" stroke="#17171a" strokeWidth="2">
              <path d="M3 8h18M3 16h18" />
            </svg>
          </button>
        </div>
        {v.open && (
          <>
            <nav
              aria-label="Menu"
              className="nav-more"
              style={{
                position: 'absolute',
                left: '12px',
                right: '12px',
                top: '84px',
                background: '#ffffff',
                borderRadius: '14px',
                padding: '12px 24px',
                boxShadow: '0 16px 48px rgba(23,23,26,.16)',
              }}
            >
              {v.links.map((l, i) => (
                <Fragment key={i}>
                  <Link
                    href={l.href}
                    style={{
                      textDecoration: 'none',
                      fontWeight: '500',
                      display: 'inline-flex',
                      alignItems: 'center',
                      whiteSpace: 'nowrap',
                      minHeight: '38px',
                      fontSize: '15px',
                      color: '#17171a',
                    }}
                  >
                    {l.t}
                  </Link>
                </Fragment>
              ))}
            </nav>
          </>
        )}
      </header>
    );
  }
}
