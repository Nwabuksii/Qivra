import Link from "next/link";
import { CONTACT, LegalPage } from "../legal";

export const metadata = { title: "VeloceQivra terms of service" };

// A plain-language summary of how the app may be used, not legal advice.
export default function Terms() {
  return (
    <LegalPage eyebrow="The ground rules" title="Terms of" em="service." updated="20 October 2026">
      <p>
        By creating an account or using VeloceQivra you agree to these terms. If you do not agree, please do not use the app. How we
        handle your data is explained in our <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>What VeloceQivra does</h2>
      <p>
        VeloceQivra uses AI to draft replies to messages in your writing style. Drafts are suggestions. Nothing is sent on your behalf
        unless you approve it or you turn on auto-reply yourself.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You must be old enough to enter a binding agreement where you live, and give us a real email address.</li>
        <li>Keep your sign-in secure. You are responsible for activity on your account.</li>
        <li>You can delete your account at any time in the app (Home, then Delete account).</li>
      </ul>

      <h2>Using the app responsibly</h2>
      <ul>
        <li>Only paste or import messages you are entitled to use, and respect the privacy of the people in them.</li>
        <li>Do not use the app to harass, deceive, spam or impersonate anyone, or to break the law.</li>
        <li>Do not attack, overload, reverse-engineer or misuse the service, or try to get around its limits (including the daily AI limit).</li>
      </ul>

      <h2>AI replies</h2>
      <p>
        AI drafts can be wrong, off-tone or inappropriate. Read every reply before you send it. You are responsible for what you send
        and for any auto-reply you turn on. VeloceQivra is not affiliated with or endorsed by WhatsApp or any other messaging service.
      </p>

      <h2>Your content</h2>
      <p>
        Your messages, contacts and style settings remain yours. You give us permission to process them only to run the app for you,
        including sending message text to our AI provider to write drafts.
      </p>

      <h2>Availability and changes</h2>
      <p>
        The service is provided as is, without promises that it will always be available or error free. We may change, limit or stop
        features, and we may suspend accounts that break these terms. To the fullest extent the law allows, we are not liable for
        indirect or consequential losses arising from your use of the app.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        We may update these terms. The date at the top shows the latest version, and continuing to use the app after a change means you
        accept it. Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
    </LegalPage>
  );
}