'use client';
import { useEffect, useState } from 'react';
import { isXmas, snow, SANTA } from '../public/ghola/season.js';

// โลโก้มุมซ้าย · ตรวจวันที่ในเบราว์เซอร์ หน้าที่สร้างไว้ล่วงหน้าจึงเปลี่ยนตามฤดูได้เอง
export default function Logo() {
  const [xmas, setXmas] = useState(false);
  useEffect(() => {
    if (isXmas()) {
      setXmas(true);
      snow();
    }
  }, []);
  if (xmas) return <span style={{ display: 'block', flex: 'none' }} dangerouslySetInnerHTML={{ __html: SANTA }} />;
  return (
    <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: '#0000ff', display: 'block', flex: 'none' }}>
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" shapeRendering="crispEdges">
        <path fill="#fff" d="M6 8h4v4H6zM14 8h4v4h-4z" />
        <path fill="#000" d="M7 9h2v2H7zM15 9h2v2h-2zM6 14h12v2H6zM7 16h10v1H7zM9 17h6v2H9z" />
      </svg>
    </span>
  );
}
