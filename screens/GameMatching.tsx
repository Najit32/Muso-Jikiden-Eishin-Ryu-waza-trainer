
import React, { useState, useEffect, useCallback } from 'react';
import { Profile, Language, Waza, Difficulty, WazaSet } from '../types';
import { WAZA_LIST, WAZA_SETS, UI_STRINGS } from '../constants';

interface GameMatchingProps {
  profile: Profile;
  language: Language;
  onComplete: (profile: Profile) => void;
  onExit: () => void;
}

const GameMatching: React.FC<GameMatchingProps> = ({ profile, language, onComplete, onExit }) => {
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [pairs, setPairs] = useState<{ id: string; jp: string; local: string }[]>([]);
  const [shuffledJP, setShuffledJP] = useState<string[]>([]);
  const [shuffledLocal, setShuffledLocal] = useState<string[]>([]);
  const [selectedJP, setSelectedJP] = useState<string | null>(null);
  const [selectedLocal, setSelectedLocal] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [errorIds, setErrorIds] = useState<Set<string>>(new Set());
  const [round, setRound] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const totalRounds = 3;

  const t = UI_STRINGS[language];

  const generatePairs = useCallback(() => {
    if (!difficulty || !selectedSetId) return;

    let pairCount = 6;
    if (difficulty === Difficulty.EASY) pairCount = 4;
    if (difficulty === Difficulty.HARD) pairCount = 8;

    const sourceList = selectedSetId === 'mixed' 
      ? WAZA_LIST 
      : WAZA_LIST.filter(w => w.set_ids.includes(selectedSetId));
    
    // Safety check if set has fewer waza than pairCount
    const actualPairCount = Math.min(pairCount, sourceList.length);

    const selected = sourceList.sort(() => 0.5 - Math.random()).slice(0, actualPairCount);
    const wazaPairs = selected.map(w => ({
      id: w.id,
      jp: w.name_jp,
      local: w[`name_${language}` as keyof Waza] as string
    }));
    
    setPairs(wazaPairs);
    setShuffledJP(wazaPairs.map(p => p.jp).sort(() => 0.5 - Math.random()));
    setShuffledLocal(wazaPairs.map(p => p.local).sort(() => 0.5 - Math.random()));
    setMatchedIds(new Set());
    setSelectedJP(null);
    setSelectedLocal(null);
    setErrorIds(new Set());

    if (difficulty === Difficulty.HARD) {
      setTimeLeft(30);
    } else {
      setTimeLeft(null);
    }
  }, [language, difficulty, selectedSetId]);

  // Start generation when setup is done
  useEffect(() => {
    if (difficulty && selectedSetId) {
      generatePairs();
    }
  }, [difficulty, selectedSetId, generatePairs]);

  // Hard Mode Timer
  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0 && matchedIds.size < pairs.length && !isGameOver) {
      const timer = setInterval(() => setTimeLeft(prev => (prev as number) - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && !isGameOver) {
      setIsGameOver(true);
    }
  }, [timeLeft, matchedIds.size, pairs.length, isGameOver]);

  useEffect(() => {
    if (selectedJP && selectedLocal) {
      const match = pairs.find(p => p.jp === selectedJP && p.local === selectedLocal);
      if (match) {
        setMatchedIds(prev => new Set(prev).add(match.id));
        setSelectedJP(null);
        setSelectedLocal(null);
        
        const updatedProfile = { ...profile };
        let xpGain = 2;
        if (difficulty === Difficulty.HARD) xpGain = 4;
        updatedProfile.totalXP += xpGain;
        onComplete(updatedProfile);
      } else {
        const idJP = pairs.find(p => p.jp === selectedJP)?.id;
        const idLocal = pairs.find(p => p.local === selectedLocal)?.id;
        if (idJP) setErrorIds(prev => new Set(prev).add(idJP));
        if (idLocal) setErrorIds(prev => new Set(prev).add(idLocal));

        const updatedProfile = { ...profile };
        if (difficulty === Difficulty.HARD) {
          updatedProfile.totalXP = Math.max(0, updatedProfile.totalXP - 1);
          onComplete(updatedProfile);
        }

        setTimeout(() => {
          setSelectedJP(null);
          setSelectedLocal(null);
          setErrorIds(new Set());
        }, 800);
      }
    }
  }, [selectedJP, selectedLocal, pairs, onComplete, profile, difficulty]);

  useEffect(() => {
    if (pairs.length > 0 && matchedIds.size === pairs.length) {
      if (round + 1 >= totalRounds) {
        setTimeout(() => setIsGameOver(true), 1000);
      } else {
        setTimeout(() => {
          setRound(r => r + 1);
          generatePairs();
        }, 1000);
      }
    }
  }, [matchedIds, round, generatePairs, pairs.length]);

  if (!selectedSetId) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-primary p-6 text-white flex items-center">
          <button onClick={onExit} className="mr-4 text-xl">←</button>
          <h1 className="text-2xl font-title">{t.game_matching}</h1>
        </div>
        <div className="flex-1 p-6 space-y-3 overflow-y-auto">
          <button
            onClick={() => setSelectedSetId('mixed')}
            className="w-full p-6 text-left border-2 border-stone-100 rounded-2xl hover:border-primary hover:bg-stone-50 transition-all flex justify-between items-center group"
          >
            <div>
              <div className="text-xl font-bold text-stone-800">{t.mixed}</div>
              <div className="text-xs text-stone-400 font-medium uppercase tracking-widest mt-1">Mixed Sets</div>
            </div>
            <div className="text-xl">🔀</div>
          </button>
          {WAZA_SETS.map((set) => (
            <button
              key={set.id}
              onClick={() => setSelectedSetId(set.id)}
              className="w-full p-6 text-left border-2 border-stone-100 rounded-2xl hover:border-primary hover:bg-stone-50 transition-all flex justify-between items-center group"
            >
              <div>
                <div className="text-lg font-bold text-stone-800">{set[`name_${language}` as keyof WazaSet] as string}</div>
                <div className="text-xs text-stone-400 font-medium uppercase tracking-widest mt-1">{set.name_jp}</div>
              </div>
              <div className="text-xl">🥋</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (!difficulty) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-primary p-6 text-white flex items-center">
          <button onClick={() => setSelectedSetId(null)} className="mr-4 text-xl">←</button>
          <h1 className="text-2xl font-title">{t.difficulty}</h1>
        </div>
        <div className="p-8 flex flex-col items-center justify-center flex-1 space-y-6">
          {[Difficulty.EASY, Difficulty.NORMAL, Difficulty.HARD].map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className="w-full p-6 text-center border-2 border-stone-100 rounded-2xl hover:border-primary hover:bg-stone-50 transition-all group"
            >
              <div className="text-xl font-bold text-stone-800 group-hover:text-primary transition-colors">
                {t[d.toLowerCase() as keyof typeof t] || d}
              </div>
              <p className="text-xs text-stone-400 mt-1 uppercase tracking-widest">
                {d === Difficulty.EASY ? '4 Pairs' : d === Difficulty.HARD ? '8 Pairs + Timer' : '6 Pairs'}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (isGameOver) {
    return (
      <div className="flex flex-col h-full p-8 items-center justify-center text-center bg-white animate-in fade-in duration-500">
        <div className="mb-8">
          <h2 className="text-5xl font-title text-primary mb-4">{t.finish}</h2>
          <p className="text-stone-500 uppercase tracking-widest text-sm font-bold">Session Complete</p>
        </div>
        <div className="w-full max-w-xs p-6 bg-stone-50 rounded-3xl mb-12 border border-stone-100">
          <div className="text-xs text-stone-400 font-bold uppercase mb-1">Your Score</div>
          <div className="text-4xl font-black text-stone-800">{profile.totalXP} {t.xp}</div>
        </div>
        <button
          onClick={onExit}
          className="w-full bg-stone-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
        >
          {t.finish}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-6">
      <div className="flex justify-between items-center mb-8">
        <button onClick={onExit} className="text-2xl">✕</button>
        <div className="flex-1 mx-4 h-2 bg-stone-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300" 
            style={{ width: `${(round / totalRounds) * 100}%` }}
          ></div>
        </div>
        <div className="flex flex-col items-end">
          <div className="font-bold text-primary">{profile.totalXP} {t.xp}</div>
          {timeLeft !== null && (
            <div className={`text-xs font-black ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-stone-400'}`}>
              {timeLeft}s
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-4 items-center">
        {/* Japanese Column */}
        <div className="space-y-3">
          {shuffledJP.map((jp) => {
            const p = pairs.find(x => x.jp === jp)!;
            const isMatched = matchedIds.has(p.id);
            const isSelected = selectedJP === jp;
            const hasError = errorIds.has(p.id);

            return (
              <button
                key={jp}
                onClick={() => !isMatched && setSelectedJP(jp)}
                className={`w-full p-4 rounded-xl border-2 transition-all text-sm font-bold shadow-sm h-16
                  ${isMatched ? 'bg-stone-100 border-stone-100 text-stone-300 pointer-events-none' : 
                    isSelected ? 'border-primary bg-primary/10' : 
                    hasError ? 'border-red-500 bg-red-50 animate-shake' : 'border-stone-100 bg-white hover:border-primary/50'}`}
              >
                {jp}
              </button>
            );
          })}
        </div>

        {/* Local Column */}
        <div className="space-y-3">
          {shuffledLocal.map((local) => {
            const p = pairs.find(x => x.local === local)!;
            const isMatched = matchedIds.has(p.id);
            const isSelected = selectedLocal === local;
            const hasError = errorIds.has(p.id);

            return (
              <button
                key={local}
                onClick={() => !isMatched && setSelectedLocal(local)}
                className={`w-full p-4 rounded-xl border-2 transition-all text-xs font-semibold shadow-sm h-16
                  ${isMatched ? 'bg-stone-100 border-stone-100 text-stone-300 pointer-events-none' : 
                    isSelected ? 'border-primary bg-primary/10' : 
                    hasError ? 'border-red-500 bg-red-50 animate-shake' : 'border-stone-100 bg-white hover:border-primary/50'}`}
              >
                {local}
              </button>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
      `}</style>
    </div>
  );
};

export default GameMatching;
