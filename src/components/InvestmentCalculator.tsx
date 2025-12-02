
"use client";

import React, { useState, useEffect } from 'react';
import { SPANISH_CITIES, CONDITIONS } from '@/lib/constants';
import { PropertyScenario, RenovationEstimate, PropertyCondition } from '@/lib/types';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

const InvestmentCalculator: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [showRoiHelp, setShowRoiHelp] = useState(false);
    const [scenario, setScenario] = useState<PropertyScenario>({
        city: SPANISH_CITIES[2].name, // Default Valencia
        district: SPANISH_CITIES[2].districts[0].name,
        purchasePrice: 150000,
        sizeSqm: 85,
        bedrooms: 2,
        bathrooms: 1,
        condition: PropertyCondition.MajorRenovation,
        userRenovationBudget: undefined
    });
    const [suggestedMinBudget, setSuggestedMinBudget] = useState(0);
    const [result, setResult] = useState<RenovationEstimate | null>(null);

    const selectedCityData = SPANISH_CITIES.find(c => c.name === scenario.city);
    const availableDistricts = selectedCityData ? selectedCityData.districts : [];

    // Calculate suggested minimum budget whenever condition/size changes
    useEffect(() => {
        let costPerSqm = 0;
        switch (scenario.condition) {
            case PropertyCondition.Turnkey: costPerSqm = 100; break; // Paint/Touchup
            case PropertyCondition.MinorUpdates: costPerSqm = 350; break;
            case PropertyCondition.MajorRenovation: costPerSqm = 800; break;
            case PropertyCondition.Shell: costPerSqm = 1100; break;
        }

        // Apply premium for major economic hubs
        if (scenario.city === 'Madrid' || scenario.city === 'Barcelona' || scenario.city === 'Bilbao') {
            costPerSqm *= 1.15; // 15% location premium
        }

        setSuggestedMinBudget(Math.round(scenario.sizeSqm * costPerSqm));
    }, [scenario.condition, scenario.sizeSqm, scenario.city]);

    const handleAnalyze = async () => {
        setLoading(true);
        try {
            // A2A Protocol Call
            const response = await fetch('/api/agents/renovation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(scenario)
            });

            const data = await response.json();
            if (data.type === 'TASK_RESPONSE') {
                setResult(data.payload);
            } else {
                console.error("Agent Error:", data);
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to generate robust search query for external sites
    const getVisualizationParams = () => {
        if (!result) return null;

        // Size Logic: < 70 Small, 70-120 Medium, > 120 Large
        let sizeLabel = 'Medium';
        if (scenario.sizeSqm < 70) sizeLabel = 'Small';
        else if (scenario.sizeSqm > 120) sizeLabel = 'Large';

        // Budget Logic based on renovation cost per sqm
        const costPerSqm = result.estimatedRenovationCost / scenario.sizeSqm;
        let budgetLabel = '';
        if (costPerSqm > 900) budgetLabel = 'Luxury';
        else if (costPerSqm < 450) budgetLabel = 'Budget Friendly';

        // Query Construction
        const queryParts = [
            result.designConcept?.styleName || '',
            result.designConcept?.colorMood || '',
            budgetLabel,
            sizeLabel + ' Apartment',
            scenario.city,
            'Interior Design'
        ];

        const query = queryParts.filter(Boolean).join(' ');

        return {
            query,
            tags: [
                result.designConcept?.styleName,
                result.designConcept?.colorMood,
                `${sizeLabel} Size`,
                budgetLabel,
                scenario.city
            ].filter(Boolean)
        };
    };

    const visParams = getVisualizationParams();

    const roiData = result ? [
        { year: 'Year 0', value: -result.estimatedRenovationCost - scenario.purchasePrice },
        { year: 'Year 1', value: (result.potentialMonthlyRent * 12) },
        { year: 'Year 2', value: (result.potentialMonthlyRent * 12) * 2 },
        { year: 'Year 3', value: (result.potentialMonthlyRent * 12) * 3 },
        { year: 'Year 5', value: ((result.potentialMonthlyRent * 12) * 5) + (result.postRenoValue - scenario.purchasePrice - result.estimatedRenovationCost) },
    ] : [];

    const costDistribution = result ? [
        { name: 'Purchase', value: scenario.purchasePrice, color: '#6366f1' },
        { name: 'Renovation', value: result.estimatedRenovationCost, color: '#f43f5e' },
        { name: 'Fees & Taxes', value: scenario.purchasePrice * 0.10, color: '#94a3b8' },
    ] : [];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Form */}
            <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                        </div>
                        <h2 className="text-lg font-bold text-slate-800">Property Details</h2>
                    </div>

                    <div className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                                <select
                                    value={scenario.city}
                                    onChange={(e) => {
                                        const city = SPANISH_CITIES.find(c => c.name === e.target.value);
                                        setScenario({
                                            ...scenario,
                                            city: e.target.value,
                                            district: city ? city.districts[0].name : ''
                                        });
                                    }}
                                    className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                >
                                    {SPANISH_CITIES.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">District</label>
                                <select
                                    value={scenario.district}
                                    onChange={(e) => setScenario({ ...scenario, district: e.target.value })}
                                    className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                >
                                    {availableDistricts.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Price (€)</label>
                                <input
                                    type="number"
                                    value={scenario.purchasePrice === 0 ? '' : scenario.purchasePrice}
                                    onChange={(e) => setScenario({ ...scenario, purchasePrice: Number(e.target.value) })}
                                    placeholder="0"
                                    className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Size (m²)</label>
                                <input
                                    type="number"
                                    value={scenario.sizeSqm === 0 ? '' : scenario.sizeSqm}
                                    onChange={(e) => setScenario({ ...scenario, sizeSqm: Number(e.target.value) })}
                                    placeholder="0"
                                    className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Bedrooms</label>
                                <input
                                    type="number"
                                    value={scenario.bedrooms === 0 ? '' : scenario.bedrooms}
                                    onChange={(e) => setScenario({ ...scenario, bedrooms: Number(e.target.value) })}
                                    placeholder="0"
                                    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Bathrooms</label>
                                <input
                                    type="number"
                                    value={scenario.bathrooms === 0 ? '' : scenario.bathrooms}
                                    onChange={(e) => setScenario({ ...scenario, bathrooms: Number(e.target.value) })}
                                    placeholder="0"
                                    className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Condition</label>
                            <div className="space-y-2">
                                {CONDITIONS.map((cond) => (
                                    <button
                                        key={cond}
                                        onClick={() => setScenario({ ...scenario, condition: cond })}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-all ${scenario.condition === cond
                                                ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-medium ring-1 ring-indigo-500'
                                                : 'border-slate-200 hover:border-indigo-300 text-slate-600'
                                            }`}
                                    >
                                        {cond}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Custom Budget Input */}
                        <div className="pt-2 border-t border-slate-100">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Custom Renovation Budget (€)</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder={`Suggest min: €${suggestedMinBudget.toLocaleString()}`}
                                    value={scenario.userRenovationBudget || ''}
                                    onChange={(e) => setScenario({ ...scenario, userRenovationBudget: e.target.value ? Number(e.target.value) : undefined })}
                                    className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500 shadow-sm pr-10"
                                />
                                {scenario.userRenovationBudget && (
                                    <button
                                        onClick={() => setScenario({ ...scenario, userRenovationBudget: undefined })}
                                        className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            <p className="text-xs text-slate-400 mt-1">
                                Typical min for this condition: <span className="font-medium text-slate-600">€{suggestedMinBudget.toLocaleString()}</span>
                            </p>
                        </div>

                        <button
                            onClick={handleAnalyze}
                            disabled={loading}
                            className={`w-full py-3 px-4 rounded-xl text-white font-semibold shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all ${loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5'
                                }`}
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <span>Generate Analysis</span>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Quick Stats if result exists */}
                {result && (
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl p-5">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-emerald-800 font-bold">Investment Potential</h3>
                            <div className="px-2 py-1 bg-emerald-200 text-emerald-800 text-xs font-bold rounded-md">{result.investmentPotentialScore}/10</div>
                        </div>
                        <div className="w-full bg-emerald-200 rounded-full h-2 mb-4">
                            <div className="bg-emerald-500 h-2 rounded-full transition-all duration-1000" style={{ width: `${result.investmentPotentialScore * 10}%` }}></div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-1">
                            <div>
                                <p className="text-xs text-emerald-600 uppercase font-bold">Hold ROI (5yr)</p>
                                <p className="text-xl font-bold text-emerald-800">{result.rentalRoiAfter5Years}%</p>
                            </div>
                            <div>
                                <p className="text-xs text-blue-600 uppercase font-bold">Flip ROI</p>
                                <p className="text-xl font-bold text-blue-800">{result.flippingRoi}%</p>
                            </div>
                        </div>

                        {/* ROI Calculation Link Moved Here - Underneath numbers */}
                        <div className="mb-3">
                            <button
                                onClick={() => setShowRoiHelp(!showRoiHelp)}
                                className="text-xs text-emerald-600 underline hover:text-emerald-800 flex items-center gap-1 w-full text-left"
                            >
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                How is this calculated?
                            </button>
                        </div>

                        {showRoiHelp && (
                            <div className="mt-3 p-3 bg-white/80 rounded-lg text-xs text-slate-600 space-y-3 border border-emerald-100 animate-fade-in shadow-sm">
                                <div>
                                    <p className="font-bold text-emerald-800 mb-1">Flip Strategy (Immediate Sale)</p>
                                    <p className="mb-1 font-mono text-slate-500 text-[10px]">ROI = (Net Profit / Total Investment) × 100</p>
                                    <p className="leading-relaxed">Estimated return if sold immediately after renovation. Deducts ~10% purchase fees, renovation costs, and sales fees.</p>
                                </div>
                                <div className="border-t border-emerald-100 pt-3">
                                    <p className="font-bold text-emerald-800 mb-1">Buy & Hold (5 Years)</p>
                                    <p className="mb-1 font-mono text-slate-500 text-[10px]">ROI = ((Total Rent + Equity Gain) / Initial Cash) × 100</p>
                                    <p className="leading-relaxed">Total return over 5 years, combining monthly rental income and projected property appreciation.</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Results Display */}
            <div className="lg:col-span-8">
                {!result ? (
                    <div className="h-full min-h-[500px] bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                        <svg className="w-16 h-16 mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <h3 className="text-lg font-medium text-slate-500">Ready to Analyze</h3>
                        <p className="max-w-md mt-2">Select a district, input price and condition. Our AI will estimate renovation costs and project your returns for both Flipping and Rental strategies.</p>
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        {/* Top KPI Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                                <p className="text-xs font-medium text-slate-500 uppercase">Total Investment</p>
                                <p className="text-2xl font-bold text-slate-800 mt-1">
                                    €{(scenario.purchasePrice + result.estimatedRenovationCost + (scenario.purchasePrice * 0.1)).toLocaleString()}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">Inc. ~10% fees</p>
                            </div>
                            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                                <p className="text-xs font-medium text-slate-500 uppercase">Est. Renovation</p>
                                <p className="text-2xl font-bold text-rose-600 mt-1">
                                    €{result.estimatedRenovationCost.toLocaleString()}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">~€{Math.round(result.estimatedRenovationCost / scenario.sizeSqm)}/m²</p>
                            </div>
                            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                                <p className="text-xs font-medium text-slate-500 uppercase">Flip Profit (Est)</p>
                                <p className="text-2xl font-bold text-emerald-600 mt-1">
                                    €{(result.postRenoValue - (scenario.purchasePrice + result.estimatedRenovationCost + (scenario.purchasePrice * 0.1))).toLocaleString()}
                                </p>
                                <div className="flex items-center gap-1 mt-1">
                                    <span className="text-xs font-bold text-emerald-600">
                                        {result.flippingRoi}% ROI
                                    </span>
                                    <span className="text-xs text-slate-400">if sold now</span>
                                </div>
                            </div>
                        </div>

                        {/* AI Analysis Text */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 relative overflow-hidden">
                                <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                                    Market & Cost Analysis
                                </h3>
                                <p className="text-indigo-800 text-sm leading-relaxed relative z-10 mb-3">
                                    {result.marketAnalysis}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {result.breakdown.map((item, idx) => (
                                        <div key={idx} className="bg-white/60 backdrop-blur px-3 py-1.5 rounded text-xs font-medium text-indigo-900 border border-indigo-100">
                                            {item}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Design Studio Feature */}
                            {result.designConcept && (
                                <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 relative overflow-hidden text-white flex flex-col">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500 rounded-full blur-[50px] opacity-20 -mr-10 -mt-10"></div>
                                    <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
                                        Design Studio
                                    </h3>
                                    <p className="text-xs text-purple-300 uppercase font-bold tracking-wider mb-1">Recommended Style: {result.designConcept.styleName}</p>
                                    <p className="text-slate-300 text-sm leading-relaxed mb-4 flex-1">
                                        {result.designConcept.description}
                                    </p>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="text-xs text-slate-400">Palette:</div>
                                        <div className="flex gap-2">
                                            {result.designConcept.suggestedPalette.map((color, i) => (
                                                <div key={i} className="w-6 h-6 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: color }} title={color}></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Charts Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-80">
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col">
                                <h4 className="text-sm font-semibold text-slate-700 mb-4">Capital Breakdown</h4>
                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={costDistribution}
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {costDistribution.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip
                                                formatter={(value: number) => `€${value.toLocaleString()}`}
                                                contentStyle={{ borderRadius: '8px', border: 'none' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex justify-center gap-4 text-xs text-slate-500 mt-2">
                                    <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500"></span>Purchase</div>
                                    <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"></span>Reno</div>
                                    <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-400"></span>Fees</div>
                                </div>
                            </div>

                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col">
                                <h4 className="text-sm font-semibold text-slate-700 mb-4">Cumulative Profit (5 Years)</h4>
                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={roiData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                            <XAxis dataKey="year" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(val) => `€${val / 1000}k`} />
                                            <RechartsTooltip formatter={(val: number) => `€${Math.round(val).toLocaleString()}`} />
                                            <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InvestmentCalculator;
