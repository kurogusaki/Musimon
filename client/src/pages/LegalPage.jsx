import React from 'react';
import { useParams } from 'react-router-dom';

const LEGAL_CONTENT = {
  terms: {
    title: 'Terms of Service',
    content: `
      Welcome to Musimon. By using our service, you agree to the following terms:

      1. User Content: You are responsible for the songs you submit and ensure you have the right to share them.
      2. Conduct: No abusive behavior or attempt to manipulate the battle system.
      3. Account: You are responsible for maintaining the security of your account.
      4. Limitation of Liability: Musimon is provided "as is" without warranties of any kind.

      These terms are subject to change. By continuing to use Musimon, you agree to the updated terms.
    `,
  },
  privacy: {
    title: 'Privacy Policy',
    content: `
      Your privacy is important to us.

      1. Data Collection: We collect your username and email during signup.
      2. Data Usage: Your data is used only to manage your account and the music battles.
      3. Third Parties: We do not sell your data to third parties.
      4. Cookies: We use JWT tokens in localStorage for session management.

      If you wish to delete your account, please contact us via the email provided in the footer.
    `,
  },
  accessibility: {
    title: 'Accessibility Statement',
    content: `
      Musimon is committed to ensuring digital accessibility for all users.

      Our goal is to provide a seamless experience for everyone, regardless of ability.
      We follow WCAG 2.1 AA guidelines wherever possible, including:
      - Contrast ratios that meet accessibility standards.
      - Semantic HTML for screen readers.
      - Keyboard navigation support.
      - Minimum tap target sizes of 44px.

      If you encounter any accessibility issues, please let us know.
    `,
  },
};

const LegalPage = () => {
  const { type } = useParams();
  const page = LEGAL_CONTENT[type];

  if (!page) {
    return (
      <main className="custom-state" role="alert">
        <h1>Page not found</h1>
        <p>The legal document you are looking for does not exist.</p>
      </main>
    );
  }

  return (
    <main className="custom-lobby-page" style={{ padding: 'var(--space-6) var(--space-4)' }}>
      <header className="custom-lobby-heading">
        <h1>{page.title}</h1>
      </header>
      <section className="custom-lobby-section" style={{ whiteSpace: 'pre-wrap', lineHeight: 'var(--line-relaxed)' }}>
        {page.content}
      </section>
    </main>
  );
};

export default LegalPage;
