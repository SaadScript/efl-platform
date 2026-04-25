'use client';
// components/CurrencyConverter.tsx
import { useState } from 'react';
import { CURRENCIES, CURRENCY_LABELS, Currency } from '@/lib/constants';
import styles from './CurrencyConverter.module.css';

interface ConversionResult {
  rate: number;
  converted: number;
  feeRate: number;
  feeUSD: number;
  from: Currency;
  to: Currency;
  amount: number;
}

export default function CurrencyConverter() {
  const [amount, setAmount] = useState('');
  const [from, setFrom] = useState<Currency>('USD');
  const [to, setTo] = useState<Currency>('GBP');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ConversionResult | null>(null);

  const fmt = (n: number, currency: string) =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency, minimumFractionDigits: 2 }).format(n);

  async function handleConvert() {
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parseFloat(amount), from, to }),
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

  return (
    <div>
      <p className={styles.sectionLabel}>Convert currencies</p>

      <div className={styles.row}>
        <div className={styles.field}>
          <label>Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); setResult(null); setError(''); }}
            placeholder="e.g. 1000"
            min="300"
            max="5000"
            step="0.01"
          />
        </div>
        <div className={styles.field}>
          <label>From</label>
          <select value={from} onChange={(e) => { setFrom(e.target.value as Currency); setResult(null); }}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c} – {CURRENCY_LABELS[c]}</option>)}
          </select>
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label>To</label>
          <select value={to} onChange={(e) => { setTo(e.target.value as Currency); setResult(null); }}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c} – {CURRENCY_LABELS[c]}</option>)}
          </select>
        </div>
        <div className={styles.field} style={{ justifyContent: 'flex-end' }}>
          <button className="btn-primary" onClick={handleConvert} disabled={loading} style={{ marginTop: 'auto' }}>
            {loading ? 'Fetching rates...' : 'Convert'}
          </button>
        </div>
      </div>

      <p className={styles.hint}>Transactions: min 300, max 5,000 of the source currency.</p>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className={`card ${styles.resultCard}`}>
          <p className={styles.sectionLabel}>Conversion result</p>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <p className={styles.metricLabel}>You send</p>
              <p className={styles.metricValue}>{fmt(result.amount, result.from)}</p>
            </div>
            <div className={styles.metric}>
              <p className={styles.metricLabel}>You receive</p>
              <p className={`${styles.metricValue} ${styles.blue}`}>{fmt(result.converted, result.to)}</p>
            </div>
            <div className={styles.metric}>
              <p className={styles.metricLabel}>EFL fee (USD)</p>
              <p className={`${styles.metricValue} ${styles.amber}`}>${result.feeUSD.toFixed(2)}</p>
            </div>
            <div className={styles.metric}>
              <p className={styles.metricLabel}>Exchange rate</p>
              <p className={styles.metricValue}>1 {result.from} = {result.rate.toFixed(4)} {result.to}</p>
            </div>
          </div>
          <p className={styles.note}>Fee rate: {(result.feeRate * 100).toFixed(1)}% · Live market rate</p>
        </div>
      )}
    </div>
  );
}
