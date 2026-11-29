import { faqs } from '../data/content'
import { PageHeader } from '../components/common/PageHeader'
import { AccordionItem } from '../components/common/Accordion'
import { Button } from '../components/common/Button'
import { Reveal } from '../components/animations/Reveal'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './PolicyPage.module.css'

export default function FaqPage() {
  usePageTitle('FAQ')
  return (
    <>
      <PageHeader crumbs={[{ label: 'FAQ' }]} kicker="Customer care" title={<>Questions, <em>answered</em></>} intro="Everything you need to know about ordering, delivery, sizing and exchanges." />
      <div className={`container ${s.layout}`}>
        <nav className={s.toc} aria-label="FAQ topics">
          <span className="t-label t-subtle">Topics</span>
          {faqs.map((g) => <a key={g.group} href={`#${g.group.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{g.group}</a>)}
        </nav>
        <div className={s.body}>
          {faqs.map((g) => (
            <Reveal key={g.group} className={s.section}>
              <section id={g.group.toLowerCase().replace(/[^a-z]+/g, '-')}>
                <h2>{g.group}</h2>
                <div>{g.items.map((it, i) => <AccordionItem key={it.q} title={it.q} defaultOpen={i === 0}><p>{it.a}</p></AccordionItem>)}</div>
              </section>
            </Reveal>
          ))}
          <div className={s.notice} style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
            <span>Still have a question?</span>
            <Button to="/contact" size="sm" variant="secondary">Contact us</Button>
          </div>
        </div>
      </div>
    </>
  )
}
