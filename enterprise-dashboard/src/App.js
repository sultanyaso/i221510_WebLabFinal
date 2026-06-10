import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DashboardProvider } from './context/DashboardContext';
import Sidebar from './components/Sidebar';
import Analytics from './pages/Analytics';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';
import Ecommerce from './pages/Ecommerce';
import Logistics from './pages/Logistics';

const spinKeyframes = `
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;

export default function App() {
  return (
    <>
      <style>{spinKeyframes}</style>
      <DashboardProvider>
        <BrowserRouter>
          <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <main style={{ marginLeft: 240, flex: 1, minHeight: '100vh', background: 'var(--bg-deep)' }}>
              <Routes>
                <Route path="/" element={<Analytics />} />
                <Route path="/products" element={<Products />} />
                <Route path="/add-product" element={<AddProduct />} />
                <Route path="/ecommerce" element={<Ecommerce />} />
                <Route path="/logistics" element={<Logistics />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </DashboardProvider>
    </>
  );
}
