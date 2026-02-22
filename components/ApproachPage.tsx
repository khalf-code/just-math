
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { Brain, Footprints, Zap, Lightbulb, ChevronLeft, Microscope, Activity, Shapes, GraduationCap, Quote, BookOpen } from 'lucide-react';
import { translations, getBrowserLanguage } from '../translations';

interface ApproachPageProps {
  onBack: () => void;
}

const ApproachPage: React.FC<ApproachPageProps> = ({ onBack }) => {
  const lang = getBrowserLanguage();
  const t = translations[lang].approach;

  const icons = [Brain, Activity, Shapes, Lightbulb];

  return (
    <div className="fixed inset-0 bg-black/98 z-[100] overflow-y-auto animate-fade-in flex flex-col items-center p-4 md:p-12 pb-20">
      <div className="max-w-4xl w-full">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-indigo-400 hover:text-white transition-colors mb-6 md:mb-8 group pt-4"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs md:text-sm">{t.back}</span>
        </button>

        <header className="text-center mb-8 md:mb-16">
          <div className="inline-block p-2 md:p-3 bg-indigo-500/10 rounded-xl md:rounded-2xl border border-indigo-500/20 mb-3 md:mb-4">
            <Microscope className="text-indigo-400 w-6 h-6 md:w-8 md:h-8" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-2 md:mb-4 tracking-tighter leading-tight">{t.title}</h1>
          <p className="text-sm md:text-xl text-indigo-300 font-light tracking-widest uppercase mb-6 md:mb-8">{t.subtitle}</p>
          <div className="max-w-2xl mx-auto text-xs md:text-base text-gray-400 leading-relaxed italic px-4 border-l-2 border-indigo-500/30 pl-4 md:pl-6">
            <Quote size={12} className="text-indigo-500 mb-2 opacity-50" />
            "{t.intro}"
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-12 md:mb-16">
          {t.pillars.map((pillar: any, index: number) => {
            const Icon = icons[index];
            return (
              <div key={index} className="bg-gray-900/40 border border-gray-800 p-6 md:p-8 rounded-2xl md:rounded-3xl hover:border-indigo-500/40 transition-all group flex flex-col h-full">
                <div className="flex justify-between items-start mb-4 md:mb-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-500/20 rounded-xl md:rounded-2xl flex items-center justify-center text-indigo-400 group-hover:scale-110 group-hover:bg-indigo-500 group-hover:text-white transition-all shadow-lg shadow-indigo-500/10">
                    <Icon size={20} />
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="bg-indigo-900/40 border border-indigo-500/30 px-3 py-1 rounded-full flex items-center gap-1.5 mb-1">
                      <GraduationCap size={10} className="text-indigo-300" />
                      <span className="text-[9px] md:text-[10px] text-indigo-200 font-black uppercase tracking-tighter">{pillar.experts}</span>
                    </div>
                  </div>
                </div>
                
                <h3 className="text-lg md:text-2xl font-black text-white mb-2 md:mb-3">{pillar.title}</h3>
                <p className="text-xs md:text-sm text-gray-400 leading-relaxed mb-4 flex-grow">
                  {pillar.desc}
                </p>
                
                <div className="mt-auto pt-4 border-t border-gray-800/60 flex items-center gap-2 text-indigo-400/60 italic text-[10px] md:text-[11px]">
                  <BookOpen size={10} />
                  <span className="truncate">{pillar.ref}</span>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="text-center border-t border-gray-800 pt-8 md:pt-12 pb-12">
           <div className="flex justify-center gap-4 md:gap-8 mb-6 md:mb-8 opacity-40">
              <div className="flex flex-col items-center gap-1 md:gap-2">
                 <div className="w-8 md:w-12 h-0.5 md:h-1 bg-indigo-500 rounded-full"></div>
                 <span className="text-[8px] md:text-[10px] text-white font-bold uppercase tracking-widest">Preuves de Concept</span>
              </div>
              <div className="flex flex-col items-center gap-1 md:gap-2">
                 <div className="w-8 md:w-12 h-0.5 md:h-1 bg-indigo-500 rounded-full"></div>
                 <span className="text-[8px] md:text-[10px] text-white font-bold uppercase tracking-widest">Cognition Spatiale</span>
              </div>
           </div>
           <p className="text-indigo-400 font-black tracking-tighter text-base md:text-xl px-4 uppercase italic">
             {t.footer}
           </p>
           
           <button 
              onClick={onBack}
              className="mt-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 px-12 rounded-full text-xs uppercase tracking-widest md:hidden shadow-xl shadow-indigo-600/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all"
            >
              {t.back}
            </button>
        </footer>
      </div>
    </div>
  );
};

export default ApproachPage;
