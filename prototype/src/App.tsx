import { HashRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { DashboardPage } from "./pages/DashboardPage";
import { LogisticsPage } from "./pages/LogisticsPage";
import { MasterPage } from "./pages/MasterPage";
import { MemoReturnPage } from "./pages/MemoReturnPage";
import { OrgPage } from "./pages/OrgPage";
import { ReportsPage } from "./pages/ReportsPage";
import { RulesPage } from "./pages/RulesPage";
import { SalesStandardPage } from "./pages/SalesStandardPage";
import { SimPage } from "./pages/SimPage";
import { SpecialSalesPage } from "./pages/SpecialSalesPage";

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/org" element={<OrgPage />} />
          <Route path="/master" element={<MasterPage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/sales" element={<SalesStandardPage />} />
          <Route path="/special" element={<SpecialSalesPage />} />
          <Route path="/memo" element={<MemoReturnPage />} />
          <Route path="/logistics" element={<LogisticsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/sim" element={<SimPage />} />
          <Route path="*" element={<div className="text-sm text-slate-500">Halaman tidak ada</div>} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
