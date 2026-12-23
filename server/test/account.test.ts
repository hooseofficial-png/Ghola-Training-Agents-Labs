import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import * as A from '../src/account.ts';
import { install } from './schema.ts';

// บัญชีของ GHOLA กับ Postgres จริงในเครื่อง · สร้างฐานใหม่ทุกครั้งแล้วลบทิ้ง
const base = process.env.TEST_DATABASE_URL ?? '', name = 'lab_' + process.pid, env: A.GEnv = { SECRET: 's'.repeat(40), OWNER: 'boss@lab.test', ANTHROPIC_API_KEY: 'x' };
let root: pg.Pool, db: pg.Pool;
const err = (s: number, c?: string) => (e: any) => e.status === s && (!c || e.code === c), one = async (d: pg.Pool, q: string, p: any[] = []) => (await d.query(q, p)).rows[0];
before(async () => {
  assert.match(base, /localhost|127\.0\.0\.1/, 'ฐานในเครื่องเท่านั้น'); root = new pg.Pool({ connectionString: base }); await root.query('create database ' + name);
  const u = new URL(base); u.pathname = '/' + name; db = new pg.Pool({ connectionString: u.toString(), options: '-c timezone=Asia/Bangkok' });
  // Neon สร้าง schema นี้ให้เอง การลงโครงสร้างของเราต้องไม่แตะ
  await db.query('create schema neon_auth; create table neon_auth.user (id int); insert into neon_auth.user values (7)');
  await install(root, db);
  assert.equal((await one(db, 'select id from neon_auth.user')).id, 7);
});
after(async () => { await db.end(); await root.query('drop database ' + name); await root.end(); });

test('สมัคร ยืนยัน เข้า ออก: credits ครั้งเดียว และ session เก็บแค่ hash', async () => {
  const id = await A.signUp(db, env, { email: 'may.lab@gmail.com', name: 'เมย์', pw: 'password-1' }), t = await A.openSession(db, id); let u = await A.userBy(db, t); assert.deepEqual([u!.plan, u!.credits, u!.verified], ['free', 0, false]); assert.equal((await db.query('select 1 from qs_sessions where token_hash = $1', [t])).rowCount, 0);
  assert.equal((await A.verifyBy(db, env, await A.mint(db, id, 'verify'))).credits, 100); assert.equal((await A.verified(db, env, id)).credits, 0); const b = await A.signUp(db, env, { email: 'maylab+2@gmail.com', name: '', pw: 'password-1' }); assert.equal((await A.verified(db, env, b)).credits, 0);
  await assert.rejects(A.signUp(db, env, { email: 'May.Lab@gmail.com', name: '', pw: 'password-1' }), err(409)); assert.equal(await A.passIn(db, 'may.lab@gmail.com', 'password-1'), id); await A.closeSession(db, t); assert.equal(await A.userBy(db, t), null); assert.equal(await A.userBy(db, 'x'), null);
  for (const x of [{ email: 'bad', pw: 'password-1' }, { email: 'a@b.co', pw: 'short' }]) await assert.rejects(A.signUp(db, env, { name: '', ...x }), err(400));
});
test('ลืมรหัส ล็อก Google และโควตา', async () => {
  const id = await A.signUp(db, env, { email: 'x@lab.test', name: '', pw: 'password-1' }), t = await A.openSession(db, id); for (let i = 0; i < 5; i++) await assert.rejects(A.passIn(db, 'x@lab.test', 'nope-nope'), err(401)); await assert.rejects(A.passIn(db, 'x@lab.test', 'password-1'), err(429));
  const r = await A.mint(db, id, 'reset'); await assert.rejects(A.resetBy(db, env, r, 'short'), err(400)); await A.resetBy(db, env, r, 'password-2'); await assert.rejects(A.resetBy(db, env, r, 'password-3'), err(410)); assert.equal(await A.userBy(db, t), null); assert.equal(await A.passIn(db, 'X@lab.test', 'password-2'), id);
  const v = await A.signUp(db, env, { email: 'v@lab.test', name: '', pw: 'attacker-1' }); assert.equal(await A.googleIn(db, env, { email: 'v@lab.test', name: 'v' }), v); await assert.rejects(A.passIn(db, 'v@lab.test', 'attacker-1'), err(401)); const b = await A.googleIn(db, env, { email: 'boss@lab.test', name: 'b' }); assert.equal((await one(db, 'select plan from qs_accounts where id = $1', [b])).plan, 'owner');
  const l = await Promise.allSettled(Array.from({ length: 12 }, () => A.limit(db, env, 'k', '1.2.3.4', 5, 60))); assert.equal(l.filter((x) => x.status === 'fulfilled').length, 5); await db.query('update qs_settings set signup_open = false'); await assert.rejects(A.signUp(db, env, { email: 'n@lab.test', name: '', pw: 'password-1' }), err(403)); await db.query('update qs_settings set signup_open = true');
});

test('คำขอเดิมคิดเงินครั้งเดียว ไม่สำเร็จคืน credits และหยุดที่เพดานงบ', async () => {
  await db.query('update qs_settings set ai_enabled = true, month_cap_usd = 0.02'); const id = (await one(db, "insert into qs_accounts (plan, credits_left) values ('plus', 20) returning id")).id, go = (r: string, h = 0.01) => one(db, "select qs_ai_begin($1,$2,'qs_chat','m',$3) s", [r, id, h]).then((x) => x.s), left = async () => (await one(db, 'select credits_left c from qs_accounts where id = $1', [id])).c;
  assert.equal(await go('r1'), 'ok'); assert.equal(await left(), 8); assert.equal(await go('r1'), 'duplicate'); assert.equal(await left(), 8); assert.equal(await go('r2'), 'credits'); for (let i = 0; i < 2; i++) await db.query("select qs_ai_end('r1',false,0,0,0,'x')"); assert.equal(await left(), 20); assert.equal(await go('r3', 0.03), 'budget');
});
