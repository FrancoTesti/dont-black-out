export type Locale = 'es' | 'en';

export interface TranslationDictionary {
  app: {
    title: string;
    tagline: string;
    badge: string;
    backHome: string;
    loading: string;
    errorGeneric: string;
  };
  nav: {
    endings: string;
    leaderboard: string;
    signIn: string;
    signOut: string;
  };
  home: {
    headline: string;
    description: string;
    playGuest: string;
    playNow: string;
    signIn: string;
    apiStatusLabel: string;
    apiOnline: string;
    apiOffline: string;
    apiChecking: string;
    pillars: {
      freedomTitle: string;
      freedomDesc: string;
      balanceTitle: string;
      balanceDesc: string;
      friendsTitle: string;
      friendsDesc: string;
    };
  };
  auth: {
    loginTitle: string;
    registerTitle: string;
    identifierLabel: string;
    usernameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    loginButton: string;
    registerButton: string;
    switchToRegister: string;
    switchToLogin: string;
  };
  game: {
    chooseCharacterGender: string;
    chooseCharacterGenderSub: string;
    genderMale: string;
    genderFemale: string;
    genderRequiredHint: string;
    testMyVoice: string;
    chooseArchetype: string;
    chooseArchetypeSub: string;
    startNight: string;
    phasePregame: string;
    phaseClub: string;
    goToClub: string;
    zonesTitle: string;
    actionsTitle: string;
    free: string;
    minutes: string;
    newFriend: string;
    dangerWarning: string;
    lookHint: string;
    hud: {
      objectivesTitle: string;
      goToPrefix: string;
      pressKey: string;
      notEnoughCash: string;
      clickToPlay: string;
      pausedTitle: string;
      resume: string;
      controlsHint: string;
      controlsMove: string;
      controlsLook: string;
      controlsInteract: string;
      controlsPause: string;
      objPregameDrink: string;
      objMakeFriends: string;
      objGoToClub: string;
      objClubEnjoy: string;
      objSurvive: string;
      objUrgentWater: string;
      objUrgentRestroom: string;
      objUrgentEnergy: string;
      mixerLabel: string;
      mixerSub: string;
      sipHint: string;
      sipsLeft: string;
      finishDrinkFirst: string;
    };
    mixer: {
      title: string;
      sipsLabel: string;
      grabCta: string;
      pureMixer: string;
      levelLight: string;
      levelMedium: string;
      levelHeavy: string;
      levelNeat: string;
    };
    stats: {
      alcohol: string;
      hype: string;
      bladder: string;
      energy: string;
      cash: string;
      friends: string;
      score: string;
    };
    lockReasons: {
      friends: string;
      alcohol: string;
      cash: string;
    };
    ending: {
      victory: string;
      defeat: string;
      finalScore: string;
      friendsMade: string;
      endedAt: string;
      choicesTitle: string;
      noChoices: string;
      sameChoice: string;
      playAgain: string;
      viewEndings: string;
      guestHint: string;
    };
  };
  endingsPage: {
    title: string;
    subtitle: string;
    unlockedCount: string;
    lockedLabel: string;
    guestNotice: string;
    victory: string;
    defeat: string;
  };
  leaderboardPage: {
    title: string;
    subtitle: string;
    empty: string;
    rank: string;
    player: string;
    archetype: string;
    ending: string;
    friends: string;
    score: string;
  };
  language: {
    label: string;
  };
}
