'use client';
// app/page.tsx
import { useState } from 'react';
import CurrencyConverter from '@/components/CurrencyConverter';
import InvestmentCalculator from '@/components/InvestmentCalculator';
import Dashboard from '@/components/Dashboard';
import styles from './page.module.css';

type Tab = 'currency' | 'investment' | 'dashboard';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('currency');

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoAccent}>EFL</span> Financial Platform
        </div>
        <p className={styles.tagline}>Enomy-Finances Limited — Client Advisory Tools</p>
      </header>

      <nav className={styles.tabs}>
        {(['currency', 'investment', 'dashboard'] as Tab[]).map((tab) => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'currency' ? 'Currency Converter'
              : tab === 'investment' ? 'Investment Calculator'
              : 'My Dashboard'}
          </button>
        ))}
      </nav>

      <div className={styles.content}>
        {activeTab === 'currency' && <CurrencyConverter />}
        {activeTab === 'investment' && <InvestmentCalculator />}
        {activeTab === 'dashboard' && <Dashboard />}
      </div>
    </main>
  );
}
