const { z } = require('zod');

const transactionTypeEnum = z.enum(['INCOME', 'EXPENSE', 'TRANSFER']);
const inputSourceEnum = z.enum(['TELEGRAM_TEXT', 'TELEGRAM_PHOTO', 'WEB', 'API']);

const createTransactionSchema = z.object({
  body: z.object({
    amount: z.number().positive('Amount must be greater than 0'),
    type: transactionTypeEnum,
    description: z.string().min(1, 'Description is required'),
    note: z.string().optional(),
    date: z.string().datetime({ precision: 3 }).optional().or(z.string().transform((val) => new Date(val).toISOString())),
    source: inputSourceEnum.optional().default('WEB'),
    walletId: z.string().uuid('Invalid wallet ID'),
    categoryId: z.string().uuid('Invalid category ID'),
  }),
});

const updateTransactionSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid transaction ID'),
  }),
  body: z.object({
    amount: z.number().positive('Amount must be greater than 0').optional(),
    type: transactionTypeEnum.optional(),
    description: z.string().min(1, 'Description is required').optional(),
    note: z.string().optional(),
    date: z.string().transform((val) => new Date(val).toISOString()).optional(),
    source: inputSourceEnum.optional(),
    walletId: z.string().uuid('Invalid wallet ID').optional(),
    categoryId: z.string().uuid('Invalid category ID').optional(),
  }),
});

const getTransactionsQuerySchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
    limit: z.string().regex(/^\d+$/).transform(Number).optional().default('20'),
    type: transactionTypeEnum.optional(),
    walletId: z.string().uuid().optional(),
    categoryId: z.string().uuid().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    search: z.string().optional(),
  }),
});

const deleteTransactionSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid transaction ID'),
  }),
});

module.exports = {
  createTransactionSchema,
  updateTransactionSchema,
  getTransactionsQuerySchema,
  deleteTransactionSchema,
};
