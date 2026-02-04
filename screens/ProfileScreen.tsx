
import React, { useState } from 'react';
import { Profile, Language } from '../types';
import { DOJO_OPTIONS, UI_STRINGS } from '../constants';

interface ProfileScreenProps {
  onSave: (profile: Profile) => void;
  initialLanguage: Language;
  onLangChange: (lang: Language) => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onSave, initialLanguage, onLangChange }) => {
  const [name, setName] = useState('');
  const [dojo, setDojo] = useState('graz');
  const [customDojo, setCustomDojo] = useState('');

  const t = UI_STRINGS[initialLanguage];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newProfile: Profile = {
      id: crypto.randomUUID(),
      name: name.trim(),
      dojo,
      dojoCustomName: dojo === 'other' ? customDojo.trim() : undefined,
      totalXP: 0,
      currentStreak: 0,
      maxStreak: 0,
      dailyStreak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0]
    };

    const allProfiles = JSON.parse(localStorage.getItem('sekol_iaido_profiles') || '[]');
    allProfiles.push(newProfile);
    localStorage.setItem('sekol_iaido_profiles', JSON.stringify(allProfiles));

    onSave(newProfile);
  };

  return (
    <div className="p-8 flex flex-col items-center justify-center min-h-screen bg-[#1A1A1A] text-white">
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-title text-primary mb-2 drop-shadow-lg">Sekol Iaido</h1>
        <p className="text-stone-400 uppercase tracking-[0.3em] text-[10px] font-bold">Training Center</p>
      </div>

      <div className="w-full flex gap-3 mb-10 justify-center">
        {Object.values(Language).map((lang) => (
          <button
            key={lang}
            onClick={() => onLangChange(lang)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${initialLanguage === lang ? 'bg-primary text-[#1A1A1A]' : 'bg-stone-800 text-stone-400 hover:bg-stone-700'}`}
          >
            {lang.toUpperCase()}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-8 max-w-sm">
        <div>
          <label className="block text-xs font-bold text-stone-400 mb-3 uppercase tracking-wider">{t.name}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-4 rounded-xl border border-stone-800 bg-stone-900 text-white focus:border-primary focus:ring-1 focus:ring-primary/40 outline-none transition-all placeholder:text-stone-700 font-medium"
            placeholder="Miyamoto Musashi"
            required
            maxLength={20}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-400 mb-3 uppercase tracking-wider">{t.dojo}</label>
          <select
            value={dojo}
            onChange={(e) => setDojo(e.target.value)}
            className="w-full p-4 rounded-xl border border-stone-800 bg-stone-900 text-white focus:border-primary outline-none transition-all font-medium appearance-none"
          >
            {DOJO_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id} className="bg-stone-900">{opt.label}</option>
            ))}
          </select>
        </div>

        {dojo === 'other' && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <label className="block text-xs font-bold text-stone-400 mb-3 uppercase tracking-wider">{t.other_dojo}</label>
            <input
              type="text"
              value={customDojo}
              onChange={(e) => setCustomDojo(e.target.value)}
              className="w-full p-4 rounded-xl border border-stone-800 bg-stone-900 text-white focus:border-primary outline-none transition-all"
              required
            />
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-primary text-[#1A1A1A] py-5 rounded-2xl font-black text-lg shadow-2xl shadow-primary/20 hover:bg-primary/90 active:scale-95 transition-all mt-6 uppercase tracking-widest"
        >
          {t.save}
        </button>
      </form>
    </div>
  );
};

export default ProfileScreen;
