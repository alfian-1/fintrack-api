import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, Wallet as WalletIcon, Landmark, CreditCard, PiggyBank, Receipt } from 'lucide-react';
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

const walletTypes = [
  { value: 'CASH', label: 'Tunai (Cash)', icon: WalletIcon },
  { value: 'BANK', label: 'Rekening Bank', icon: Landmark },
  { value: 'E_WALLET', label: 'Dompet Digital', icon: CreditCard },
  { value: 'CREDIT_CARD', label: 'Kartu Kredit', icon: Receipt },
  { value: 'INVESTMENT', label: 'Investasi', icon: PiggyBank },
];

const Wallet = () => {
  const {
    wallets,
    fetchWallets,
    createWallet,
    updateWallet,
    deleteWallet,
  } = useTransactionStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('CASH');
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    fetchWallets();
  }, [fetchWallets]);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setName('');
    setType('CASH');
    setBalance('');
    setColor('#6366f1');
    setIsDefault(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (w) => {
    setEditingId(w.id);
    setName(w.name);
    setType(w.type);
    setBalance(String(w.balance));
    setColor(w.color);
    setIsDefault(w.isDefault);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !balance) return;

    const data = {
      name,
      type,
      balance: parseFloat(balance),
      color,
      isDefault,
    };

    let success = false;
    if (editingId) {
      success = await updateWallet(editingId, data);
    } else {
      success = await createWallet(data);
    }

    if (success) {
      setIsModalOpen(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus dompet ini? Seluruh transaksi terkait akan tetap tercatat, namun saldo tidak dapat dikalkulasi ulang.')) {
      await deleteWallet(id);
    }
  };

  const getWalletIcon = (walletType) => {
    const item = walletTypes.find(t => t.value === walletType);
    return item ? item.icon : WalletIcon;
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">
      <TopBar title="Dompet & Rekening" />

      <main className="flex-1 p-6 space-y-6">
        {/* Actions bar */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-slate-400 text-sm">Kelola wadah penyimpanan dana Anda</p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2 px-4 rounded-xl flex items-center gap-2 shadow-sm text-sm"
          >
            <Plus className="w-4 h-4" />
            Tambah Dompet
          </button>
        </div>

        {/* Wallets Grid List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wallets.map((w) => {
            const Icon = getWalletIcon(w.type);
            return (
              <div 
                key={w.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between h-48 relative transition-transform duration-200 hover:-translate-y-1"
              >
                {/* Colored Top Bar Indicator */}
                <div className="h-2 w-full" style={{ backgroundColor: w.color }}></div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: w.color }}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
                          {w.name}
                          {w.isDefault && (
                            <span className="bg-brand-50 text-brand-600 px-1.5 py-0.5 rounded text-[10px] font-bold">
                              UTAMA
                            </span>
                          )}
                        </h4>
                        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{w.type}</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleOpenEditModal(w)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(w.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Saldo saat ini</span>
                    <h3 className="text-2xl font-bold text-slate-800">{formatRupiah(Number(w.balance))}</h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Wallet Modal (Create/Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-2xl p-6 relative flex flex-col space-y-4">
            <button 
              onClick={handleCloseModal}
              className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 absolute right-4 top-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800">
              {editingId ? 'Edit Dompet' : 'Tambah Dompet'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Nama Dompet</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Dompet Utama, Bank BCA, GoPay"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Tipe Dompet</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                  >
                    {walletTypes.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Saldo Awal (Rp)</label>
                  <input
                    type="number"
                    required
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-sm font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Warna Aksen</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-10 h-10 border border-slate-200 rounded-lg cursor-pointer bg-transparent"
                    />
                    <span className="text-sm font-mono text-slate-500 uppercase">{color}</span>
                  </div>
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isDefault}
                      onChange={(e) => setIsDefault(e.target.checked)}
                      className="w-4 h-4 text-brand-600 border-slate-200 rounded focus:ring-brand-500 cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-slate-700">Set Utama</span>
                  </label>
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
                  {editingId ? 'Simpan Perubahan' : 'Tambah Dompet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wallet;
