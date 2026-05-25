import React, { useState, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import apiClient from '../api/axios';
import TopBar from '../components/layout/TopBar';
import { Send, CheckCircle, XCircle, User, Mail, Calendar, HelpCircle, Loader2 } from 'lucide-react';

const Settings = () => {
  const user = useAuthStore((state) => state.user);
  const getProfile = useAuthStore((state) => state.getProfile);

  const [loading, setLoading] = useState(false);
  const [unlinkLoading, setUnlinkLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    // Refresh profile on mount
    getProfile();
  }, []);

  const handleLinkTelegram = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.post('/auth/link-telegram');
      const { token } = response.data.data;
      const botUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'AlKah_Finance_bot';

      // Open in a new tab
      const telegramUrl = `https://t.me/${botUsername}?start=${token}`;
      window.open(telegramUrl, '_blank');

      setSuccess('Membuka Telegram... Silakan klik tombol Start di bot Anda.');

      // Poll to check connection status
      const interval = setInterval(async () => {
        const profile = await getProfile();
        if (profile?.telegramId) {
          setSuccess('Telegram berhasil terhubung!');
          clearInterval(interval);
        }
      }, 5000);

      // Clear interval after 2 minutes
      setTimeout(() => clearInterval(interval), 120000);

    } catch (err) {
      setError(err.response?.data?.message || 'Gagal membuat token penghubung Telegram.');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlinkTelegram = async () => {
    if (!window.confirm('Apakah Anda yakin ingin memutuskan hubungan dengan Telegram? Anda tidak akan bisa mencatat transaksi lewat Telegram lagi.')) {
      return;
    }

    setUnlinkLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await apiClient.post('/unlink-telegram');
      await getProfile();
      setSuccess('Koneksi Telegram berhasil diputuskan.');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memutuskan hubungan Telegram.');
    } finally {
      setUnlinkLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="flex-1 bg-slate-50 min-h-screen">
      <TopBar title="Pengaturan" />

      <div className="p-6 max-w-4xl mx-auto space-y-6">

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl shadow-sm text-sm text-red-700 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Error:</span> {error}
            </div>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-xl shadow-sm text-sm text-emerald-700 flex items-start gap-3 animate-fade-in">
            <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Sukses:</span> {success}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Profile Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-900 text-white">
              <h3 className="text-lg font-bold">Profil Akun</h3>
              <p className="text-xs text-slate-400">Informasi dasar akun pengguna Anda</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Nama Lengkap</label>
                  <p className="text-sm font-bold text-slate-800">{user?.name || '-'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Alamat Email</label>
                  <p className="text-sm font-semibold text-slate-800">{user?.email || '-'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Terdaftar Sejak</label>
                  <p className="text-sm font-medium text-slate-600">{formatDate(user?.createdAt)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Tipe Akun</label>
                  <p className="text-sm font-bold text-indigo-600">Gratis (Selamanya)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Telegram Integration Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-6 border-b border-slate-100 bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Integrasi Telegram</h3>
                  <p className="text-xs text-slate-400">Hubungkan pencatatan dengan Bot Telegram</p>
                </div>
                {user?.telegramId ? (
                  <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-1 rounded-full font-bold border border-emerald-500/20">
                    Aktif
                  </span>
                ) : (
                  <span className="bg-slate-700/50 text-slate-400 text-xs px-2.5 py-1 rounded-full font-bold border border-slate-600/30">
                    Tidak Aktif
                  </span>
                )}
              </div>

              <div className="p-6 space-y-4">
                {user?.telegramId ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-3">
                      <CheckCircle className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                      <div>
                        <h4 className="text-sm font-bold text-emerald-800">Akun Anda sudah terhubung!</h4>
                        <p className="text-xs text-emerald-700 mt-1">
                          Anda dapat mengirim pesan ke Bot Telegram untuk mencatat keuangan secara otomatis.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm py-2 border-b border-slate-100">
                        <span className="text-slate-500 font-medium">Username Telegram</span>
                        <span className="font-bold text-slate-800">
                          {user.telegramUsername ? `@${user.telegramUsername}` : 'User (Tanpa Username)'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm py-2 border-b border-slate-100">
                        <span className="text-slate-500 font-medium">Telegram Chat ID</span>
                        <span className="font-mono text-slate-600 text-xs">{user.telegramId}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Nikmati kemudahan mencatat pengeluaran & pemasukan langsung lewat obrolan Telegram. Bot kami akan menganalisis pesan Anda secara otomatis.
                    </p>

                    <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Cara Menghubungkan:</h4>
                      <ol className="text-xs text-slate-600 list-decimal pl-4 space-y-1">
                        <li>Klik tombol <strong>Hubungkan ke Telegram</strong> di bawah.</li>
                        <li>Anda akan dialihkan ke Telegram Messenger.</li>
                        <li>Tekan tombol <strong>Start</strong> atau kirim perintah <code>/start</code>.</li>
                        <li>Bot akan mengonfirmasi bahwa akun telah terhubung.</li>
                      </ol>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
              {user?.telegramId ? (
                <button
                  onClick={handleUnlinkTelegram}
                  disabled={unlinkLoading}
                  className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 bg-white hover:bg-red-50 text-sm font-semibold transition-all duration-200 flex items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {unlinkLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Memutuskan...
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      Putus Hubungan
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleLinkTelegram}
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition-all duration-200 flex items-center gap-2 shadow-lg shadow-brand-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Menghubungkan...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Hubungkan ke Telegram
                    </>
                  )}
                </button>
              )}
            </div>

          </div>

        </div>

        {/* Bot Commands Reference Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex gap-4 items-start">
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800">Panduan Perintah Bot Telegram</h4>
            <p className="text-sm text-slate-500 mt-1 leading-relaxed">
              Setelah terhubung, Anda dapat mengetik pesan seperti biasa ke bot. Contoh: <code>makan siang 25000</code> atau <code>gaji bulanan 5000000</code>.
              Gunakan perintah berikut untuk kontrol tambahan:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <span className="font-bold text-indigo-600 block">/saldo</span>
                <span className="text-slate-500">Melihat daftar saldo dari semua dompet/wallet Anda.</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <span className="font-bold text-indigo-600 block">/laporan</span>
                <span className="text-slate-500">Melihat ringkasan pemasukan & pengeluaran bulan ini.</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <span className="font-bold text-indigo-600 block">/help</span>
                <span className="text-slate-500">Menampilkan panduan pengetikan & daftar perintah lengkap.</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
