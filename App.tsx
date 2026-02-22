
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { GameStatus, DifficultyLevel, UserProfile, ScoreEntry } from './types';
import { LEVEL_CONFIG } from './constants';
import { useMediaPipe } from './hooks/useMediaPipe';
import { translations, getBrowserLanguage } from './translations';
import GameScene from './components/GameScene';
import WebcamPreview from './components/WebcamPreview';
import ApproachPage from './components/ApproachPage';
import LegalPage from './components/LegalPage';
import ScoreChart from './components/ScoreChart';
import ParentDashboard from './components/ParentDashboard';
import { Play, Hand, BrainCircuit, GraduationCap, Zap, RotateCcw, Home, Volume2, VolumeX, Activity, Loader2, User, UserPlus, Trash2, Award, ShieldCheck, Database, HardDrive, Heart, CloudOff, Lock, Microscope, Scale, Eye, TrendingUp, Settings, Gift } from 'lucide-react';

const INITIAL_TEMPO = 80;
const STORAGE_KEY = 'just-math-profiles-v1';

const GhostLoader: React.FC = () => (
    <div id="ghost">
        <div id="red">
            <div id="top0"></div><div id="top1"></div><div id="top2"></div><div id="top3"></div><div id="top4"></div>
            <div id="st0"></div><div id="st1"></div><div id="st2"></div><div id="st3"></div><div id="st4"></div><div id="st5"></div>
            <div id="an1"></div><div id="an2"></div><div id="an3"></div><div id="an4"></div><div id="an6"></div>
            <div id="an7"></div><div id="an10"></div><div id="an11"></div>
            <div id="eye"></div><div id="eye1"></div><div id="pupil"></div><div id="pupil1"></div>
        </div>
        <div id="shadow"></div>
    </div>
);

