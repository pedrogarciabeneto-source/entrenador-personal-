import { useState } from 'react';
import type { Store } from '../store';
import type { Aula, TipoAula } from '../types';
import { Modal } from '../components/Modal';
import { FormField, inputStyle, selectStyle } from '../components/FormField';

const TIPO_LABELS: Record<TipoAula, string> = {
  aula: 'Aula',
  taller: 'Taller',
  laboratorio: 'Laboratorio',
  sala: 'Sala multiusos',
};

const TIPO_COLORS: Record<TipoAula, string> = {
  aula: '#dbeafe',
  taller: '#fef3c7',
  laboratorio: '#d1fae5',
  sala: '#ede9fe',
};

const TIPO_TEXT: Record<TipoAula, string> = {
  aula: '#1d4ed8',
  taller: '#92400e',
  laboratorio: '#065f46',
  sala: '#5b21b6',
};

const EMPTY: Omit<Aula, 'id'> = {
  nombre: '', capacidad: 30, tipo: 'aula', planta: 1, equipamiento: [], activa: true,
};

interface Props { store: Store }

export function AulasPage({ store }: Props) {
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [current, setCurrent] = useState<Partial<Aula>>(EMPTY);
  const [equipStr, setEquipStr] = useState('');

  function openAdd() { setCurrent(EMPTY); setEquipStr(''); setModal('add'); }
  function openEdit(a: Aula) { setCurrent(a); setEquipStr(a.equipamiento.join(', ')); setModal('edit'); }
  function closeModal() { setModal(null); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const aula = { ...current, equipamiento: equipStr.split(',').map(s => s.trim()).filter(Boolean) } as Aula;
    if (modal === 'add') {
      store.addAula(aula);
    } else {
      store.updateAula(aula);
    }
    closeModal();
  }

  const activas = store.aulas.filter(a => a.activa);
  const inactivas = store.aulas.filter(a => !a.activa);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Aulas y Espacios</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>{store.aulas.length} espacios registrados · {activas.length} activos</p>
        </div>
        <button onClick={openAdd} style={{ background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          + Nueva aula
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {(['aula', 'taller', 'laboratorio', 'sala'] as TipoAula[]).map(tipo => {
          const count = store.aulas.filter(a => a.tipo === tipo && a.activa).length;
          const totalCap = store.aulas.filter(a => a.tipo === tipo && a.activa).reduce((s, a) => s + a.capacidad, 0);
          return (
            <div key={tipo} style={{ background: '#fff', borderRadius: 10, padding: '14px 16px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'inline-block', background: TIPO_COLORS[tipo], color: TIPO_TEXT[tipo], fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, marginBottom: 8 }}>
                {TIPO_LABELS[tipo]}
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>{count}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{totalCap} plazas totales</div>
            </div>
          );
        })}
      </div>

      {/* Active classrooms */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#475569' }}>Espacios activos ({activas.length})</h3>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Nombre', 'Tipo', 'Capacidad', 'Planta', 'Equipamiento', 'Acciones'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activas.map(aula => (
              <tr key={aula.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600, color: '#1e293b', fontSize: 14 }}>{aula.nombre}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ background: TIPO_COLORS[aula.tipo], color: TIPO_TEXT[aula.tipo], fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20 }}>
                    {TIPO_LABELS[aula.tipo]}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', color: '#475569', fontSize: 14 }}>{aula.capacidad} personas</td>
                <td style={{ padding: '12px 16px', color: '#475569', fontSize: 14 }}>{aula.planta === 0 ? 'Planta baja' : `Planta ${aula.planta}`}</td>
                <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b', maxWidth: 200 }}>
                  {aula.equipamiento.join(' · ') || '—'}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(aula)} style={{ background: '#f1f5f9', border: 'none', borderRadius: 6, padding: '5px 10px', fontSize: 12, cursor: 'pointer', color: '#475569' }}>Editar</button>
                    <button
                      onClick={() => store.updateAula({ ...aula, activa: false })}
                      style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '5px 10px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}
                    >
                      Desactivar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {inactivas.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#94a3b8' }}>Espacios inactivos ({inactivas.length})</h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {inactivas.map(aula => (
                <tr key={aula.id} style={{ borderBottom: '1px solid #f1f5f9', opacity: 0.6 }}>
                  <td style={{ padding: '10px 16px', fontWeight: 500, color: '#64748b', fontSize: 14, width: 200 }}>{aula.nombre}</td>
                  <td style={{ padding: '10px 16px', fontSize: 13, color: '#94a3b8' }}>{TIPO_LABELS[aula.tipo]} · {aula.capacidad} pl.</td>
                  <td style={{ padding: '10px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => store.updateAula({ ...aula, activa: true })} style={{ background: '#f0fdf4', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', color: '#16a34a' }}>Activar</button>
                      <button onClick={() => { if (confirm('¿Eliminar esta aula?')) store.deleteAula(aula.id); }} style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Nueva aula' : 'Editar aula'} onClose={closeModal}>
          <form onSubmit={handleSubmit}>
            <FormField label="Nombre" required>
              <input style={inputStyle} value={current.nombre || ''} onChange={e => setCurrent(p => ({ ...p, nombre: e.target.value }))} required placeholder="Ej: Aula 1.1, Taller Mecánica…" />
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Tipo" required>
                <select style={selectStyle} value={current.tipo} onChange={e => setCurrent(p => ({ ...p, tipo: e.target.value as TipoAula }))}>
                  {(Object.keys(TIPO_LABELS) as TipoAula[]).map(t => <option key={t} value={t}>{TIPO_LABELS[t]}</option>)}
                </select>
              </FormField>
              <FormField label="Capacidad (personas)" required>
                <input style={inputStyle} type="number" min={1} max={200} value={current.capacidad || ''} onChange={e => setCurrent(p => ({ ...p, capacidad: +e.target.value }))} required />
              </FormField>
            </div>
            <FormField label="Planta" required>
              <select style={selectStyle} value={current.planta} onChange={e => setCurrent(p => ({ ...p, planta: +e.target.value }))}>
                <option value={0}>Planta baja</option>
                <option value={1}>Planta 1</option>
                <option value={2}>Planta 2</option>
                <option value={3}>Planta 3</option>
              </select>
            </FormField>
            <FormField label="Equipamiento" hint="Separa cada elemento con una coma">
              <input style={inputStyle} value={equipStr} onChange={e => setEquipStr(e.target.value)} placeholder="Proyector, Pizarra digital, Ordenadores…" />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={closeModal} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, cursor: 'pointer', color: '#475569' }}>Cancelar</button>
              <button type="submit" style={{ background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                {modal === 'add' ? 'Crear aula' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
