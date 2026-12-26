import { readFileSync } from 'node:fs';
import type pg from 'pg';

// ลงโครงสร้างของ GHOLA ในฐานทดสอบ · role ghola_app ใช้ร่วมกันทั้งเครื่อง Postgres
// ไฟล์เทสต์รันพร้อมกัน จึงต้องต่อคิวด้วย lock ของฐานกลาง ไม่ให้สร้าง role ชนกัน
export async function install(root: pg.Pool, db: pg.Pool, times = 1) {
  const c = await root.connect();
  try {
    await c.query("select pg_advisory_lock(hashtext('ghola_test_schema'))");
    for (let i = 0; i < times; i++) for (const f of ['001_core', '002_runtime_role', '003_setup']) await db.query(readFileSync(new URL(`../sql/${f}.sql`, import.meta.url), 'utf8'));
  } finally { await c.query("select pg_advisory_unlock(hashtext('ghola_test_schema'))"); c.release(); }
}
