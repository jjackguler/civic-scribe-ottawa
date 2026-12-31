import { ABOUT, SECTIONS, type MenuItem } from "@/lib/sections";
import { Link } from "@tanstack/react-router";
import { Nameplate } from "./editions/Nameplate";
import { useLocale } from "@/lib/locale-context";
import { t } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { editorMailto } from "@/lib/contact";

/** The name, the seven sections, one line a reader may need. Every other page is folded under "All pages" (owner, 26 Dec 2026). */
export function SiteFooter() {
  const { locale } = useLocale(), fr = locale === "fr", mail = editorMailto();
  const social = ([["YouTube", SITE.social.youtube], ["Instagram", SITE.social.instagram], ["LinkedIn", SITE.social.linkedin], ["X", SITE.social.x], ["Facebook", SITE.social.facebook], ["TikTok", SITE.social.tiktok]] as const).filter(([, href]) => !!href);
  const to = (i: MenuItem) => <Link key={`${i.to}${i.section ?? ""}`} to={i.to as never} search={(i.section ? { section: i.section } : undefined) as never}>{i.label[locale]}</Link>;
  return (
    <footer className="ft">
      <i className="ft-tear" aria-hidden="true" />
      <div className="w">
        <div className="ft-a">
          <Link to="/" className="ft-n" aria-label={SITE.name}><Nameplate /></Link>
          <Link to="/newsletter" className="ft-l">{fr ? "L'infolettre, gratuite" : "The newsletter, free"}</Link>
        </div>
        <nav aria-label="Sections"><ul className="ft-s">{SECTIONS.map(s => <li key={s.id}><Link to={s.to as never}>{s.label[locale]}</Link></li>)}</ul></nav>
        <ul className="ft-t">
          <li><Link to="/about">{ABOUT.label[locale]}</Link></li>
          <li><Link to="/standards" hash="ai">{fr ? "Comment nous utilisons l'IA" : "How we use AI"}</Link></li>
          <li><Link to="/corrections">Corrections</Link></li>
          {mail && <li><a href={mail}>{fr ? "Écrire à la rédaction" : "Contact the editor"}</a></li>}
          <li><Link to="/privacy">{fr ? "Confidentialité" : "Privacy"}</Link></li>
        </ul>
        <details>
          <summary>{fr ? "Toutes les pages" : "All pages"}</summary>
          <div className="ft-all">
            {[...SECTIONS, ABOUT].map(g => <div key={g.id}><b>{g.label[locale]}</b>{g.items.map(to)}</div>)}
            <div>
              <b>{fr ? "Et aussi" : "Also"}</b>
              <Link to="/about" hash="values">{fr ? "Nos valeurs" : "What we stand for"}</Link>
              <Link to="/books/$slug" params={{ slug: "the-new-cave" }}>{fr ? "Le livre de l'éditeur" : "The editor's book"}</Link>
              <Link to="/terms">{fr ? "Conditions d'utilisation" : "Terms of use"}</Link>
              <a href={fr ? "/fr/rss.xml" : "/rss.xml"}>RSS</a>
              <a href={SITE.studio.url} rel="noopener">{SITE.studio.name}</a>
            </div>
            {social.length > 0 && <div><b>{fr ? "Nous suivre" : "Follow us"}</b>{social.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener">{label}</a>)}</div>}
          </div>
        </details>
        <p className="ft-p">
          © {new Date().getFullYear()} <a href={SITE.publisher.url} rel="noopener">{SITE.publisher.name}</a>, {SITE.publisher.city}, {SITE.publisher.country}. {fr ? "Responsable éditorial :" : "Editor:"} {SITE.editor.name}. <Link to="/about" hash="ownership">{fr ? "Propriété et financement" : "Ownership and funding"}</Link>. <a href="https://www.anthropic.com/claude" target="_blank" rel="noopener noreferrer">{t("builtWithClaude", locale)}</a>
        </p>
      </div>
    </footer>
  );
}
