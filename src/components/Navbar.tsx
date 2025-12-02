
"use client";

import React from 'react';

interface NavbarProps {
    activeTab: 'dashboard' | 'calculator' | 'design';
    setActiveTab: (tab: 'dashboard' | 'calculator' | 'design') => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
    return (
        <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200">
                    II
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
                    IberianInvest.AI
                </span>
            </div>

            <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'dashboard'
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Market Heatmap
                </button>
                <button
                    onClick={() => setActiveTab('calculator')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'calculator'
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Renovation AI
                </button>
                <button
                    onClick={() => setActiveTab('design')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'design'
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Design Studio
                </button>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden md:flex flex-col items-end">
                    <span className="text-sm font-bold text-slate-700">Demo User</span>
                    <span className="text-xs text-slate-400">Pro Plan</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
