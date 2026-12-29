import { Toast } from './components/atoms/Toast';
import { Navbar } from './components/organisms/Navbar';
import { ErpStoreProvider, useErpStore } from './context/ErpStoreContext';
import { DashboardPage } from './pages/DashboardPage';
import { ProductionReportPage } from './pages/ProductionReportPage';
import { SalesOrderFormPage } from './pages/SalesOrderFormPage';
import { SalesOrderListPage } from './pages/SalesOrderListPage';
import { SuratJalanDetailPage } from './pages/SuratJalanDetailPage';

function ErpShell() {
  const {
    route,
    navigate,
    suratJalanList,
    invoices,
    toast,
    clearToast,
  } = useErpStore();

  const exceptionCount = suratJalanList.filter(
    (s) => s.verificationStatus === 'Exception',
  ).length;
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;

  return (
    <div className="flex min-h-screen flex-col bg-surface-container-low text-on-surface">
      <Navbar
        activeRoute={route}
        onNavigate={(next) => navigate(next)}
        exceptionCount={exceptionCount}
        overdueCount={overdueCount}
      />

      <div className="flex flex-1 flex-col">
        {route === 'dashboard' ? <DashboardPage /> : null}
        {route === 'sales-orders' ? <SalesOrderListPage /> : null}
        {route === 'sales-order-form' ? <SalesOrderFormPage /> : null}
        {route === 'surat-jalan-detail' ? <SuratJalanDetailPage /> : null}
        {route === 'production-report' ? <ProductionReportPage /> : null}
      </div>

      {toast ? (
        <Toast message={toast.message} tone={toast.tone} onClose={clearToast} />
      ) : null}
    </div>
  );
}

export function App() {
  return (
    <ErpStoreProvider>
      <ErpShell />
    </ErpStoreProvider>
  );
}

export default App;
