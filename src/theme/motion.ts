/** Motion tokens for Motion for React — mirror the CSS tokens in styles/tokens.css. */
export const ease = {
  silk: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  standard: [0.4, 0, 0.2, 1] as const,
}

export const duration = {
  instant: 0.12,
  fast: 0.22,
  base: 0.42,
  slow: 0.8,
  reveal: 1.1,
}

export const stagger = { tight: 0.06, base: 0.1, loose: 0.16 }

export const breakpoints = { sm: 480, md: 768, lg: 1024, xl: 1280, xxl: 1440 } as const

/** Default viewport trigger for scroll reveals. */
export const revealViewport = { once: true, margin: '0px 0px -12% 0px' } as const
