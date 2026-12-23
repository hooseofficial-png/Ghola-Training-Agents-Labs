// ส่วนกลางของงาน AI: ชนิดข้อมูล ราคาโมเดล และการปิดบังข้อมูลส่วนตัว
export type Db = { query: (sql: string, params?: unknown[]) => Promise<{ rows: any[] }> };
export type Env = { ANTHROPIC_API_KEY?: string; ANTHROPIC_BASE_URL?: string; AI_BUDGET_MS?: string };
export type Reason = 'off' | 'plan' | 'credits' | 'budget' | 'duplicate' | 'no_account' | 'unknown_action' | 'too_long' | 'refused' | 'cut' | 'claude' | 'timeout' | 'bad_answer';

// USD ต่อ 1 ล้าน token: [ขาเข้า, ขาออก, เขียน cache 5 นาที, อ่าน cache] · platform.claude.com/docs/en/about-claude/pricing
const PRICE: Record<string, [number, number, number, number]> = { 'claude-sonnet-5-5': [2, 10, 2.5, 0.1] };
// i = token ขาเข้าที่ไม่ได้ใช้ cache, o = ขาออก, w = เขียน cache, r = อ่าน cache
export const usd = (model: string, i: number, o: number, w = 0, r = 0) => { const p = PRICE[model]; return (i * p[0] + o * p[1] + w * p[2] + r * p[3]) / 1e6; };

// อีเมล เลขยาว 13-16 หลัก และเบอร์โทรไทย ถูกปิดก่อนส่งให้โมเดลทุกครั้ง
export const mask = (t: string) => t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '••••').replace(/\d(?:[ -]?\d){12,15}/g, '••••').replace(/(?:\+66|0)[ -]?\d(?:[ -]?\d){7,8}/g, '••••');
