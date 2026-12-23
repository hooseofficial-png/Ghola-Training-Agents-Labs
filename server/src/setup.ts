// ข้อมูลเริ่มต้นของบัญชี (หน้า /start): ชื่อ อายุ เพศ username พื้นที่ทำงาน งาน และที่มา
import { Err, tx, type Pool, type User } from './store.ts';
import { AGES, GENDERS, SIZES, ROLES, GOALS, HEARD, FACES, LOOKS, USERNAME } from './options.ts';

const RESERVED = ['ghola', 'admin', 'support'];
const COLS = 'first_name as first, last_name as last, age, gender, username, face, space, size, role, goals, heard';
export type Setup = { first: string; last: string; age: string; gender: string; username: string; face: string; space: string; size: string; role: string; goals: string[]; heard: string };

export const getSetup = async (db: Pool, id: string): Promise<Setup | null> => (await db.query(`select ${COLS} from qs_setup where account_id = $1`, [id])).rows[0] ?? null;

const name = (v: unknown) => {
  if (typeof v !== 'string' || !USERNAME.test(v)) throw new Err(400, 'username', 'username ใช้ a-z 0-9 และ _ ยาว 3 ถึง 20 ตัว');
  return v;
};
const taken = () => new Err(409, 'taken', 'username นี้มีคนใช้แล้ว');
export async function freeName(db: Pool, id: string, v: unknown) {
  const u = name(v);
  if (RESERVED.includes(u) || (await db.query('select 1 from qs_setup where username = $1 and account_id <> $2', [u, id])).rowCount) throw taken();
}

const text = (v: unknown, max: number, what: string, must = false) => {
  const t = typeof v === 'string' ? v.trim() : '';
  if (must && !t) throw new Err(400, 'empty', `ต้องใส่${what}`);
  if (t.length > max) throw new Err(400, 'long', `${what}ยาวเกิน ${max} ตัวอักษร`);
  return t;
};
const one = (v: unknown, list: string[], what: string, must = false) => {
  if (!must && (v === undefined || v === '')) return '';
  if (typeof v !== 'string' || !list.includes(v)) throw new Err(400, 'choice', `เลือก${what}จากรายการ`);
  return v;
};

export async function putSetup(db: Pool, u: User, b: any): Promise<Setup> {
  const goals = b.goals === undefined ? [] : b.goals;
  if (!Array.isArray(goals) || goals.length > 3 || new Set(goals).size !== goals.length || !goals.every((g) => GOALS.includes(g))) throw new Err(400, 'choice', 'เลือกงานได้ไม่เกิน 3 อย่างจากรายการ');
  const row = [
    u.id, text(b.first, 60, 'ชื่อ', true), text(b.last, 60, 'นามสกุล'), one(b.age, AGES, 'ช่วงอายุ'), one(b.gender, GENDERS, 'เพศ'), name(b.username),
    one(b.face, FACES, 'ตัวละคร', true), text(b.space, 80, 'ชื่อพื้นที่ทำงาน', true), one(b.size, SIZES, 'ขนาดบริษัท', true), one(b.role, ROLES, 'อาชีพ', true), goals, one(b.heard, HEARD, 'ที่มา'),
  ];
  await freeName(db, u.id, b.username);
  const { body, hat } = LOOKS[b.face];
  try {
    return await tx(db, async (c) => {
      const s = (await c.query(`insert into qs_setup (account_id, first_name, last_name, age, gender, username, face, space, size, role, goals, heard) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
        on conflict (account_id) do update set first_name = excluded.first_name, last_name = excluded.last_name, age = excluded.age, gender = excluded.gender, username = excluded.username, face = excluded.face,
          space = excluded.space, size = excluded.size, role = excluded.role, goals = excluded.goals, heard = excluded.heard, updated_at = now() returning ${COLS}`, row)).rows[0];
      // ชื่อและหน้าตาที่คนอื่นเห็นใน Community
      await c.query('insert into qs_profiles (account_id, handle, look) values ($1,$2,$3) on conflict (account_id) do update set handle = excluded.handle, look = excluded.look, updated_at = now()', [u.id, b.username, JSON.stringify({ body, hat })]);
      return s;
    });
  } catch (e: any) { if (e?.code === '23505') throw taken(); throw e; } // สองคนกดพร้อมกัน
}
