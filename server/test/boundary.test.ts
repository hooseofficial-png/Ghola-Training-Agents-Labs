import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// GHOLA ต้องอยู่ได้ด้วยตัวเอง: ไม่ใช้ตาราง ชื่อ หรือไฟล์ของแอปอื่น
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const walk = (d: string): string[] => readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = ['app', 'components', 'lib', 'public', 'server/src', 'server/sql'].flatMap(walk).map((f) => ({ f, text: readFileSync(join(root, f), 'utf8') }));

test('ไม่มีตารางหรือชื่อของแอปอื่นในโค้ดที่ขึ้นใช้งาน', () => {
  // ยกเว้นชื่อ QUARK ในขั้นส่งออกของหน้าสร้าง agent ที่เจ้าของสั่งให้เชื่อมเข้า QUARK (25 ธ.ค. 2026)
  for (const { f, text } of files) assert.doesNotMatch(text, f === join('public', 'ghola', 'new.js') ? /\beco_/i : /\beco_|quark/i, f);
});
test('ไฟล์ที่ import อยู่ใน repo นี้ทั้งหมด', () => {
  for (const { f, text } of files.filter((x) => /\.(tsx?|js)$/.test(x.f))) for (const [, to] of text.matchAll(/^import .*?from ['"]((?:\.|@\/)[^'"]+)['"]/gm)) {
    const at = to.startsWith('@/') ? join(root, to.slice(2)) : resolve(root, dirname(f), to);
    assert.ok(!relative(root, at).startsWith('..'), `${f} → ${to}`);
    assert.ok(files.some((x) => [at, at + '.ts', at + '.tsx'].includes(join(root, x.f))), `${f} → ${to} ไม่มีไฟล์`);
  }
});
// ยกเว้นหน้า /start ที่เจ้าของสั่งให้ถามชื่อ workspace และคำโฆษณาในหน้าแรก (24 ธ.ค. 2026)
test('หน้า Lab ไม่ใช้คำว่า Workspace', () => {
  for (const { f, text } of files.filter((x) => x.f.startsWith('public') || x.f === join('app', 'labs', 'route.ts'))) assert.doesNotMatch(text, /workspace/i, f);
});
