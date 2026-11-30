'use strict';
// Fixed list: the window can only ask for one of these names, never for a free URL.
const PROVIDER_LINKS = Object.freeze({
  gemini: 'https://aistudio.google.com/apikey',
  openai: 'https://platform.openai.com/api-keys',
  openaiBilling: 'https://platform.openai.com/settings/organization/billing/overview'
});
const WEB_APP = Object.freeze({
  stable: 'https://inherjer.github.io/VFR-Multitool/',
  alpha: 'https://inherjer.github.io/GA-Dispatcher-Alpha/'
});

function helpLink(name, { channel = 'stable', language = 'de' } = {}) {
  const key = String(name || '');
  if (Object.hasOwn(PROVIDER_LINKS, key)) return PROVIDER_LINKS[key];
  const base = WEB_APP[channel === 'alpha' ? 'alpha' : 'stable'];
  if (key === 'webapp') return base;
  if (key === 'guide') return base + (language === 'en' ? 'setup.html' : 'onboarding.html');
  return '';
}

module.exports = { helpLink };
