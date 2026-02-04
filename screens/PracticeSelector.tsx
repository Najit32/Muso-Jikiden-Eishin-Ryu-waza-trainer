
import React from 'react';
import { Language, WazaSet } from '../types';
import { WAZA_SETS, UI_STRINGS } from '../constants';

interface PracticeSelectorProps {
  language: Language;
  onSelect: (setId: string) => void;
  onBack: () => void;
}

const PracticeSelector: React.FC<PracticeSelectorProps> = ({ language, onSelect, onBack }) => {
  const t = UI_STRINGS[language];

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="bg-primary p-6 text-white flex items-center">
        <button onClick={onBack} className="mr-4 text-xl">←</button>
        <h1 className="text-2xl font-title">{t.select_set}</h1>
      </div>

      <div className="flex-1 p-6 space-y-3 overflow-y-auto">
        {WAZA_SETS.map((set) => (
          <button
            key={set.id}
            onClick={() => onSelect(set.id)}
            className="w-full p-6 text-left border-2 border-stone-100 rounded-2xl hover:border-primary hover:bg-stone-50 transition-all flex justify-between items-center group"
          >
            <div>
              <div className="text-xl font-bold text-stone-800">{set[`name_${language}` as keyof WazaSet] as string}</div>
              <div className="text-xs text-stone-400 font-medium uppercase tracking-widest mt-1">{set.name_jp}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
              →
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default PracticeSelector;
