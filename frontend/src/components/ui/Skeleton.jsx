export default function Skeleton({ variant = 'text', width, height, className = '' }) {
  const style = { width, height }
  return <div className={`ui-skeleton ui-skeleton-${variant} ${className}`} style={style} aria-hidden="true" />
}