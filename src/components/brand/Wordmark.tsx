import { BrandIcon, type BrandIconProps } from './BrandIcon'
import { BrandLogo } from './BrandLogo'
import { BrandMark } from './BrandMark'

/** Legacy compatibility alias mapped cleanly to the official woven B BrandIcon SVG. */
export function WovenMark({
  className,
  animate = false,
  variant = 'default',
  height = 24,
  ...rest
}: Partial<BrandIconProps>) {
  return <BrandIcon variant={variant} height={height} animate={animate} className={className} decorative {...rest} />
}

/** Legacy compatibility alias mapped cleanly to the official BUNON BrandLogo or compact BrandMark. */
export function Wordmark({
  size = 'md',
  compact = false,
  animate = false,
  className,
  variant = 'default',
}: {
  size?: 'sm' | 'md' | 'lg'
  compact?: boolean
  animate?: boolean
  className?: string
  variant?: 'default' | 'forest' | 'dark' | 'white' | 'ink'
}) {
  if (compact) {
    return (
      <BrandMark
        variant={variant === 'white' ? 'white' : variant === 'ink' ? 'ink' : 'default'}
        size={size === 'lg' ? 'md' : size}
        className={className}
      />
    )
  }
  const height = size === 'sm' ? 38 : size === 'lg' ? 88 : 58
  return <BrandLogo variant={variant} height={height} animate={animate} className={className} decorative />
}
