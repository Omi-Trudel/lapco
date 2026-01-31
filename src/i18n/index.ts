import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import DE translations
import deCommon from './locales/de/common.json';
import deNavigation from './locales/de/navigation.json';
import deDashboard from './locales/de/dashboard.json';
import deAuth from './locales/de/auth.json';
import deProviders from './locales/de/providers.json';
import deMandates from './locales/de/mandates.json';
import deRfp from './locales/de/rfp.json';
import deAnbieter from './locales/de/anbieter.json';
import deSrm from './locales/de/srm.json';
import deBudget from './locales/de/budget.json';

// Import EN translations
import enCommon from './locales/en/common.json';
import enNavigation from './locales/en/navigation.json';
import enDashboard from './locales/en/dashboard.json';
import enAuth from './locales/en/auth.json';
import enProviders from './locales/en/providers.json';
import enMandates from './locales/en/mandates.json';
import enRfp from './locales/en/rfp.json';
import enAnbieter from './locales/en/anbieter.json';
import enSrm from './locales/en/srm.json';
import enBudget from './locales/en/budget.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      de: {
        common: deCommon,
        navigation: deNavigation,
        dashboard: deDashboard,
        auth: deAuth,
        providers: deProviders,
        mandates: deMandates,
        rfp: deRfp,
        anbieter: deAnbieter,
        srm: deSrm,
        budget: deBudget,
      },
      en: {
        common: enCommon,
        navigation: enNavigation,
        dashboard: enDashboard,
        auth: enAuth,
        providers: enProviders,
        mandates: enMandates,
        rfp: enRfp,
        anbieter: enAnbieter,
        srm: enSrm,
        budget: enBudget,
      },
    },
    fallbackLng: 'de',
    defaultNS: 'common',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
