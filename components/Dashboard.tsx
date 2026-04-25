'use client';
// components/Dashboard.tsx
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import styles from './Dashboard.module.css';

interface Quote {
  id: string;
  plan_name: string;
  lump_sum: number;
  monthly_contribution: number;
  result_10yr_min: number;
  result_10yr_max: number;
  created_at: string;
}

interface Transaction {
  id: string;
  from_currency: string;
  to_currency: string;
  amount: number;
  converted_amount: number;
  fee_usd: number;
  exchange_rate: number;
  created_at: string;
}

const fmt = (n: number) => '£' + Math.round(n).toLocaleString('en-GB');
const fmtDate = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Dashboard() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<'quotes' | 'transactions'>('quotes');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [qRes, tRes] = await Promise.all([
        supabase.from('investment_quotes').select('*').order('created_at', { ascending: false }).limit(20),
        supabase.from('currency_transactions').select('*').order('created_at', { ascending: false }).limit(20),
      ]);
      if (qRes.data) setQuotes(qRes.data);
      if (tRes.data) setTransactions(tRes.data);
      setLoading(false);
    }
    load();
  }, []);

  async function deleteQuote(id: string) {
    await supabase.from('investment_quotes').delete().eq('id', id);
    setQuotes((prev) => prev.filter((q) => q.id !== id));
  }

  if (loading) return <p className={styles.loading}>Loading your data...</p>;

  return (
    <div>
      <div className={styles.toggleRow}>
        <button
          className={`${styles.toggle} ${activeSection === 'quotes' ? styles.toggleActive : ''}`}
          onClick={() => setActiveSection('quotes')}
        >
          Saved quotes ({quotes.length})
        </button>
        <button
          className={`${styles.toggle} ${activeSection === 'transactions' ? styles.toggleActive : ''}`}
          onClick={() => setActiveSection('transactions')}
        >
          Transactions ({transactions.length})
        </button>
      </div>

      {activeSection === 'quotes' && (
        <div>
          {quotes.length === 0 ? (
            <div className={styles.empty}>No saved quotes yet. Generate a quote in the Investment Calculator tab.</div>
          ) : (
            <div className={styles.quoteList}>
              {quotes.map((q) => (
                <div key={q.id} className={`card ${styles.quoteCard}`}>
                  <div className={styles.quoteHeader}>
                    <div>
                      <p className={styles.quotePlan}>{q.plan_name}</p>
                      <p className={styles.quoteMeta}>Saved {fmtDate(q.created_at)}</p>
                    </div>
                    <button className={styles.deleteBtn} onClick={() => deleteQuote(q.id)}>Remove</button>
                  </div>
                  <div className={styles.quoteMetrics}>
                    <div className={styles.qMetric}>
                      <p className={styles.qLabel}>Lump sum</p>
                      <p className={styles.qValue}>{fmt(q.lump_sum)}</p>
                    </div>
                    <div className={styles.qMetric}>
                      <p className={styles.qLabel}>Monthly</p>
                      <p className={styles.qValue}>{fmt(q.monthly_contribution)}</p>
                    </div>
                    <div className={styles.qMetric}>
                      <p className={styles.qLabel}>10yr min</p>
                      <p className={`${styles.qValue} ${styles.green}`}>{fmt(q.result_10yr_min)}</p>
                    </div>
                    <div className={styles.qMetric}>
                      <p className={styles.qLabel}>10yr max</p>
                      <p className={`${styles.qValue} ${styles.blue}`}>{fmt(q.result_10yr_max)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === 'transactions' && (
        <div>
          {transactions.length === 0 ? (
            <div className={styles.empty}>No transactions yet. Use the Currency Converter to get started.</div>
          ) : (
            <div className={`card ${styles.tableCard}`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Amount</th>
                    <th>Received</th>
                    <th>Rate</th>
                    <th>Fee (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>{fmtDate(t.created_at)}</td>
                      <td>{t.from_currency}</td>
                      <td>{t.to_currency}</td>
                      <td>{t.amount.toFixed(2)}</td>
                      <td className={styles.blue}>{t.converted_amount.toFixed(2)}</td>
                      <td>{t.exchange_rate.toFixed(4)}</td>
                      <td className={styles.amber}>${t.fee_usd.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
