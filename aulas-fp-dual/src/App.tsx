import { useState } from 'react';
import { useStore } from './store';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { AulasPage } from './pages/AulasPage';
import { CiclosPage } from './pages/CiclosPage';
import { PracticasPage } from './pages/PracticasPage';
import { CursosPage } from './pages/CursosPage';
import { CalendarioPage } from './pages/CalendarioPage';
import type { Vista } from './types';

export default function App() {
  const [vista, setVista] = useState<Vista>('dashboard');
  const store = useStore();

  return (
    <Layout vista={vista} onVista={setVista}>
      {vista === 'dashboard' && <DashboardPage store={store} onVista={setVista} />}
      {vista === 'aulas' && <AulasPage store={store} />}
      {vista === 'ciclos' && <CiclosPage store={store} />}
      {vista === 'practicas' && <PracticasPage store={store} />}
      {vista === 'cursos' && <CursosPage store={store} />}
      {vista === 'calendario' && <CalendarioPage store={store} />}
    </Layout>
  );
}
