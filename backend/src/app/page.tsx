import Link from "next/link";
export default function Home() {
  return (
    <main>
      <h1>VeloceQivra</h1>
      <p>VeloceQivra helps you write replies to messages in your own style, with AI drafts you approve before anything is sent.</p>
      <p><Link href="/privacy">Privacy policy</Link> · <Link href="/terms">Terms of service</Link></p>
      <p>Check <code>/api/health</code> for service and database status.</p>
    </main>
  );
}
