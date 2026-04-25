// lib/calculations.ts
import { InvestmentPlan } from './constants';

export interface PeriodResult {
  years: number;
  minValue: number;
  maxValue: number;
  profitMin: number;
  profitMax: number;
  totalFees: number;
  taxMin: number;
  taxMax: number;
}

function calcTax(profit: number, brackets: { above: number; rate: number }[]): number {
  if (!brackets.length || profit <= 0) return 0;
  const sorted = [...brackets].sort((a, b) => a.above - b.above);
  if (sorted.length === 1) {
    return profit > sorted[0].above ? (profit - sorted[0].above) * sorted[0].rate : 0;
  }
  // Two brackets: e.g. 10% above 12k, 20% above 40k
  let tax = 0;
  if (profit > sorted[1].above) {
    tax += (profit - sorted[1].above) * sorted[1].rate;
    tax += (sorted[1].above - sorted[0].above) * sorted[0].rate;
  } else if (profit > sorted[0].above) {
    tax += (profit - sorted[0].above) * sorted[0].rate;
  }
  return Math.max(0, tax);
}

export function projectInvestment(
  lumpSum: number,
  monthly: number,
  plan: InvestmentPlan,
  years: number
): PeriodResult {
  const monthlyRateMin = plan.rateMin / 12;
  const monthlyRateMax = plan.rateMax / 12;
  const feeRate = plan.feePerMonth;

  let balMin = lumpSum;
  let balMax = lumpSum;
  let totalFees = 0;
  let totalInvested = lumpSum;

  for (let m = 0; m < years * 12; m++) {
    balMin += monthly;
    balMax += monthly;
    totalInvested += monthly;

    const feeMin = balMin * feeRate;
    const feeMax = balMax * feeRate;
    totalFees += (feeMin + feeMax) / 2;

    balMin = balMin * (1 + monthlyRateMin) - feeMin;
    balMax = balMax * (1 + monthlyRateMax) - feeMax;
  }

  const profitMin = Math.max(0, balMin - totalInvested);
  const profitMax = Math.max(0, balMax - totalInvested);
  const taxMin = calcTax(profitMin, plan.taxBrackets);
  const taxMax = calcTax(profitMax, plan.taxBrackets);

  return {
    years,
    minValue: Math.round((balMin - taxMin) * 100) / 100,
    maxValue: Math.round((balMax - taxMax) * 100) / 100,
    profitMin: Math.round(profitMin * 100) / 100,
    profitMax: Math.round(profitMax * 100) / 100,
    totalFees: Math.round(totalFees * 100) / 100,
    taxMin: Math.round(taxMin * 100) / 100,
    taxMax: Math.round(taxMax * 100) / 100,
  };
}

export function validateInvestment(
  lumpSum: number,
  monthly: number,
  plan: InvestmentPlan
): string | null {
  if (plan.minLump > 0 && lumpSum < plan.minLump)
    return `Minimum lump sum for this plan is £${plan.minLump.toLocaleString()}.`;
  if (monthly < plan.minMonthly)
    return `Minimum monthly contribution is £${plan.minMonthly.toLocaleString()}.`;
  if (lumpSum < 0 || monthly < 0)
    return 'Values must be positive.';
  const yearlyTotal = monthly * 12 + lumpSum;
  if (plan.maxYearly < Infinity && yearlyTotal > plan.maxYearly)
    return `Annual total (£${yearlyTotal.toLocaleString()}) exceeds the £${plan.maxYearly.toLocaleString()} limit for this plan.`;
  return null;
}
