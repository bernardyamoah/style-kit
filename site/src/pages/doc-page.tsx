import type { ReactNode } from 'react'
import { Credit } from '@/content/docs'
import type { Doc } from '@/content/docs'
import { neighbours } from '@/content/nav'
import { DESIGN_MD } from '@/lib/kit'
import { usePrefs } from '@/lib/prefs'
import type { StyleName } from '@/lib/prefs'
import { useCopy } from '@/lib/copy'
import { linkClick } from '@/lib/router'
import { ICONS, Icon, CopyIcon, Section, slug } from '@/ui/bits'

// The layout every docs page shares: crumb, title, lede, sections, prev / next,
// and the "on this page" rail. Pages hand it their sections.

export function PageHead({ crumb, title, lede, titleClass, titleStyle, actions }: { crumb: string; title: string; lede: string; titleClass?: string; titleStyle?: StyleName; actions?: ReactNode }) {
  const { mode } = usePrefs()
  return (
    <header className="page-head">
      <span className="eyebrow">{crumb}</span>
      <div className="page-head__row">
        <h1 className={titleClass ?? 'h1'} {...(titleStyle ? { 'data-style': titleStyle, 'data-mode': mode } : {})}>
          {title}
        </h1>
        {actions}
      </div>
      <p className="lede soft">{lede}</p>
    </header>
  )
}

export function PageActions({ text }: { text: () => string }) {
  const copy = useCopy()
  const { style } = usePrefs()
  return (
    <div className="page-actions">
      <button type="button" className="chip" onClick={() => copy(text(), 'Page copied')}>
        <CopyIcon /> Copy page
      </button>
      <button type="button" className="chip" onClick={() => copy(`${text()}\n\n---\n\n${DESIGN_MD[style]}`, 'Copied as a prompt, with DESIGN.md')}>
        <Icon d={ICONS.sparkles} size={13} /> Copy as prompt
      </button>
    </div>
  )
}

export function PrevNext({ href }: { href: string }) {
  const { prev, next } = neighbours(href)
  return (
    <nav className="prevnext" aria-label="Previous and next">
      {prev ? <a href={prev.href} onClick={linkClick} className="soft">Back: {prev.title}</a> : <span />}
      {next && <a href={next.href} onClick={linkClick} className="strong">Next: {next.title}</a>}
    </nav>
  )
}

export function Rail({ items, children }: { items: string[]; children?: ReactNode }) {
  return (
    <aside className="rail">
      <span className="eyebrow">On this page</span>
      <ul>
        {items.map((t) => (
          <li key={t}>
            <a href={`#${slug(t)}`}>{t}</a>
          </li>
        ))}
      </ul>
      {children}
    </aside>
  )
}

export function DocPage({ doc }: { doc: Doc }) {
  const href = `/docs/${doc.slug}`
  const text = () => [`# ${doc.title}`, doc.lede, ...doc.sections.map((s) => `## ${s.title}${typeof s.lede === 'string' ? `\n${s.lede}` : ''}`)].join('\n\n')
  return (
    <>
      <article className="main">
        <PageHead crumb={`${doc.group} / ${doc.title}`} title={doc.title} lede={doc.lede} actions={<PageActions text={text} />} />
        {doc.credit && <Credit />}
        {doc.sections.map((s) => (
          <Section key={s.title} id={slug(s.title)} title={s.title} lede={s.lede}>
            {s.body}
          </Section>
        ))}
        <PrevNext href={href} />
      </article>
      <Rail items={doc.sections.map((s) => s.title)} />
    </>
  )
}
