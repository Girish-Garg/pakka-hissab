// The shape of the entry card, shown while the app works out what he said. words is what it heard so far.

import Heard from './Heard.jsx';
import Skeleton from './Skeleton.jsx';

export default function EntrySkeleton({ words }) {
  return (
    <>
      {words ? <Heard voice={{ heard: words }} /> : <Skeleton className="h-13 rounded-[18px]" />}
      <div className="flex gap-1.5 overflow-hidden p-1.5">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <span key={n} className="flex w-18 shrink-0 flex-col items-center gap-2">
            <Skeleton className="size-14.5 rounded-full" />
            <Skeleton className="h-5 w-12 rounded-full" />
          </span>
        ))}
      </div>
      <Skeleton className="mx-auto h-18 w-40 rounded-[18px] low:h-16" />
      <div className="flex flex-col gap-2">
        <Boxes count={3} className="h-18.5 rounded-[18px] low:h-16" />
        <Boxes count={2} className="h-18.5 rounded-[18px] low:h-16" />
      </div>
      <Boxes count={3} className="h-13.5 rounded-full low:h-12" />
      <Boxes count={2} className="h-13.5 rounded-full low:h-12" />
    </>
  );
}

function Boxes({ count, className }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-2">
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} className={className} />)}
    </div>
  );
}
