// A big amount of money. A long one gets smaller, so it always fits the space it is in.
// text is the amount as it is shown. children is only for a number that counts up to it.

const LETTER = 0.56; // how wide one letter of the font is, compared to how tall

export default function BigAmount({ text, largest, children }) {
  const widest = 100 / (LETTER * text.length); // cqw is 1% of the width of the box around it
  return (
    <div className="@container w-full">
      <strong className="block leading-none font-bold whitespace-nowrap" style={{ fontSize: `min(${largest}px, ${widest}cqw)` }}>
        {children ?? text}
      </strong>
    </div>
  );
}
