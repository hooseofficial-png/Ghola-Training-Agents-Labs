'use client';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Shelf from './Shelf';
import { PILL } from './Note';
import { call, forget, say, session, type Session } from './client';

const FIELD = {
  boxSizing: 'border-box',
  width: '100%',
  minHeight: '42px',
  borderRadius: '10px',
  border: '1px solid #d9d8d3',
  background: '#ffffff',
  padding: '0 13px',
  fontSize: '15px',
  color: '#17171a',
} as const;
const QUIET = {
  justifySelf: 'center',
  minHeight: '34px',
  display: 'inline-flex',
  alignItems: 'center',
  textDecoration: 'none',
  color: '#55555e',
  fontWeight: '600',
  fontSize: '14px',
} as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

// โครงของหน้าบัญชี: ฟอร์มซ้าย ภาพตัวละครขวา
function Shell({ show, title, sub, children }: { show: string; title: string; sub: ReactNode; children: ReactNode }) {
  return (
    <div style={{ width: '100%', minHeight: 'calc(100vh / var(--zoom, 1))', background: '#ffffff', display: 'flex', flexWrap: 'wrap' }}>
      <main
        style={{
          boxSizing: 'border-box',
          flex: '1 1 420px',
          minWidth: '0',
          minHeight: '620px',
          padding: '24px clamp(16px, 3vw, 40px)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Link
          href="/"
          aria-label="GHOLA home"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            alignSelf: 'flex-start',
            textDecoration: 'none',
            color: '#17171a',
            fontWeight: '700',
            fontSize: '16px',
            letterSpacing: '-0.03em',
            minHeight: '34px',
          }}
        >
          <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#0000ff', display: 'block', flex: 'none' }}>
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" shapeRendering="crispEdges">
              <path fill="#fff" d="M6 8h4v4H6zM14 8h4v4h-4z" />
              <path fill="#000" d="M7 9h2v2H7zM15 9h2v2h-2zM6 14h12v2H6zM7 16h10v1H7zM9 17h6v2H9z" />
            </svg>
          </span>
          GHOLA
        </Link>
        <div style={{ width: 'min(340px, 100%)', margin: 'auto', padding: '32px 0', display: 'grid', gap: '16px' }}>
          <div style={{ textAlign: 'center', display: 'grid', gap: '8px', marginBottom: '16px' }}>
            <h1 style={{ margin: '0', fontSize: '24px', fontWeight: '600', letterSpacing: '-0.03em', lineHeight: '1.15' }}>{title}</h1>
            <p style={{ margin: '0', fontSize: '15px', color: '#55555e', lineHeight: '1.4' }}>{sub}</p>
          </div>
          {children}
        </div>
      </main>
      <div style={{ flex: '1 1 420px', minWidth: '0', position: 'relative', minHeight: '490px', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: '0' }}>
          <Shelf show={show} />
        </div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  type,
  auto,
  value,
  onChange,
}: {
  id: string;
  label: string;
  type: string;
  auto: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      id={id}
      name={id}
      type={type}
      aria-label={label}
      placeholder={label}
      autoComplete={auto}
      maxLength={254}
      required
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={FIELD}
    />
  );
}

function Password({ id, auto, value, onChange }: { id: string; auto: string; value: string; onChange: (v: string) => void }) {
  const [see, setSee] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input
        id={id}
        name={id}
        type={see ? 'text' : 'password'}
        aria-label="Password"
        placeholder="Password"
        autoComplete={auto}
        maxLength={200}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...FIELD, padding: '0 48px 0 13px' }}
      />
      <button
        type="button"
        onClick={() => setSee(!see)}
        aria-label="Show or hide password"
        aria-pressed={see}
        style={{
          position: 'absolute',
          right: '6px',
          top: '4px',
          width: '34px',
          height: '34px',
          border: '0',
          background: 'none',
          cursor: 'pointer',
          display: 'grid',
          placeItems: 'center',
          padding: '0',
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          aria-hidden="true"
          fill="none"
          stroke="#17171a"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {!see && <path d="M4 3l16 18" />}
        </svg>
      </button>
    </div>
  );
}

function Go({ ok, busy, children }: { ok: boolean; busy: boolean; children: ReactNode }) {
  const off = !ok || busy;
  return (
    <button
      type="submit"
      disabled={off}
      aria-busy={busy}
      style={{
        ...PILL,
        width: '100%',
        minHeight: '42px',
        fontSize: '15px',
        ...(off ? { background: '#f0efec', color: '#6f6e6a', cursor: 'default' } : {}),
      }}
    >
      {busy ? 'One moment' : children}
    </button>
  );
}

const Fault = ({ text }: { text: string }) =>
  text ? (
    <p role="alert" style={{ margin: '0', textAlign: 'center', fontSize: '14px', lineHeight: '1.4', color: '#b4232c' }}>
      {text}
    </p>
  ) : null;

const Or = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', color: '#6a6a73', fontSize: '13px' }}>
    <span style={{ flex: '1', height: '1px', background: '#e4e3df' }}></span>or
    <span style={{ flex: '1', height: '1px', background: '#e4e3df' }}></span>
  </div>
);

