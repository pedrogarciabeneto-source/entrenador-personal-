import type { Vista } from '../types';

const NAV_ITEMS: { id: Vista; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Inicio', icon: '🏠' },
  { id: 'calendario', label: 'Calendario', icon: '📅' },
  { id: 'aulas', label: 'Aulas', icon: '🏫' },
  { id: 'ciclos', label: 'Ciclos Duales', icon: '🎓' },
  { id: 'practicas', label: 'Prácticas', icon: '🏭' },
  { id: 'cursos', label: 'Cursos Cortos', icon: '📚' },
];

interface Props {
  vista: Vista;
  onVista: (v: Vista) => void;
  children: React.ReactNode;
}

export function Layout({ vista, onVista, children }: Props) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220,
        background: '#1e293b',
        color: '#cbd5e1',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}>
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid #334155' }}>
          <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>Centro FP Dual</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.3 }}>
            Gestión de Aulas
          </div>
        </div>

        <nav style={{ flex: 1, padding: '12px 8px' }}>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => onVista(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: vista === item.id ? 600 : 400,
                background: vista === item.id ? '#334155' : 'transparent',
                color: vista === item.id ? '#f1f5f9' : '#94a3b8',
                textAlign: 'left',
                marginBottom: 2,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '12px 16px', borderTop: '1px solid #334155', fontSize: 12, color: '#475569' }}>
          Curso 2025-2026
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', background: '#f1f5f9' }}>
        {children}
      </main>
    </div>
  );
}
