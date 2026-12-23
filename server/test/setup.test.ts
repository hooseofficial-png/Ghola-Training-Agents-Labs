import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { handle } from '../src/api.ts';
import { signUp } from '../src/account.ts';
import { install } from './schema.ts';

// ข้อมูลเริ่มต้นของบัญชีกับ Postgres จริงในเครื่อง · เรียกผ่าน role ของแอป ไม่ใช่ผู้ดูแลฐาน
const base = process.env.TEST_DATABASE_URL ?? '', name = 'setup_' + process.pid, rt = 'setup_rt_' + process.pid;
let root: pg.Pool, db: pg.Pool, app: pg.Pool, n = 0;
const good = { first: 'มะลิ', last: '', age: '25–34', gender: '', username: 'mali_1', face: 'reporter', space: 'Mali Studio', size: 'Just me', role: 'Marketing', goals: ['Research'], heard: 'LINE' };
const person = async () => ({ id: await signUp(app, {}, { email: `p${++n}@lab.test`, name: '', pw: 'password-1' }), email: `p${n}@lab.test`, name: '', plan: 'free' });
const call = (u: any, m: string, path: string, b: any = {}) => { const [p, q] = path.split('?'); return handle(app, {} as any, u, m, p.split('/'), new URLSearchParams(q), b); };
before(async () => {
  assert.match(base, /localhost|127\.0\.0\.1/, 'ฐานในเครื่องเท่านั้น'); root = new pg.Pool({ connectionString: base }); await root.query('create database ' + name);
  const u = new URL(base); u.pathname = '/' + name; db = new pg.Pool({ connectionString: u.toString() }); await install(root, db, 2);
  await root.query(`create role ${rt} login in role ghola_app`); u.username = rt; app = new pg.Pool({ connectionString: u.toString() });
});
after(async () => { await app.end(); await db.end(); await root.query('drop database ' + name); await root.query('drop role ' + rt); await root.end(); });

test('เก็บคำตอบ อ่านกลับได้ แก้ได้ และตั้งชื่อที่แสดงใน Community', async () => {
  const u = await person(); assert.deepEqual((await call(u, 'GET', 'setup')).body, { setup: null });
  const r = await call(u, 'PUT', 'setup', good); assert.equal(r.status, 200); assert.deepEqual((await call(u, 'GET', 'setup')).body.setup, good);
  const me = (await call(u, 'GET', 'boot')).body.me; assert.equal(me.handle, 'mali_1'); assert.equal(me.look.hat, 'headset');
  assert.equal((await call(u, 'PUT', 'setup', { ...good, space: 'New Studio', age: '' })).body.setup.space, 'New Studio'); assert.equal((await db.query('select 1 from qs_setup')).rowCount, 1);
});
test('username ซ้ำไม่ได้ แม้กดพร้อมกัน และชื่อเดิมของตัวเองใช้ต่อได้', async () => {
  const [a, b, c] = [await person(), await person(), await person()], z = { ...good, username: 'same_name' };
  const r = await Promise.all([call(a, 'PUT', 'setup', z), call(b, 'PUT', 'setup', z)]); assert.deepEqual(r.map((x) => x.status).sort(), [200, 409]);
  const own = r[0].status === 200 ? a : b; assert.equal((await call(own, 'GET', 'setup/free?username=same_name')).status, 200); assert.equal((await call(c, 'GET', 'setup/free?username=same_name')).status, 409);
  assert.equal((await call(c, 'GET', 'setup/free?username=admin')).status, 409); assert.equal((await call(c, 'GET', 'setup/free?username=ไทย')).status, 400);
});
test('ข้อมูลผิดไม่ถูกเก็บ และของแต่ละบัญชีแยกกัน', async () => {
  const u = await person(), x = await person();
  for (const bad of [{ first: ' ' }, { first: 'ก'.repeat(61) }, { username: 'A b' }, { space: '' }, { size: 'ใหญ่' }, { role: '' }, { age: '12' }, { face: 'constructor' }, { goals: ['Research', 'Research'] }, { goals: ['Answer customers', 'Write drafts', 'Research', 'Track projects'] }, { goals: 'Research' }, { heard: {} }]) assert.equal((await call(u, 'PUT', 'setup', { ...good, username: 'fresh_1', ...bad })).status, 400, JSON.stringify(bad));
  assert.equal((await call(u, 'GET', 'setup')).body.setup, null); await call(u, 'PUT', 'setup', { ...good, username: 'fresh_1' }); assert.equal((await call(x, 'GET', 'setup')).body.setup, null);
  await call(u, 'DELETE', 'profile', { confirm: 'ลบข้อมูล' }); assert.equal((await call(u, 'GET', 'setup')).body.setup, null);
});
