// One thing that is not in the hisaab, and why. children is for a button.

export default function MistakeCard({ reason, about, children }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#f9e9e6] px-4 py-3.5">
      <p className="min-w-0 flex-1 wrap-anywhere">
        <b className="text-mistake">{reason}</b>
        <small className="mt-0.5 block text-base text-soft">{about}</small>
      </p>
      {children}
    </div>
  );
}
