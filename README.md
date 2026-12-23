# GHOLA · Agentic Training Labs

สร้าง สอน และเก็บ AI agent ให้พร้อมถูกเรียกจากแอปอื่นผ่าน Agent API · เป็นซอฟต์แวร์อิสระ มีฐานข้อมูล บัญชี credits และเว็บของตัวเอง

สถานะ: กำลังพัฒนา ยังไม่เปิดใช้จริง

## รันในเครื่อง

ต้องมี Node 22 และ Postgres 18 ในเครื่อง

```bash
npm install
createdb ghola_dev
psql ghola_dev -f server/sql/001_core.sql -f server/sql/002_runtime_role.sql -f server/sql/003_setup.sql
psql ghola_dev -c "create role ghola_web login; grant ghola_app to ghola_web"
cp .env.example .env.local     # ใส่ GHOLA_DATABASE_URL และ GHOLA_SECRET
npm run dev                    # http://localhost:3000
```

## ตรวจก่อนส่ง

```bash
TEST_DATABASE_URL=postgres://postgres@127.0.0.1:5432/postgres npm test
npm run build
npm run typecheck
```

เทสต์สร้างฐานใหม่แล้วลบทิ้งเอง และไม่ยอมรันกับฐานนอกเครื่อง

## อ่านต่อ

- [กติกาการพัฒนา](CLAUDE.md)
- [โครงระบบและขอบเขต](docs/architecture.md)
- [Agent API สำหรับแอปอื่น](docs/agent-api.md)
