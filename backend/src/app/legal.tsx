import Link from "next/link";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";

// Shared by /privacy and /terms so both pages look identical to the app.
export const CONTACT = "veloceqivra@outlook.com";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--sans-font", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--serif-font", display: "swap" });

/*
 * Colours and type copied from the app template. The page opens in the phone's browser, so it follows the
 * system light/dark setting (the in-app theme toggle can't reach a web page). The !important rules override the
 * root layout's body padding and font, which belong to the API landing page.
 */
const CSS = `
:root{--paper:#f3f0e9;--ink:#16150f;--ink-soft:#4a4840;--muted:#7a776c;--line:#d6d0c3;--accent:#8c3a2b;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--paper:#141312;--ink:#f2efe9;--ink-soft:#b5b2a8;--muted:#858279;--line:#33312c;--accent:#d65c4b;color-scheme:dark}}
body{margin:0!important;padding:0!important;background:var(--paper);color:var(--ink);-webkit-font-smoothing:antialiased}
::selection{background:var(--ink);color:var(--paper)}
.vq{--sans:var(--sans-font),ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;--serif:var(--serif-font),ui-serif,Georgia,"Times New Roman",serif;--mono:ui-monospace,"SF Mono","Roboto Mono",Menlo,monospace;
  min-height:100vh;font-family:var(--sans);font-size:15px;line-height:1.55}
.vq *{box-sizing:border-box}
.vq-bar{display:flex;align-items:center;gap:10px;height:58px;padding:0 20px;border-bottom:1px solid var(--line)}
.vq-brand{font-family:var(--serif);font-size:21px;line-height:1;letter-spacing:.005em;color:var(--ink);text-decoration:none}
.vq-body{max-width:560px;margin:0 auto;padding:32px 20px 48px}
.vq-eyebrow{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-family:var(--mono);font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.vq-eyebrow::before{content:"";width:18px;height:1px;background:var(--line)}
.vq h1{font-family:var(--serif);font-weight:400;font-size:clamp(1.9rem,8vw,2.3rem);line-height:1;letter-spacing:-.02em;margin:0 0 12px;text-wrap:balance}
.vq h1 em{font-style:italic}
.vq-lead{font-size:14px;line-height:1.6;color:var(--ink-soft);margin:0 0 28px}
.vq h2{font-size:14px;font-weight:600;letter-spacing:.01em;margin:32px 0 12px;color:var(--ink)}
.vq p,.vq li{font-size:14px;line-height:1.6;color:var(--ink-soft);margin:0}
.vq ul{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.vq li{padding:14px 0;border-bottom:1px solid var(--line)}
.vq a{color:var(--ink);text-underline-offset:3px;text-decoration-thickness:1px}
.vq a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
`;

export function LegalPage({ eyebrow, title, em, updated, children }: {
  eyebrow: string; title: string; em: string; updated: string; children: React.ReactNode;
}) {
  return (
    <main className={`vq ${sans.variable} ${serif.variable}`}>
      <style>{CSS}</style>

      <header className="vq-bar">
        <svg width="28" height="20" viewBox="0 0 100 50" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--ink)" }} aria-hidden="true">
          <path d="M50 25c0-10-8-20-20-20S10 15 10 25s8 20 20 20c8 0 15-5 20-12 5 7 12 12 20 12 12 0 20-10 20-20S82 5 70 5 50 15 50 25z" />
          <path d="M25 45l-5 10 10-8" />
          <path d="M75 45l5 10-10-8" />
        </svg>
        <Link className="vq-brand" href="/">VeloceQivra</Link>
      </header>

      <div className="vq-body">
        <p className="vq-eyebrow">{eyebrow}</p>
        <h1>
          {title} <em>{em}</em>
        </h1>
        <p className="vq-lead">Last updated: {updated}</p>
        {children}
      </div>
    </main>
  );
}