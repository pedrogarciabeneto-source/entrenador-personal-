import { useState } from 'react';
import type { Store } from '../store';
import type { CicloFormativo } from '../types';
import { Modal } from '../components/Modal';
import { FormField, inputStyle, selectStyle } from '../components/FormField';

const FAMILIAS = [
  'Administración', 'Comercio y Marketing', 'Electricidad y Electrónica',
  'Fabricación Mecánica', 'Informática', 'Química', 'Sanidad', 'Servicios Socioculturales',
  'Transporte y Mantenimiento de Vehículos', 'Otra',
];

const EMPTY: Omit<CicloFormativo, 'id'> = {
  nombre: '', codigo: '', familia: 'Administración', curso: '1', grupo: 'A', color: '#1d4ed8', totalAlumnos: 25,
};

interface Props { store: Store }

export function CiclosPage({ store }: Props) {
  const [modal, setModal] = useState<'add' | 'edit' | 'ocupacion' | null>(null);
  const [current, setCurrent] = useState<Partial<CicloFormativo>>(EMPTY);
  const [selectedCicloId, setSelectedCicloId] = useState<string | null>(null);

  function openAdd() { setCurrent(EMPTY); setModal('add'); }
  function openEdit(c: CicloFormativo) { setCurrent(c); setModal('edit'); }
  function openOcupaciones(cicloId: string) { setSelectedCicloId(cicloId); setModal('ocupacion'); }
  function closeModal() { setModal(null); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (modal === 'add') store.addCiclo(current as Omit<CicloFormativo, 'id'>);
    else store.updateCiclo(current as CicloFormativo);
    closeModal();
  }

  const selectedCiclo = store.ciclos.find(c => c.id === selectedCicloId);
  const ocupacionesCiclo = store.ocupaciones.filter(o => o.cicloId === selectedCicloId);
  const practicasCiclo = store.practicas.filter(p => p.cicloId === selectedCicloId);

  const DIAS_SEMANA = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Ciclos Formativos Duales</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>{store.ciclos.length} grupos activos este curso</p>
        </div>
        <button onClick={openAdd} style={{ background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          + Nuevo ciclo
        </button>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {store.ciclos.map(ciclo => {
          const ocup = store.ocupaciones.filter(o => o.cicloId === ciclo.id);
          const pract = store.practicas.filter(p => p.cicloId === ciclo.id);
          return (
            <div key={ciclo.id} style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                <div style={{ width: 6, background: ciclo.color, alignSelf: 'stretch' }} />
                <div style={{ flex: 1, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, background: ciclo.color + '22', color: ciclo.color, padding: '2px 8px', borderRadius: 20 }}>
                        {ciclo.codigo}
                      </span>
                      <span style={{ fontSize: 11, background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: 20 }}>
                        {ciclo.curso}º Curso · Grupo {ciclo.grupo}
                      </span>
                      <span style={{ fontSize: 11, background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: 20 }}>
                        {ciclo.totalAlumnos} alumnos
                      </span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>{ciclo.nombre}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{ciclo.familia}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 700, fontSize: 20, color: '#1d4ed8' }}>{ocup.length}</div>
                      <div style={{ color: '#64748b', fontSize: 11 }}>reservas aula</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 700, fontSize: 20, color: '#7c3aed' }}>{pract.length}</div>
                      <div style={{ color: '#64748b', fontSize: 11 }}>periodos prácticas</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openOcupaciones(ciclo.id)} style={{ background: '#eff6ff', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer', color: '#1d4ed8', fontWeight: 500 }}>
                      Ver ocupaciones
                    </button>
                    <button onClick={() => openEdit(ciclo)} style={{ background: '#f1f5f9', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer', color: '#475569' }}>
                      Editar
                    </button>
                    <button onClick={() => { if (confirm('¿Eliminar este ciclo y todas sus reservas?')) { store.deleteCiclo(ciclo.id); } }} style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}>
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {store.ciclos.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎓</div>
          <div style={{ fontSize: 16, fontWeight: 500 }}>No hay ciclos registrados</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Añade el primer ciclo formativo dual</div>
        </div>
      )}

      {/* Ocupaciones modal */}
      {modal === 'ocupacion' && selectedCiclo && (
        <Modal title={`Ocupaciones — ${selectedCiclo.nombre} (${selectedCiclo.curso}º ${selectedCiclo.grupo})`} onClose={closeModal} width={700}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#475569', marginBottom: 10 }}>Reservas de aula regulares</h3>
            {ocupacionesCiclo.length === 0 ? (
              <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>Sin reservas registradas</p>
            ) : (
              <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
                {ocupacionesCiclo.map(o => {
                  const aula = store.aulas.find(a => a.id === o.aulaId);
                  return (
                    <div key={o.id} style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{aula?.nombre}</div>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                          {o.diasSemana.map(d => DIAS_SEMANA[d]).join(', ')} · {o.horaInicio}–{o.horaFin}
                          {o.asignatura && ` · ${o.asignatura}`}
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{o.fechaInicio} → {o.fechaFin}</div>
                      </div>
                      <button onClick={() => store.deleteOcupacion(o.id)} style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}>Eliminar</button>
                    </div>
                  );
                })}
              </div>
            )}

            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#475569', marginBottom: 10, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>Periodos de prácticas</h3>
            {practicasCiclo.length === 0 ? (
              <p style={{ fontSize: 13, color: '#94a3b8' }}>Sin periodos de prácticas registrados</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {practicasCiclo.map(p => (
                  <div key={p.id} style={{ background: '#faf5ff', borderRadius: 8, padding: '10px 14px', border: '1px solid #e9d5ff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{p.nombre}</div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{p.fechaInicio} → {p.fechaFin}</div>
                      {p.descripcion && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{p.descripcion}</div>}
                    </div>
                    <button onClick={() => store.deletePractica(p.id)} style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}>Eliminar</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Add/Edit modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Nuevo ciclo formativo' : 'Editar ciclo'} onClose={closeModal}>
          <form onSubmit={handleSubmit}>
            <FormField label="Nombre del ciclo" required>
              <input style={inputStyle} value={current.nombre || ''} onChange={e => setCurrent(p => ({ ...p, nombre: e.target.value }))} required placeholder="Ej: Técnico en Mecatrónica Industrial" />
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Código" required>
                <input style={inputStyle} value={current.codigo || ''} onChange={e => setCurrent(p => ({ ...p, codigo: e.target.value }))} required placeholder="Ej: IMP302" />
              </FormField>
              <FormField label="Familia profesional" required>
                <select style={selectStyle} value={current.familia} onChange={e => setCurrent(p => ({ ...p, familia: e.target.value }))}>
                  {FAMILIAS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </FormField>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <FormField label="Curso" required>
                <select style={selectStyle} value={current.curso} onChange={e => setCurrent(p => ({ ...p, curso: e.target.value as '1' | '2' }))}>
                  <option value="1">1º Curso</option>
                  <option value="2">2º Curso</option>
                </select>
              </FormField>
              <FormField label="Grupo" required>
                <input style={inputStyle} value={current.grupo || ''} onChange={e => setCurrent(p => ({ ...p, grupo: e.target.value }))} required placeholder="A, B, C…" />
              </FormField>
              <FormField label="Nº alumnos" required>
                <input style={inputStyle} type="number" min={1} max={40} value={current.totalAlumnos || ''} onChange={e => setCurrent(p => ({ ...p, totalAlumnos: +e.target.value }))} required />
              </FormField>
            </div>
            <FormField label="Color identificativo">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {store.COLORES_CICLO.map(c => (
                  <button key={c} type="button" onClick={() => setCurrent(p => ({ ...p, color: c }))}
                    style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: current.color === c ? '3px solid #1e293b' : '3px solid transparent', cursor: 'pointer' }}
                  />
                ))}
              </div>
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={closeModal} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, cursor: 'pointer', color: '#475569' }}>Cancelar</button>
              <button type="submit" style={{ background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                {modal === 'add' ? 'Crear ciclo' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
