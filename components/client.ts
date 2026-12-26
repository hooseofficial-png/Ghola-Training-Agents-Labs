// เรียก API ของ GHOLA จากหน้าเว็บ
export type Session = { signup?: boolean; google?: boolean; mail?: boolean; signed?: boolean; setup?: boolean; face?: string };
export type Reply = { ok: boolean; status: number; error?: string; [key: string]: any };

let asked: Promise<Session> | null = null;
export const session = () => (asked ??= call('GET', 'auth').then((r) => (r.ok ? (r as Session) : {}) as Session));
export const forget = () => {
  asked = null;
};

export async function call(method: string, path: string, body?: unknown): Promise<Reply> {
  try {
    const r = await fetch('/api/ghola/' + path, {
      method,
      cache: 'no-store',
      headers: body ? { 'content-type': 'application/json' } : {},
      body: body && JSON.stringify(body),
    });
    return { ...(await r.json().catch(() => ({}))), ok: r.ok, status: r.status };
  } catch {
    return { ok: false, status: 0, error: 'network' };
  }
}

// หน้าชุดนี้เป็นภาษาอังกฤษ จึงแปลรหัสข้อผิดพลาดที่นี่
const SAY: Record<string, string> = {
  network: 'Can’t reach GHOLA. Check your connection and try again.',
  maintenance: 'GHOLA is being set up. Please come back soon.',
  bad: 'That email and password don’t match.',
  locked: 'Too many tries. Wait 15 minutes, then try again.',
  too_many: 'Too many tries. Wait a while, then try again.',
  exists: 'That email already has an account. Log in instead.',
  email: 'Check the email address.',
  password: 'Use 8 to 200 characters for the password.',
  mail_off: 'We can’t send email yet, so passwords can’t be reset right now.',
  closed: 'Sign up is closed for now.',
  day_cap: 'Sign up is full for today. Try again tomorrow.',
  taken: 'That username is taken. Try another.',
  username: 'Use 3 to 20 English letters, numbers or _.',
  signin: 'Your session ended. Log in again.',
  google_off: 'Google sign in isn’t available yet.',
  google_cancel: 'Google sign in was cancelled.',
  google_email: 'Verify your email with Google first.',
  google_state: 'That took too long. Try Google again.',
};
export const say = (code?: string) => SAY[code ?? ''] ?? 'Something went wrong. Try again.';