const Google = () => (
  <a
    href="/api/ghola/auth/google"
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      minHeight: '42px',
      borderRadius: '10px',
      border: '1px solid #d9d8d3',
      textDecoration: 'none',
      fontWeight: '600',
      fontSize: '14px',
      color: '#17171a',
      boxSizing: 'border-box',
    }}
  >
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.100 3.600l6.800-6.800C35.800 2.400 30.300 0 24 0 14.600 0 6.500 5.400 2.600 13.200l7.900 6.200C12.400 13.700 17.700 9.500 24 9.500z"
      />
      <path
        fill="#4285F4"
        d="M47 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z"
      />
      <path
        fill="#FBBC05"
        d="M10.500 28.600A14.500 14.500 0 0 1 9.700 24c0-1.600.3-3.200.8-4.600l-7.900-6.200A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z"
      />
    </svg>
    Continue with Google
  </a>
);

const after = (s: Session) => (s.setup ? '/my-agents' : '/start');

// เข้าสู่ระบบและสมัครใช้ขั้นตอนเดียวกัน · เข้าสู่ระบบอยู่แล้วพาไปต่อเลย
function useAccount(kind: 'in' | 'up') {
  const router = useRouter();
  const [can, setCan] = useState<Session>({}),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  useEffect(() => {
    session().then((s) => (s.signed ? router.replace(after(s)) : setCan(s)));
    const err = new URLSearchParams(location.search).get('err');
    if (err) {
      setError(say(err));
      history.replaceState(null, '', location.pathname);
    }
  }, [router]);
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const r = await call('POST', 'auth', { do: kind, email: email.trim(), password });
    if (!r.ok) {
      setBusy(false);
      return setError(say(r.error));
    }
    forget();
    router.replace(kind === 'up' ? '/start' : after(await session()));
  };
  return { can, email, setEmail, password, setPassword, busy, error, send };
}

const swap = { fontWeight: '600', textDecoration: 'none' } as const;

export function Login() {
  const a = useAccount('in');
  return (
    <Shell
      show="login"
      title="Welcome back"
      sub={
        <>
          Enter your details or{' '}
          <Link href="/signup" style={swap}>
            sign up
          </Link>
        </>
      }
    >
      <form onSubmit={a.send} noValidate style={{ display: 'grid', gap: '16px' }}>
        <Field id="email" label="Email" type="email" auto="username" value={a.email} onChange={a.setEmail} />
        <Password id="password" auto="current-password" value={a.password} onChange={a.setPassword} />
        <Fault text={a.error} />
        <Go ok={EMAIL.test(a.email.trim()) && !!a.password} busy={a.busy}>
          Next
        </Go>
      </form>
      {a.can.google && (
        <>
          <Or />
          <Google />
        </>
      )}
      <Link href="/reset-password" style={QUIET}>
        Forgot password?
      </Link>
    </Shell>
  );
}

export function Signup() {
  const a = useAccount('up'),
    closed = a.can.signup === false;
  return (
    <Shell
      show="signup"
      title="Create your account"
      sub={
        <>
          Enter your email or{' '}
          <Link href="/login" style={swap}>
            log in
          </Link>
        </>
      }
    >
      {a.can.google && (
        <>
          <Google />
          <Or />
        </>
      )}
      <form onSubmit={a.send} noValidate style={{ display: 'grid', gap: '16px' }}>
        <Field id="email" label="Email" type="email" auto="email" value={a.email} onChange={a.setEmail} />
        <Password id="password" auto="new-password" value={a.password} onChange={a.setPassword} />
        <p style={{ margin: '-6px 0 0', paddingLeft: '22px', fontSize: '13px', color: '#6a6a73' }}>At least 8 characters</p>
        <Fault text={closed ? say('closed') : a.error} />
        <Go ok={!closed && EMAIL.test(a.email.trim()) && a.password.length >= 8} busy={a.busy}>
          Next
        </Go>
      </form>
    </Shell>
  );
}

export function ResetPassword() {
  const [email, setEmail] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [sent, setSent] = useState(false);
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const r = await call('POST', 'auth', { do: 'forgot', email: email.trim() });
    setBusy(false);
    if (r.ok) setSent(true);
    else setError(say(r.error));
  };
  return (
    <Shell
      show="reset"
      title={sent ? 'Check your email' : 'Reset your password'}
      sub={sent ? `If ${email.trim()} has an account, the link is on its way` : 'We’ll email you a link to set a new one'}
    >
      {sent ? (
        <button
          type="button"
          onClick={() => setSent(false)}
          style={{ ...PILL, minHeight: '42px', fontSize: '15px', background: '#f0efec', color: '#17171a' }}
        >
          Use another email
        </button>
      ) : (
        <form onSubmit={send} noValidate style={{ display: 'grid', gap: '16px' }}>
          <Field id="email" label="Email" type="email" auto="email" value={email} onChange={setEmail} />
          <Fault text={error} />
          <Go ok={EMAIL.test(email.trim())} busy={busy}>
            Send link
          </Go>
        </form>
      )}
      <Link href="/login" style={QUIET}>
        Back to log in
      </Link>
    </Shell>
  );
}
