// apps/web/src/App.tsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Links } from './pages/Links';
import { Stats } from './pages/Stats';


export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/links" element={<Links />} />
        <Route path="/links/:id/stats" element={<Stats />} />
      </Routes>
    </BrowserRouter>
  );
}