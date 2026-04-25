// app/api/save-quote/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient, logError } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = createServiceClient();

    const { data, error } = await supabase
      .from('investment_quotes')
      .insert({
        user_id: body.userId,
        plan_id: body.planId,
        plan_name: body.planName,
        lump_sum: body.lumpSum,
        monthly_contribution: body.monthly,
        result_1yr_min: body.results[0]?.minValue,
        result_1yr_max: body.results[0]?.maxValue,
        result_5yr_min: body.results[1]?.minValue,
        result_5yr_max: body.results[1]?.maxValue,
        result_10yr_min: body.results[2]?.minValue,
        result_10yr_max: body.results[2]?.maxValue,
        recommended_plan: body.recommendedPlanId,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, quote: data });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    await logError('save_quote', message);
    return NextResponse.json({ error: 'Could not save quote.' }, { status: 500 });
  }
}
