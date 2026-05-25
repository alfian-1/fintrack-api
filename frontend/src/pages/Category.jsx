import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, Tag } from 'lucide-react';
import useTransactionStore from '../store/transactionStore';
import TopBar from '../components/layout/TopBar';

const Category = () => {
  const {
    categories,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useTransactionStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [color, setColor] = useState('#6366f1');
  const [icon, setIcon] = useState('tag');
  const [keywordsInput, setKeywordsInput] = useState('');

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setName('');
    setType('EXPENSE');
    setColor('#6366f1');
    setIcon('tag');
    setKeywordsInput('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (c) => {
    if (c.isDefault) {
      alert('Kategori sistem (default) tidak dapat diubah.');
      return;
    }
    setEditingId(c.id);
    setName(c.name);
    setType(c.type);
    setColor(c.color);
    setIcon(c.icon);
    setKeywordsInput(c.keywords ? c.keywords.join(', ') : '');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    // Convert keywords string to array
    const keywords = keywordsInput
      .split(',')
      .map((kw) => kw.trim().toLowerCase())
      .filter((kw) => kw.length > 0);

    const data = {
      name,
      type,
      color,
      icon,
      keywords,
    };

    let success = false;
    if (editingId) {
      success = await updateCategory(editingId, data);
    } else {
      success = await createCategory(data);
    }

    if (success) {
      setIsModalOpen(false);
    }
  };

  const handleDelete = async (id, isDefault) => {
    if (isDefault) {
      alert('Kategori sistem (default) tidak dapat dihapus.');
      return;
    }
    if (window.confirm('Apakah Anda yakin ingin menghapus kategori ini?')) {
      await deleteCategory(id);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">
      <TopBar title="Kategori Transaksi" />

      <main className="flex-1 p-6 space-y-6">
        {/* Actions bar */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-slate-400 text-sm">Kelola kategori pencatatan beserta kata kunci untuk auto-matching Telegram</p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2 px-4 rounded-xl flex items-center gap-2 shadow-sm text-sm"
          >
            <Plus className="w-4 h-4" />
            Tambah Kategori
          </button>
        </div>

        {/* Categories Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Tipe</th>
                  <th className="p-4">Kata Kunci Telegram Bot (NLP)</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm text-slate-600 font-medium">
                {categories.length > 0 ? (
                  categories.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white" 
                          style={{ backgroundColor: c.color }}
                        >
                          <Tag className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-800 flex items-center gap-1.5">
                            {c.name}
                            {c.isDefault && (
                              <span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[9px] font-bold">
                                SYSTEM
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                          c.type === 'INCOME' 
                            ? 'bg-green-50 text-green-600' 
                            : 'bg-red-50 text-red-600'
                        }`}>
                          {c.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-lg">
                          {c.keywords && c.keywords.length > 0 ? (
                            c.keywords.map((kw, idx) => (
                              <span key={idx} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg text-xs font-medium border border-slate-200/50">
                                {kw}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400 text-xs italic font-normal">Tidak ada kata kunci</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            disabled={c.isDefault}
                            onClick={() => handleOpenEditModal(c)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            disabled={c.isDefault}
                            onClick={() => handleDelete(c.id, c.isDefault)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-slate-400">
                      Tidak ada kategori ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Category Modal (Create/Edit) */}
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
              {editingId ? 'Edit Kategori' : 'Tambah Kategori'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Makan, Transport, Belanja"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1.5">Tipe Transaksi</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 focus:outline-none focus:border-brand-500 text-sm font-semibold"
                  >
                    <option value="EXPENSE">Pengeluaran</option>
                    <option value="INCOME">Pemasukan</option>
                  </select>
                </div>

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
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Kata Kunci Pencocokan Telegram (NLP)</label>
                <input
                  type="text"
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  placeholder="makan, siang, warteg, kopi (pisahkan dengan koma)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-sm font-medium"
                />
                <span className="text-[10px] text-slate-400 font-medium mt-1.5 block leading-normal">
                  Jika pengguna mengirim pesan teks Telegram berisi kata kunci di atas, bot otomatis mengkategorikan transaksi ke kategori ini.
                </span>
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
                  {editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Category;