const App: React.FC = () => {
  const lang = useMemo(() => getBrowserLanguage(), []);
  const t = translations[lang];

  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.LOADING);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(DifficultyLevel.CP);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(100);
  const [currentQuestion, setCurrentQuestion] = useState<string>("?");
  const [isMuted, setIsMuted] = useState(false);
  
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<UserProfile | null>(null);
  const [newUserName, setNewUserName] = useState("");
  
  const [animateScore, setAnimateScore] = useState(false);
  const [animateQuestion, setAnimateQuestion] = useState(false);

  // Parent Gate state
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [gateAnswer, setGateAnswer] = useState("");
  const [gateProblem, setGateProblem] = useState({ q: "8 x 7", a: 56 });
  const [gateError, setGateError] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterCompressorRef = useRef<DynamicsCompressorNode | null>(null);
  const isPlayingRef = useRef(false);
  const nextNoteTimeRef = useRef(0);
  const currentNoteRef = useRef(0);
  const timerIDRef = useRef<number | null>(null);
  const currentTempoRef = useRef(INITIAL_TEMPO);

  const LOOKAHEAD = 25.0; 
  const SCHEDULE_AHEAD_TIME = 0.25; 
  const CHORDS = [[130.81, 164.81, 196.00], [98.00, 123.47, 146.83], [110.00, 130.81, 164.81], [82.41, 98.00, 123.47], [87.31, 110.00, 130.81], [65.41, 82.41, 98.00], [87.31, 110.00, 130.81], [98.00, 123.47, 146.83]];

  useEffect(() => {
    if (gameStatus === GameStatus.LOADING) {
      const timer = setTimeout(() => {
        setGameStatus(GameStatus.IDLE);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [gameStatus]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setProfiles(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("LocalStorage access restricted or failed", e);
    }
  }, []);

  const saveProfiles = (updated: UserProfile[]) => {
    setProfiles(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn("Could not save profiles to localStorage", e);
    }
  };

  const createProfile = () => {
    if (!newUserName.trim()) return;
    const newProfile: UserProfile = {
      id: Date.now().toString(),
      name: newUserName.trim(),
      history: []
    };
    saveProfiles([...profiles, newProfile]);
    setNewUserName("");
    setActiveProfile(newProfile);
    setGameStatus(GameStatus.LEVEL_SELECT);
  };

  const deleteProfile = (id: string) => {
    const updated = profiles.filter(p => p.id !== id);
    saveProfiles(updated);
    if (activeProfile?.id === id) setActiveProfile(null);
  };

  const selectProfile = (profile: UserProfile) => {
    setActiveProfile(profile);
    setGameStatus(GameStatus.LEVEL_SELECT);
  };

  const recordScore = useCallback((finalScore: number) => {
    if (!activeProfile) return;
    
    const newEntry: ScoreEntry = {
      level: difficulty,
      score: finalScore,
      date: Date.now()
    };

    const updatedProfiles = profiles.map(p => {
      if (p.id === activeProfile.id) {
        return { ...p, history: [...p.history, newEntry] };
      }
      return p;
    });

    saveProfiles(updatedProfiles);
    const updatedActive = updatedProfiles.find(p => p.id === activeProfile.id);
    if (updatedActive) setActiveProfile(updatedActive);
  }, [activeProfile, difficulty, profiles]);

  const openParentGate = () => {
    const x = Math.floor(Math.random() * 8) + 2;
    const y = Math.floor(Math.random() * 8) + 2;
    setGateProblem({ q: `${x} x ${y}`, a: x * y });
    setParentGateOpen(true);
    setGateAnswer("");
    setGateError(false);
  };

  const checkParentGate = () => {
    if (parseInt(gateAnswer) === gateProblem.a) {
      setParentGateOpen(false);
      setGameStatus(GameStatus.PARENT_DASHBOARD);
    } else {
      setGateError(true);
      setTimeout(() => setGateError(false), 500);
    }
  };

  useEffect(() => {
    if (score > 0) {
      setAnimateScore(true);
      const timer = setTimeout(() => setAnimateScore(false), 300);
      return () => clearTimeout(timer);
    }
  }, [score]);

  useEffect(() => {
    if (currentQuestion !== "?") {
      setAnimateQuestion(true);
      const timer = setTimeout(() => setAnimateQuestion(false), 400);
      return () => clearTimeout(timer);
    }
  }, [currentQuestion]);

  useEffect(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
        try {
          const ctx = new AudioContextClass();
          audioContextRef.current = ctx;
          const compressor = ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-20, ctx.currentTime);
          compressor.connect(ctx.destination);
          masterCompressorRef.current = compressor;
        } catch(e) {
          console.error("AudioContext initialization failed", e);
        }
    }
    return () => {
        if (timerIDRef.current) clearTimeout(timerIDRef.current);
        audioContextRef.current?.close();
    };
  }, []);

  const scheduleNote = useCallback((beatNumber: number, time: number) => {
      if (!audioContextRef.current || isMuted || !masterCompressorRef.current) return;
      const ctx = audioContextRef.current;
      const step = beatNumber % 16;
      const chordIndex = Math.floor(beatNumber / 4) % CHORDS.length;
      const currentChord = CHORDS[chordIndex];
      const masterGain = ctx.createGain();
      masterGain.connect(masterCompressorRef.current);
      masterGain.gain.value = 0.45;

      if (step % 4 === 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.connect(gain);
          gain.connect(masterGain);
          osc.frequency.setValueAtTime(currentChord[0] / 2, time);
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.6, time + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 1.5);
          osc.start(time);
          osc.stop(time + 1.6);
      }
      if (step % 2 === 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.connect(gain);
          gain.connect(masterGain);
          osc.frequency.setValueAtTime(currentChord[(step / 2) % 3], time);
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.25, time + 0.2);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 0.8);
          osc.start(time);
          osc.stop(time + 0.8);
      }
      const oscLead = ctx.createOscillator();
      const gainLead = ctx.createGain();
      oscLead.type = 'sine';
      oscLead.connect(gainLead);
      gainLead.connect(masterGain);
      oscLead.frequency.setValueAtTime(currentChord[beatNumber % 3] * 2, time);
      gainLead.gain.setValueAtTime(0.2, time);
      gainLead.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
      oscLead.start(time);
      oscLead.stop(time + 0.3);
  }, [isMuted]);

  const scheduler = useCallback(() => {
      if (!audioContextRef.current || !isPlayingRef.current) return;
      if (nextNoteTimeRef.current < audioContextRef.current.currentTime) {
          nextNoteTimeRef.current = audioContextRef.current.currentTime + 0.05;
      }
      while (nextNoteTimeRef.current < audioContextRef.current.currentTime + SCHEDULE_AHEAD_TIME) {
          scheduleNote(currentNoteRef.current, nextNoteTimeRef.current);
          nextNoteTimeRef.current += (60.0 / INITIAL_TEMPO) / 4;
          currentNoteRef.current++;
      }
      timerIDRef.current = window.setTimeout(scheduler, LOOKAHEAD);
  }, [scheduleNote]);

  useEffect(() => {
      if (gameStatus === GameStatus.PLAYING && !isPlayingRef.current) {
          if (audioContextRef.current?.state === 'suspended') audioContextRef.current.resume();
          currentNoteRef.current = 0;
          nextNoteTimeRef.current = audioContextRef.current?.currentTime ? audioContextRef.current.currentTime + 0.1 : 0;
          isPlayingRef.current = true;
          scheduler();
      } else if (gameStatus !== GameStatus.PLAYING) {
          isPlayingRef.current = false;
          if (timerIDRef.current) { clearTimeout(timerIDRef.current); timerIDRef.current = null; }
      }
  }, [gameStatus, scheduler]);

  const playSFX = useCallback((type: 'perfect' | 'near_miss' | 'wrong') => {
      if (isMuted || !audioContextRef.current) return;
      const ctx = audioContextRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (type === 'perfect') {
          osc.frequency.setValueAtTime(880, ctx.currentTime); 
          osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1); 
          gain.gain.setValueAtTime(0.5, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      } else if (type === 'near_miss') {
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          gain.gain.setValueAtTime(0.4, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      } else {
          osc.frequency.setValueAtTime(120, ctx.currentTime);
          gain.gain.setValueAtTime(0.6, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      }
      osc.start(); osc.stop(ctx.currentTime + 0.5);
  }, [isMuted]);

  const { isCameraReady, handPositionsRef, lastResultsRef } = useMediaPipe(videoRef, (gameStatus === GameStatus.LEVEL_SELECT || gameStatus === GameStatus.PLAYING));

  const handleCorrect = (isNearMiss: boolean = false) => {
     setScore(s => s + (isNearMiss ? 5 : 10));
     setHealth(h => Math.min(100, h + 5));
     playSFX(isNearMiss ? 'near_miss' : 'perfect');
  };

  const handleWrong = () => {
      setHealth(h => {
          const newHealth = h - 20;
          if (newHealth <= 0) {
             setGameStatus(GameStatus.GAME_OVER);
             recordScore(score);
             return 0;
          }
          return newHealth;
      });
      playSFX('wrong');
  };

  const healthColor = useMemo(() => {
    if (health > 60) return 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)]';
    if (health > 30) return 'bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.6)]';
    return 'bg-red-500 animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.8)]';
  }, [health]);

  const getBestScores = () => {
    if (!activeProfile) return [];
    const bests = Object.values(DifficultyLevel).map(level => {
      const levelScores = activeProfile.history.filter(h => h.level === level);
      const max = levelScores.length > 0 ? Math.max(...levelScores.map(s => s.score)) : 0;
      return { level, max };
    }).filter(b => b.max > 0);
    return bests;
  };

  return (
    <div className="relative w-full h-full bg-black font-sans select-none overflow-y-auto overflow-x-hidden">
      <video ref={videoRef} className="absolute opacity-0 pointer-events-none" playsInline muted autoPlay style={{ width: '640px', height: '480px' }} />

      <div className="fixed inset-0 z-0">
        <Canvas shadows dpr={[1, 2]}>
            <Suspense fallback={null}>
              {gameStatus === GameStatus.PLAYING && (
                <GameScene 
                    gameStatus={gameStatus} difficulty={difficulty}
                    handPositionsRef={handPositionsRef} onCorrectAnswer={handleCorrect}
                    onWrongAnswer={handleWrong} setProblemDisplay={setCurrentQuestion}
                />
              )}
            </Suspense>
        </Canvas>
      </div>

      {(gameStatus === GameStatus.LEVEL_SELECT || gameStatus === GameStatus.PLAYING) && (
        <WebcamPreview videoRef={videoRef} resultsRef={lastResultsRef} isCameraReady={isCameraReady} />
      )}

      {gameStatus === GameStatus.APPROACH && (
        <ApproachPage onBack={() => setGameStatus(GameStatus.IDLE)} />
      )}

      {gameStatus === GameStatus.LEGAL && (
        <LegalPage onBack={() => setGameStatus(GameStatus.IDLE)} />
      )}

      {gameStatus === GameStatus.PARENT_DASHBOARD && (
        <ParentDashboard profiles={profiles} onBack={() => setGameStatus(GameStatus.IDLE)} onDeleteProfile={deleteProfile} />
      )}

      {parentGateOpen && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4">
           <div className={`bg-gray-900 p-8 rounded-3xl border-2 transition-all ${gateError ? 'border-red-500 shake' : 'border-indigo-500'} max-w-sm w-full text-center`}>
              <h3 className="text-white font-black text-xl mb-2 uppercase tracking-tight">{t.parentSpace.gateTitle}</h3>
              <p className="text-gray-400 text-sm mb-6">{t.parentSpace.gateQuestion}</p>
              <div className="text-4xl font-black text-indigo-400 mb-6">{gateProblem.q} = ?</div>
              <input 
                type="number" 
                autoFocus
                value={gateAnswer} 
                onChange={(e) => setGateAnswer(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkParentGate()}
                className="bg-black border-2 border-gray-700 rounded-xl px-4 py-3 text-center text-white text-2xl font-bold w-full focus:outline-none focus:border-indigo-500 mb-4"
              />
              <div className="flex gap-3">
                <button onClick={() => setParentGateOpen(false)} className="flex-1 bg-gray-800 text-gray-400 font-bold py-3 rounded-xl uppercase text-xs tracking-widest">{t.legalPage.back}</button>
                <button onClick={checkParentGate} className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl uppercase text-xs tracking-widest">OK</button>
              </div>
           </div>
        </div>
      )}

      <div className="relative w-full min-h-full flex flex-col p-4 md:p-6 z-10 pointer-events-none">
          
          {gameStatus !== GameStatus.IDLE && gameStatus !== GameStatus.LOADING && gameStatus !== GameStatus.PROFILE_SELECT && gameStatus !== GameStatus.APPROACH && gameStatus !== GameStatus.LEGAL && gameStatus !== GameStatus.PARENT_DASHBOARD && (
            <div className="flex justify-between items-start text-white w-full animate-fade-in pointer-events-auto mb-auto">
                <div className="w-1/3 md:w-1/4 pointer-events-none">
                    <div className="flex items-center gap-2 mb-1">
                      <User size={12} className="text-indigo-400" />
                      <span className="text-[10px] md:text-xs font-bold tracking-wider uppercase text-indigo-300 truncate max-w-[80px] md:max-w-none">{activeProfile?.name || t.profiles.guest}</span>
                    </div>
                    <div className="h-4 md:h-6 bg-gray-900 rounded-full overflow-hidden border border-gray-700 shadow-inner">
                        <div className={`h-full transition-all duration-700 ease-in-out ${healthColor}`} style={{ width: `${health}%` }} />
                    </div>
                </div>

                {gameStatus === GameStatus.PLAYING && (
                    <div className="fixed left-1/2 -translate-x-1/2 top-12 md:top-8 pointer-events-none text-center">
                        <div className={`bg-black/60 backdrop-blur-md px-6 md:px-12 py-3 md:py-4 rounded-xl md:rounded-2xl border-2 border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all duration-300 ${animateQuestion ? 'scale-110 border-indigo-300 shadow-indigo-400' : 'scale-100'}`}>
                            <h1 className="text-3xl md:text-6xl font-black text-white tracking-widest min-w-[120px] md:min-w-[200px]">{currentQuestion}</h1>
                        </div>
                    </div>
                )}

                <div className="text-right w-1/3 md:w-1/4 flex flex-col items-end gap-2">
                    <div className={`transition-all duration-300 transform ${animateScore ? 'scale-125 text-yellow-300' : 'scale-100 text-yellow-400'}`}>
                        <h2 className="text-xl md:text-4xl font-bold pointer-events-none drop-shadow-lg">{score} {t.gameUI.score}</h2>
                    </div>
                    <button onClick={() => setIsMuted(!isMuted)} className="p-1.5 md:p-2 bg-gray-800/50 hover:bg-gray-700 rounded-full text-white transition-colors border border-gray-600 pointer-events-auto">
                        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                </div>
            </div>
          )}

          <div className="flex-grow flex items-center justify-center py-8 pointer-events-auto">
              {gameStatus === GameStatus.LOADING && (
                  <div className="text-center flex flex-col items-center">
                      <GhostLoader />
                      <p className="text-indigo-300 mt-8 animate-pulse font-medium tracking-widest uppercase text-xs md:text-sm">{t.loadingModel}</p>
                  </div>
              )}

              {gameStatus === GameStatus.IDLE && (
                  <div className="bg-black/90 p-4 md:p-8 rounded-[2rem] text-center border-2 border-indigo-500/40 backdrop-blur-3xl w-full max-w-2xl animate-fade-in-up flex flex-col shadow-2xl my-auto relative overflow-visible">
                      {/* FREE BADGE STICKER */}
                      <div className="absolute -top-4 -right-4 md:-top-6 md:-right-6 bg-yellow-400 text-black font-black px-4 py-2 rounded-xl rotate-12 shadow-[0_10px_30px_rgba(250,204,21,0.4)] border-2 border-white animate-bounce pointer-events-none z-20 text-[10px] md:text-sm flex items-center gap-2">
                        <Gift size={16} />
                        {t.mainMenu.freeBadge}
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="w-full flex justify-end mb-2">
                             <button 
                                onClick={openParentGate}
                                className="flex items-center gap-1.5 text-indigo-400/50 hover:text-indigo-400 transition-colors text-[9px] font-black uppercase tracking-widest"
                             >
                                <Settings size={12} /> {t.parentSpace.button}
                             </button>
                        </div>
                        <BrainCircuit className="w-8 h-8 md:w-12 md:h-12 text-indigo-400 mb-2 md:mb-4" />
                        <h1 className="text-3xl md:text-5xl font-black text-white mb-0.5 tracking-tighter uppercase leading-none">JUST <span className="text-indigo-500">MATH</span></h1>
                        <p className="text-[10px] md:text-lg text-gray-400 mb-4 md:mb-6 font-light tracking-[0.2em]">{t.academyEdition}</p>
                        
                        {/* CONFIDENTIALITY BADGES - ADAPTIVE */}
                        <div className="grid grid-cols-3 gap-2 md:gap-3 mb-6 md:mb-8 w-full">
                            <div className="flex flex-col items-center gap-1 md:gap-2 bg-green-950/20 p-2 md:p-3 rounded-xl md:rounded-2xl border border-green-500/20 text-center cursor-help group transition-all" onClick={() => setGameStatus(GameStatus.LEGAL)}>
                                <Heart className="text-green-400 fill-green-400/20 w-4 h-4 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
                                <span className="text-[7px] md:text-[10px] text-green-300 font-bold uppercase leading-tight">{t.privacy.childFriendly}</span>
                            </div>
                            <div className="flex flex-col items-center gap-1 md:gap-2 bg-indigo-950/20 p-2 md:p-3 rounded-xl md:rounded-2xl border border-indigo-500/20 text-center cursor-help group transition-all" onClick={() => setGameStatus(GameStatus.LEGAL)}>
                                <ShieldCheck className="text-indigo-400 w-4 h-4 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
                                <span className="text-[7px] md:text-[10px] text-indigo-300 font-bold uppercase leading-tight">{t.privacy.noDataCollection}</span>
                            </div>
                            <div className="flex flex-col items-center gap-1 md:gap-2 bg-yellow-950/20 p-2 md:p-3 rounded-xl md:rounded-2xl border border-yellow-500/20 text-center cursor-help group transition-all" onClick={() => setGameStatus(GameStatus.LEGAL)}>
                                <HardDrive className="text-yellow-400 w-4 h-4 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
                                <span className="text-[7px] md:text-[10px] text-yellow-300 font-bold uppercase leading-tight">{t.privacy.localStorageOnly}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 md:gap-4 mb-6 md:mb-8 w-full max-w-sm">
                            <button onClick={() => setGameStatus(GameStatus.PROFILE_SELECT)} className="bg-indigo-600 hover:bg-indigo-500 text-white text-base md:text-xl font-black py-4 px-6 md:px-12 rounded-full transition-all hover:scale-105 shadow-[0_0_25px_rgba(79,70,229,0.3)] flex items-center justify-center gap-3 border-b-4 border-indigo-800 active:translate-y-1 active:border-b-0">
                                <Play fill="currentColor" size={18} /> {t.mainMenu.enterAcademy}
                            </button>
                            <button onClick={() => setGameStatus(GameStatus.APPROACH)} className="bg-gray-900 border border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-900/40 py-3 md:py-4 rounded-full transition-all flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest">
                                <Microscope size={16} /> {t.mainMenu.ourApproach}
                            </button>
                        </div>
                      </div>

                      {/* GUARANTEE BOX */}
                      <div className="border-t border-gray-700/40 pt-4 md:pt-6">
                          <div className="bg-indigo-900/10 p-3 md:p-4 rounded-xl border border-indigo-500/20 mb-4 md:mb-6 flex flex-col items-center gap-2 cursor-pointer hover:bg-indigo-900/20 transition-colors" onClick={() => setGameStatus(GameStatus.LEGAL)}>
                              <div className="flex items-center gap-2 text-indigo-400 font-black text-[9px] md:text-xs uppercase tracking-widest">
                                  <Lock size={12} /> {t.privacy.guarantee}
                              </div>
                              <p className="text-[9px] md:text-[11px] text-gray-300 leading-relaxed font-medium">
                                  {t.privacy.noTracking}
                              </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[8px] md:text-[9px] text-gray-500 text-left">
                              <div>
                                  <p className="font-bold text-gray-400 uppercase mb-1 tracking-wider">{t.legal.publisher}</p>
                                  <div className="space-y-0.5 opacity-80 leading-tight">
                                    <p><span className="text-gray-300 font-medium">{t.legal.company}</span> | {t.legal.siren}</p>
                                    <p className="truncate">{t.legal.address}</p>
                                  </div>
                              </div>
                              <div className="flex flex-col justify-end md:items-end md:text-right">
                                  <p className="font-bold text-gray-400 uppercase mb-1 tracking-wider">{t.legal.director}</p>
                                  <p className="text-gray-300 font-medium">{t.legal.directorName}</p>
                                  <div className="flex gap-2 justify-end mt-1">
                                    <button onClick={() => setGameStatus(GameStatus.LEGAL)} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1"><Scale size={10} /> CGU</button>
                                    <button onClick={() => setGameStatus(GameStatus.LEGAL)} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1"><Eye size={10} /> Privacy</button>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              )}

              {gameStatus === GameStatus.PROFILE_SELECT && (
                  <div className="bg-black/95 p-6 md:p-10 rounded-3xl border border-indigo-500/30 backdrop-blur-2xl max-w-3xl w-full shadow-2xl animate-fade-in mx-auto my-auto">
                      <h2 className="text-xl md:text-3xl text-white font-black mb-6 md:mb-8 text-center flex items-center justify-center gap-3 tracking-tight">
                        <UserPlus className="text-indigo-400" size={24} /> {t.profiles.title}
                      </h2>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                        {profiles.map(p => (
                          <div key={p.id} onClick={() => selectProfile(p)} className="group relative bg-gray-900/60 border border-gray-800 hover:border-indigo-400 hover:bg-indigo-950/40 p-3 md:p-4 rounded-xl md:rounded-2xl cursor-pointer transition-all">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 font-bold text-sm md:text-lg border border-indigo-500/30">
                                {p.name[0].toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-white font-bold tracking-wide truncate text-sm md:text-base">{p.name}</p>
                                {p.history.length > 0 && <p className="text-[8px] md:text-[10px] text-yellow-400 font-bold">Record: {Math.max(...p.history.map(s => s.score))} pts</p>}
                              </div>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); deleteProfile(p.id); }} className="absolute top-2 right-2 text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                          </div>
                        ))}

                        <div className="bg-gray-800/20 border border-dashed border-gray-700 p-3 md:p-4 rounded-xl md:rounded-2xl flex flex-col gap-2 md:gap-3">
                          <input type="text" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && createProfile()} placeholder={t.profiles.placeholder} className="bg-black/50 border border-gray-700 rounded-lg md:rounded-xl px-3 py-1.5 md:py-2 text-white text-xs md:text-sm focus:outline-none focus:border-indigo-500" maxLength={15} />
                          <button onClick={createProfile} className="bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/30 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[10px] md:text-xs font-bold transition-all uppercase tracking-widest">{t.profiles.create}</button>
                        </div>
                      </div>
                      
                      <button onClick={() => setGameStatus(GameStatus.IDLE)} className="mt-2 md:mt-4 text-gray-500 hover:text-white underline text-xs md:text-sm w-full text-center transition-colors">{t.levelSelect.back}</button>
                  </div>
              )}

              {gameStatus === GameStatus.LEVEL_SELECT && (
                  <div className="bg-black/95 p-6 md:p-10 rounded-3xl border border-indigo-500/30 backdrop-blur-2xl max-w-4xl w-full shadow-2xl animate-fade-in mx-auto my-auto">
                      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 md:mb-8">
                        <h2 className="text-xl md:text-3xl text-white font-black flex items-center gap-3 tracking-tight">
                            <GraduationCap className="text-indigo-400" size={28} /> {t.levelSelect.title}
                        </h2>
                        <div className="flex items-center gap-2 bg-indigo-900/30 px-4 py-1.5 md:py-2 rounded-full border border-indigo-500/30 text-indigo-300">
                          <User size={14} /> <span className="text-[10px] font-bold uppercase truncate max-w-[100px]">{activeProfile?.name}</span>
                        </div>
                      </div>
                      
                      {!isCameraReady ? (
                          <div className="flex flex-col items-center justify-center py-10"><GhostLoader /><p className="text-indigo-300 text-sm md:text-lg font-medium animate-pulse mt-8 md:mt-12">{t.levelSelect.uplink}</p></div>
                      ) : (
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4">
                            {Object.values(DifficultyLevel).map((level) => (
                                <button key={level} onClick={() => { setDifficulty(level); setScore(0); setHealth(100); setGameStatus(GameStatus.PLAYING); }} className="group relative overflow-hidden bg-gray-900/80 hover:bg-indigo-950/80 border border-gray-800 hover:border-indigo-400 p-3 md:p-5 rounded-xl md:rounded-2xl transition-all duration-300 flex flex-col items-center gap-2 md:gap-3 shadow-lg">
                                    <span className="text-2xl md:text-4xl font-black text-white group-hover:scale-110 transition-transform">{t.levelSelect.levels[level].label}</span>
                                    <span className="text-[8px] md:text-[11px] text-gray-400 text-center leading-tight min-h-[30px] md:min-h-[40px] font-medium">{t.levelSelect.levels[level].desc}</span>
                                    <div className="flex items-center gap-1 mt-1 text-[8px] md:text-[10px] text-indigo-300 bg-indigo-900/40 px-2 md:px-3 py-1 md:py-1.5 rounded-full border border-indigo-500/20"><Zap size={10} className="fill-indigo-400" /><span className="font-bold">{t.levelSelect.base}: {LEVEL_CONFIG[level].speed}x</span></div>
                                </button>
                            ))}
                        </div>
                      )}

                      <button onClick={() => setGameStatus(GameStatus.PROFILE_SELECT)} className="mt-6 md:mt-8 text-gray-500 hover:text-white underline text-xs md:text-sm w-full text-center transition-colors">{t.levelSelect.back}</button>
                  </div>
              )}

              {gameStatus === GameStatus.GAME_OVER && (
                  <div className="bg-red-950/90 p-6 md:p-8 rounded-3xl text-center border-2 border-red-500 backdrop-blur-xl max-w-5xl w-full shadow-[0_0_50px_rgba(239,68,68,0.3)] animate-fade-in flex flex-col md:flex-row gap-6 md:gap-10 mx-auto my-auto">
                      <div className="flex-1 flex flex-col justify-center">
                        <h2 className="text-3xl md:text-5xl font-black text-white mb-2 md:mb-4 uppercase tracking-tight">{t.gameOver.title}</h2>
                        <div className="flex flex-col items-center gap-1 mb-6 md:mb-8">
                            <p className="text-base md:text-xl text-red-200 uppercase tracking-widest opacity-80">{t.gameOver.finalScore}</p>
                            <p className="text-6xl md:text-8xl font-black text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]">{score}</p>
                        </div>
                        
                        {/* GRAPHIQUE DE PROGRESSION */}
                        <div className="mb-8 p-4 bg-black/40 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-2 mb-4 text-indigo-400">
                                <TrendingUp size={16} />
                                <h3 className="font-black text-[10px] md:text-xs uppercase tracking-[0.2em]">{t.gameOver.progress} ({t.levelSelect.levels[difficulty].label})</h3>
                            </div>
                            <div className="w-full flex justify-center">
                                <ScoreChart 
                                    history={activeProfile?.history || []} 
                                    currentLevel={difficulty} 
                                    width={window.innerWidth > 768 ? 400 : 280}
                                    height={120}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-2 md:gap-4">
                            <button onClick={() => { setScore(0); setHealth(100); setGameStatus(GameStatus.PLAYING); }} className="bg-white text-red-900 font-black py-3 md:py-4 rounded-full hover:bg-gray-200 transition-all hover:scale-105 flex items-center justify-center gap-2 w-full shadow-xl"><RotateCcw size={18} /> {t.gameOver.tryAgain}</button>
                            <button onClick={() => setGameStatus(GameStatus.LEVEL_SELECT)} className="bg-black/50 border border-red-400/30 text-red-200 font-bold py-3 md:py-4 rounded-full hover:bg-red-900/40 transition-all flex items-center justify-center gap-2 w-full"><Home size={18} /> {t.gameOver.mainMenu}</button>
                        </div>
                      </div>

                      <div className="w-full md:w-72 bg-black/40 rounded-2xl p-4 md:p-6 border border-white/5">
                        <div className="flex items-center gap-2 mb-3 md:mb-4 text-yellow-400">
                          <Award size={16} />
                          <h3 className="font-black text-xs uppercase tracking-widest">{t.gameOver.history}</h3>
                        </div>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                          {getBestScores().map(b => (
                            <div key={b.level} className="flex justify-between items-center bg-white/5 px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg border border-white/5 transition-transform hover:scale-[1.02]">
                              <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase">{t.levelSelect.levels[b.level].label}</span>
                              <span className="text-xs font-black text-indigo-300">{b.max} pts</span>
                            </div>
                          ))}
                        </div>
                      </div>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

export default App;
