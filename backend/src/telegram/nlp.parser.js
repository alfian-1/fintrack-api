const parseAmount = (text) => {
  // Regex to match numbers with optional decimal/thousand separators and optional units (rb, ribu, k, jt, juta)
  // E.g., 25rb, 50.000, 2.5jt, 2,5 juta, 25k, 25000
  const amountRegex = /(?:^|\s)(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?(?:\s|$)/i;
  const match = text.match(amountRegex);

  if (!match) return null;

  const rawNumberStr = match[1].replace(/[,.]/g, (char) => (char === ',' ? '.' : '')); // standardise decimals
  let value = parseFloat(rawNumberStr);
  const unit = (match[2] || '').toLowerCase();

  if (unit === 'rb' || unit === 'ribu' || unit === 'k') {
    value *= 1000;
  } else if (unit === 'jt' || unit === 'juta') {
    value *= 1000000;
  }

  return {
    amount: value,
    rawMatch: match[0].trim(),
  };
};

const parseTransactionText = (text, categories) => {
  const cleanText = text.trim();
  if (!cleanText) return null;

  // 1. Determine Type
  let type = 'EXPENSE'; // Default is expense
  let processedText = cleanText;

  const incomePrefixes = ['+', 'terima', 'masuk', 'dapat', 'pemasukan'];
  const lowercaseText = cleanText.toLowerCase();

  const isIncome = incomePrefixes.some((prefix) => {
    if (prefix === '+') {
      return lowercaseText.startsWith('+');
    }
    return lowercaseText.includes(prefix);
  });

  if (isIncome) {
    type = 'INCOME';
    // Remove plus sign if it starts with it
    if (processedText.startsWith('+')) {
      processedText = processedText.slice(1).trim();
    }
    // Remove other income keywords from description
    incomePrefixes.forEach((prefix) => {
      if (prefix !== '+') {
        const regex = new RegExp(`\\b${prefix}\\b`, 'gi');
        processedText = processedText.replace(regex, '');
      }
    });
  }

  // 2. Extract Amount
  const amountResult = parseAmount(processedText);
  if (!amountResult || isNaN(amountResult.amount)) {
    return null; // Can't process if amount is missing or invalid
  }

  const { amount, rawMatch } = amountResult;

  // 3. Extract Description
  // The description is the text after removing the amount match
  let description = processedText.replace(rawMatch, '').trim();

  // Clean double spaces or leading/trailing non-alphanumeric chars
  description = description.replace(/\s+/g, ' ').replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '').trim();

  if (!description) {
    description = type === 'INCOME' ? 'Pemasukan dari Telegram' : 'Pengeluaran dari Telegram';
  }

  // 4. Match Category
  let category = null;
  const descLower = description.toLowerCase();

  // Try to match keywords
  for (const cat of categories) {
    if (cat.type !== type) continue;
    
    // Check if category name matches directly
    if (descLower.includes(cat.name.toLowerCase())) {
      category = cat;
      break;
    }

    // Check keywords list
    const keywords = cat.keywords || [];
    const hasKeywordMatch = keywords.some((keyword) => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      return regex.test(descLower);
    });

    if (hasKeywordMatch) {
      category = cat;
      break;
    }
  }

  // Fallback category if no match
  if (!category) {
    category = categories.find(
      (cat) => cat.type === type && cat.name.toLowerCase().startsWith('lainnya')
    ) || categories[0];
  }

  return {
    amount,
    type,
    description,
    categoryId: category ? category.id : null,
    categoryName: category ? category.name : 'Lainnya',
  };
};

module.exports = {
  parseTransactionText,
  parseAmount,
};
