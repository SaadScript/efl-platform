// app/api/convert/route.ts
// Uses Frankfurter API (free, no key needed) — live ECB exchange rates
import { NextRequest, NextResponse } from 'next/server';
import { getFeeRate, MIN_TRANSACTION, MAX_TRANSACTION } from '@/lib/constants';
import { logError } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { amount, from, to } = await req.json();

    // Input validation
    if (!amount || !from || !to)
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
    if (isNaN(Number(amount)) || Number(amount) <= 0)
      return NextResponse.json({ error: 'Please enter a valid amount.' }, { status: 400 });
    if (from === to)
      return NextResponse.json({ error: 'Please choose two different currencies.' }, { status: 400 });
    if (Number(amount) < MIN_TRANSACTION)
      return NextResponse.json({ error: `Minimum transaction is ${MIN_TRANSACTION} of the source currency.` }, { status: 400 });
    if (Number(amount) > MAX_TRANSACTION)
      return NextResponse.json({ error: `Maximum transaction is ${MAX_TRANSACTION} of the source currency.` }, { status: 400 });

    // Fetch live rate from Frankfurter (100% free, no signup needed)
    const rateRes = await fetch(`https://api.frankfurter.app/latest?from=${from}&to=${to}`);
    if (!rateRes.ok) throw new Error(`Frankfurter API error: ${rateRes.status}`);

    const rateData = await rateRes.json();
    const rate: number = rateData.rates[to];
    if (!rate) throw new Error(`No rate found for ${from} to ${to}`);

    const numAmount = Number(amount);
    const converted = numAmount * rate;

    // EFL tiered fee
    const feeRate = getFeeRate(numAmount);
    const feeInFrom = numAmount * feeRate;

    // Convert fee to USD
    let feeUSD = feeInFrom;
    if (from !== 'USD') {
      const usdRes = await fetch(`https://api.frankfurter.app/latest?from=${from}&to=USD`);
      if (usdRes.ok) {
        const usdData = await usdRes.json();
        const usdRate: number = usdData.rates['USD'];
        if (usdRate) feeUSD = feeInFrom * usdRate;
      }
    }

    return NextResponse.json({
      rate:      Math.round(rate * 100000) / 100000,
      converted: Math.round(converted * 100) / 100,
      feeRate,
      feeUSD:    Math.round(feeUSD * 100) / 100,
      from,
      to,
      amount:    numAmount,
      source:    'Frankfurter / European Central Bank',
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    await logError('currency_conversion', message, { url: req.url });
    return NextResponse.json(
      { error: 'Could not fetch exchange rate. Please try again.' },
      { status: 500 }
    );
  }
}
