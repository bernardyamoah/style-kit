import { useState } from 'react'
import type { ComponentDoc } from '@/content/components'
import { STYLES, STYLE_LABEL, usePrefs } from '@/lib/prefs'
import { Code, Scope, Section, Table } from '@/ui/bits'
import { shadcn } from '@/lib/kit'
import { PageActions, PageHead, PrevNext, Rail } from './doc-page'

// A component page: the live preview (or its code), the same thing in every
// style, then how to add it and the short rules. Details live in DESIGN.md.

export function ComponentPage({ c }: { c: ComponentDoc }) {
  const { style, mode } = usePrefs()
  const [tab, setTab] = useState<'preview' | 'code'>('preview')
  const shown = c.home ?? style
  const text = () =>
    [
      `# ${c.title}`,
      c.lede,
      `## Usage\n\`\`\`tsx\n${c.usage}\n\`\`\``,
      `## Variants\n${c.variants.map(([v, w]) => `- ${v}: ${w}`).join('\n')}`,
      `## Rules\nDo: ${c.do}\nDon't: ${c.dont}`,
      `## Motion (after Emil Kowalski)\n${c.motion}`,
      `## Accessibility\n${c.a11y}`,
    ].join('\n\n')

  return (
    <>
      <article className="main">
        <PageHead crumb={`Components / ${c.title}`} title={c.title} lede={c.lede} actions={<PageActions text={text} />} />

        <div className="preview" id="preview">
          <div className="preview__bar">
            <div className="tabs" role="tablist">
              {(['preview', 'code'] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} className="tab" onClick={() => setTab(t)}>
                  {t === 'preview' ? 'Preview' : 'Code'}
                </button>
              ))}
            </div>
            <span className="eyebrow">
              {STYLE_LABEL[shown]} · {mode}
            </span>
          </div>
          {tab === 'preview' ? (
            <Scope style={shown} className="preview__stage">
              {c.preview()}
            </Scope>
          ) : (
            <Code tabs={c.files} />
          )}
        </div>

        {!c.floating && (
        <Section id="in-every-style" title="In every style">
          <div className="grid-3">
            {STYLES.map((s) => {
              const show = !c.home || c.home === s || c.slug === 'line'
              return (
                <div key={s} className="every">
                  <Scope style={s} className="every__stage">
                    {show ? c.preview() : <span className="eyebrow">Desk only</span>}
                  </Scope>
                  <div className="every__caption">
                    <span className="eyebrow">{STYLE_LABEL[s]}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </Section>
        )}

        <Section id="installation" title="Installation">
          <Code tabs={shadcn(`add ${[c.slug, ...(c.also ?? [])].map((n) => `@style-kit/${n}`).join(" ")}`)} />
        </Section>

        <Section id="usage" title="Usage">
          <Code tabs={[['Usage', c.usage]]} />
        </Section>

        <Section id="variants" title="Variants">
          <Table head={['Variant', 'For']} rows={c.variants} />
        </Section>

        <Section id="rules" title="Rules">
          <dl className="facts">
            <dt>Do</dt>
            <dd>{c.do}</dd>
            <dt>Don’t</dt>
            <dd>{c.dont}</dd>
            <dt>Motion</dt>
            <dd>{c.motion}</dd>
            <dt>Access</dt>
            <dd>{c.a11y}</dd>
          </dl>
        </Section>

        <PrevNext href={`/components/${c.slug}`} />
      </article>
      <Rail items={[...(c.floating ? ['Preview'] : ['Preview', 'In every style']), 'Installation', 'Usage', 'Variants', 'Rules']} />
    </>
  )
}
