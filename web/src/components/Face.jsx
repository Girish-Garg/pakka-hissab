// A labourer's picture. Grey means they have left. "?" means an entry is not confirmed yet.

import QuestionMark from './QuestionMark.jsx';

export default function Face({ face, left = false, unsure = false, className = 'size-14.5' }) {
  return (
    <span className="relative shrink-0">
      <img src={`/faces/${face}.svg`} alt="" className={`rounded-full ${left ? 'grayscale' : ''} ${className}`} />
      {unsure && <QuestionMark />}
    </span>
  );
}
