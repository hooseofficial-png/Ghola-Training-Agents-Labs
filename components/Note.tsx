import Agent from './Agent';

export const PILL = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '52px',
  padding: '0 28px',
  borderRadius: '999px',
  background: '#17171a',
  color: '#ffffff',
  fontWeight: '600',
  fontSize: '16px',
  textDecoration: 'none',
  border: '0',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
} as const;

export default function Note({
  who,
  pose,
  face,
  text,
  act,
  onAct,
}: {
  who: string;
  pose: string;
  face?: string;
  text: string;
  act?: string;
  onAct?: () => void;
}) {
  return (
    <div role="status" style={{ display: 'grid', justifyItems: 'center', gap: '12px', textAlign: 'center' }}>
      <Agent who={who} w="200px" pose={pose} face={face} />
      <p style={{ margin: '0', fontSize: '20px', fontWeight: '600' }}>{text}</p>
      {act && (
        <button type="button" onClick={onAct} style={PILL}>
          {act}
        </button>
      )}
    </div>
  );
}
