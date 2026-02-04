
import React, { useState, useEffect } from 'react';
import { Language, Screen, Profile } from './types';
import ProfileScreen from './screens/ProfileScreen';
import MenuScreen from './screens/MenuScreen';
import GameWazaSets from './screens/GameWazaSets';
import GameMatching from './screens/GameMatching';
import LeaderboardScreen from './screens/LeaderboardScreen';
import PracticeSelector from './screens/PracticeSelector';
import GamePractice from './screens/GamePractice';
import GameClassify from './screens/GameClassify';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.PROFILE_SETUP);
  const [language, setLanguage] = useState<Language>(Language.DE);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedPracticeSet, setSelectedPracticeSet] = useState<string | null>(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem('sekol_iaido_profile');
    const savedLang = localStorage.getItem('sekol_iaido_lang');

    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
      setCurrentScreen(Screen.MAIN_MENU);
    }
    if (savedLang) {
      setLanguage(savedLang as Language);
    }
  }, []);

  const handleProfileUpdate = (newProfile: Profile) => {
    setProfile(newProfile);
    localStorage.setItem('sekol_iaido_profile', JSON.stringify(newProfile));
    
    // Also update in leaderboard collection
    const allProfiles = JSON.parse(localStorage.getItem('sekol_iaido_profiles') || '[]');
    const index = allProfiles.findIndex((p: Profile) => p.id === newProfile.id);
    if (index !== -1) {
      allProfiles[index] = newProfile;
      localStorage.setItem('sekol_iaido_profiles', JSON.stringify(allProfiles));
    }
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('sekol_iaido_lang', lang);
  };

  const renderScreen = () => {
    if (!profile && currentScreen !== Screen.PROFILE_SETUP) {
      return <ProfileScreen onSave={handleProfileUpdate} initialLanguage={language} onLangChange={handleLanguageChange} />;
    }

    switch (currentScreen) {
      case Screen.PROFILE_SETUP:
        return <ProfileScreen onSave={(p) => { handleProfileUpdate(p); setCurrentScreen(Screen.MAIN_MENU); }} initialLanguage={language} onLangChange={handleLanguageChange} />;
      case Screen.MAIN_MENU:
        return <MenuScreen profile={profile!} language={language} onNavigate={setCurrentScreen} onLangChange={handleLanguageChange} />;
      case Screen.GAME_WAZA_SETS:
        return <GameWazaSets profile={profile!} language={language} onComplete={handleProfileUpdate} onExit={() => setCurrentScreen(Screen.MAIN_MENU)} />;
      case Screen.GAME_MATCHING:
        return <GameMatching profile={profile!} language={language} onComplete={handleProfileUpdate} onExit={() => setCurrentScreen(Screen.MAIN_MENU)} />;
      case Screen.PRACTICE_SELECTOR:
        return <PracticeSelector language={language} onBack={() => setCurrentScreen(Screen.MAIN_MENU)} onSelect={(id) => { setSelectedPracticeSet(id); setCurrentScreen(Screen.GAME_PRACTICE); }} />;
      case Screen.GAME_PRACTICE:
        return <GamePractice profile={profile!} language={language} targetSetId={selectedPracticeSet!} onComplete={handleProfileUpdate} onExit={() => setCurrentScreen(Screen.MAIN_MENU)} />;
      case Screen.GAME_CLASSIFY:
        return <GameClassify profile={profile!} language={language} onComplete={handleProfileUpdate} onExit={() => setCurrentScreen(Screen.MAIN_MENU)} />;
      case Screen.LEADERBOARD:
        return <LeaderboardScreen language={language} onBack={() => setCurrentScreen(Screen.MAIN_MENU)} />;
      default:
        return <MenuScreen profile={profile!} language={language} onNavigate={setCurrentScreen} onLangChange={handleLanguageChange} />;
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-stone-50 border-x border-stone-200 shadow-xl overflow-hidden flex flex-col">
      {renderScreen()}
    </div>
  );
};

export default App;
