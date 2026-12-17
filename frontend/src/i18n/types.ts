export type Locale = 'es' | 'en';

export interface TranslationDictionary {
  app: {
    title: string;
    tagline: string;
    badge: string;
  };
  home: {
    headline: string;
    description: string;
    playGuest: string;
    signIn: string;
    comingSoon: string;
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
  language: {
    label: string;
  };
}
