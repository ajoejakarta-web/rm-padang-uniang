import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MobileLayout from "@/components/MobileLayout";
import Beranda from "@/pages/Beranda";
import Produk from "@/pages/Produk";
import Jual from "@/pages/Jual";
import Kasbon from "@/pages/Kasbon";
import Laporan from "@/pages/Laporan";
import Pengaturan from "@/pages/Pengaturan";
import TransactionDebug from "@/pages/TransactionDebug";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          {/* Debug page - no layout */}
          <Route path="/debug" element={<TransactionDebug />} />
          
          {/* Main app pages with layout */}
          <Route path="/*" element={
            <MobileLayout>
              <Routes>
                <Route path="/" element={<Beranda />} />
                <Route path="/produk" element={<Produk />} />
                <Route path="/jual" element={<Jual />} />
                <Route path="/kasbon" element={<Kasbon />} />
                <Route path="/laporan" element={<Laporan />} />
                <Route path="/pengaturan" element={<Pengaturan />} />
              </Routes>
            </MobileLayout>
          } />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
