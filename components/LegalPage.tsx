
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { ShieldCheck, Lock, Eye, ChevronLeft, Scale, Info, ServerOff, Cpu } from 'lucide-react';
import { translations, getBrowserLanguage } from '../translations';

interface LegalPageProps {
  onBack: () => void;
}

const LegalPage: React.FC<LegalPageProps> = ({ onBack }) => {
  const lang = getBrowserLanguage();
  const t = translations[lang].legalPage;
  const [activeTab, setActiveTab] = useState<'cgu' | 'privacy' | 'transparency'>('transparency');

  return (
    <div className="fixed inset-0 bg-black/98 z-[110] overflow-y-auto animate-fade-in flex flex-col items-center p-4 md:p-12 pb-20">
      <div className="max-w-4xl w-full">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-indigo-400 hover:text-white transition-colors mb-6 md:mb-8 group pt-4"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs md:text-sm">{t.back}</span>
        </button>

        <header className="text-center mb-8 md:mb-12">
          <div className="inline-block p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 mb-4 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <ShieldCheck className="text-indigo-400 w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-2 tracking-tighter uppercase">{t.title}</h1>
          <p className="text-xs md:text-lg text-indigo-300 font-light tracking-[0.3em] uppercase">{t.subtitle}</p>
        </header>

        {/* Tab Switcher */}
        <div className="flex bg-gray-900/50 p-1 rounded-2xl border border-gray-800 mb-8 md:mb-12">
            {(['transparency', 'cgu', 'privacy'] as const).map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 px-4 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest transition-all ${
                        activeTab === tab 
                        ? 'bg-indigo-600 text-white shadow-lg' 
                        : 'text-gray-500 hover:text-indigo-300'
                    }`}
                >
                    {t.tabs[tab]}
                </button>
            ))}
        </div>

        {/* Content Area */}
        <div className="bg-gray-900/30 border border-gray-800 rounded-[2rem] p-6 md:p-12 backdrop-blur-xl shadow-2xl animate-fade-in">
            {activeTab === 'transparency' && (
                <div className="space-y-8">
                    <div className="text-center mb-8">
                        <Cpu className="mx-auto text-indigo-400 mb-4" size={32} />
                        <h2 className="text-xl md:text-2xl font-black text-white mb-4 uppercase">{t.transparency.title}</h2>
                        <p className="text-sm md:text-base text-gray-400 max-w-xl mx-auto leading-relaxed">{t.transparency.intro}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {t.transparency.points.map((point: any, i: number) => (
                            <div key={i} className="bg-black/40 border border-indigo-500/10 p-6 rounded-2xl">
                                <div className="text-indigo-500 mb-4">
                                    {i === 1 ? <ServerOff size={24} /> : <Info size={24} />}
                                </div>
                                <h3 className="text-white font-bold mb-2 text-sm md:text-base">{point.title}</h3>
                                <p className="text-[11px] md:text-xs text-gray-400 leading-relaxed">{point.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'cgu' && (
                <div className="prose prose-invert max-w-none">
                    <div className="flex items-center gap-3 mb-6">
                        <Scale className="text-indigo-400" size={24} />
                        <h2 className="text-xl md:text-2xl font-black text-white uppercase m-0">{t.cgu.title}</h2>
                    </div>
                    <div className="text-sm md:text-base text-gray-400 whitespace-pre-line leading-loose">
                        {t.cgu.content}
                    </div>
                </div>
            )}

            {activeTab === 'privacy' && (
                <div className="prose prose-invert max-w-none">
                    <div className="flex items-center gap-3 mb-6">
                        <Lock className="text-indigo-400" size={24} />
                        <h2 className="text-xl md:text-2xl font-black text-white uppercase m-0">{t.privacy.title}</h2>
                    </div>
                    <div className="text-sm md:text-base text-gray-400 whitespace-pre-line leading-loose">
                        {t.privacy.content}
                    </div>
                    <div className="mt-12 p-6 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl text-center">
                        <p className="text-xs md:text-sm text-indigo-300 font-bold uppercase tracking-widest">
                           "Nous ne vendons pas vos données car nous ne les avons tout simplement pas."
                        </p>
                    </div>
                </div>
            )}
        </div>

        <footer className="mt-12 text-center text-[10px] text-gray-600 uppercase tracking-[0.2em]">
            Propulsé par la Technologie Mega Joule &copy; {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
};

export default LegalPage;
