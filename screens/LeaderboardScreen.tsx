
import React, { useState, useEffect } from 'react';
import { Profile, Language } from '../types';
import { UI_STRINGS } from '../constants';

interface LeaderboardScreenProps {
  language: Language;
  onBack: () => void;
}

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ language, onBack }) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const t = UI_STRINGS[language];

  useEffect(() => {
    const saved = localStorage.getItem('sekol_iaido_profiles');
    if (saved) {
      const all = JSON.parse(saved) as Profile[];
      setProfiles(all.sort((a, b) => b.totalXP - a.totalXP).slice(0, 10));
    }
  }, []);

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="bg-primary p-6 text-white flex items-center">
        <button onClick={onBack} className="mr-4 text-xl">←</button>
        <h1 className="text-2xl font-title">{t.leaderboard}</h1>
      </div>

      <div className="flex-1 p-6 space-y-4 overflow-y-auto">
        {profiles.length > 0 ? (
          profiles.map((p, idx) => (
            <div 
              key={p.id} 
              className={`flex items-center p-4 rounded-2xl border ${idx === 0 ? 'border-primary bg-amber-50' : 'border-stone-100 bg-white'}`}
            >
              <div className={`w-8 h-8 flex items-center justify-center font-bold text-lg mr-4 ${idx === 0 ? 'text-primary' : 'text-stone-400'}`}>
                {idx + 1}
              </div>
              <div className="flex-1">
                <div className="font-bold text-stone-800">{p.name}</div>
                <div className="text-[10px] text-stone-500 uppercase tracking-tighter">{p.dojoCustomName || p.dojo}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-primary">{p.totalXP}</div>
                <div className="text-[10px] text-stone-400">XP</div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-stone-400 py-12">
            No rankings available yet. Play a game!
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardScreen;
