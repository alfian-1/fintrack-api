import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  X, 
  Calendar,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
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

const Transactions = () => {
  const {
    transactions,
    wallets,
    categories,
    pagination,
    fetchTransactions,
    fetchWallets,
    fetchCategories,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactionStore();

  // Filters state
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [walletId, setWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [amount, setAmount] = useState('');
  const [txnType, setTxnType] = useState('EXPENSE');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [formWalletId, setFormWalletId] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');

  // Fetch initial data
  useEffect(() => {
    fetchWallets();
    fetchCategories();
  }, [fetchWallets, fetchCategories]);

  // Fetch transactions when filters change
  useEffect(() => {
    fetchTransactions({
      page,
      limit: 10,
      type,
      walletId,
      categoryId,
      search,
    });
  }, [page, type, walletId, categoryId, search, fetchTransactions]);

  // Set default wallet and category on modal open
  useEffect(() => {
    if (isModalOpen && !editingId) {
      const defaultWallet = wallets.find(w => w.isDefault) || wallets[0];
      if (defaultWallet) setFormWalletId(defaultWallet.id);

      const expenseCats = categories.filter(c => c.type === txnType);
      if (expenseCats.length > 0) setFormCategoryId(expenseCats[0].id);
    }
  }, [isModalOpen, editingId, wallets, categories, txnType]);

  // Adjust categories list when form transaction type changes
  useEffect(() => {
    if (!editingId) {
      const filtered = categories.filter(c => c.type === txnType);
      if (filtered.length > 0) setFormCategoryId(filtered[0].id);
    }
  }, [txnType, categories, editingId]);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setAmount('');
    setTxnType('EXPENSE');
    setDescription('');
    setNote('');
    setDate(new Date().toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tx) => {
    setEditingId(tx.id);
    setAmount(String(tx.amount));
    setTxnType(tx.type);
    setDescription(tx.description);
    setNote(tx.note || '');
    setDate(new Date(tx.date).toISOString().split('T')[0]);
    setFormWalletId(tx.walletId);
    setFormCategoryId(tx.categoryId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !description || !formWalletId || !formCategoryId) return;

    const data = {
      amount: parseFloat(amount),
      type: txnType,
      description,
      note,
      date: new Date(date).toISOString(),
      walletId: formWalletId,
      categoryId: formCategoryId,
    };

    let success = false;
    if (editingId) {
      success = await updateTransaction(editingId, data);
    } else {
      success = await createTransaction(data);
    }

    if (success) {
      setIsModalOpen(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
      await deleteTransaction(id);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">
      <TopBar title="Transaksi" />

      <main className="flex-1 p-6 space-y-6">
        {/* Header Action & Search Bar */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Cari transaksi..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-slate-800 text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/10"
              />
            </div>

            {/* Type Select Filter */}
            <select
              value={type}
              onChange={(e) => { setType(e.target.value); setPage(1); }}
              className="bg-white border border-slate-200 rounded-xl py-2 px-3 text-slate-800 text-sm focus:outline-none"
            >
              <option value="">Semua Tipe</option>
              <option value="INCOME">Pemasukan</option>
              <option value="EXPENSE">Pengeluaran</option>
            </select>

            {/* Wallet Select Filter */}
            <select
              value={walletId}
              onChange={(e) => { setWalletId(e.target.value); setPage(1); }}
              className="bg-white border border-slate-200 rounded-xl py-2 px-3 text-slate-800 text-sm focus:outline-none"
            >
              <option value="">Semua Dompet</option>
              {wallets.map(w => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>

            {/* Category Select Filter */}
            <select
              value={categoryId}
              onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}
              className="bg-white border border-slate-200 rounded-xl py-2 px-3 text-slate-800 text-sm focus:outline-none"
            >
              <option value="">Semua Kategori</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.type === 'INCOME' ? 'In' : 'Out'})</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="w-full md:w-auto bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm text-sm"
          >
            <Plus className="w-4 h-4" />
            Tambah Transaksi
          </button>
        </div>

        {/* Transactions Table Container */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Tanggal</th>
                  <th className="p-4">Deskripsi</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Dompet</th>
                  <th className="p-4 text-right">Jumlah</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm text-slate-600 font-medium">
                {transactions.length > 0 ? (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-4">
                        {new Date(tx.date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-800 block">{tx.description}</span>
                        {tx.note && <span className="text-slate-400 text-xs font-normal block truncate max-w-[240px]">{tx.note}</span>}
                      </td>
                      <td className="p-4">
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
                      <td className="p-4">{tx.wallet?.name}</td>
                      <td className={`p-4 text-right font-bold ${
                        tx.type === 'INCOME' ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatRupiah(Number(tx.amount))}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEditModal(tx)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(tx.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400">
                      Tidak ada transaksi ditemukan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">
                Halaman {pagination.page} dari {pagination.totalPages} (Total {pagination.total} transaksi)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => setPage(prev => prev - 1)}
                  className="p-1.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage(prev => prev + 1)}
                  className="p-1.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Transaction Modal (Create/Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl border border-slate-200 shadow-2xl p-6 relative flex flex-col space-y-4">
            <button 
              onClick={handleCloseModal}
              className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 absolute right-4 top-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800">
              {editingId ? 'Edit Transaksi' : 'Tambah Transaksi'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setTxnType('EXPENSE')}
                  className={`py-2 rounded-lg text-sm font-bold transition-all ${
                    txnType === 'EXPENSE' 
                      ? 'bg-red-500 text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => setTxnType('INCOME')}
                  className={`py-2 rounded-lg text-sm font-bold transition-all ${
                    txnType === 'INCOME' 
                      ? 'bg-green-500 text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Pemasukan
                </button>
              </div>

              {/* Amount & Description */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Jumlah (Rp)</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Contoh: 25000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Deskripsi / Nama</label>
                  <input
                    type="text"
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Contoh: Makan Siang di Cafe"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                  />
                </div>
              </div>

              {/* Wallet & Category Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Dompet / Rekening</label>
                  <select
                    required
                    value={formWalletId}
                    onChange={(e) => setFormWalletId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                  >
                    <option value="" disabled>Pilih Dompet</option>
                    {wallets.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Kategori</label>
                  <select
                    required
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                  >
                    <option value="" disabled>Pilih Kategori</option>
                    {categories
                      .filter(c => c.type === txnType)
                      .map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))
                    }
                  </select>
                </div>
              </div>

              {/* Date & Note */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Catatan Tambahan</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Opsional"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-sm font-medium"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-2.5 rounded-xl transition-all text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-sm text-sm"
                >
                  {editingId ? 'Simpan Perubahan' : 'Tambah Transaksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
