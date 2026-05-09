import { useState } from 'react';
import type { Store } from '../store';
import type { PeriodoPracticas, OcupacionRegular } from '../types';
import { Modal } from '../components/Modal';
import { FormField, inputStyle, selectStyle } from '../components/FormField';

const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const DIAS_SHORT = ['', 'L', 'M', 'X', 'J', 'V'];

const EMPTY_PRACTICA: Omit<PeriodoPracticas, 'id'> = {
  cicloId: '', nombre: '', fechaInicio: '', fechaFin: '', descripcion: '',
};

const EMPTY_OCUP: Omit<OcupacionRegular, 'id'> = {
  aulaId: '', cicloId: '', diasSemana: [1, 2, 3, 4, 5], horaInicio: '08:00', horaFin: '14:00', fechaInicio: '', fechaFin: '', asignatura: '',
};

interface Props { store: Store }

export function PracticasPage({ store }: Props) {
  const [modal, setModal] = useState<'practica' | 'ocupacion' | null>(null);
  const [practForm, setPractForm] = useState<Partial<PeriodoPracticas>>(EMPTY_PRACTICA);
  const [ocupForm, setOcupForm] = useState<Partial<OcupacionRegular>>(EMPTY_OCUP);
  const [editPractica, setEditPractica] = useState<PeriodoPracticas | null>(null);

  function openPractica(p?: PeriodoPracticas) {
    setPractForm(p ? { ...p } : { ...EMPTY_PRACTICA });
    setEditPractica(p || null);
    setModal('practica');
  }

  function openOcupacion() { setOcupForm({ ...EMPTY_OCUP }); setModal('ocupacion'); }
  function closeModal() { setModal(null); }

  function handlePracticaSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editPractica) store.updatePractica(practForm as PeriodoPracticas);
    else store.addPractica(practForm as Omit<PeriodoPracticas, 'id'>);
    closeModal();
  }

  function handleOcupSubmit(e: React.FormEvent) {
    e.preventDefault();
    store.addOcupacion(ocupForm as Omit<OcupacionRegular, 'id'>);
    closeModal();
  }

  function toggleDia(dia: number) {
    setOcupForm(p => ({
      ...p,
      diasSemana: p.diasSemana?.includes(dia)
        ? p.diasSemana.filter(d => d !== dia)
        : [...(p.diasSemana || []), dia].sort(),
    }));
  }

  const diasSemana = ocupForm.diasSemana || [];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Prácticas en Empresa y Reservas</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Gestiona cuándo los grupos están en prácticas y qué aulas tienen asignadas
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={openOcupacion} style={{ background: '#f8fafc', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            + Asignar aula a ciclo
          </button>
          <button onClick={() => openPractica()} style={{ background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            + Periodo de prácticas
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Periodos de prácticas */}
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginBottom: 12 }}>
            Periodos de prácticas en empresa
          </h2>
          <div style={{ background: '#faf5ff', borderRadius: 8, padding: '10px 14px', marginBottom: 12, border: '1px solid #e9d5ff' }}>
            <p style={{ fontSize: 12, color: '#6d28d9' }}>
              Durante estos periodos los alumnos están en empresas y el aula queda libre para otros usos.
            </p>
          </div>
          {store.practicas.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8', background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 36 }}>🏭</div>
              <div style={{ fontSize: 13, marginTop: 8 }}>Sin periodos registrados</div>
            </div>
          )}
          <div style={{ display: 'grid', gap: 10 }}>
            {store.practicas.map(p => {
              const ciclo = store.ciclos.find(c => c.id === p.cicloId);
              const inicio = new Date(p.fechaInicio);
              const fin = new Date(p.fechaFin);
              const dias = Math.round((fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
              const semanas = Math.round(dias / 7);
              return (
                <div key={p.id} style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'stretch' }}>
                    <div style={{ width: 5, background: ciclo?.color || '#7c3aed', flexShrink: 0 }} />
                    <div style={{ flex: 1, padding: '14px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{p.nombre}</div>
                          {ciclo && (
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>
                              {ciclo.nombre} · {ciclo.curso}º {ciclo.grupo}
                            </div>
                          )}
                          <div style={{ fontSize: 12, color: '#7c3aed', marginTop: 4, fontWeight: 500 }}>
                            {p.fechaInicio} → {p.fechaFin} · {semanas} semanas
                          </div>
                          {p.descripcion && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{p.descripcion}</div>}
                        </div>
                        <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                          <button onClick={() => openPractica(p)} style={{ background: '#f1f5f9', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', color: '#475569' }}>Editar</button>
                          <button onClick={() => { if (confirm('¿Eliminar este periodo?')) store.deletePractica(p.id); }} style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}>Eliminar</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reservas regulares */}
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginBottom: 12 }}>
            Asignaciones de aula regulares
          </h2>
          <div style={{ background: '#eff6ff', borderRadius: 8, padding: '10px 14px', marginBottom: 12, border: '1px solid #bfdbfe' }}>
            <p style={{ fontSize: 12, color: '#1d4ed8' }}>
              Horario regular de cada ciclo en sus aulas (excluido el periodo de prácticas).
            </p>
          </div>
          {store.ocupaciones.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8', background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 36 }}>📋</div>
              <div style={{ fontSize: 13, marginTop: 8 }}>Sin asignaciones registradas</div>
            </div>
          )}
          <div style={{ display: 'grid', gap: 10 }}>
            {store.ocupaciones.map(o => {
              const aula = store.aulas.find(a => a.id === o.aulaId);
              const ciclo = store.ciclos.find(c => c.id === o.cicloId);
              return (
                <div key={o.id} style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'stretch' }}>
                    <div style={{ width: 5, background: ciclo?.color || '#1d4ed8', flexShrink: 0 }} />
                    <div style={{ flex: 1, padding: '12px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{aula?.nombre}</div>
                          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            {ciclo?.nombre} · {ciclo?.curso}º {ciclo?.grupo}
                            {o.asignatura && ` · ${o.asignatura}`}
                          </div>
                          <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                            {[1, 2, 3, 4, 5].map(d => (
                              <span key={d} style={{
                                width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 10, fontWeight: 700,
                                background: o.diasSemana.includes(d) ? '#1d4ed8' : '#f1f5f9',
                                color: o.diasSemana.includes(d) ? '#fff' : '#94a3b8',
                              }}>
                                {DIAS_SHORT[d]}
                              </span>
                            ))}
                            <span style={{ fontSize: 12, color: '#475569', marginLeft: 6, alignSelf: 'center' }}>
                              {o.horaInicio}–{o.horaFin}
                            </span>
                          </div>
                        </div>
                        <button onClick={() => { if (confirm('¿Eliminar esta asignación?')) store.deleteOcupacion(o.id); }} style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}>Eliminar</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Periodo de prácticas modal */}
      {modal === 'practica' && (
        <Modal title={editPractica ? 'Editar periodo de prácticas' : 'Nuevo periodo de prácticas'} onClose={closeModal}>
          <form onSubmit={handlePracticaSubmit}>
            <FormField label="Ciclo formativo" required>
              <select style={selectStyle} value={practForm.cicloId} onChange={e => setPractForm(p => ({ ...p, cicloId: e.target.value }))} required>
                <option value="">Selecciona un ciclo…</option>
                {store.ciclos.map(c => <option key={c.id} value={c.id}>{c.nombre} — {c.curso}º {c.grupo}</option>)}
              </select>
            </FormField>
            <FormField label="Nombre del periodo" required>
              <input style={inputStyle} value={practForm.nombre || ''} onChange={e => setPractForm(p => ({ ...p, nombre: e.target.value }))} required placeholder="Ej: Prácticas 1er Trimestre" />
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Fecha de inicio" required>
                <input style={inputStyle} type="date" value={practForm.fechaInicio || ''} onChange={e => setPractForm(p => ({ ...p, fechaInicio: e.target.value }))} required />
              </FormField>
              <FormField label="Fecha de fin" required>
                <input style={inputStyle} type="date" value={practForm.fechaFin || ''} onChange={e => setPractForm(p => ({ ...p, fechaFin: e.target.value }))} required />
              </FormField>
            </div>
            <FormField label="Descripción">
              <input style={inputStyle} value={practForm.descripcion || ''} onChange={e => setPractForm(p => ({ ...p, descripcion: e.target.value }))} placeholder="Descripción opcional…" />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={closeModal} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, cursor: 'pointer' }}>Cancelar</button>
              <button type="submit" style={{ background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                {editPractica ? 'Guardar cambios' : 'Crear periodo'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Ocupación regular modal */}
      {modal === 'ocupacion' && (
        <Modal title="Asignar aula a ciclo" onClose={closeModal}>
          <form onSubmit={handleOcupSubmit}>
            <FormField label="Ciclo formativo" required>
              <select style={selectStyle} value={ocupForm.cicloId} onChange={e => setOcupForm(p => ({ ...p, cicloId: e.target.value }))} required>
                <option value="">Selecciona un ciclo…</option>
                {store.ciclos.map(c => <option key={c.id} value={c.id}>{c.nombre} — {c.curso}º {c.grupo}</option>)}
              </select>
            </FormField>
            <FormField label="Aula" required>
              <select style={selectStyle} value={ocupForm.aulaId} onChange={e => setOcupForm(p => ({ ...p, aulaId: e.target.value }))} required>
                <option value="">Selecciona un aula…</option>
                {store.aulas.filter(a => a.activa).map(a => <option key={a.id} value={a.id}>{a.nombre} ({a.tipo}, {a.capacidad} pl.)</option>)}
              </select>
            </FormField>
            <FormField label="Asignatura / Módulo">
              <input style={inputStyle} value={ocupForm.asignatura || ''} onChange={e => setOcupForm(p => ({ ...p, asignatura: e.target.value }))} placeholder="Ej: Módulos taller, FCT…" />
            </FormField>
            <FormField label="Días de la semana" required>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map(d => (
                  <button key={d} type="button" onClick={() => toggleDia(d)} style={{
                    width: 40, height: 40, borderRadius: 8, border: '1px solid',
                    borderColor: diasSemana.includes(d) ? '#1d4ed8' : '#d1d5db',
                    background: diasSemana.includes(d) ? '#1d4ed8' : '#fff',
                    color: diasSemana.includes(d) ? '#fff' : '#374151',
                    fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  }}>
                    {DIAS[d].slice(0, 2)}
                  </button>
                ))}
              </div>
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Hora inicio" required>
                <input style={inputStyle} type="time" value={ocupForm.horaInicio || ''} onChange={e => setOcupForm(p => ({ ...p, horaInicio: e.target.value }))} required />
              </FormField>
              <FormField label="Hora fin" required>
                <input style={inputStyle} type="time" value={ocupForm.horaFin || ''} onChange={e => setOcupForm(p => ({ ...p, horaFin: e.target.value }))} required />
              </FormField>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Fecha inicio" required>
                <input style={inputStyle} type="date" value={ocupForm.fechaInicio || ''} onChange={e => setOcupForm(p => ({ ...p, fechaInicio: e.target.value }))} required />
              </FormField>
              <FormField label="Fecha fin" required>
                <input style={inputStyle} type="date" value={ocupForm.fechaFin || ''} onChange={e => setOcupForm(p => ({ ...p, fechaFin: e.target.value }))} required />
              </FormField>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={closeModal} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, cursor: 'pointer' }}>Cancelar</button>
              <button type="submit" style={{ background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                Crear asignación
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
