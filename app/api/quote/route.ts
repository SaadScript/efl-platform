// app/api/quote/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { INVESTMENT_PLANS } from '@/lib/constants';
import { projectInvestment, validateInvestment } from '@/lib/calculations';
import { logError } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { planId, lumpSum, monthly } = await req.json();

    const plan = INVESTMENT_PLANS[planId as number];
    if (!plan)
      return NextResponse.json({ error: 'Invalid plan selected.' }, { status: 400 });

    const lump = Number(lumpSum) || 0;
    const mon = Number(monthly) || 0;

    const validationError = validateInvestment(lump, mon, plan);
    if (validationError)
      return NextResponse.json({ error: validationError }, { status: 400 });

    const periods = [1, 5, 10];
    const results = periods.map((y) => projectInvestment(lump, mon, plan, y));

    // Find recommended plan across all three
    const allPlanResults = [1, 2, 3].map((pid) => {
      const p = INVESTMENT_PLANS[pid];
      const err = validateInvestment(lump, mon, p);
      if (err) return { planId: pid, maxVal10: 0, eligible: false };
      const r = projectInvestment(lump, mon, p, 10);
      return { planId: pid, maxVal10: r.maxValue, eligible: true };
    });

    const best = allPlanResults
      .filter((p) => p.eligible)
      .sort((a, b) => b.maxVal10 - a.maxVal10)[0];

    return NextResponse.json({
      plan,
      results,
      recommendedPlanId: best?.planId ?? planId,
      recommendedPlanName: best ? INVESTMENT_PLANS[best.planId].name : plan.name,
      recommendedMax10yr: best?.maxVal10 ?? 0,
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    await logError('investment_quote', message);
    return NextResponse.json({ error: 'Quote generation failed. Please try again.' }, { status: 500 });
  }
}
