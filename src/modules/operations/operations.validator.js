'use strict';

const { z } = require('zod');
const { AppError } = require('../../errors/app-error');

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD.'),
  empresas: z.string().optional()
});

function validateOrdersQuery(query) {
  const result = querySchema.safeParse(query);
  if (!result.success) {
    throw new AppError('VALIDATION_ERROR', result.error.issues[0]?.message || 'Parâmetros inválidos.', 400, false);
  }

  const [year, month, day] = result.data.date.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    throw new AppError('VALIDATION_ERROR', 'A data informada não é válida.', 400, false);
  }

  const companyIds = result.data.empresas
    ? [...new Set(result.data.empresas.split(',').map((value) => Number.parseInt(value.trim(), 10)).filter(Number.isInteger))]
    : [];

  if (companyIds.some((id) => id <= 0)) {
    throw new AppError('VALIDATION_ERROR', 'Os códigos das empresas devem ser números inteiros positivos.', 400, false);
  }

  return { date: result.data.date, companyIds };
}

module.exports = { validateOrdersQuery };
