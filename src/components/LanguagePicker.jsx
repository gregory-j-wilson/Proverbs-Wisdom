import { useEffect, useState } from 'react';

// Major world languages (Google Translate codes), shown in their own script.
export const LANGUAGES = [
  ['en', 'English'],
  ['es', 'Español'],
  ['fr', 'Français'],
  ['pt', 'Português'],
  ['de', 'Deutsch'],
  ['it', 'Italiano'],
  ['nl', 'Nederlands'],
  ['ru', 'Русский'],
  ['uk', 'Українська'],
  ['pl', 'Polski'],
  ['ro', 'Română'],
  ['cs', 'Čeština'],
  ['hu', 'Magyar'],
  ['el', 'Ελληνικά'],
  ['sv', 'Svenska'],
  ['tr', 'Türkçe'],
  ['ar', 'العربية'],
  ['iw', 'עברית'],
  ['fa', 'فارسی'],
  ['ur', 'اردو'],
  ['hi', 'हिन्दी'],
  ['bn', 'বাংলা'],
  ['pa', 'ਪੰਜਾਬੀ'],
  ['mr', 'मराठी'],
  ['gu', 'ગુજરાતી'],
  ['ta', 'தமிழ்'],
  ['te', 'తెలుగు'],
  ['kn', 'ಕನ್ನಡ'],
  ['ml', 'മലയാളം'],
  ['ne', 'नेपाली'],
  ['zh-CN', '简体中文'],
  ['zh-TW', '繁體中文'],
  ['ja', '日本語'],
  ['ko', '한국어'],
  ['vi', 'Tiếng Việt'],
  ['th', 'ไทย'],
  ['id', 'Bahasa Indonesia'],
  ['ms', 'Bahasa Melayu'],
  ['tl', 'Filipino'],
  ['my', 'မြန်မာ'],
  ['km', 'ខ្មែរ'],
  ['sw', 'Kiswahili'],
  ['am', 'አማርኛ'],
  ['ha', 'Hausa'],
  ['yo', 'Yorùbá'],
  ['ig', 'Igbo'],
  ['zu', 'isiZulu'],
  ['af', 'Afrikaans'],
  ['so', 'Soomaali'],
  ['ht', 'Kreyòl ayisyen'],
];

const SCRIPT_ID = 'google-translate-script';

function currentLang() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/);
  return m ? decodeURIComponent(m[1]) : 'en';
}

function setCookie(value) {
  const host = window.location.hostname;
  const expire = value ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  const v = value || '';
  // Google reads the cookie on both the host and its parent domain.
  document.cookie = `googtrans=${v}; path=/${expire}`;
  if (host.includes('.')) {
    document.cookie = `googtrans=${v}; path=/; domain=${host}${expire}`;
    document.cookie = `googtrans=${v}; path=/; domain=.${host.split('.').slice(-2).join('.')}${expire}`;
  }
}

// Loads Google's widget into a hidden element. It reads the googtrans cookie
// on start and translates the page, then keeps translating new content.
function loadWidget() {
  if (document.getElementById(SCRIPT_ID)) return;
  window.googleTranslateElementInit = () => {
    // eslint-disable-next-line no-new
    new window.google.translate.TranslateElement(
      { pageLanguage: 'en', includedLanguages: LANGUAGES.map(([c]) => c).join(','), autoDisplay: false },
      'google_translate_element'
    );
  };
  const s = document.createElement('script');
  s.id = SCRIPT_ID;
  s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  s.async = true;
  document.body.appendChild(s);
}

export default function LanguagePicker() {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const l = currentLang();
    setLang(l);
    if (l !== 'en') loadWidget();
  }, []);

  const change = (e) => {
    const next = e.target.value;
    setLang(next);
    if (next === 'en') {
      setCookie(null);
      window.location.reload();
      return;
    }
    setCookie(`/en/${next}`);
    const combo = document.querySelector('.goog-te-combo');
    if (combo) {
      combo.value = next;
      combo.dispatchEvent(new Event('change'));
    } else {
      loadWidget();
    }
  };

  return (
    <label className="lang-picker notranslate" translate="no" title="Translate this site">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z" />
      </svg>
      <select value={lang} onChange={change} aria-label="Language">
        {LANGUAGES.map(([code, name]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
      <div id="google_translate_element" hidden />
    </label>
  );
}
