import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileText, Plus, Printer, Trash2, LogOut, Settings, Users, Globe } from 'lucide-react';
import { Invoice, PaymentStatus, OrganizationSettings } from './types';
import { getInvoices, deleteInvoice, updateInvoiceStatus } from './services/invoiceService';
import { getOrganization } from './services/organizationService';
import Dashboard from './components/Dashboard';
import InvoiceForm from './components/InvoiceForm';
import InvoiceTemplate from './components/InvoiceTemplate';
import Login from './components/Login';
import ProfileSettings from './components/ProfileSettings';
import ClientsPage from './components/ClientsPage';
import { LanguageProvider, useTranslation } from './i18n';

enum View {
  Dashboard,
  NewInvoice,
  History,
  Preview,
  Settings,
  Clients
}

const AppContent: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [orgSettings, setOrgSettings] = useState<OrganizationSettings | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
      loadOrgSettings();
    }
  }, [isAuthenticated]);

  const loadOrgSettings = async () => {
    const org = await getOrganization();
    if (org) setOrgSettings(org);
  };

  const checkAuth = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/check_auth.php?token=${token}`);
      const data = await response.json();
      if (data.authenticated) {
        setIsAuthenticated(true);
        setCurrentUser(data.user);
      } else {
        localStorage.removeItem('auth_token');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('auth_token');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = (user: any, token: string) => {
    localStorage.setItem('auth_token', token);
    setIsAuthenticated(true);
    setCurrentUser(user);
    loadData();
    loadOrgSettings();
  };

  const handleLogout = async () => {
    const token = localStorage.getItem('auth_token');
    try {
      await fetch(`/api/logout.php?token=${token}`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Logout failed:', error);
    }
    localStorage.removeItem('auth_token');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setInvoices([]);
  };

  const loadData = async () => {
    try {
      const data = await getInvoices();
      setInvoices(data);
    } catch (error) {
      console.error('Failed to load invoices:', error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-brand-yellow border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('confirmDelete'))) {
      const success = await deleteInvoice(id);
      if (success) {
        loadData();
        if (currentView === View.Preview) setCurrentView(View.History);
      } else {
        alert(t('deleteError'));
      }
    }
  };

  const toggleStatus = async (inv: Invoice) => {
    const newStatus = inv.status === PaymentStatus.Paid ? PaymentStatus.Unpaid : PaymentStatus.Paid;
    const success = await updateInvoiceStatus(inv.id, newStatus);
    if (success) {
      loadData();
      if (selectedInvoice && selectedInvoice.id === inv.id) {
        setSelectedInvoice({ ...selectedInvoice, status: newStatus });
      }
    } else {
      alert(t('updateStatusError'));
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case View.NewInvoice:
        return (
          <InvoiceForm
            onCancel={() => setCurrentView(View.Dashboard)}
            onSave={() => {
              loadData();
              setCurrentView(View.History);
            }}
            onNavigateToClients={() => { setCurrentView(View.Clients); closeMobileMenu(); }}
          />
        );

      case View.History:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">{t('invoiceHistory')}</h2>
              <button
                onClick={() => setCurrentView(View.NewInvoice)}
                className="bg-brand-dark text-white px-4 py-2 rounded-lg flex items-center hover:bg-gray-800 transition-colors shadow-sm"
              >
                <Plus size={18} className="mr-2" /> {t('newInvoice')}
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                    <tr>
                      <th className="p-4">{t('number')}</th>
                      <th className="p-4">{t('date')}</th>
                      <th className="p-4">{t('client')}</th>
                      <th className="p-4 text-right">{t('amountTtc')}</th>
                      <th className="p-4 text-center">{t('status')}</th>
                      <th className="p-4 text-center">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {invoices.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-gray-500">{t('noInvoices')}</td>
                      </tr>
                    ) : invoices.map(inv => (
                      <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-medium text-gray-900">{inv.number}</td>
                        <td className="p-4 text-gray-600">{new Date(inv.date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}</td>
                        <td className="p-4 text-gray-800 font-medium">{inv.client.name}</td>
                        <td className="p-4 text-right font-bold text-gray-900">{inv.total.toLocaleString(language === 'fr' ? 'fr-DZ' : 'en-US', { minimumFractionDigits: 2 })} DA</td>
                        <td className="p-4 text-center">
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleStatus(inv); }}
                            className={`px-3 py-1 rounded-full text-xs font-semibold border ${inv.status === PaymentStatus.Paid
                              ? 'bg-green-100 text-green-700 border-green-200'
                              : 'bg-red-100 text-red-700 border-red-200'
                              }`}
                          >
                            {inv.status}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center space-x-2">
                            <button
                              onClick={() => { setSelectedInvoice(inv); setCurrentView(View.Preview); }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                              title={t('viewPrint')}
                            >
                              <Printer size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(inv.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                              title={t('delete')}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case View.Preview:
        return selectedInvoice ? (
          <div className="flex flex-col h-full">
            <div className="mb-4 flex justify-between items-center no-print bg-white p-4 rounded-lg shadow-sm border">
              <button onClick={() => setCurrentView(View.History)} className="flex items-center text-gray-600 hover:text-black">
                <ArrowLeftIcon /> {t('back')}
              </button>
              <div className="flex space-x-3">
                <button
                  onClick={() => toggleStatus(selectedInvoice)}
                  className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${selectedInvoice.status === PaymentStatus.Paid
                    ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                    }`}
                >
                  {selectedInvoice.status === PaymentStatus.Paid ? t('markUnpaid') : t('markPaid')}
                </button>
                <button
                  onClick={handlePrint}
                  className="bg-brand-yellow hover:bg-yellow-500 text-black px-6 py-2 rounded-lg font-bold flex items-center shadow-sm transition-colors"
                >
                  <Printer size={18} className="mr-2" /> {t('printPdf')}
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-gray-500 p-4 md:p-8 print:p-0 print:bg-white print:overflow-visible flex justify-center">
              <div className="inline-block min-w-max">
                <InvoiceTemplate invoice={selectedInvoice} orgSettings={orgSettings} />
              </div>
            </div>
          </div>
        ) : null;

      case View.Settings:
        return (
          <ProfileSettings
            currentUser={currentUser}
            initialOrgSettings={orgSettings}
            onBack={() => setCurrentView(View.Dashboard)}
            onProfileUpdate={(user) => setCurrentUser(user)}
            onOrgUpdate={(org) => setOrgSettings(org)}
          />
        );

      case View.Clients:
        return (
          <ClientsPage />
        );

      case View.Dashboard:
      default:
        return <Dashboard invoices={invoices} />;
    }
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const ArrowLeftIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 text-gray-900 font-sans">

      {/* Mobile Top Header */}
      <header className="md:hidden bg-brand-dark text-white p-4 flex justify-between items-center sticky top-0 z-50 no-print">
        <div className="flex items-center space-x-2">
          <img src="/logo.png" alt="Logo" className="h-8 w-8" />
          <span className="text-lg font-bold">Facturator</span>
        </div>
        <div className="flex items-center space-x-3">
          {/* Language Switcher */}
          <div className="flex items-center bg-gray-800 rounded-lg p-1 text-xs border border-gray-700">
            <button
              onClick={() => setLanguage('fr')}
              className={`px-2 py-1 rounded font-semibold transition-colors ${language === 'fr' ? 'bg-brand-yellow text-gray-900' : 'text-gray-400 hover:text-white'}`}
            >
              FR
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded font-semibold transition-colors ${language === 'en' ? 'bg-brand-yellow text-gray-900' : 'text-gray-400 hover:text-white'}`}
            >
              EN
            </button>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-300 hover:text-white focus:outline-none"
          >
            {isMobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            )}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-brand-dark text-white flex flex-col transition-transform duration-300 ease-in-out no-print h-full
        md:translate-x-0 md:sticky md:top-0 md:h-screen md:flex
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-gray-700 hidden md:flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <img src="/logo.png" alt="Logo" className="h-10 w-10" />
              <span className="text-xl font-bold tracking-wide">Facturator</span>
            </div>
            <p className="text-xs text-gray-400 mt-1 pl-1">{t('subtitle')}</p>
          </div>
        </div>

        {/* Desktop Language Switcher */}
        <div className="px-4 pt-4 hidden md:block">
          <div className="flex items-center justify-between bg-gray-800 rounded-lg p-1.5 border border-gray-700 text-xs">
            <span className="text-gray-400 font-medium flex items-center pl-2">
              <Globe size={14} className="mr-1.5" /> Language
            </span>
            <div className="flex space-x-1">
              <button
                onClick={() => setLanguage('fr')}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${language === 'fr' ? 'bg-brand-yellow text-gray-900 shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                FR
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${language === 'en' ? 'bg-brand-yellow text-gray-900 shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-12 md:mt-2">
          <SidebarItem
            icon={<LayoutDashboard size={20} />}
            label={t('dashboard')}
            active={currentView === View.Dashboard}
            onClick={() => { setCurrentView(View.Dashboard); closeMobileMenu(); }}
          />
          <SidebarItem
            icon={<Plus size={20} />}
            label={t('newInvoice')}
            active={currentView === View.NewInvoice}
            onClick={() => { setCurrentView(View.NewInvoice); closeMobileMenu(); }}
          />
          <SidebarItem
            icon={<FileText size={20} />}
            label={t('history')}
            active={currentView === View.History || currentView === View.Preview}
            onClick={() => { setCurrentView(View.History); closeMobileMenu(); }}
          />
          <SidebarItem
            icon={<Users size={20} />}
            label={t('clients')}
            active={currentView === View.Clients}
            onClick={() => { setCurrentView(View.Clients); closeMobileMenu(); }}
          />
          <SidebarItem
            icon={<Settings size={20} />}
            label={t('settings')}
            active={currentView === View.Settings}
            onClick={() => { setCurrentView(View.Settings); closeMobileMenu(); }}
          />
        </nav>

        <div className="px-4 mb-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-300 hover:bg-gray-800 hover:text-red-200 transition-colors"
          >
            <LogOut size={20} />
            <span>{t('logout')}</span>
          </button>
        </div>

        <div className="p-4 border-t border-gray-700 text-xs text-gray-500 text-center">
          v1.0.0 &copy; 2026 Facturator
        </div>
      </aside>

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={closeMobileMenu}
        ></div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen print:h-auto print:p-0 print:overflow-visible">
        {renderContent()}
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${active
      ? 'bg-brand-yellow text-gray-900 font-semibold shadow-sm'
      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
      }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const App: React.FC = () => (
  <LanguageProvider>
    <AppContent />
  </LanguageProvider>
);

export default App;