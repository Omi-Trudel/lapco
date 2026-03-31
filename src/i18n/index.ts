import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import all translation files
import commonEN from './locales/en/common.json';
import commonDE from './locales/de/common.json';
import authEN from './locales/en/auth.json';
import authDE from './locales/de/auth.json';
import navigationEN from './locales/en/navigation.json';
import navigationDE from './locales/de/navigation.json';
import dashboardEN from './locales/en/dashboard.json';
import dashboardDE from './locales/de/dashboard.json';
import providersEN from './locales/en/providers.json';
import providersDE from './locales/de/providers.json';
import anbieterEN from './locales/en/anbieter.json';
import anbieterDE from './locales/de/anbieter.json';
import mandatesEN from './locales/en/mandates.json';
import mandatesDE from './locales/de/mandates.json';
import rfpEN from './locales/en/rfp.json';
import rfpDE from './locales/de/rfp.json';
import srmEN from './locales/en/srm.json';
import srmDE from './locales/de/srm.json';
import budgetEN from './locales/en/budget.json';
import budgetDE from './locales/de/budget.json';
import auctionsEN from './locales/en/auctions.json';
import auctionsDE from './locales/de/auctions.json';
import invoicesEN from './locales/en/invoices.json';
import invoicesDE from './locales/de/invoices.json';
import proposalsEN from './locales/en/proposals.json';
import proposalsDE from './locales/de/proposals.json';
import templatesEN from './locales/en/templates.json';
import templatesDE from './locales/de/templates.json';
import externalEN from './locales/en/external.json';
import externalDE from './locales/de/external.json';
import adminEN from './locales/en/admin.json';
import adminDE from './locales/de/admin.json';
import lpmEN from './locales/en/lpm.json';
import lpmDE from './locales/de/lpm.json';

const resources = {
  en: {
    common: commonEN,
    auth: authEN,
    navigation: navigationEN,
    dashboard: dashboardEN,
    providers: providersEN,
    anbieter: anbieterEN,
    mandates: mandatesEN,
    rfp: rfpEN,
    srm: srmEN,
    budget: budgetEN,
    auctions: auctionsEN,
    invoices: invoicesEN,
    proposals: proposalsEN,
    templates: templatesEN,
    external: externalEN,
    admin: adminEN,
    lpm: lpmEN
  },
  de: {
    common: commonDE,
    auth: authDE,
    navigation: navigationDE,
    dashboard: dashboardDE,
    providers: providersDE,
    anbieter: anbieterDE,
    mandates: mandatesDE,
    rfp: rfpDE,
    srm: srmDE,
    budget: budgetDE,
    auctions: auctionsDE,
    invoices: invoicesDE,
    proposals: proposalsDE,
    templates: templatesDE,
    external: externalDE,
    admin: adminDE,
    lpm: lpmDE
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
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
