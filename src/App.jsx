import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Books from './pages/Books';
import Members from './pages/Members';

const Stats = lazy(() => import('./pages/Stats'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="books" element={<Books />} />
          <Route path="stats" element={
            <Suspense fallback={
              <div className="w-full flex items-center justify-center min-h-[50vh]">
                <div className="text-[#5C6359] font-display text-2xl animate-pulse">Loading the data...</div>
              </div>
            }>
              <Stats />
            </Suspense>
          } />
          <Route path="members" element={<Members />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
