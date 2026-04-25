'use client';
// components/InvestmentCalculator.tsx
import { useState } from 'react';
import { INVESTMENT_PLANS } from '@/lib/constants';
import { PeriodResult } from '@/lib/calculations';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import styles from './InvestmentCalculator.module.css';

interface QuoteResult {
  plan: { name: string };
  results: PeriodResult[];
  recommendedPlanId: number;
  recommendedPlanName: string;
  recommendedMax10yr: number;
}

const BADGE_STYLES = [styles.badgeBlue, styles.badgeGreen, styles.badgeAmber];
const PLAN_LABELS = ['Option 1', 'Option 2', 'Option 3'];

export default function InvestmentCalculator() {
  const [selectedPlan, setSelectedPlan] = useState(1);
  const [lumpSum, setLumpSum] = useState('');
  const [monthly, setMonthly] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<QuoteResult | null>(null);
  const [saved, setSaved] = useState(false);

  const fmt = (n: number) => '£' + Math.round(n).toLocaleString('en-GB');

  async function handleQuote() {
    setError('');
    setResult(null);
    setSaved(false);
    setLoading(true);
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan,
          lumpSum: parseFloat(lumpSum) || 0,
          monthly: parseFloat(monthly) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setResult(data);
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    try {
      await fetch('/api/save-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan,
          planName: result.plan.name,
          lumpSum: parseFloat(lumpSum) || 0,
          monthly: parseFloat(monthly) || 0,
          results: result.results,
          recommendedPlanId: result.recommendedPlanId,
        }),
      });
      setSaved(true);
    } catch {
      setError('Could not save quote. Please try again.');
    }
  }

  const chartData = result
    ? [
        { label: 'Now', min: parseFloat(lumpSum) || 0, max: parseFloat(lumpSum) || 0 },
        { label: '1 yr', min: result.results[0].minValue, max: result.results[0].maxValue },
        { label: '5 yrs', min: result.results[1].minValue, max: result.results[1].maxValue },
        { label: '10 yrs', min: result.results[2].minValue, max: result.results[2].maxValue },
      ]
    : [];

  return (
    <div>
      <p className={styles.sectionLabel}>Choose a plan</p>
      <div className={styles.planGrid}>
        {[1, 2, 3].map((pid) => {
          const p = INVESTMENT_PLANS[pid];
          return (
            <div
              key={pid}
              className={`${styles.planCard} ${selectedPlan === pid ? styles.planSelected : ''}`}
              onClick={() => { setSelectedPlan(pid); setResult(null); setError(''); }}
            >
              <span className={`${styles.badge} ${BADGE_STYLES[pid - 1]}`}>{PLAN_LABELS[pid - 1]}</span>
              <p className={styles.planName}>{p.name}</p>
              <p className={styles.planDetail}>
                {(p.rateMin * 100).toFixed(1)}%–{(p.rateMax * 100).toFixed(0)}% p.a.
                {p.maxYearly < Infinity ? ` · Max £${(p.maxYearly / 1000).toFixed(0)}k/yr` : ' · Unlimited'}
                {p.minLump > 0 ? ` · Min lump £${p.minLump.toLocaleString()}` : ''}
              </p>
            </div>
          );
        })}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label>Initial lump sum (£)</label>
          <input
            type="number"
            value={lumpSum}
            onChange={(e) => { setLumpSum(e.target.value); setResult(null); setError(''); }}
            placeholder="e.g. 5000"
            min="0"
            step="0.01"
          />
        </div>
        <div className={styles.field}>
          <label>Monthly contribution (£)</label>
          <input
            type="number"
            value={monthly}
            onChange={(e) => { setMonthly(e.target.value); setResult(null); setError(''); }}
            placeholder="e.g. 200"
            min="0"
            step="0.01"
          />
        </div>
      </div>

      <button className="btn-primary" onClick={handleQuote} disabled={loading}>
        {loading ? 'Calculating...' : 'Generate quote'}
      </button>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className={styles.results}>
          <div className={`card ${styles.tableCard}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Min value</th>
                  <th>Max value</th>
                  <th>Avg profit</th>
                  <th>Fees paid</th>
                  <th>Tax paid</th>
                </tr>
              </thead>
              <tbody>
                {result.results.map((r) => (
                  <tr key={r.years}>
                    <td className={styles.bold}>{r.years} yr{r.years > 1 ? 's' : ''}</td>
                    <td className={styles.green}>{fmt(r.minValue)}</td>
                    <td className={styles.blue}>{fmt(r.maxValue)}</td>
                    <td>{fmt((r.profitMin + r.profitMax) / 2)}</td>
                    <td className={styles.amber}>{fmt(r.totalFees)}</td>
                    <td>{fmt((r.taxMin + r.taxMax) / 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.recBanner}>
            <strong>Recommendation:</strong> Based on your inputs, <strong>{result.recommendedPlanName}</strong> offers the best 10-year projected return of {fmt(result.recommendedMax10yr)}.
          </div>

          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `£${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend />
                <Line type="monotone" dataKey="max" name="Max growth" stroke="#185FA5" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="min" name="Min growth" stroke="#3B6D11" strokeWidth={2} strokeDasharray="4 3" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.saveRow}>
            <button className="btn-secondary" onClick={handleSave} disabled={saved}>
              {saved ? '✓ Quote saved' : 'Save this quote'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
