// One line in a list: a picture or icon, a name with small text under it, and a value.
// Without onClick it can only be read.

export default function ListRow({ picture, title, small, value, onClick }) {
  const Row = onClick ? 'button' : 'div';
  return (
    <Row onClick={onClick} className={`flex min-h-14.5 w-full items-center gap-4 text-left text-xl font-semibold ${onClick ? 'press' : ''}`}>
      {picture}
      <span className="min-w-0 flex-1 wrap-anywhere">
        {title}
        {small && <small className="block text-base font-medium text-soft">{small}</small>}
      </span>
      <span className="whitespace-nowrap">{value}</span>
    </Row>
  );
}
