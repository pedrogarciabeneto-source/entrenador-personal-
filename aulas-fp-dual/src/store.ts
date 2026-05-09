import { useState, useEffect } from 'react';
import type { Aula, CicloFormativo, PeriodoPracticas, OcupacionRegular, CursoCorto } from './types';

const STORAGE_KEYS = {
  aulas: 'fpd_aulas',
  ciclos: 'fpd_ciclos',
  practicas: 'fpd_practicas',
  ocupaciones: 'fpd_ocupaciones',
  cursos: 'fpd_cursos',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

const COLORES_CICLO = [
  '#1d4ed8', '#0f766e', '#b45309', '#7c3aed',
  '#be185d', '#0369a1', '#15803d', '#c2410c',
];

const COLORES_CURSO = [
  '#0891b2', '#059669', '#d97706', '#7c3aed', '#dc2626',
];

const AULAS_DEMO: Aula[] = [
  { id: '1', nombre: 'Aula 1.1', capacidad: 30, tipo: 'aula', planta: 1, equipamiento: ['Proyector', 'Pizarra'], activa: true },
  { id: '2', nombre: 'Aula 1.2', capacidad: 28, tipo: 'aula', planta: 1, equipamiento: ['Proyector', 'Ordenadores'], activa: true },
  { id: '3', nombre: 'Taller Mecánica', capacidad: 20, tipo: 'taller', planta: 0, equipamiento: ['Tornos', 'Fresadoras', 'Soldadura'], activa: true },
  { id: '4', nombre: 'Laboratorio Química', capacidad: 24, tipo: 'laboratorio', planta: 2, equipamiento: ['Campana extractora', 'Microscopios'], activa: true },
  { id: '5', nombre: 'Aula 2.1', capacidad: 32, tipo: 'aula', planta: 2, equipamiento: ['Proyector', 'Pizarra digital'], activa: true },
  { id: '6', nombre: 'Sala Multiusos', capacidad: 50, tipo: 'sala', planta: 1, equipamiento: ['Proyector', 'Sistema de sonido', 'Sillas plegables'], activa: true },
];

const CICLOS_DEMO: CicloFormativo[] = [
  { id: '1', nombre: 'Técnico en Mecatrónica Industrial', codigo: 'IMP302', familia: 'Fabricación Mecánica', curso: '1', grupo: 'A', color: COLORES_CICLO[0], totalAlumnos: 25 },
  { id: '2', nombre: 'Técnico en Mecatrónica Industrial', codigo: 'IMP302', familia: 'Fabricación Mecánica', curso: '2', grupo: 'A', color: COLORES_CICLO[0], totalAlumnos: 22 },
  { id: '3', nombre: 'Técnico en Administración y Finanzas', codigo: 'ADG302', familia: 'Administración', curso: '1', grupo: 'B', color: COLORES_CICLO[1], totalAlumnos: 30 },
  { id: '4', nombre: 'Técnico en Administración y Finanzas', codigo: 'ADG302', familia: 'Administración', curso: '2', grupo: 'B', color: COLORES_CICLO[1], totalAlumnos: 28 },
  { id: '5', nombre: 'Técnico en Química Industrial', codigo: 'QUI302', familia: 'Química', curso: '1', grupo: 'C', color: COLORES_CICLO[2], totalAlumnos: 20 },
];

const PRACTICAS_DEMO: PeriodoPracticas[] = [
  { id: '1', cicloId: '2', nombre: 'Prácticas 1er Trimestre', fechaInicio: '2026-01-12', fechaFin: '2026-03-06', descripcion: 'Prácticas en empresa periodo invierno' },
  { id: '2', cicloId: '4', nombre: 'Prácticas 1er Trimestre', fechaInicio: '2026-01-19', fechaFin: '2026-03-13', descripcion: 'Prácticas en empresa periodo invierno' },
  { id: '3', cicloId: '2', nombre: 'Prácticas 2o Trimestre', fechaInicio: '2026-04-13', fechaFin: '2026-06-05', descripcion: 'Prácticas en empresa periodo primavera' },
];

const OCUPACIONES_DEMO: OcupacionRegular[] = [
  { id: '1', aulaId: '3', cicloId: '1', diasSemana: [1, 2, 3, 4, 5], horaInicio: '08:00', horaFin: '14:00', fechaInicio: '2025-09-15', fechaFin: '2026-06-15', asignatura: 'Módulos taller' },
  { id: '2', aulaId: '1', cicloId: '1', diasSemana: [1, 2, 3, 4, 5], horaInicio: '14:00', horaFin: '15:00', fechaInicio: '2025-09-15', fechaFin: '2026-06-15', asignatura: 'Formación complementaria' },
  { id: '3', aulaId: '3', cicloId: '2', diasSemana: [1, 2, 3, 4, 5], horaInicio: '08:00', horaFin: '14:00', fechaInicio: '2025-09-15', fechaFin: '2026-06-15', asignatura: 'Módulos taller' },
  { id: '4', aulaId: '2', cicloId: '3', diasSemana: [1, 2, 3, 4, 5], horaInicio: '09:00', horaFin: '14:00', fechaInicio: '2025-09-15', fechaFin: '2026-06-15', asignatura: 'Módulos aula' },
  { id: '5', aulaId: '4', cicloId: '5', diasSemana: [1, 2, 3, 4, 5], horaInicio: '08:00', horaFin: '14:00', fechaInicio: '2025-09-15', fechaFin: '2026-06-15', asignatura: 'Módulos laboratorio' },
];

const CURSOS_DEMO: CursoCorto[] = [
  { id: '1', nombre: 'Soldadura MIG/MAG básica', aulaId: '3', fechaInicio: '2026-01-19', fechaFin: '2026-02-13', horaInicio: '09:00', horaFin: '13:00', diasSemana: [1, 2, 3, 4, 5], instructor: 'Carlos Mínguez', plazas: 15, descripcion: 'Curso de 120h para desempleados', color: COLORES_CURSO[0] },
  { id: '2', nombre: 'Contabilidad con ERP (SAGE)', aulaId: '2', fechaInicio: '2026-01-26', fechaFin: '2026-02-27', horaInicio: '16:00', horaFin: '20:00', diasSemana: [1, 2, 3, 4, 5], instructor: 'Ana Rodríguez', plazas: 20, descripcion: 'Curso de 80h para trabajadores en activo', color: COLORES_CURSO[1] },
];

export function useStore() {
  const [aulas, setAulas] = useState<Aula[]>(() => {
    const stored = load<Aula[]>(STORAGE_KEYS.aulas, []);
    return stored.length ? stored : AULAS_DEMO;
  });
  const [ciclos, setCiclos] = useState<CicloFormativo[]>(() => {
    const stored = load<CicloFormativo[]>(STORAGE_KEYS.ciclos, []);
    return stored.length ? stored : CICLOS_DEMO;
  });
  const [practicas, setPracticas] = useState<PeriodoPracticas[]>(() => {
    const stored = load<PeriodoPracticas[]>(STORAGE_KEYS.practicas, []);
    return stored.length ? stored : PRACTICAS_DEMO;
  });
  const [ocupaciones, setOcupaciones] = useState<OcupacionRegular[]>(() => {
    const stored = load<OcupacionRegular[]>(STORAGE_KEYS.ocupaciones, []);
    return stored.length ? stored : OCUPACIONES_DEMO;
  });
  const [cursos, setCursos] = useState<CursoCorto[]>(() => {
    const stored = load<CursoCorto[]>(STORAGE_KEYS.cursos, []);
    return stored.length ? stored : CURSOS_DEMO;
  });

  useEffect(() => { save(STORAGE_KEYS.aulas, aulas); }, [aulas]);
  useEffect(() => { save(STORAGE_KEYS.ciclos, ciclos); }, [ciclos]);
  useEffect(() => { save(STORAGE_KEYS.practicas, practicas); }, [practicas]);
  useEffect(() => { save(STORAGE_KEYS.ocupaciones, ocupaciones); }, [ocupaciones]);
  useEffect(() => { save(STORAGE_KEYS.cursos, cursos); }, [cursos]);

  function addAula(a: Omit<Aula, 'id'>) {
    setAulas(prev => [...prev, { ...a, id: Date.now().toString() }]);
  }
  function updateAula(a: Aula) {
    setAulas(prev => prev.map(x => x.id === a.id ? a : x));
  }
  function deleteAula(id: string) {
    setAulas(prev => prev.filter(x => x.id !== id));
  }

  function addCiclo(c: Omit<CicloFormativo, 'id'>) {
    const idx = ciclos.length % COLORES_CICLO.length;
    setCiclos(prev => [...prev, { ...c, id: Date.now().toString(), color: c.color || COLORES_CICLO[idx] }]);
  }
  function updateCiclo(c: CicloFormativo) {
    setCiclos(prev => prev.map(x => x.id === c.id ? c : x));
  }
  function deleteCiclo(id: string) {
    setCiclos(prev => prev.filter(x => x.id !== id));
  }

  function addPractica(p: Omit<PeriodoPracticas, 'id'>) {
    setPracticas(prev => [...prev, { ...p, id: Date.now().toString() }]);
  }
  function updatePractica(p: PeriodoPracticas) {
    setPracticas(prev => prev.map(x => x.id === p.id ? p : x));
  }
  function deletePractica(id: string) {
    setPracticas(prev => prev.filter(x => x.id !== id));
  }

  function addOcupacion(o: Omit<OcupacionRegular, 'id'>) {
    setOcupaciones(prev => [...prev, { ...o, id: Date.now().toString() }]);
  }
  function updateOcupacion(o: OcupacionRegular) {
    setOcupaciones(prev => prev.map(x => x.id === o.id ? o : x));
  }
  function deleteOcupacion(id: string) {
    setOcupaciones(prev => prev.filter(x => x.id !== id));
  }

  function addCurso(c: Omit<CursoCorto, 'id'>) {
    const idx = cursos.length % COLORES_CURSO.length;
    setCursos(prev => [...prev, { ...c, id: Date.now().toString(), color: c.color || COLORES_CURSO[idx] }]);
  }
  function updateCurso(c: CursoCorto) {
    setCursos(prev => prev.map(x => x.id === c.id ? c : x));
  }
  function deleteCurso(id: string) {
    setCursos(prev => prev.filter(x => x.id !== id));
  }

  return {
    aulas, ciclos, practicas, ocupaciones, cursos,
    addAula, updateAula, deleteAula,
    addCiclo, updateCiclo, deleteCiclo,
    addPractica, updatePractica, deletePractica,
    addOcupacion, updateOcupacion, deleteOcupacion,
    addCurso, updateCurso, deleteCurso,
    COLORES_CICLO, COLORES_CURSO,
  };
}

export type Store = ReturnType<typeof useStore>;
