import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SolicitantesList } from './pages/SolicitantesList';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { SolicitanteForm } from './pages/SolicitanteForm';
import { SolicitanteDetalle } from './pages/solicitanteDetalle';
import { SolicitanteEditar } from './pages/SolicitanteEditar';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout><SolicitantesList /></Layout>} />
        <Route path="/solicitantes" element={<Layout><SolicitantesList /></Layout>} />
        <Route path="/solicitantes/nuevo" element={<Layout><SolicitanteForm /></Layout>} />
        <Route path="/solicitantes/editar/:id" element={<Layout><SolicitanteEditar /></Layout>} />
        <Route path="/solicitantes/:id" element={<Layout><SolicitanteDetalle /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
