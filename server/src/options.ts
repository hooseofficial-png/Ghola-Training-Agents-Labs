// ตัวเลือกในหน้าเริ่มต้นใช้งาน และหน้าตาของตัวละครตั้งต้น · หน้าเว็บกับ server ใช้ชุดเดียวกัน
export const AGES = ['Under 18', '18–24', '25–34', '35–44', '45–54', '55 or over'];
export const GENDERS = ['Woman', 'Man', 'Non-binary', 'Another gender', 'Prefer not to say'];
export const SIZES = ['Just me', '2–10', '11–50', '51–200', '201–1,000', 'Over 1,000'];
export const ROLES = ['Founder or owner', 'Marketing', 'Sales', 'Design or creative', 'Engineering', 'Operations', 'Customer support', 'HR', 'Teacher or student', 'Something else'];
export const GOALS = ['Answer customers', 'Write drafts', 'Summarise documents', 'Research', 'Track projects', 'Check for mistakes', 'Watch over my site'];
export const HEARD = ['A friend or colleague', 'Facebook', 'Instagram', 'TikTok', 'YouTube', 'LINE', 'Google search', 'An AI assistant', 'An event', 'Somewhere else'];
export const FACES = ['host', 'scholar', 'reporter', 'leonardo', 'sweeper', 'guard'];
export const USERNAME = /^[a-z0-9_]{3,20}$/;

export type Look = { body: string; suit: string; trim: string; hat: string; outfit: string; tool: string; extra?: string; face?: string };
export const LOOKS: Record<string, Look> = {
  leonardo: { body: '#d8c29a', suit: '#965b36', trim: '#8f1d2c', hat: 'beret', outfit: 'coat', tool: 'board', extra: 'beard' },
  guard: { body: '#f52232', suit: '#f52232', trim: '#1d2b5c', hat: 'guard', outfit: 'tie', tool: 'none', face: 'angry' },
  sweeper: { body: '#d8c29a', suit: '#29b6ff', trim: '#1d2b5c', hat: 'cap', outfit: 'apron', tool: 'broom' },
  scholar: { body: '#8235e8', suit: '#1d1830', trim: '#ffc800', hat: 'none', outfit: 'coat', tool: 'board' },
  reporter: { body: '#ed2b83', suit: '#ffffff', trim: '#1d2b5c', hat: 'headset', outfit: 'badge', tool: 'board' },
  host: { body: '#ffc800', suit: '#00b39f', trim: '#f52232', hat: 'antenna', outfit: 'tie', tool: 'none', face: 'wink' },
  blank: { body: '#0000ff', suit: '#1d2b5c', trim: '#ffffff', hat: 'none', outfit: 'plain', tool: 'none' },
  scout: { body: '#29b6ff', suit: '#ffc800', trim: '#1d2b5c', hat: 'cap', outfit: 'badge', tool: 'lens' },
  keeper: { body: '#00b39f', suit: '#1d2b5c', trim: '#ffc800', hat: 'beanie', outfit: 'plain', tool: 'key' },
  chief: { body: '#ffa3b5', suit: '#8235e8', trim: '#ffffff', hat: 'crown', outfit: 'coat', tool: 'wand' },
  coder: { body: '#39ff14', suit: '#1d1830', trim: '#39ff14', hat: 'none', outfit: 'plain', tool: 'none', extra: 'glasses' },
};
