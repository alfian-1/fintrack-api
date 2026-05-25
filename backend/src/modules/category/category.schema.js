const { z } = require('zod');

const transactionTypeEnum = z.enum(['INCOME', 'EXPENSE', 'TRANSFER']);

const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Category name is required'),
    type: transactionTypeEnum,
    icon: z.string().optional().default('tag'),
    color: z.string().startsWith('#').optional().default('#6366f1'),
    keywords: z.array(z.string()).optional().default([]),
  }),
});

const updateCategorySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid category ID'),
  }),
  body: z.object({
    name: z.string().min(1, 'Category name is required').optional(),
    type: transactionTypeEnum.optional(),
    icon: z.string().optional(),
    color: z.string().startsWith('#').optional(),
    keywords: z.array(z.string()).optional(),
  }),
});

const deleteCategorySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid category ID'),
  }),
});

module.exports = {
  createCategorySchema,
  updateCategorySchema,
  deleteCategorySchema,
};
