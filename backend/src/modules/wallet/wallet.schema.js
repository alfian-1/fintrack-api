const { z } = require('zod');

const walletTypeEnum = z.enum(['CASH', 'BANK', 'E_WALLET', 'CREDIT_CARD', 'INVESTMENT']);

const createWalletSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Wallet name is required'),
    type: walletTypeEnum,
    balance: z.number().optional().default(0),
    color: z.string().startsWith('#', 'Color must be a hex color code').optional().default('#6366f1'),
    icon: z.string().optional().default('wallet'),
    isDefault: z.boolean().optional().default(false),
  }),
});

const updateWalletSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid wallet ID'),
  }),
  body: z.object({
    name: z.string().min(1, 'Wallet name is required').optional(),
    type: walletTypeEnum.optional(),
    balance: z.number().optional(),
    color: z.string().startsWith('#').optional(),
    icon: z.string().optional(),
    isDefault: z.boolean().optional(),
  }),
});

const deleteWalletSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid wallet ID'),
  }),
});

module.exports = {
  createWalletSchema,
  updateWalletSchema,
  deleteWalletSchema,
};
