import { useState } from 'react';
import type { Store } from '../store';
import type { CursoCorto } from '../types';
import { Modal } from '../components/Modal';
import { FormField, inputStyle, selectStyle } from '../components/FormField';

const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const DIAS_SHORT = ['', 'L', 'M', 'X', 'J', 'V'];

const EMPTY: Omit<CursoCorto, 'id'> = {
  nombre: '', aulaId: '', fechaInicio: '', fechaFin: '',
  horaInicio: '09:00', horaFin: '14:00', diasSemana: [1, 2, 3, 4, 5],
  instructor: '', plazas: 15, descripcion: '', color: '#0891b2',
};

function isAulaAvailable(
  aulaId: string,
  fechaInicio: string,
  fechaFin: string,
  horaInicio: string,
  horaFin: string,
  diasSemana: number[],
  store: Store,
  excludeId?: string,
): string | null {
  const cursoStart = new Date(fechaInicio);
  const cursoEnd = new Date(fechaFin);

  for (const o of store.ocupaciones) {
    if (o.aulaId !== aulaId) continue;
    const oStart = new Date(o.fechaInicio);
    const oEnd = new Date(o.fechaFin);
    if (cursoStart > oEnd || cursoEnd < oStart) continue;
    const diasComun = diasSemana.filter(d => o.diasSemana.includes(d));
    if (diasComun.length === 0) continue;
    const horasOverlap = horaInicio < o.horaFin && horaFin > o.horaInicio;
    if (!horasOverlap) continue;

    const ciclo = store.ciclos.find(c => c.id === o.cicloId);
    const practica = store.practicas.find(p =>
      p.cicloId === o.cicloId &&
      new Date(p.fechaInicio) <= cursoStart &&
      new Date(p.fechaFin) >= cursoEnd
    );
    if (!practica) {
      return `Conflicto con ${ciclo?.nombre ?? 'ciclo desconocido'} (${o.horaInicio}–${o.horaFin})`;
    }
  }

  for (const c of store.cursos) {
    if (c.id === excludeId) continue;
    if (c.aulaId !== aulaId) continue;
    const cStart = new Date(c.fechaInicio);
    const cEnd = new Date(c.fechaFin);
    if (cursoStart > cEnd || cursoEnd < cStart) continue;
    const diasComun = diasSemana.filter(d => c.diasSemana.includes(d));
    if (diasComun.length === 0) continue;
    const horasOverlap = horaInicio < c.horaFin && horaFin > c.horaInicio;
    if (horasOverlap) return `Conflicto con "${c.nombre}" (${c.horaInicio}–${c.horaFin})`;
  }

  return null;
}

interface Props { store: Store }

