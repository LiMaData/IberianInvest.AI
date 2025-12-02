
"use client";

import React, { useState } from 'react';

const DesignRecommender: React.FC = () => {
    const [city, setCity] = useState('Madrid');
    const [district, setDistrict] = useState('Chamberí');
    const [propertyType, setPropertyType] = useState('Apartment');
    const [demographic, setDemographic] = useState('Young Professionals');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any | null>(null);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            // A2A Protocol Call
            const response = await fetch('/api/agents/design', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    city,
                    district,
                    propertyType,
                    targetDemographic: demographic
                })
            });

            const data = await response.json();
            if (data.type === 'TASK_RESPONSE') {
                setResult(data.payload);
            } else {
                console.error("Agent Error:", data);
            }
        } catch (error) {
            console.error("Failed to generate design", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-8">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900">AI Design Studio</h2>
                <p className="text-slate-500">Generate tailored interior design concepts that maximize property value.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                placeholder="City"
                            />
                            <input
                                type="text"
                                value={district}
                                onChange={(e) => setDistrict(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                placeholder="District"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Property Type</label>
                        <select
                            value={propertyType}
                            onChange={(e) => setPropertyType(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white"
                        >
                            <option>Apartment</option>
                            <option>Penthouse</option>
                            <option>Loft</option>
                            <option>House</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Target Demographic</label>
                        <select
                            value={demographic}
                            onChange={(e) => setDemographic(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white"
                        >
                            <option>Young Professionals</option>
                            <option>Digital Nomads</option>
                            <option>Families</option>
                            <option>Students</option>
                            <option>Luxury Buyers</option>
                        </select>
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/30"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating Concept...
                            </span>
                        ) : (
                            "Generate Design Concept"
                        )}
                    </button>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 min-h-[400px]">
                    {result ? (
                        <div className="space-y-6 animate-fade-in">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 mb-1">{result.styleName}</h3>
                                <p className="text-slate-500 text-sm">{result.visualDescription}</p>
                            </div>

                            <div>
                                <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">Color Palette</h4>
                                <div className="flex gap-4">
                                    {result.colorPalette.map((color: string, i: number) => (
                                        <div key={i} className="group relative">
                                            <div
                                                className="w-16 h-16 rounded-full shadow-md border-2 border-white transition-transform transform group-hover:scale-110"
                                                style={{ backgroundColor: color }}
                                            />
                                            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {color}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">Key Materials</h4>
                                <div className="flex flex-wrap gap-2">
                                    {result.materials?.map((material: string, i: number) => (
                                        <span key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-sm text-slate-600">
                                            {material}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-white p-4 rounded-xl border border-slate-100">
                                    <h4 className="text-xs font-semibold text-indigo-600 uppercase mb-2">Furniture</h4>
                                    <p className="text-sm text-slate-600">{result.furnitureStyle}</p>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-slate-100">
                                    <h4 className="text-xs font-semibold text-amber-600 uppercase mb-2">Lighting</h4>
                                    <p className="text-sm text-slate-600">{result.lightingTips}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                            <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                            </svg>
                            <p>Select parameters and click generate to see AI recommendations</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DesignRecommender;
