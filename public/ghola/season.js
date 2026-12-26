// ช่วงคริสต์มาสของทุกปี (1 ธ.ค. ถึง 5 ม.ค. เวลาไทย): โลโก้มุมซ้ายเป็นซานต้าและมีหิมะ พ้นช่วงแล้วกลับเป็นโลโก้เดิมเอง
export function isXmas(d = new Date()) {
  const t = new Date(d.getTime() + 7 * 36e5), m = t.getUTCMonth(), day = t.getUTCDate();
  return m === 11 || (m === 0 && day <= 5);
}
export const SANTA = '<svg viewBox="0 0 15 15" width="30" height="30" aria-hidden="true" shape-rendering="crispEdges" style="display:block;flex:none;border-radius:6px"><path fill="#e0262f" d="M0 0h2v1h-2zM6 0h6v1h-6zM0 1h12v1h-12zM0 12h1v1h-1zM14 12h1v1h-1zM0 13h1v1h-1zM14 13h1v1h-1zM0 14h1v1h-1zM14 14h1v1h-1z"/><path fill="#ff5a5f" d="M2 0h4v1h-4z"/><path fill="#d3d6de" d="M12 0h1v1h-1zM14 0h1v1h-1zM12 1h3v1h-3zM0 2h1v1h-1zM14 2h1v1h-1zM0 3h2v1h-2zM6 3h3v1h-3zM13 3h2v1h-2zM0 4h1v1h-1zM14 4h1v1h-1zM0 5h1v1h-1zM14 5h1v1h-1zM0 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM14 7h1v1h-1zM0 8h1v1h-1zM14 8h1v1h-1zM0 9h1v1h-1zM14 9h1v1h-1zM0 10h1v1h-1zM3 10h2v1h-2zM10 10h2v1h-2zM14 10h1v1h-1zM0 11h1v1h-1zM5 11h5v1h-5zM14 11h1v1h-1zM2 14h11v1h-11z"/><path fill="#eef0f4" d="M13 0h1v1h-1zM1 2h13v1h-13z"/><path fill="#ffffff" d="M2 3h4v1h-4zM9 3h4v1h-4zM2 4h1v1h-1zM5 4h1v1h-1zM9 4h1v1h-1zM12 4h1v1h-1zM2 5h1v1h-1zM5 5h1v1h-1zM9 5h1v1h-1zM12 5h1v1h-1zM2 6h4v1h-4zM9 6h4v1h-4zM3 7h3v1h-3zM9 7h3v1h-3z"/><path fill="#f2c9a0" d="M1 4h1v1h-1zM6 4h3v1h-3zM13 4h1v1h-1zM1 5h1v1h-1zM6 5h3v1h-3zM13 5h1v1h-1zM1 6h1v1h-1zM13 6h1v1h-1z"/><path fill="#1c182e" d="M3 4h2v1h-2zM10 4h2v1h-2zM3 5h2v1h-2zM10 5h2v1h-2z"/><path fill="#e58b73" d="M6 6h3v1h-3zM6 7h3v1h-3z"/><path fill="#e9ebf0" d="M1 7h2v1h-2zM12 7h2v1h-2zM3 8h2v1h-2zM10 8h2v1h-2zM1 9h4v1h-4zM10 9h4v1h-4zM1 10h2v1h-2zM12 10h2v1h-2zM1 11h4v1h-4zM10 11h4v1h-4zM2 12h11v1h-11zM2 13h11v1h-11z"/><path fill="#f28b82" d="M1 8h2v1h-2zM12 8h2v1h-2z"/><path fill="#8c1d24" d="M5 8h5v1h-5zM5 9h5v1h-5zM5 10h1v1h-1zM9 10h1v1h-1z"/><path fill="#ff7b8f" d="M6 10h3v1h-3z"/><path fill="#b51c25" d="M1 12h1v1h-1zM13 12h1v1h-1zM1 13h1v1h-1zM13 13h1v1h-1zM1 14h1v1h-1zM13 14h1v1h-1z"/></svg>';

// หิมะเป็นช่องสี่เหลี่ยมแบบ pixel วาดทับหน้าแต่ไม่รับการคลิก · ปิดเมื่อผู้ใช้ตั้งลดการเคลื่อนไหว
export function snow() {
  if (document.getElementById('snow') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.id = 'snow'; c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
  document.body.append(c);
  const size = () => { c.width = innerWidth; c.height = innerHeight; }; size(); addEventListener('resize', size);
  const flakes = Array.from({ length: Math.min(90, Math.round(innerWidth / 14)) }, () => ({ x: Math.random(), y: Math.random() * innerHeight, s: 2 + Math.floor(Math.random() * 3), v: 18 + Math.random() * 34, p: Math.random() * 6.3 }));
  let last = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = document.body.dataset.bg === 'black' ? 'rgba(255,255,255,.8)' : 'rgba(132,178,232,.6)';
    for (const f of flakes) {
      f.y += f.v * dt; if (f.y > c.height) { f.y = -f.s; f.x = Math.random(); }
      x.fillRect(Math.round(f.x * c.width + Math.sin(now / 1400 + f.p) * 14), Math.round(f.y), f.s, f.s);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
