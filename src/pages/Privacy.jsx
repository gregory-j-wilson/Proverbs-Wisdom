import { Link } from 'react-router-dom';
import { CONTACT_EMAIL, SITE_NAME } from '../config.js';

export default function Privacy() {
  return (
    <div className="wrap narrow intro">
      <p className="eyebrow">Privacy</p>
      <h1>Privacy Policy</h1>
      <p className="muted">Last updated December 2026</p>
      <p>
        {SITE_NAME} is a free Bible study app for reading and organizing the book of Proverbs. We collect as little as
        we can, we never sell your information, and we show no ads.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account details</strong>, if you join: your name, email address and password. Passwords are stored
          only as a secure one-way hash.
        </li>
        <li>
          <strong>What you save</strong>: favorite verses and categories, and your highlights. Only you can see these.
        </li>
        <li>
          <strong>What you post</strong>: comments and reflections, with your name and the time posted. These are{' '}
          <em>public</em> to everyone who uses the app, as are the “Amen” counts on them.
        </li>
        <li>
          <strong>On your device</strong>: a sign-in token and your language choice, kept in your browser’s storage.
        </li>
      </ul>
      <p>We do not use analytics, advertising or tracking cookies.</p>

      <h2>Where it is stored</h2>
      <p>
        Your data is stored with Netlify, which hosts the app. It is used only to run the features described above.
      </p>

      <h2>Third-party services</h2>
      <ul>
        <li>
          <strong>Google Fonts</strong> supplies the typefaces, so your device requests them from Google.
        </li>
        <li>
          <strong>Google Translate</strong> runs only if you choose a language other than English. The page text is then
          sent to Google to be translated, under Google’s privacy policy.
        </li>
      </ul>

      <h2>Deleting your data</h2>
      <p>
        You can delete your account at any time from <Link to="/favorites">My Cup</Link> → “Delete my account”. This
        permanently removes your account, saved items, highlights and all your comments.
        {CONTACT_EMAIL && (
          <>
            {' '}
            You can also ask us to delete it by emailing <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </>
        )}
      </p>

      <h2>Children</h2>
      <p>The app is suitable for all ages, but accounts are intended for people aged 13 and over.</p>

      {CONTACT_EMAIL && (
        <>
          <h2>Contact</h2>
          <p>
            Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </>
      )}
    </div>
  );
}
