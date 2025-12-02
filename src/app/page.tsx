
"use client";

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import InvestmentCalculator from '@/components/InvestmentCalculator';
import DesignRecommender from '@/components/DesignRecommender';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calculator' | 'design'>('calculator');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <div className="flex flex-col items-center justify-center h-96 text-slate-400">
            <h2 className="text-2xl font-bold mb-2">Market Heatmap</h2>
            <p>Coming soon to the Next.js migration...</p>
          </div>
        )}

        {activeTab === 'calculator' && (
          <div className="animate-fade-in">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-slate-900">Renovation ROI Calculator</h1>
              <p className="text-slate-500 mt-2">Analyze potential flips and rental yields with AI-powered cost estimation.</p>
            </div>
            <InvestmentCalculator />
          </div>
        )}

        {activeTab === 'design' && (
          <div className="animate-fade-in">
            <DesignRecommender />
          </div>
        )}
      </main>
    </div>
  );
}
