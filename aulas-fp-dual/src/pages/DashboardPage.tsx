import { useMemo } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Store } from '../store';
import type { Vista } from '../types';

interface Props { store: Store; onVista: (v: Vista) => void }

export function DashboardPage({ store, onVista }: Props) {
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));

  function isFechaInRange(fecha: Date, inicio: string, fin: string) {
    const f = fecha.getTime();
    return f >= new Date(inicio).getTime() && f <= new Date(fin).getTime();
  }

  const practicasHoy = store.practicas.filter(p => isFechaInRange(today, p.fechaInicio, p.fechaFin));
  const practicasEstaSemana = store.practicas.filter(p =>
    weekDays.some(d => isFechaInRange(d, p.fechaInicio, p.fechaFin))
  );

  const cursosActivos = store.cursos.filter(c => {
    const s = new Date(c.fechaInicio);
    const e = new Date(c.fechaFin);
    return today >= s && today <= e;
  });

  const aulasTotales = store.aulas.filter(a => a.activa).length;
  const aulasOcupadasHoy = useMemo(() => {
    const ids = new Set<string>();
    const diaSemana = today.getDay() || 7;
    for (const o of store.ocupaciones) {
      if (!o.diasSemana.includes(diaSemana)) continue;
      if (!isFechaInRange(today, o.fechaInicio, o.fechaFin)) continue;
      const enPracticas = store.practicas.some(p => p.cicloId === o.cicloId && isFechaInRange(today, p.fechaInicio, p.fechaFin));
      if (!enPracticas) ids.add(o.aulaId);
    }
    for (const c of store.cursos) {
      if (!c.diasSemana.includes(diaSemana)) continue;
      if (!isFechaInRange(today, c.fechaInicio, c.fechaFin)) continue;
      ids.add(c.aulaId);
    }
    return ids;
  }, [store, today]);

  const proximasPracticas = store.practicas
    .filter(p => new Date(p.fechaInicio) > today)
    .sort((a, b) => new Date(a.fechaInicio).getTime() - new Date(b.fechaInicio).getTime())
    .slice(0, 3);

  const alertas: { tipo: 'info' | 'warn' | 'ok'; msg: string }[] = [];
  if (practicasHoy.length > 0) {
    alertas.push({ tipo: 'info', msg: `${practicasHoy.length} grupo(s) en prácticas hoy — aulas disponibles para otros usos` });
  }
  if (cursosActivos.length > 0) {
    alertas.push({ tipo: 'ok', msg: `${cursosActivos.length} curso(s) corto(s) en marcha esta semana` });
  }
  const aulasLibresHoy = aulasTotales - aulasOcupadasHoy.size;
  if (aulasLibresHoy > 0) {
    alertas.push({ tipo: 'ok', msg: `${aulasLibresHoy} aula(s) disponible(s) hoy` });
  }

  const ALERT_COLORS = { info: '#eff6ff', warn: '#fffbeb', ok: '#f0fdf4' };
  const ALERT_BORDERS = { info: '#bfdbfe', warn: '#fde68a', ok: '#bbf7d0' };
  const ALERT_TEXT = { info: '#1d4ed8', warn: '#92400e', ok: '#16a34a' };

  function getOcupacionesDia(fecha: Date) {
    const diaSemana = fecha.getDay() || 7;
    const result: { aulaId: string; label: string; color: string; horaInicio: string; horaFin: string }[] = [];
    for (const o of store.ocupaciones) {
      if (!o.diasSemana.includes(diaSemana)) continue;
      if (!isFechaInRange(fecha, o.fechaInicio, o.fechaFin)) continue;
      const ciclo = store.ciclos.find(c => c.id === o.cicloId);
      const enPracticas = store.practicas.some(p => p.cicloId === o.cicloId && isFechaInRange(fecha, p.fechaInicio, p.fechaFin));
      if (enPracticas || !ciclo) continue;
      const aula = store.aulas.find(a => a.id === o.aulaId);
      result.push({ aulaId: o.aulaId, label: `${aula?.nombre} · ${ciclo.nombre.split(' ').slice(-2).join(' ')} ${ciclo.curso}º${ciclo.grupo}`, color: ciclo.color, horaInicio: o.horaInicio, horaFin: o.horaFin });
    }
    for (const c of store.cursos) {
      if (!c.diasSemana.includes(diaSemana)) continue;
      if (!isFechaInRange(fecha, c.fechaInicio, c.fechaFin)) continue;
      const aula = store.aulas.find(a => a.id === c.aulaId);
      result.push({ aulaId: c.aulaId, label: `${aula?.nombre} · ${c.nombre}`, color: c.color, horaInicio: c.horaInicio, horaFin: c.horaFin });
    }
    return result.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Panel de control</h1>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
          {format(today, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </div>

      {/* Alertas */}
      {alertas.length > 0 && (
        <div style={{ display: 'grid', gap: 8, marginBottom: 20 }}>
          {alertas.map((a, i) => (
            <div key={i} style={{ background: ALERT_COLORS[a.tipo], border: `1px solid ${ALERT_BORDERS[a.tipo]}`, borderRadius: 8, padding: '10px 16px' }}>
              <span style={{ fontSize: 13, color: ALERT_TEXT[a.tipo], fontWeight: 500 }}>{a.msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Aulas activas', value: aulasTotales, sub: `${aulasOcupadasHoy.size} ocupadas hoy`, color: '#1d4ed8', bg: '#eff6ff', onClick: () => onVista('aulas') },
          { label: 'Ciclos duales', value: store.ciclos.length, sub: `${practicasHoy.length} en prácticas hoy`, color: '#7c3aed', bg: '#faf5ff', onClick: () => onVista('ciclos') },
          { label: 'Periodos de prácticas', value: store.practicas.length, sub: `${practicasEstaSemana.length} esta semana`, color: '#0891b2', bg: '#ecfeff', onClick: () => onVista('practicas') },
          { label: 'Cursos cortos', value: store.cursos.length, sub: `${cursosActivos.length} en curso ahora`, color: '#059669', bg: '#f0fdf4', onClick: () => onVista('cursos') },
        ].map(stat => (
          <button key={stat.label} onClick={stat.onClick} style={{
            background: '#fff', borderRadius: 12, padding: '18px 20px',
            border: '1px solid #e2e8f0', textAlign: 'left', cursor: 'pointer',
            transition: 'box-shadow 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)')}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
          >
            <div style={{ fontSize: 28, fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginTop: 4 }}>{stat.label}</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{stat.sub}</div>
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Vista semanal compacta */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>Ocupación esta semana</h2>
            <button onClick={() => onVista('calendario')} style={{ fontSize: 12, color: '#1d4ed8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>Ver calendario →</button>
          </div>
          <div style={{ padding: '12px 16px' }}>
            {weekDays.map(day => {
              const ocups = getOcupacionesDia(day);
              const isToday = isSameDay(day, today);
              const practicasDia = store.practicas.filter(p => isFechaInRange(day, p.fechaInicio, p.fechaFin));
              return (
                <div key={day.toISOString()} style={{ marginBottom: 10, paddingLeft: 8, borderLeft: isToday ? '3px solid #1d4ed8' : '3px solid transparent' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: isToday ? 700 : 500, color: isToday ? '#1d4ed8' : '#475569' }}>
                      {format(day, 'EEE d', { locale: es })}
                    </span>
                    {practicasDia.length > 0 && (
                      <span style={{ fontSize: 10, color: '#7c3aed', fontWeight: 600 }}>
                        {practicasDia.length}g. prácticas
                      </span>
                    )}
                  </div>
                  {ocups.length === 0 ? (
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>Sin actividad</span>
                  ) : (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {ocups.map((o, i) => (
                        <span key={i} style={{ fontSize: 10, background: o.color + '22', color: o.color, padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>
                          {o.label.split('·')[0].trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Próximas prácticas y Aulas libres */}
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>Próximas prácticas</h2>
              <button onClick={() => onVista('practicas')} style={{ fontSize: 12, color: '#1d4ed8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>Ver todas →</button>
            </div>
            <div style={{ padding: '12px 16px' }}>
              {proximasPracticas.length === 0 ? (
                <p style={{ fontSize: 13, color: '#94a3b8' }}>No hay prácticas próximas registradas</p>
              ) : (
                <div style={{ display: 'grid', gap: 8 }}>
                  {proximasPracticas.map(p => {
                    const ciclo = store.ciclos.find(c => c.id === p.cicloId);
                    const diasHasta = Math.ceil((new Date(p.fechaInicio).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    return (
                      <div key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div style={{ width: 4, height: 36, borderRadius: 2, background: ciclo?.color || '#7c3aed', flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>{p.nombre}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{ciclo?.nombre.split(' ').slice(-2).join(' ')} {ciclo?.curso}º{ciclo?.grupo}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 11, fontWeight: 600, color: diasHasta <= 7 ? '#f59e0b' : '#64748b' }}>
                            {diasHasta === 1 ? 'Mañana' : `En ${diasHasta} días`}
                          </div>
                          <div style={{ fontSize: 10, color: '#94a3b8' }}>{p.fechaInicio}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Cursos activos */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>Cursos activos ahora</h2>
              <button onClick={() => onVista('cursos')} style={{ fontSize: 12, color: '#1d4ed8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>Ver todos →</button>
            </div>
            <div style={{ padding: '12px 16px' }}>
              {cursosActivos.length === 0 ? (
                <p style={{ fontSize: 13, color: '#94a3b8' }}>No hay cursos cortos en curso actualmente</p>
              ) : (
                <div style={{ display: 'grid', gap: 8 }}>
                  {cursosActivos.map(c => {
                    const aula = store.aulas.find(a => a.id === c.aulaId);
                    const diasFin = Math.ceil((new Date(c.fechaFin).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    return (
                      <div key={c.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div style={{ width: 4, height: 36, borderRadius: 2, background: c.color, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>{c.nombre}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{aula?.nombre} · {c.instructor}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>
                            {diasFin === 0 ? 'Hoy finaliza' : `${diasFin}d restantes`}
                          </div>
                          <div style={{ fontSize: 10, color: '#94a3b8' }}>{c.horaInicio}–{c.horaFin}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
