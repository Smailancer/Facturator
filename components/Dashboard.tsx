import React, { useMemo } from 'react';
import { Invoice, PaymentStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CreditCard, AlertCircle, Wallet } from 'lucide-react';
import { useTranslation } from '../i18n';

interface DashboardProps {
  invoices: Invoice[];
}

const Dashboard: React.FC<DashboardProps> = ({ invoices }) => {
  const { t, language } = useTranslation();

  if (!Array.isArray(invoices)) {
    return <div className="p-8 text-center text-red-500">{t('loadError')}</div>;
  }

  const stats = useMemo(() => {
    const totalRevenue = invoices.reduce((acc, inv) => acc + inv.total, 0);
    const paidRevenue = invoices
      .filter(inv => inv.status === PaymentStatus.Paid)
      .reduce((acc, inv) => acc + inv.total, 0);
    const unpaidRevenue = invoices
      .filter(inv => inv.status === PaymentStatus.Unpaid)
      .reduce((acc, inv) => acc + inv.total, 0);

    // Group by month for chart (last 6 months)
    const locale = language === 'fr' ? 'fr-FR' : 'en-US';
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      return d.toLocaleString(locale, { month: 'short', year: '2-digit' });
    }).reverse();

    const chartData = last6Months.map(month => ({
      name: month,
      revenue: invoices
        .filter(inv => {
          const invDate = new Date(inv.date);
          const invMonth = invDate.toLocaleString(locale, { month: 'short', year: '2-digit' });
          return invMonth === month;
        })
        .reduce((acc, inv) => acc + inv.total, 0)
    }));

    return { totalRevenue, paidRevenue, unpaidRevenue, chartData };
  }, [invoices, language]);

  const StatCard = ({ title, value, color, icon: Icon }: any) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <p className={`text-2xl font-bold ${color}`}>{value.toLocaleString(language === 'fr' ? 'fr-DZ' : 'en-US', { minimumFractionDigits: 2 })} DA</p>
      </div>
      <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('600', '100')}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">{t('dashboard')}</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <StatCard
          title={t('globalRevenue')}
          value={stats.totalRevenue}
          color="text-blue-600"
          icon={Wallet}
        />
        <StatCard
          title={t('paidInvoices')}
          value={stats.paidRevenue}
          color="text-green-600"
          icon={CreditCard}
        />
        <StatCard
          title={t('unpaidInvoices')}
          value={stats.unpaidRevenue}
          color="text-red-600"
          icon={AlertCircle}
        />
      </div>

      <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">{t('revenueEvolution')}</h3>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                formatter={(value: number) => [`${value.toLocaleString(language === 'fr' ? 'fr-DZ' : 'en-US')} DA`, t('revenue')]}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Bar dataKey="revenue" fill="#FFC107" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;