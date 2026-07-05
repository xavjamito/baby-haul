import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { StoreProvider, useStore } from './store';
import { TopNav, BottomNav, MobileHeader } from './components/Nav';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Search from './pages/Search';
import Product from './pages/Product';
import Compare from './pages/Compare';
import Watchlist from './pages/Watchlist';
import Alerts from './pages/Alerts';
import Budget from './pages/Budget';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

function Shell() {
  const store = useStore();
  if (!store.onboarded) return <Onboarding />;
  return (
    <div className="min-h-screen bg-cream pb-[68px] md:pb-0">
      <TopNav />
      <MobileHeader />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/product/:id/compare" element={<Compare />} />
        <Route path="/watchlist" element={<Watchlist />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </StoreProvider>
  );
}
