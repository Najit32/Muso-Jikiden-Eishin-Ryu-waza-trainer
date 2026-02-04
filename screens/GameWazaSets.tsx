
import React, { useState, useEffect, useCallback } from 'react';
import { Profile, Language, Waza, WazaSet, Difficulty } from '../types';
import { WAZA_LIST, WAZA_SETS, UI_STRINGS } from '../constants';
import { getWazaHint } from '../services/geminiService';

interface GameWazaSetsProps {
  profile: Profile;
  language: Language;
  onComplete: (profile: Profile) => void;
  onExit: () => void;
}

const GameWazaSets: React.FC<GameWazaSetsProps> = ({ profile, language, onComplete, onExit }) => {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [currentWaza, setCurrentWaza] = useState<Waza | null>(null);
  const [options, setOptions] = useState<WazaSet[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [hint, setHint] = useState<string>('');
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [round, setRound] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const totalRounds = 10;

  const t = UI_STRINGS[language];

  // Helper to get all valid set IDs for a specific waza name
  const getAllValidSetsForWaza = (wazaName: string) => {
    const matchingWazas = WAZA_LIST.filter(w => w.name_jp === wazaName);
    return Array.from(new Set(matchingWazas.flatMap(w => w.set_ids)));
  };

  const generateRound = useCallback((diff: Difficulty) => {
    const randomWaza = WAZA_LIST[Math.floor(Math.random() * WAZA_LIST.length)];
    const validSetIds = getAllValidSetsForWaza(randomWaza.name_jp);
    
    // Pick one valid set to definitely include in options
    const anchorSetId = validSetIds[Math.floor(Math.random() * validSetIds.length)];
    const correctSet = WAZA_SETS.find(s => s.id === anchorSetId)!;
    
    let optionCount = 4;
    if (diff === Difficulty.EASY) optionCount = 3;
    if (diff === Difficulty.HARD) optionCount = 6;

    // Pick random other sets that ARE NOT valid for this waza name
    const otherSets = WAZA_SETS.filter(s => !validSetIds.includes(s.id))
      .sort(() => 0.5 - Math.random())
      .slice(0, optionCount - 1);
    
    const allOptions = [correctSet, ...otherSets].sort(() => 0.5 - Math.random());
    
    setCurrentWaza(randomWaza);
    setOptions(allOptions);
    setSelectedId(null);
    setIsCorrect(null);
    setHint('');
    
    if (diff === Difficulty.HARD) setTimeLeft(15);
  }, []);

  // Timer for Hard mode
  useEffect(() => {
    if (difficulty === Difficulty.HARD && timeLeft !== null && timeLeft > 0 && selectedId === null) {
      const timer = setInterval(() => setTimeLeft(prev => (prev as number) - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && selectedId === null) {
      handleSelect('timeout_dummy');
    }
  }, [timeLeft, difficulty, selectedId]);

  const handleSelect = async (setId: string) => {
    if (selectedId !== null) return;
    
    const validSetIds = getAllValidSetsForWaza(currentWaza!.name_jp);
    const correct = validSetIds.includes(setId);
    
    setSelectedId(setId);
    setIsCorrect(correct);

    if (!correct && setId !== 'timeout_dummy') {
      setIsLoadingHint(true);
      const aiHint = await getWazaHint(currentWaza!.name_jp, language);
      setHint(aiHint);
      setIsLoadingHint(false);
    }

    const updatedProfile = { ...profile };
    if (correct) {
      updatedProfile.currentStreak += 1;
      let xpGain = 10;
      if (difficulty === Difficulty.HARD) xpGain = 20;
      if (difficulty === Difficulty.EASY) xpGain = 5;
      
      updatedProfile.totalXP += xpGain + (updatedProfile.currentStreak > 5 ? 5 : 0);
      if (updatedProfile.currentStreak > updatedProfile.maxStreak) {
        updatedProfile.maxStreak = updatedProfile.currentStreak;
      }
    } else {
      updatedProfile.currentStreak = 0;
      updatedProfile.totalXP = Math.max(0, updatedProfile.totalXP - 5);
    }
    
    onComplete(updatedProfile);
  };

  const nextRound = () => {
    if (round + 1 >= totalRounds) {
      onExit();
    } else {
      setRound(prev => prev + 1);
      generateRound(difficulty!);
    }
  };

  if (!difficulty) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-primary p-6 text-white flex items-center">
          <button onClick={onExit} className="mr-4 text-xl">←</button>
          <h1 className="text-2xl font-title">{t.game_sets}</h1>
        </div>
        <div className="p-8 flex flex-col items-center justify-center flex-1 space-y-6">
          <h2 className="text-xl font-bold text-stone-800 mb-4">{t.difficulty}</h2>
          {[Difficulty.EASY, Difficulty.NORMAL, Difficulty.HARD].map((d) => (
            <button
              key={d}
              onClick={() => {
                setDifficulty(d);
                generateRound(d);
              }}
              className="w-full p-6 text-center border-2 border-stone-100 rounded-2xl hover:border-primary hover:bg-stone-50 transition-all group"
            >
              <div className="text-xl font-bold text-stone-800 group-hover:text-primary transition-colors">
                {t[d.toLowerCase() as keyof typeof t] || d}
              </div>
              <p className="text-xs text-stone-400 mt-1 uppercase tracking-widest">
                {d === Difficulty.EASY ? '3 Options' : d === Difficulty.HARD ? '6 Options + Timer' : '4 Options'}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (!currentWaza) return null;

  const validSetIdsForDisplay = getAllValidSetsForWaza(currentWaza.name_jp);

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
          {difficulty === Difficulty.HARD && timeLeft !== null && (
            <div className={`text-xs font-black ${timeLeft < 5 ? 'text-red-500' : 'text-stone-400'}`}>
              {timeLeft}s
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <h2 className="text-xs uppercase font-bold text-stone-400 mb-2 tracking-widest">Identify the Set</h2>
        <div className="mb-12">
          <h1 className="text-5xl font-title text-primary mb-4">{currentWaza.name_jp}</h1>
          <p className="text-stone-400 italic">MJER Waza</p>
        </div>

        <div className={`w-full grid ${difficulty === Difficulty.HARD ? 'grid-cols-2' : 'grid-cols-1'} gap-3`}>
          {options.map((opt) => {
            const isSelected = selectedId === opt.id;
            const isOneOfCorrectOptions = validSetIdsForDisplay.includes(opt.id);
            
            let btnClass = "w-full p-5 rounded-2xl border-2 transition-all text-sm font-semibold ";
            if (selectedId === null) {
              btnClass += "border-stone-100 hover:border-primary active:scale-95";
            } else if (isSelected && isOneOfCorrectOptions) {
              btnClass += "border-green-500 bg-green-50 text-green-700";
            } else if (isSelected && !isOneOfCorrectOptions) {
              btnClass += "border-red-500 bg-red-50 text-red-700";
            } else if (isOneOfCorrectOptions && isCorrect === false) {
              btnClass += "border-green-500 text-green-600";
            } else {
              btnClass += "border-stone-100 opacity-50";
            }

            return (
              <button
                key={opt.id}
                onClick={() => handleSelect(opt.id)}
                disabled={selectedId !== null}
                className={btnClass}
              >
                {opt[`name_${language}` as keyof WazaSet] as string}
              </button>
            );
          })}
        </div>
      </div>

      {selectedId !== null && (
        <div className={`mt-8 p-6 rounded-2xl animate-bounce-short ${isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <p className="font-bold text-center">
            {selectedId === 'timeout_dummy' ? 'Time Out!' : isCorrect ? t.correct : t.wrong} 
            {isCorrect ? ` +${difficulty === Difficulty.HARD ? 20 : difficulty === Difficulty.EASY ? 5 : 10} XP` : " -5 XP"}
          </p>
          {hint && (
            <div className="mt-2 text-sm italic text-center opacity-80 border-t border-red-200 pt-2">
              <span className="font-bold uppercase text-[10px] block mb-1">Sensei's Tip:</span>
              {hint}
            </div>
          )}
          {isLoadingHint && (
            <div className="mt-2 text-[10px] text-center italic animate-pulse">Asking Sensei...</div>
          )}
          <button
            onClick={nextRound}
            className="w-full mt-4 bg-white/50 py-3 rounded-xl font-bold border border-current hover:bg-white transition-all"
          >
            {round + 1 >= totalRounds ? t.finish : t.next}
          </button>
        </div>
      )}
    </div>
  );
};

export default GameWazaSets;
