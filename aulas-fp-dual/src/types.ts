export type TipoAula = 'aula' | 'taller' | 'laboratorio' | 'sala';

export interface Aula {
  id: string;
  nombre: string;
  capacidad: number;
  tipo: TipoAula;
  planta: number;
  equipamiento: string[];
  activa: boolean;
}

export interface CicloFormativo {
  id: string;
  nombre: string;
  codigo: string;
  familia: string;
  curso: '1' | '2';
  grupo: string;
  color: string;
  totalAlumnos: number;
}

export interface PeriodoPracticas {
  id: string;
  cicloId: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  descripcion?: string;
}

export interface OcupacionRegular {
  id: string;
  aulaId: string;
  cicloId: string;
  diasSemana: number[];
  horaInicio: string;
  horaFin: string;
  fechaInicio: string;
  fechaFin: string;
  asignatura?: string;
}

export interface CursoCorto {
  id: string;
  nombre: string;
  aulaId: string;
  fechaInicio: string;
  fechaFin: string;
  horaInicio: string;
  horaFin: string;
  diasSemana: number[];
  instructor: string;
  plazas: number;
  descripcion?: string;
  color: string;
}

export type Vista = 'dashboard' | 'aulas' | 'ciclos' | 'practicas' | 'cursos' | 'calendario';
