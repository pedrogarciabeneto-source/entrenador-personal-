import { useState, useMemo } from 'react';
import { addDays, startOfWeek, format, isSameDay, addWeeks, subWeeks, getISOWeek } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Store } from '../store';

const HORAS = Array.from({ length: 12 }, (_, i) => 7 + i);
const DIAS = [1, 2, 3, 4, 5];

interface SlotEvento {
  tipo: 'ciclo' | 'curso' | 'practicas';
  label: string;
  sublabel?: string;
  color: string;
  horaInicio: string;
  horaFin: string;
  aulaId: string;
}

interface Props { store: Store }

export function CalendarioPage({ store }: Props) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [aulaFiltro, setAulaFiltro] = useState<string>('all');
  const [modoVista, setModoVista] = useState<'semana' | 'aulas'>('semana');

  const weekDays = DIAS.map(d => addDays(weekStart, d - 1));

  function isFechaInRange(fecha: Date, inicio: string, fin: string) {
    const f = fecha.getTime();
    return f >= new Date(inicio).getTime() && f <= new Date(fin).getTime();
  }

  function getEventosDelDia(fecha: Date, aulaId?: string): SlotEvento[] {
    const diaSemana = fecha.getDay() || 7;
    const eventos: SlotEvento[] = [];

    for (const o of store.ocupaciones) {
      if (aulaId && o.aulaId !== aulaId) continue;
      if (!o.diasSemana.includes(diaSemana)) continue;
      if (!isFechaInRange(fecha, o.fechaInicio, o.fechaFin)) continue;

      const ciclo = store.ciclos.find(c => c.id === o.cicloId);
      if (!ciclo) continue;

      const enPracticas = store.practicas.some(p =>
        p.cicloId === o.cicloId && isFechaInRange(fecha, p.fechaInicio, p.fechaFin)
      );
      if (enPracticas) continue;

      const aula = store.aulas.find(a => a.id === o.aulaId);
      eventos.push({
        tipo: 'ciclo',
        label: `${ciclo.nombre.split(' ').slice(-2).join(' ')}`,
        sublabel: `${ciclo.curso}º ${ciclo.grupo} · ${aula?.nombre}`,
        color: ciclo.color,
        horaInicio: o.horaInicio,
        horaFin: o.horaFin,
        aulaId: o.aulaId,
      });
    }

    for (const c of store.cursos) {
      if (aulaId && c.aulaId !== aulaId) continue;
      if (!c.diasSemana.includes(diaSemana)) continue;
      if (!isFechaInRange(fecha, c.fechaInicio, c.fechaFin)) continue;

      const aula = store.aulas.find(a => a.id === c.aulaId);
      eventos.push({
        tipo: 'curso',
        label: c.nombre,
        sublabel: `${c.instructor} · ${aula?.nombre}`,
        color: c.color,
        horaInicio: c.horaInicio,
        horaFin: c.horaFin,
        aulaId: c.aulaId,
      });
    }

    return eventos;
  }

  function getPracticasDelDia(fecha: Date) {
    return store.practicas.filter(p => isFechaInRange(fecha, p.fechaInicio, p.fechaFin))
      .map(p => {
        const ciclo = store.ciclos.find(c => c.id === p.cicloId);
        return { ...p, ciclo };
      });
  }

  function timeToFrac(t: string): number {
    const [h, m] = t.split(':').map(Number);
    return (h - 7) + m / 60;
  }

  const aulasFiltradas = aulaFiltro === 'all' ? store.aulas.filter(a => a.activa) : store.aulas.filter(a => a.id === aulaFiltro);

  const aulasConActividad = useMemo(() => {
    const ids = new Set<string>();
    for (const day of weekDays) {
      for (const o of store.ocupaciones) {
        const dia = day.getDay() || 7;
        if (o.diasSemana.includes(dia) && isFechaInRange(day, o.fechaInicio, o.fechaFin)) ids.add(o.aulaId);
      }
      for (const c of store.cursos) {
        const dia = day.getDay() || 7;
        if (c.diasSemana.includes(dia) && isFechaInRange(day, c.fechaInicio, c.fechaFin)) ids.add(c.aulaId);
      }
    }
    return ids;
  }, [weekStart, store]);

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Calendario de Ocupación</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Semana {getISOWeek(weekStart)} · {format(weekStart, "d 'de' MMMM", { locale: es })} – {format(addDays(weekStart, 4), "d 'de' MMMM yyyy", { locale: es })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, display: 'flex', overflow: 'hidden' }}>
            <button onClick={() => setModoVista('semana')} style={{ padding: '7px 14px', border: 'none', background: modoVista === 'semana' ? '#1d4ed8' : 'transparent', color: modoVista === 'semana' ? '#fff' : '#64748b', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
              Por semana
            </button>
            <button onClick={() => setModoVista('aulas')} style={{ padding: '7px 14px', border: 'none', background: modoVista === 'aulas' ? '#1d4ed8' : 'transparent', color: modoVista === 'aulas' ? '#fff' : '#64748b', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
              Por aulas
            </button>
          </div>

          <select
            value={aulaFiltro}
            onChange={e => setAulaFiltro(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, color: '#374151', background: '#fff', cursor: 'pointer' }}
          >
            <option value="all">Todas las aulas</option>
            {store.aulas.filter(a => a.activa).map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>

          <button onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
            style={{ padding: '7px 14px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, cursor: 'pointer', color: '#374151' }}>
            Hoy
          </button>
          <button onClick={() => setWeekStart(w => subWeeks(w, 1))}
            style={{ padding: '7px 12px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, cursor: 'pointer', color: '#374151' }}>
            ‹
          </button>
          <button onClick={() => setWeekStart(w => addWeeks(w, 1))}
            style={{ padding: '7px 12px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, cursor: 'pointer', color: '#374151' }}>
            ›
          </button>
        </div>
      </div>

      {/* Practicas banner */}
      {weekDays.some(d => getPracticasDelDia(d).length > 0) && (
        <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 8, padding: '10px 16px', marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#7c3aed', fontWeight: 600, alignSelf: 'center' }}>🏭 Prácticas esta semana:</span>
          {weekDays.flatMap(d => getPracticasDelDia(d).map(p => ({ ...p, dia: d }))).reduce((acc, cur) => {
            if (!acc.find(x => x.id === cur.id)) acc.push(cur);
            return acc;
          }, [] as any[]).map(p => (
            <span key={p.id} style={{ fontSize: 12, background: '#ede9fe', color: '#6d28d9', padding: '2px 10px', borderRadius: 20, fontWeight: 500 }}>
              {p.ciclo?.nombre.split(' ').slice(-2).join(' ')} {p.ciclo?.curso}º{p.ciclo?.grupo}
            </span>
          ))}
        </div>
      )}

      {/* Calendar grid */}
      {modoVista === 'semana' ? (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '60px repeat(5, 1fr)', borderBottom: '1px solid #e2e8f0' }}>
            <div style={{ padding: '12px 8px' }} />
            {weekDays.map(day => {
              const isToday = isSameDay(day, new Date());
              const practicas = getPracticasDelDia(day);
              return (
                <div key={day.toISOString()} style={{
                  padding: '10px 12px', borderLeft: '1px solid #e2e8f0',
                  background: isToday ? '#eff6ff' : undefined,
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: isToday ? '#1d4ed8' : '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {format(day, 'EEE', { locale: es })}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: isToday ? '#1d4ed8' : '#1e293b', lineHeight: 1.3 }}>
                    {format(day, 'd')}
                  </div>
                  {practicas.length > 0 && (
                    <div style={{ fontSize: 10, color: '#7c3aed', fontWeight: 600, marginTop: 2 }}>
                      {practicas.length} grupo{practicas.length > 1 ? 's' : ''} en prácticas
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Time grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '60px repeat(5, 1fr)', position: 'relative' }}>
            {/* Hours column */}
            <div>
              {HORAS.map(h => (
                <div key={h} style={{ height: 60, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', paddingRight: 8, paddingTop: 4 }}>
                  <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>{h}:00</span>
                </div>
              ))}
            </div>

            {/* Day columns */}
            {weekDays.map(day => {
              const isToday = isSameDay(day, new Date());
              const eventos = getEventosDelDia(day, aulaFiltro !== 'all' ? aulaFiltro : undefined);

              return (
                <div key={day.toISOString()} style={{ borderLeft: '1px solid #e2e8f0', position: 'relative', background: isToday ? '#fafeff' : undefined }}>
                  {/* Hour lines */}
                  {HORAS.map(h => (
                    <div key={h} style={{ height: 60, borderTop: h === HORAS[0] ? 'none' : '1px solid #f1f5f9' }} />
                  ))}

                  {/* Events */}
                  {eventos.map((ev, idx) => {
                    const top = timeToFrac(ev.horaInicio) * 60;
                    const height = (timeToFrac(ev.horaFin) - timeToFrac(ev.horaInicio)) * 60;
                    const overlap = eventos.filter((e2, i2) => i2 < idx && e2.horaInicio < ev.horaFin && e2.horaFin > ev.horaInicio).length;
                    const width = overlap > 0 ? '48%' : '96%';
                    const left = overlap > 0 ? '50%' : '2%';
                    return (
                      <div key={idx} style={{
                        position: 'absolute',
                        top: top + 1,
                        height: height - 2,
                        left,
                        width,
                        background: ev.color + 'dd',
                        borderRadius: 6,
                        padding: '4px 6px',
                        overflow: 'hidden',
                        borderLeft: `3px solid ${ev.color}`,
                        boxSizing: 'border-box',
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.label}</div>
                        {height > 30 && <div style={{ fontSize: 10, color: '#ffffff99', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.sublabel}</div>}
                        {height > 50 && <div style={{ fontSize: 10, color: '#ffffffcc', marginTop: 1 }}>{ev.horaInicio}–{ev.horaFin}</div>}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Vista por aulas */
        <div style={{ display: 'grid', gap: 12 }}>
          {aulasFiltradas.map(aula => {
            const tieneActividad = aulasConActividad.has(aula.id);
            return (
              <div key={aula.id} style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden', opacity: tieneActividad ? 1 : 0.5 }}>
                <div style={{ padding: '10px 16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: 14, color: '#1e293b' }}>{aula.nombre}</span>
                    <span style={{ fontSize: 12, color: '#64748b', marginLeft: 8 }}>Cap. {aula.capacidad}</span>
                  </div>
                  {!tieneActividad && <span style={{ fontSize: 11, color: '#22c55e', fontWeight: 600 }}>LIBRE ESTA SEMANA</span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)' }}>
                  {weekDays.map(day => {
                    const eventos = getEventosDelDia(day, aula.id);
                    const isToday = isSameDay(day, new Date());
                    return (
                      <div key={day.toISOString()} style={{ borderRight: '1px solid #f1f5f9', padding: '8px', minHeight: 60, background: isToday ? '#fafeff' : undefined }}>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4, textAlign: 'center' }}>
                          {format(day, 'EEE d', { locale: es })}
                        </div>
                        {eventos.length === 0 ? (
                          <div style={{ textAlign: 'center', fontSize: 10, color: '#22c55e', fontWeight: 600, marginTop: 4 }}>Libre</div>
                        ) : (
                          <div style={{ display: 'grid', gap: 3 }}>
                            {eventos.map((ev, i) => (
                              <div key={i} style={{ background: ev.color + 'cc', borderRadius: 4, padding: '3px 6px', borderLeft: `3px solid ${ev.color}` }}>
                                <div style={{ fontSize: 10, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>{ev.label}</div>
                                <div style={{ fontSize: 9, color: '#ffffffaa' }}>{ev.horaInicio}–{ev.horaFin}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {store.ciclos.map(c => (
          <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: c.color }} />
            {c.nombre.split(' ').slice(-2).join(' ')} {c.curso}º{c.grupo}
          </div>
        ))}
        {store.cursos.map(c => (
          <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: c.color, border: '1px dashed rgba(0,0,0,0.3)' }} />
            {c.nombre}
          </div>
        ))}
      </div>
    </div>
  );
}
