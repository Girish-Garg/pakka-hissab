// A grey shape that stands in for something still loading, with a light moving across it.
// Give it the size and roundness of the real thing: <Skeleton className="h-16 rounded-[18px]" />
// On the green side use <Skeleton dark ... />.

export default function Skeleton({ dark = false, className = '' }) {
  const colours = dark
    ? 'from-leaf-dark via-[#2a6854] to-leaf-dark'
    : 'from-leaf-pale via-[#f6faf8] to-leaf-pale';
  return <span aria-hidden="true" className={`block animate-shimmer bg-linear-to-r bg-size-[200%_100%] ${colours} ${className}`} />;
}
