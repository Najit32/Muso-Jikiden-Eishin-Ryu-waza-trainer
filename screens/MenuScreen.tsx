
import React from 'react';
import { Profile, Screen, Language } from '../types';
import { UI_STRINGS } from '../constants';

interface MenuScreenProps {
  profile: Profile;
  language: Language;
  onNavigate: (screen: Screen) => void;
  onLangChange: (lang: Language) => void;
}

const MenuScreen: React.FC<MenuScreenProps> = ({ profile, language, onNavigate, onLangChange }) => {
  const t = UI_STRINGS[language];

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header Info */}
      <div className="bg-primary p-6 text-white shadow-lg">
        <div className="flex justify-between items-start mb-6">
          <div className="flex flex-col">
            <span className="text-sm font-semibold opacity-80 uppercase tracking-tighter">Practitioner</span>
            <h2 className="text-2xl font-title">{profile.name}</h2>
            <span className="text-xs italic">{profile.dojoCustomName || profile.dojo}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-sm font-bold bg-white/20 px-3 py-1 rounded-full">{profile.totalXP} {t.xp}</span>
            <div className="mt-2 flex gap-1">
              {Object.values(Language).map((lang) => (
                <button
                  key={lang}
                  onClick={() => onLangChange(lang)}
                  className={`text-[10px] px-2 py-0.5 rounded ${language === lang ? 'bg-white text-primary' : 'bg-primary-dark/30 text-white/70'}`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-around items-center bg-white/10 rounded-2xl py-4">
          <div className="text-center">
            <div className="text-2xl font-bold">🔥 {profile.dailyStreak}</div>
            <div className="text-[10px] uppercase font-semibold">Day Streak</div>
          </div>
          <div className="h-8 w-px bg-white/20"></div>
          <div className="text-center">
            <div className="text-2xl font-bold">⚡ {profile.currentStreak}</div>
            <div className="text-[10px] uppercase font-semibold">Current</div>
          </div>
          <div className="h-8 w-px bg-white/20"></div>
          <div className="text-center">
            <div className="text-2xl font-bold">⭐ {profile.maxStreak}</div>
            <div className="text-[10px] uppercase font-semibold">Record</div>
          </div>
        </div>
      </div>

      {/* Navigation Options - REORDERED */}
      <div className="flex-1 p-6 space-y-4 overflow-y-auto">
        {/* 1) Uredi zaporedje */}
        <button
          onClick={() => onNavigate(Screen.GAME_CLASSIFY)}
          className="w-full flex items-center p-5 bg-white rounded-2xl border-2 border-stone-100 hover:border-primary transition-all group shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-2xl mr-4 group-hover:scale-110 transition-transform">
            📚
          </div>
          <div className="text-left">
            <h3 className="font-bold text-stone-800">{t.game_classify}</h3>
            <p className="text-xs text-stone-500">{t.game_classify_desc}</p>
          </div>
        </button>

        {/* 2) Poveži JP */}
        <button
          onClick={() => onNavigate(Screen.GAME_MATCHING)}
          className="w-full flex items-center p-5 bg-white rounded-2xl border-2 border-stone-100 hover:border-primary transition-all group shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-2xl mr-4 group-hover:scale-110 transition-transform">
            🀄
          </div>
          <div className="text-left">
            <h3 className="font-bold text-stone-800">{t.game_matching}</h3>
            <p className="text-xs text-stone-500">{t.game_matching_desc}</p>
          </div>
        </button>

        {/* 3) Kateri sklop */}
        <button
          onClick={() => onNavigate(Screen.GAME_WAZA_SETS)}
          className="w-full flex items-center p-5 bg-white rounded-2xl border-2 border-stone-100 hover:border-primary transition-all group shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-2xl mr-4 group-hover:scale-110 transition-transform">
            🥋
          </div>
          <div className="text-left">
            <h3 className="font-bold text-stone-800">{t.game_sets}</h3>
            <p className="text-xs text-stone-500">{t.game_sets_desc}</p>
          </div>
        </button>

        {/* 4) Trening */}
        <button
          onClick={() => onNavigate(Screen.PRACTICE_SELECTOR)}
          className="w-full flex items-center p-5 bg-white rounded-2xl border-2 border-stone-100 hover:border-primary transition-all group shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-2xl mr-4 group-hover:scale-110 transition-transform">
            ⏱️
          </div>
          <div className="text-left">
            <h3 className="font-bold text-stone-800">{t.game_practice}</h3>
            <p className="text-xs text-stone-500">{t.game_practice_desc}</p>
          </div>
        </button>

        {/* 5) Lestvica */}
        <button
          onClick={() => onNavigate(Screen.LEADERBOARD)}
          className="w-full flex items-center p-5 bg-white rounded-2xl border-2 border-stone-100 hover:border-primary transition-all group shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-2xl mr-4 group-hover:scale-110 transition-transform">
            🏆
          </div>
          <div className="text-left">
            <h3 className="font-bold text-stone-800">{t.leaderboard}</h3>
            <p className="text-xs text-stone-500">{t.leaderboard_desc}</p>
          </div>
        </button>
      </div>

      <footer className="p-4 text-center border-t border-stone-100">
        <button
          onClick={() => {
             localStorage.removeItem('sekol_iaido_profile');
             window.location.reload();
          }}
          className="text-xs text-stone-400 hover:text-primary transition-colors"
        >
          Reset Profile & Data
        </button>
      </footer>
    </div>
  );
};

export default MenuScreen;
