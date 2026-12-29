// Three dots that move one after another. They mean: working on it.

export default function Dots() {
  return (
    <span aria-hidden="true" className="ml-2 inline-flex gap-1 align-middle">
      {[0, 150, 300].map((delay) => (
        <span key={delay} className="size-1.5 animate-dot rounded-full bg-current" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  );
}
