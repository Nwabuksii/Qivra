import Link from "next/link";
import { CONTACT, LegalPage } from "../legal";

export const metadata = { title: "VeloceQivra privacy policy" };

// A plain-language summary of what the app does today, not legal advice.
export default function Privacy() {
  return (
    <LegalPage eyebrow="Your privacy" title="Privacy" em="policy." updated="20 October 2026">
      <p>
        VeloceQivra helps you write replies to messages in your own style. This page explains what we collect and why. Our{" "}
        <Link href="/terms">terms of service</Link> are separate.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Your email address (and Google account ID if you sign in with Google).</li>
        <li>Your style settings, learned style preferences and contacts (name, relationship and your note).</li>
        <li>
          Messages you paste into the app to get a reply, and the drafts the app writes. If you import a chat export, we use it only to
          work out your writing style and keep only the resulting style preferences, not the conversation.
        </li>
        <li>If you turn on auto-reply, the text and sender name of messages sent to the app for a reply, and the reply it produced.</li>
      </ul>

      <h2>Google sign-in</h2>
      <p>
        If you sign in with Google, we receive only your verified email address and your Google account ID. We use them to create and
        recognise your account. We do not access your Gmail, contacts, calendar, Drive or any other Google data, and we do not share
        your Google information with anyone except the services listed below that run the app.
      </p>

      <h2>How we use it</h2>
      <p>To sign you in and to write reply drafts in your style. We do not sell your data or use it for advertising.</p>

      <h2>Who processes it</h2>
      <ul>
        <li>An AI provider receives the message text, your style settings and your contact note each time you ask for a draft, in order to write it.</li>
        <li>An email service sends your sign-in codes.</li>
        <li>Our hosting and database providers store the data described above.</li>
      </ul>

      <h2>Your control</h2>
      <p>
        You can remove contacts and learned preferences at any time. You can delete your account in the app (Home, then Delete account),
        which permanently removes your data from our database. Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
    </LegalPage>
  );
}