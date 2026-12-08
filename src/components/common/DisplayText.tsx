import { Fragment } from 'react'

const NUM_TOKEN_RE = /(৳?[\d০-৯]+(?:[.,][\d০-৯]+)*%?)/g

/**
 * Renders display heading text while wrapping numerals, percentages, and ৳ amounts
 * in `.t-num` so they use crisp Manrope lining numerals instead of mismatched serif figures.
 */
export function DisplayText({ text }: { text: string }) {
  const parts = text.split(NUM_TOKEN_RE)
  return (
    <>
      {parts.map((part, i) =>
        part && NUM_TOKEN_RE.test(part) ? (
          <span key={i} className="t-num">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