export function CursosPage({ store }: Props) {
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [current, setCurrent] = useState<Partial<CursoCorto>>(EMPTY);
  const [conflict, setConflict] = useState<string | null>(null);

  function openAdd() { setCurrent(EMPTY); setConflict(null); setModal('add'); }
  function openEdit(c: CursoCorto) { setCurrent({ ...c }); setConflict(null); setModal('edit'); }
  function closeModal() { setModal(null); }

  function checkConflict(form: Partial<CursoCorto>) {
    if (!form.aulaId || !form.fechaInicio || !form.fechaFin || !form.horaInicio || !form.horaFin || !form.diasSemana?.length) {
      setConflict(null);
      return;
    }
    const err = isAulaAvailable(form.aulaId, form.fechaInicio, form.fechaFin, form.horaInicio, form.horaFin, form.diasSemana, store, form.id);
    setConflict(err);
  }

  function update(patch: Partial<CursoCorto>) {
    const next = { ...current, ...patch };
    setCurrent(next);
    checkConflict(next);
  }

  function toggleDia(dia: number) {
    const dias = current.diasSemana || [];
    const next = dias.includes(dia) ? dias.filter(d => d !== dia) : [...dias, dia].sort();
    update({ diasSemana: next });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (conflict) return;
    if (modal === 'add') store.addCurso(current as Omit<CursoCorto, 'id'>);
    else store.updateCurso(current as CursoCorto);
    closeModal();
  }

  const now = new Date();

  function getCursoStatus(c: CursoCorto): 'activo' | 'futuro' | 'pasado' {
    const start = new Date(c.fechaInicio);
    const end = new Date(c.fechaFin);
    if (now < start) return 'futuro';
    if (now > end) return 'pasado';
    return 'activo';
  }

  const activos = store.cursos.filter(c => getCursoStatus(c) === 'activo');
  const futuros = store.cursos.filter(c => getCursoStatus(c) === 'futuro');
  const pasados = store.cursos.filter(c => getCursoStatus(c) === 'pasado');

  const STATUS_LABELS = { activo: 'En curso', futuro: 'Próximo', pasado: 'Finalizado' };
  const STATUS_COLORS = { activo: '#dcfce7', futuro: '#dbeafe', pasado: '#f1f5f9' };
  const STATUS_TEXT = { activo: '#16a34a', futuro: '#1d4ed8', pasado: '#64748b' };

  const diasSemana = current.diasSemana || [];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Cursos Cortos</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Cursos impartidos durante los periodos de prácticas cuando las aulas están disponibles
          </p>
        </div>
        <button onClick={openAdd} style={{ background: '#0891b2', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          + Nuevo curso
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        {(['activo', 'futuro', 'pasado'] as const).map(s => (
          <div key={s} style={{ background: '#fff', borderRadius: 10, padding: '14px 16px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ background: STATUS_COLORS[s], color: STATUS_TEXT[s], fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20 }}>
                {STATUS_LABELS[s]}
              </span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#1e293b', marginTop: 8 }}>
              {store.cursos.filter(c => getCursoStatus(c) === s).length}
            </div>
          </div>
        ))}
      </div>

      {store.cursos.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8', background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 48 }}>📚</div>
          <div style={{ fontSize: 16, fontWeight: 500, marginTop: 12 }}>Sin cursos cortos</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Aprovecha los periodos de prácticas para impartir formación adicional</div>
        </div>
      )}

      {[['activo', activos], ['futuro', futuros], ['pasado', pasados]].map(([status, list]) => {
        const cursosList = list as CursoCorto[];
        if (cursosList.length === 0) return null;
        const s = status as 'activo' | 'futuro' | 'pasado';
        return (
          <div key={s} style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: '#475569', marginBottom: 10 }}>
              {STATUS_LABELS[s]} ({cursosList.length})
            </h2>
            <div style={{ display: 'grid', gap: 10 }}>
              {cursosList.map(curso => {
                const aula = store.aulas.find(a => a.id === curso.aulaId);
                const start = new Date(curso.fechaInicio);
                const end = new Date(curso.fechaFin);
                const dias = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                const semanas = Math.round(dias / 7);
                return (
                  <div key={curso.id} style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'stretch' }}>
                      <div style={{ width: 6, background: curso.color, flexShrink: 0 }} />
                      <div style={{ flex: 1, padding: '16px 20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                              <span style={{ background: STATUS_COLORS[s], color: STATUS_TEXT[s], fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20 }}>
                                {STATUS_LABELS[s]}
                              </span>
                              {aula && <span style={{ fontSize: 12, color: '#64748b' }}>{aula.nombre}</span>}
                            </div>
                            <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>{curso.nombre}</div>
                            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>
                              {curso.instructor} · {curso.plazas} plazas
                            </div>
                            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                              {[1, 2, 3, 4, 5].map(d => (
                                <span key={d} style={{
                                  width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  fontSize: 10, fontWeight: 700,
                                  background: curso.diasSemana.includes(d) ? curso.color : '#f1f5f9',
                                  color: curso.diasSemana.includes(d) ? '#fff' : '#94a3b8',
                                }}>
                                  {DIAS_SHORT[d]}
                                </span>
                              ))}
                              <span style={{ fontSize: 12, color: '#475569', marginLeft: 8 }}>
                                {curso.horaInicio}–{curso.horaFin}
                              </span>
                              <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 8 }}>
                                {curso.fechaInicio} → {curso.fechaFin} · {semanas} sem.
                              </span>
                            </div>
                            {curso.descripcion && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>{curso.descripcion}</div>}
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexShrink: 0, marginLeft: 16 }}>
                            <button onClick={() => openEdit(curso)} style={{ background: '#f1f5f9', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer', color: '#475569' }}>Editar</button>
                            <button onClick={() => { if (confirm('¿Eliminar este curso?')) store.deleteCurso(curso.id); }} style={{ background: '#fff1f2', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, cursor: 'pointer', color: '#be123c' }}>Eliminar</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Nuevo curso corto' : 'Editar curso'} onClose={closeModal} width={580}>
          <form onSubmit={handleSubmit}>
            <FormField label="Nombre del curso" required>
              <input style={inputStyle} value={current.nombre || ''} onChange={e => update({ nombre: e.target.value })} required placeholder="Ej: Soldadura MIG/MAG básica" />
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Instructor/a" required>
                <input style={inputStyle} value={current.instructor || ''} onChange={e => update({ instructor: e.target.value })} required />
              </FormField>
              <FormField label="Plazas" required>
                <input style={inputStyle} type="number" min={1} value={current.plazas || ''} onChange={e => update({ plazas: +e.target.value })} required />
              </FormField>
            </div>
            <FormField label="Aula" required>
              <select style={selectStyle} value={current.aulaId || ''} onChange={e => update({ aulaId: e.target.value })} required>
                <option value="">Selecciona un aula…</option>
                {store.aulas.filter(a => a.activa).map(a => <option key={a.id} value={a.id}>{a.nombre} ({a.tipo}, {a.capacidad} pl.)</option>)}
              </select>
            </FormField>

            {conflict && (
              <div style={{ background: '#fff1f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', marginBottom: 12 }}>
                <div style={{ fontSize: 13, color: '#be123c', fontWeight: 500 }}>⚠ {conflict}</div>
                <div style={{ fontSize: 11, color: '#f87171', marginTop: 2 }}>Revisa las fechas o el aula seleccionada</div>
              </div>
            )}

            <FormField label="Días de la semana" required>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map(d => (
                  <button key={d} type="button" onClick={() => toggleDia(d)} style={{
                    width: 40, height: 40, borderRadius: 8, border: '1px solid',
                    borderColor: diasSemana.includes(d) ? '#0891b2' : '#d1d5db',
                    background: diasSemana.includes(d) ? '#0891b2' : '#fff',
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
                <input style={inputStyle} type="time" value={current.horaInicio || ''} onChange={e => update({ horaInicio: e.target.value })} required />
              </FormField>
              <FormField label="Hora fin" required>
                <input style={inputStyle} type="time" value={current.horaFin || ''} onChange={e => update({ horaFin: e.target.value })} required />
              </FormField>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="Fecha inicio" required>
                <input style={inputStyle} type="date" value={current.fechaInicio || ''} onChange={e => update({ fechaInicio: e.target.value })} required />
              </FormField>
              <FormField label="Fecha fin" required>
                <input style={inputStyle} type="date" value={current.fechaFin || ''} onChange={e => update({ fechaFin: e.target.value })} required />
              </FormField>
            </div>
            <FormField label="Descripción">
              <input style={inputStyle} value={current.descripcion || ''} onChange={e => update({ descripcion: e.target.value })} placeholder="Descripción, financiación, destinatarios…" />
            </FormField>
            <FormField label="Color">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {store.COLORES_CURSO.map(c => (
                  <button key={c} type="button" onClick={() => update({ color: c })}
                    style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: current.color === c ? '3px solid #1e293b' : '3px solid transparent', cursor: 'pointer' }}
                  />
                ))}
              </div>
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" onClick={closeModal} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, cursor: 'pointer' }}>Cancelar</button>
              <button type="submit" disabled={!!conflict} style={{ background: conflict ? '#94a3b8' : '#0891b2', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, fontWeight: 600, cursor: conflict ? 'not-allowed' : 'pointer' }}>
                {modal === 'add' ? 'Crear curso' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
