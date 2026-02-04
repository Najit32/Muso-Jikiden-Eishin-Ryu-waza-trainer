
import React, { useState, useEffect, useCallback } from 'react';
import { Profile, Language, Waza, WazaSet, Difficulty } from '../types';
import { WAZA_LIST, WAZA_SETS, UI_STRINGS } from '../constants';

interface GameClassifyProps {
  profile: Profile;
  language: Language;
  onComplete: (profile: Profile) => void;
  onExit: () => void;
}

const GameClassify: React.FC<GameClassifyProps> = ({ profile, language, onComplete, onExit }) => {
  const [targetSet, setTargetSet] = useState<WazaSet | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.NORMAL);
  const [candidates, setCandidates] = useState<Waza[]>([]);
  const [placedWaza, setPlacedWaza] = useState<(Waza | null)[]>([]);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [results, setResults] = useState<(boolean | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [message, setMessage] = useState('');

  const t = UI_STRINGS[language];

  const startRound = useCallback((set: WazaSet, diff: Difficulty) => {
    const correctWaza = WAZA_LIST.filter(w => w.set_ids.includes(set.id))
      .sort((a, b) => (a.order_in_set[set.id] || 0) - (b.order_in_set[set.id] || 0));
    
    let pool: Waza[] = [];
    let initialPlaced: (Waza | null)[] = new Array(correctWaza.length).fill(null);

    if (diff === Difficulty.EASY) {
      // Give 30% of hints
      const hintCount = Math.floor(correctWaza.length * 0.3);
      const hintIndices = Array.from({ length: correctWaza.length }, (_, i) => i)
        .sort(() => 0.5 - Math.random())
        .slice(0, hintCount);
      
      hintIndices.forEach(idx => {
        initialPlaced[idx] = correctWaza[idx];
      });

      const remaining = correctWaza.filter(w => !initialPlaced.includes(w));
      pool = [...remaining].sort(() => 0.5 - Math.random());
      setTimeLeft(null);
    } else if (diff === Difficulty.NORMAL) {
      pool = [...correctWaza].sort(() => 0.5 - Math.random());
      setTimeLeft(null);
    } else {
      // Hard: Distractors + Timer
      const distractors = WAZA_LIST.filter(w => !w.set_ids.includes(set.id))
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);
      pool = [...correctWaza, ...distractors].sort(() => 0.5 - Math.random());
      setTimeLeft(90);
    }

    setTargetSet(set);
    setCandidates(pool);
    setPlacedWaza(initialPlaced);
    setResults(new Array(correctWaza.length).fill(null));
    setIsGameOver(false);
    setMessage('');
    setActiveSlot(null);
  }, []);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0 && !isGameOver) {
      const timer = setInterval(() => setTimeLeft(prev => (prev as number) - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      setIsGameOver(true);
      setMessage('Time Out!');
    }
  }, [timeLeft, isGameOver]);

  const handleSlotClick = (idx: number) => {
    if (isGameOver) return;
    // Don't allow clicking fixed hints in Easy mode
    const correctWazaInSet = WAZA_LIST.filter(w => w.set_ids.includes(targetSet!.id))
      .sort((a, b) => a.order_in_set[targetSet!.id] - b.order_in_set[targetSet!.id]);
    
    // Check if it's already a correct fixed hint (simplified)
    if (difficulty === Difficulty.EASY && placedWaza[idx]?.id === correctWazaInSet[idx].id) {
       // but we allow changing if the user manually placed it. 
       // For simplicity, let's just toggle active.
    }
    
    setActiveSlot(idx === activeSlot ? null : idx);
  };

  const handleCandidateClick = (waza: Waza) => {
    if (activeSlot === null || isGameOver) return;

    const newPlaced = [...placedWaza];
    const oldWaza = newPlaced[activeSlot];

    newPlaced[activeSlot] = waza;
    setPlacedWaza(newPlaced);

    // Swap waza back to pool if slot was occupied
    setCandidates(prev => {
      let next = prev.filter(c => c.id !== waza.id);
      if (oldWaza) next.push(oldWaza);
      return next.sort(() => 0.5 - Math.random());
    });

    setActiveSlot(null);
  };

  const checkSequence = () => {
    if (!targetSet) return;
    const correctWazaList = WAZA_LIST.filter(w => w.set_ids.includes(targetSet.id))
      .sort((a, b) => a.order_in_set[targetSet.id] - b.order_in_set[targetSet.id]);

    const newResults = placedWaza.map((w, idx) => {
      if (!w) return false;
      return w.id === correctWazaList[idx].id;
    });

    setResults(newResults);
    const correctCount = newResults.filter(r => r === true).length;
    const allCorrect = correctCount === correctWazaList.length;

    const updated = { ...profile };
    if (allCorrect) {
      updated.totalXP += 100;
      updated.currentStreak += 1;
      setIsGameOver(true);
      setMessage('Mastered!');
    } else {
      updated.totalXP += correctCount * 2;
      setMessage(`${correctCount}/${correctWazaList.length} Correct`);
      setTimeout(() => setMessage(''), 2000);
    }
    onComplete(updated);
  };

  if (!targetSet) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-primary p-6 text-white flex items-center">
          <button onClick={onExit} className="mr-4 text-xl">←</button>
          <h1 className="text-2xl font-title">{t.game_classify}</h1>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex gap-2 justify-center bg-stone-100 p-2 rounded-xl">
            {[Difficulty.EASY, Difficulty.NORMAL, Difficulty.HARD].map(d => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all ${difficulty === d ? 'bg-primary text-white shadow-md' : 'text-stone-500'}`}
              >
                {t[d.toLowerCase() as keyof typeof t]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[60vh]">
            {WAZA_SETS.map(set => (
              <button
                key={set.id}
                onClick={() => startRound(set, difficulty)}
                className="w-full p-6 text-left border-2 border-stone-100 rounded-2xl hover:border-primary transition-all flex justify-between items-center group"
              >
                <div>
                  <div className="text-lg font-bold text-stone-800 group-hover:text-primary transition-colors">{set[`name_${language}` as keyof WazaSet] as string}</div>
                  <div className="text-[10px] uppercase font-bold text-stone-400 tracking-widest">{set.name_jp}</div>
                </div>
                <div className="text-xl">🥋</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-stone-50 overflow-hidden">
      <div className="bg-[#1A1A1A] p-6 text-white flex justify-between items-center shadow-2xl shrink-0">
        <button onClick={() => setTargetSet(null)} className="text-xl">←</button>
        <div className="text-center">
          <h1 className="text-xl font-title text-primary">{targetSet[`name_${language}` as keyof WazaSet] as string}</h1>
          <p className="text-[10px] text-stone-500 uppercase tracking-[0.2em] font-bold">{targetSet.name_jp}</p>
        </div>
        <div className="font-mono text-primary font-bold w-12 text-right">
          {timeLeft !== null ? `${timeLeft}s` : '∞'}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Sequence Slots */}
        <div className="w-1/2 p-4 space-y-2 overflow-y-auto border-r border-stone-200">
          <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-4">Sequence</h3>
          {placedWaza.map((w, idx) => {
            const result = results[idx];
            let borderClass = "border-stone-200";
            if (activeSlot === idx) borderClass = "border-primary bg-primary/5 ring-1 ring-primary";
            else if (result === true) borderClass = "border-green-500 bg-green-50";
            else if (result === false) borderClass = "border-red-500 bg-red-50";

            return (
              <button
                key={idx}
                onClick={() => handleSlotClick(idx)}
                className={`w-full min-h-[4rem] rounded-xl border-2 flex items-center px-3 transition-all text-left ${borderClass} ${w ? '' : 'border-dashed'}`}
              >
                <span className="text-xs font-bold mr-3 opacity-30 w-4">{idx + 1}</span>
                {w ? (
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-xs font-bold truncate">{w.name_jp}</span>
                    <span className="text-[9px] opacity-70 italic truncate">{w[`name_${language}` as keyof Waza] as string}</span>
                  </div>
                ) : (
                  <span className="text-[10px] text-stone-300 uppercase tracking-tighter">Empty Slot</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Pool */}
        <div className="w-1/2 p-4 overflow-y-auto bg-stone-100/50">
          <h3 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-4">Candidates</h3>
          <div className="space-y-2">
            {candidates.map(waza => (
              <button
                key={waza.id}
                onClick={() => handleCandidateClick(waza)}
                className="w-full p-4 bg-white rounded-xl border-2 border-white shadow-sm hover:border-primary transition-all text-left group"
              >
                <div className="font-bold text-sm text-stone-800 group-hover:text-primary transition-colors">{waza.name_jp}</div>
                <div className="text-[10px] text-stone-400 italic">{waza[`name_${language}` as keyof Waza] as string}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {message && (
        <div className="absolute inset-x-0 bottom-24 flex justify-center pointer-events-none z-50">
          <div className={`px-8 py-3 rounded-full font-bold text-white shadow-2xl animate-bounce-short ${message === 'Mastered!' ? 'bg-green-500' : 'bg-red-500'}`}>
            {message}
          </div>
        </div>
      )}

      <div className="p-6 bg-white border-t border-stone-200 shadow-up shrink-0 flex gap-3">
        {!isGameOver ? (
          <button
            onClick={checkSequence}
            className="flex-1 bg-stone-900 text-white py-4 rounded-xl font-bold uppercase tracking-widest shadow-lg active:scale-95 transition-all"
          >
            {t.check_order}
          </button>
        ) : (
          <button
            onClick={() => setTargetSet(null)}
            className="flex-1 bg-primary text-white py-4 rounded-xl font-bold uppercase tracking-widest shadow-lg"
          >
            {t.finish}
          </button>
        )}
      </div>
    </div>
  );
};

export default GameClassify;
