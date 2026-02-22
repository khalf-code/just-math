
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { ScoreEntry, DifficultyLevel } from '../types';
// Fix: Import translations and getBrowserLanguage to resolve the missing reference
import { translations, getBrowserLanguage } from '../translations';

interface ScoreChartProps {
  history: ScoreEntry[];
  currentLevel: DifficultyLevel;
  width?: number;
  height?: number;
}

const ScoreChart: React.FC<ScoreChartProps> = ({ history, currentLevel, width = 300, height = 150 }) => {
  // Fix: Get the current language for localization and to resolve the translations object usage
  const lang = getBrowserLanguage();
  const t = translations[lang];

  // Filtrer l'historique pour le niveau actuel et prendre les 10 derniers essais
  const relevantHistory = history
    .filter(h => h.level === currentLevel)
    .slice(-10);

  if (relevantHistory.length < 2) {
    return (
      <div className="flex items-center justify-center h-full w-full bg-gray-900/40 rounded-xl border border-dashed border-gray-700 p-4">
        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold text-center">
            Continue à jouer pour voir ta courbe de progression !
        </p>
      </div>
    );
  }

  const scores = relevantHistory.map(h => h.score);
  const maxScore = Math.max(...scores, 100); // Au moins 100 pour l'échelle
  const minScore = 0;

  const padding = 20;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;

  const points = relevantHistory.map((h, i) => {
    const x = padding + (i / (relevantHistory.length - 1)) * graphWidth;
    const y = height - padding - ((h.score - minScore) / (maxScore - minScore)) * graphHeight;
    return { x, y, score: h.score };
  });

  const pathD = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="relative group">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="drop-shadow-[0_0_8px_rgba(99,102,241,0.3)]">
        {/* Grille horizontale */}
        {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => (
          <line
            key={i}
            x1={padding}
            y1={height - padding - tick * graphHeight}
            x2={width - padding}
            y2={height - padding - tick * graphHeight}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
          />
        ))}

        {/* Zone remplie sous la courbe */}
        <path d={areaD} fill="url(#gradient-area)" />
        
        {/* La ligne de score */}
        <path
          d={pathD}
          fill="none"
          stroke="#6366f1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-draw-line"
        />

        {/* Les points de données */}
        {points.map((p, i) => (
          <g key={i}>
             <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="#6366f1"
                className="hover:r-6 transition-all"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r="2"
                fill="white"
              />
          </g>
        ))}

        <defs>
          <linearGradient id="gradient-area" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Tooltip simple au survol (optionnel) */}
      <div className="absolute top-0 right-0 flex gap-1 items-center">
         {/* Fix: Use the localized translation object 't' instead of the undefined 'translations' reference */}
         <span className="text-[8px] text-indigo-400 font-black uppercase">{relevantHistory.length} {t.gameOver.attempts}</span>
      </div>
      
      <style>{`
        @keyframes draw-line {
          from { stroke-dasharray: 1000; stroke-dashoffset: 1000; }
          to { stroke-dasharray: 1000; stroke-dashoffset: 0; }
        }
        .animate-draw-line {
          animation: draw-line 2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ScoreChart;
