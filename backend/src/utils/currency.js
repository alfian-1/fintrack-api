const formatRupiah = (amount) => {
  if (amount === undefined || amount === null) return 'Rp0';
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numericAmount);
};

module.exports = {
  formatRupiah,
};
