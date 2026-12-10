import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MobileShell } from '@/components/mobile/MobileShell';
import { applyA11yClass, usePreferencesStore } from '@/store/usePreferencesStore';
import { AdvisorQuizView } from '@/views/mobile/AdvisorQuizView';
import { BrandMagazineView } from '@/views/mobile/BrandMagazineView';
import { BrandsDirectoryView } from '@/views/mobile/BrandsDirectoryView';
import { CatalogView } from '@/views/mobile/CatalogView';
import { CheckoutView } from '@/views/mobile/CheckoutView';
import { ComboBuilderView } from '@/views/mobile/ComboBuilderView';
import { HomeShowroomView } from '@/views/mobile/HomeShowroomView';

function App() {
  const a11yEnhanced = usePreferencesStore((state) => state.a11yEnhanced);

  useEffect(() => {
    applyA11yClass(a11yEnhanced);
  }, [a11yEnhanced]);

  return (
    <MobileShell>
      <Routes>
        <Route path="/" element={<HomeShowroomView />} />
        <Route path="/marcas" element={<BrandsDirectoryView />} />
        <Route path="/marca/:slug" element={<BrandMagazineView />} />
        <Route path="/catalogo" element={<CatalogView />} />
        <Route path="/checkout" element={<CheckoutView />} />
        <Route path="/asesor" element={<AdvisorQuizView />} />
        <Route path="/combos" element={<ComboBuilderView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MobileShell>
  );
}

export default App;
