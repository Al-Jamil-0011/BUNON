import { faqs } from '../data/content'
import { useLanguage } from '../context/LanguageContext'
import { bnFaqs } from '../i18n/catalog'
import { PageHeader } from '../components/common/PageHeader'
import { AccordionItem } from '../components/common/Accordion'
import { Button } from '../components/common/Button'
import { Reveal } from '../components/animations/Reveal'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './PolicyPage.module.css'

export default function FaqPage() {
  const { lang, m } = useLanguage()
  usePageTitle(m.faq.crumb)
  const items = lang === 'bn' ? bnFaqs : faqs

  return (
    <>
      <PageHeader crumbs={[{ label: m.faq.crumb }]} kicker={m.faq.kicker} title={<>{m.faq.titlePrefix}<em>{m.faq.titleEm}</em></>} intro={m.faq.intro} />
      <div className={`container ${s.layout}`}>
        <nav className={s.toc} aria-label={m.faq.topics}>
          <span className="t-label t-subtle">{m.faq.topics}</span>
          {items.map((g, gi) => <a key={gi} href={`#faq-${gi}`}>{g.group}</a>)}
        </nav>
        <div className={s.body}>
          {items.map((g, gi) => (
            <Reveal key={gi} className={s.section}>
              <section id={`faq-${gi}`}>
                <h2>{g.group}</h2>
                <div>{g.items.map((it, i) => <AccordionItem key={it.q} title={it.q} defaultOpen={i === 0}><p>{it.a}</p></AccordionItem>)}</div>
              </section>
            </Reveal>
          ))}
          <div className={s.notice} style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
            <span>{m.faq.stillQuestion}</span>
            <Button to="/contact" size="sm" variant="secondary">{m.faq.contactUs}</Button>
          </div>
        </div>
      </div>
    </>
  )
}
