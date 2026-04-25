// lib/constants.ts
// EFL Business Rules — Annexe A

export const CURRENCIES = ['GBP', 'USD', 'EUR', 'BRL', 'JPY', 'TRY'] as const;
export type Currency = typeof CURRENCIES[number];

export const CURRENCY_LABELS: Record<Currency, string> = {
  GBP: 'Pound Sterling',
  USD: 'US Dollar',
  EUR: 'Euro',
  BRL: 'Brazilian Real',
  JPY: 'Japanese Yen',
  TRY: 'Turkish Lira',
};

export const MIN_TRANSACTION = 300;
export const MAX_TRANSACTION = 5000;

export function getFeeRate(amount: number): number {
  if (amount <= 500) return 0.035;
  if (amount <= 1500) return 0.027;
  if (amount <= 2500) return 0.020;
  return 0.015;
}

export interface TaxBracket {
  above: number;
  rate: number;
}

export interface InvestmentPlan {
  id: number;
  name: string;
  minMonthly: number;
  minLump: number;
  maxYearly: number;
  rateMin: number;
  rateMax: number;
  feePerMonth: number;
  taxBrackets: TaxBracket[];
}

export const INVESTMENT_PLANS: Record<number, InvestmentPlan> = {
  1: {
    id: 1,
    name: 'Basic Savings Plan',
    minMonthly: 50,
    minLump: 0,
    maxYearly: 20000,
    rateMin: 0.012,
    rateMax: 0.024,
    feePerMonth: 0.0025,
    taxBrackets: [],
  },
  2: {
    id: 2,
    name: 'Savings Plan Plus',
    minMonthly: 50,
    minLump: 300,
    maxYearly: 30000,
    rateMin: 0.03,
    rateMax: 0.055,
    feePerMonth: 0.003,
    taxBrackets: [{ above: 12000, rate: 0.10 }],
  },
  3: {
    id: 3,
    name: 'Managed Stock Investments',
    minMonthly: 150,
    minLump: 1000,
    maxYearly: Infinity,
    rateMin: 0.04,
    rateMax: 0.23,
    feePerMonth: 0.013,
    taxBrackets: [
      { above: 12000, rate: 0.10 },
      { above: 40000, rate: 0.20 },
    ],
  },
};
