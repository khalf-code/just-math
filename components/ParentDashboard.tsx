
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useMemo } from 'react';
import { UserProfile, DifficultyLevel } from '../types';
import { translations, getBrowserLanguage } from '../translations';
import ScoreChart from './ScoreChart';
import { 
  ChevronLeft, LayoutDashboard, History, Users, 
  Target, TrendingUp, Calendar, Trash2, ShieldAlert
} from 'lucide-react';

interface ParentDashboardProps {
  profiles: UserProfile[];
  onBack: () => void;
  onDeleteProfile: (id: string) => void;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ profiles, onBack, onDeleteProfile }) => {
  const lang = getBrowserLanguage();
  const t = translations[lang];
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(profiles[0]?.id || null);
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview');

  const selectedProfile = useMemo(() => 
    profiles.find(p => p.id === selectedProfileId), 
    [profiles, selectedProfileId]
  );

  const stats = useMemo(() => {
    if (!selectedProfile || selectedProfile.history.length === 0) return null;
    
    const total = selectedProfile.history.length;
    const avg = Math.round(selectedProfile.history.reduce((acc, h) => acc + h.score, 0) / total);
    
    const levelCounts: Record<string, number> = {};
    selectedProfile.history.forEach(h => {
        levelCounts[h.level] = (levelCounts[h.level] || 0) + 1;
    });
    const bestLevel = Object.entries(levelCounts).sort((a,b) => b[1] - a[1])[0][0] as DifficultyLevel;

    return { total, avg, bestLevel };
  }, [selectedProfile]);

  return (
    <div className="fixed inset-0 bg-gray-950 z-[120] overflow-hidden flex flex-col md:flex-row animate-fade-in">
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-gray-900 border-b md:border-b-0 md:border-r border-gray-800 flex flex-col">
        <div className="p-6 border-b border-gray-800">
           <button onClick={onBack} className="flex items-center gap-2 text-indigo-400 hover:text-white transition-colors mb-4 group">
             <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
             <span className="font-bold uppercase tracking-widest text-[10px]">{t.approach.back}</span>
           </button>
           <h2 className="text-white font-black text-xl flex items-center gap-2">
             <ShieldAlert className="text-indigo-500" size={20} />
             {t.parentSpace.title}
           </h2>
        </div>

        <nav className="flex-grow p-4 space-y-2 overflow-y-auto">
          {profiles.map(p => (
            <button 
              key={p.id}
              onClick={() => setSelectedProfileId(p.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                selectedProfileId === p.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                : 'text-gray-400 hover:bg-gray-800'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                selectedProfileId === p.id ? 'bg-white/20' : 'bg-gray-700'
              }`}>
                {p.name[0].toUpperCase()}
              </div>
              <span className="font-bold truncate">{p.name}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 bg-black/20 text-[10px] text-gray-500 uppercase tracking-widest text-center font-medium">
          Just Math Parent Control
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-grow overflow-y-auto p-4 md:p-8 bg-black/50">
        {!selectedProfile ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-4">
             <Users size={48} className="opacity-20" />
             <p className="uppercase tracking-widest font-bold">{t.parentSpace.stats.noData}</p>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
               <div>
                  <h1 className="text-3xl font-black text-white">{selectedProfile.name}</h1>
                  <p className="text-gray-400 text-sm">{t.parentSpace.subtitle}</p>
               </div>
               
               <div className="flex bg-gray-900 p-1 rounded-xl border border-gray-800">
                  <button 
                    onClick={() => setActiveTab('overview')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                        activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <LayoutDashboard size={14} /> {t.parentSpace.tabs.overview}
                  </button>
                  <button 
                    onClick={() => setActiveTab('history')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                        activeTab === 'history' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <History size={14} /> {t.parentSpace.tabs.details}
                  </button>
               </div>
            </header>

            {activeTab === 'overview' ? (
              <div className="space-y-8 animate-fade-in">
                {/* STATS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                      <div className="flex items-center gap-2 text-indigo-400 mb-2">
                        <Calendar size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{t.parentSpace.stats.totalSessions}</span>
                      </div>
                      <p className="text-4xl font-black text-white">{stats?.total || 0}</p>
                   </div>
                   <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                      <div className="flex items-center gap-2 text-green-400 mb-2">
                        <Target size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{t.parentSpace.stats.avgScore}</span>
                      </div>
                      <p className="text-4xl font-black text-white">{stats?.avg || 0} <span className="text-sm font-normal text-gray-500">pts</span></p>
                   </div>
                   <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                      <div className="flex items-center gap-2 text-yellow-400 mb-2">
                        <TrendingUp size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{t.parentSpace.stats.bestLevel}</span>
                      </div>
                      <p className="text-4xl font-black text-white">{stats ? t.levelSelect.levels[stats.bestLevel].label : '-'}</p>
                   </div>
                </div>

                {/* PROGRESS CHARTS */}
                <div className="grid grid-cols-1 gap-6">
                   {Object.values(DifficultyLevel).map(level => {
                     const levelHistory = selectedProfile.history.filter(h => h.level === level);
                     if (levelHistory.length < 2) return null;
                     
                     return (
                        <div key={level} className="bg-gray-900/30 p-6 rounded-2xl border border-gray-800/50">
                           <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                              Progression : {t.levelSelect.levels[level].label} ({t.levelSelect.levels[level].desc})
                           </h3>
                           <div className="w-full overflow-x-auto">
                              <ScoreChart 
                                history={selectedProfile.history} 
                                currentLevel={level} 
                                width={800} 
                                height={200} 
                              />
                           </div>
                        </div>
                     );
                   })}
                   
                   {(!stats || stats.total < 2) && (
                      <div className="bg-gray-900/20 border-2 border-dashed border-gray-800 p-12 rounded-2xl text-center text-gray-500">
                         <TrendingUp size={48} className="mx-auto mb-4 opacity-10" />
                         <p className="font-bold uppercase tracking-widest text-xs">Pas assez de données pour afficher les courbes de progression</p>
                      </div>
                   )}
                </div>
              </div>
            ) : (
              <div className="bg-gray-900/30 rounded-2xl border border-gray-800 overflow-hidden animate-fade-in">
                 <table className="w-full text-left">
                    <thead className="bg-gray-900 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em]">
                       <tr>
                          <th className="p-4">Date</th>
                          <th className="p-4">Niveau</th>
                          <th className="p-4">Score</th>
                       </tr>
                    </thead>
                    <tbody className="text-sm">
                       {selectedProfile.history.slice().reverse().map((h, i) => (
                          <tr key={i} className="border-t border-gray-800 hover:bg-white/5 transition-colors">
                             <td className="p-4 text-gray-400">
                                {new Date(h.date).toLocaleDateString()} {new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                             </td>
                             <td className="p-4">
                                <span className="bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded text-[10px] font-bold">
                                   {t.levelSelect.levels[h.level].label}
                                </span>
                             </td>
                             <td className="p-4 text-white font-bold">{h.score} pts</td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
            )}

            <div className="pt-8 border-t border-gray-800">
               <button 
                  onClick={() => {
                      if (confirm("Supprimer ce profil et tout son historique ?")) {
                          onDeleteProfile(selectedProfile.id);
                          setSelectedProfileId(null);
                      }
                  }}
                  className="flex items-center gap-2 text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-widest transition-colors"
               >
                 <Trash2 size={14} /> Supprimer le profil {selectedProfile.name}
               </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ParentDashboard;
