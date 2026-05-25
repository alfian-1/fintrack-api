import React, { useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  ArrowLeftRight,
  Plus
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import useTransactionStore from '../store/transactionStore';
import TopBar from '../components/layout/TopBar';

const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const Dashboard = () => {
  const { 
    transactions,
    summary, 
    cashflow, 
    categoryData,
    fetchTransactions,
    fetchSummary,
    fetchCashflow,
    fetchCategoryData
  } = useTransactionStore();

  useEffect(() => {
    // Load dashboard metrics
    fetchSummary();
    fetchTransactions({ limit: 5 });
    fetchCashflow();
    fetchCategoryData();
  }, [fetchSummary, fetchTransactions, fetchCashflow, fetchCategoryData]);

  // Transform cashflow data for line chart display
  const chartData = cashflow.map(item => ({
    name: item.day,
    Pemasukan: item.income,
    Pengeluaran: item.expense
  }));

  // Recharts colors for Pie Chart
  const COLORS = ['#ef4444', '#3b82f6', '#ec4899', '#8b5cf6', '#f59e0b', '#10b981', '#6b7280'];

  return (
    <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">
      <TopBar title="Dashboard" />

      <main className="flex-1 p-6 space-y-6">
        {/* Top Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card: Pemasukan */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Pemasukan</span>
              <h3 className="text-2xl font-bold text-slate-800">{formatRupiah(summary.totalIncome)}</h3>
              <span className="text-xs text-green-500 font-medium flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> +12.5% dari bln lalu
              </span>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-500">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          {/* Card: Pengeluaran */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Pengeluaran</span>
              <h3 className="text-2xl font-bold text-slate-800">{formatRupiah(summary.totalExpense)}</h3>
              <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" /> +8.3% dari bln lalu
              </span>
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-red-500">
              <TrendingDown className="w-6 h-6" />
            </div>
          </div>

          {/* Card: Saldo Bersih */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Saldo Bersih</span>
              <h3 className="text-2xl font-bold text-slate-800">{formatRupiah(summary.netBalance)}</h3>
              <span className="text-xs text-slate-400 font-medium">Bulan Mei 2026</span>
            </div>
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500">
              <Wallet className="w-6 h-6" />
            </div>
          </div>

          {/* Card: Total Transaksi */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Transaksi</span>
              <h3 className="text-2xl font-bold text-slate-800">{summary.totalTransactions}</h3>
              <span className="text-xs text-slate-400 font-medium">Pesan Telegram & Web</span>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500">
              <ArrowLeftRight className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cashflow Line Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Arus Kas</h3>
              <p className="text-slate-400 text-xs mt-0.5">Tren pemasukan dan pengeluaran harian</p>
            </div>
            <div className="h-80 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip 
                      formatter={(value) => [formatRupiah(value), null]}
                      contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                    <Line type="monotone" dataKey="Pemasukan" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="Pengeluaran" stroke="#ef4444" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  Tidak ada data untuk grafik
                </div>
              )}
            </div>
          </div>

          {/* Category Pie Chart */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Pengeluaran per Kategori</h3>
              <p className="text-slate-400 text-xs mt-0.5">Distribusi pengeluaran bulan ini</p>
            </div>
            <div className="h-60 w-full flex items-center justify-center relative">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip formatter={(value) => [formatRupiah(value), null]} />
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-slate-400 text-sm">Tidak ada data pengeluaran</div>
              )}
            </div>
            {/* Pie Chart Legend List */}
            <div className="flex-1 overflow-y-auto space-y-2 max-h-[140px] pr-2">
              {categoryData.slice(0, 5).map((cat, idx) => (
                <div key={cat.id || idx} className="flex items-center justify-between text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color || COLORS[idx % COLORS.length] }}></span>
                    <span className="text-slate-600">{cat.name}</span>
                  </div>
                  <span className="text-slate-800 font-bold">{formatRupiah(cat.value)} ({cat.percentage}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Transactions Table */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Transaksi Terbaru</h3>
              <p className="text-slate-400 text-xs mt-0.5">5 transaksi terakhir dicatat</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Tanggal</th>
                  <th className="pb-3">Deskripsi</th>
                  <th className="pb-3">Kategori</th>
                  <th className="pb-3">Dompet</th>
                  <th className="pb-3 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm text-slate-600 font-medium">
                {transactions.length > 0 ? (
                  transactions.slice(0, 5).map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5">
                        {new Date(tx.date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="py-3.5 max-w-[200px] truncate">
                        <span className="font-semibold text-slate-800 block">{tx.description}</span>
                        {tx.note && <span className="text-slate-400 text-xs font-normal block truncate">{tx.note}</span>}
                      </td>
                      <td className="py-3.5">
                        <span 
                          className="px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ 
                            backgroundColor: `${tx.category?.color || '#cbd5e1'}15`, 
                            color: tx.category?.color || '#475569' 
                          }}
                        >
                          {tx.category?.name || 'Lainnya'}
                        </span>
                      </td>
                      <td className="py-3.5">{tx.wallet?.name}</td>
                      <td className={`py-3.5 text-right font-bold ${
                        tx.type === 'INCOME' ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatRupiah(Number(tx.amount))}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      Belum ada transaksi dicatat.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
