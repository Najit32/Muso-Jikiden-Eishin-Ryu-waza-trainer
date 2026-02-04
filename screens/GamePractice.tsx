
import React, { useState, useEffect, useCallback } from 'react';
import { Profile, Language, Waza } from '../types';
import { WAZA_LIST, UI_STRINGS } from '../constants';

interface GamePracticeProps {
  profile: Profile;
  language: Language;
  targetSetId: string;
  onComplete: (profile: Profile) => void;
  onExit: () => void;
}

const GamePractice: React.FC<GamePracticeProps> = ({ profile, language, targetSetId, onComplete, onExit }) => {
  const [wazas, setWazas] = useState<Waza[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(30); // 30 seconds for the session
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const t = UI_STRINGS[language];

  // Fix: Renamed local constant from 'setWazas' to 'filteredWazas' to prevent shadowing the state setter function
  useEffect(() => {
    const filteredWazas = WAZA_LIST.filter(w => w.set_ids.includes(targetSetId)).sort(() => 0.5 - Math.random());
    setWazas(filteredWazas);
    generateQuestion(filteredWazas, 0);
  }, [targetSetId]);

  useEffect(() => {
    if (gameOver) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameOver]);

  const generateQuestion = (list: Waza[], index: number) => {
    if (index >= list.length) {
      setGameOver(true);
      return;
    }
    const current = list[index];
    const correctAnswer = current[`name_${language}` as keyof Waza] as string;
    
    // Pick distractors from all wazas
    const distractors = WAZA_LIST
      .filter(w => w.id !== current.id)
      .map(w => w[`name_${language}` as keyof Waza] as string)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
      
    setOptions([correctAnswer, ...distractors].sort(() => 0.5 - Math.random()));
    setSelected(null);
  };

  const handleAnswer = (answer: string) => {
    if (selected || gameOver) return;
    setSelected(answer);
    
    const current = wazas[currentIndex];
    const isCorrect = answer === (current[`name_${language}` as keyof Waza] as string);
    
    if (isCorrect) {
      setScore(s => s + 1);
      const updatedProfile = { ...profile };
      updatedProfile.totalXP += 5;
      onComplete(updatedProfile);
      
      setTimeout(() => {
        const next = currentIndex + 1;
        setCurrentIndex(next);
        generateQuestion(wazas, next);
      }, 500);
    } else {
      setTimeout(() => setSelected(null), 500);
    }
  };

  return (
    <div className="flex flex-col h-full p-6 bg-[#121212] text-white">
      <div className="flex justify-between items-center mb-8">
        <button onClick={onExit} className="text-2xl">✕</button>
        <div className="text-center">
          <div className="text-[10px] uppercase font-bold text-stone-500 tracking-widest">{t.time_left}</div>
          <div className={`text-2xl font-black ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-primary'}`}>
            {timeLeft}s
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase font-bold text-stone-500 tracking-widest">Score</div>
          <div className="text-2xl font-black text-white">{score}</div>
        </div>
      </div>

      {!gameOver ? (
        <div className="flex-1 flex flex-col justify-center">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-title text-primary mb-2">{wazas[currentIndex]?.name_jp}</h2>
            <p className="text-stone-500 text-xs italic">Waza {currentIndex + 1} / {wazas.length}</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {options.map((opt, i) => {
              const currentWaza = wazas[currentIndex];
              const isCorrect = opt === (currentWaza[`name_${language}` as keyof Waza] as string);
              const isSelected = selected === opt;
              
              let btnClass = "w-full p-5 rounded-2xl border-2 transition-all font-bold text-center ";
              if (!selected) {
                btnClass += "border-stone-800 bg-stone-900 hover:border-primary active:scale-95";
              } else if (isCorrect) {
                btnClass += "border-green-500 bg-green-500/20 text-green-400";
              } else if (isSelected && !isCorrect) {
                btnClass += "border-red-500 bg-red-500/20 text-red-400";
              } else {
                btnClass += "border-stone-800 opacity-30";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  disabled={!!selected}
                  className={btnClass}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="mb-8">
            <h2 className="text-5xl font-title text-primary mb-4">Training Finished</h2>
            <p className="text-2xl font-bold">You mastered {score} wazas!</p>
          </div>
          <button
            onClick={onExit}
            className="w-full bg-primary text-black py-4 rounded-2xl font-black uppercase tracking-widest"
          >
            {t.finish}
          </button>
        </div>
      )}
    </div>
  );
};

export default GamePractice;
