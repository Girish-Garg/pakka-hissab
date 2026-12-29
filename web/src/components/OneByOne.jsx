// The fields of a card, one under the other. On a card that voice filled in, they appear one after another.

import { Children } from 'react';

const STEP = 70; // milliseconds between two fields

export default function OneByOne({ play, children }) {
  return Children.toArray(children).map((field, i) => (
    <div key={field.key} className={play ? 'animate-fill-in' : ''} style={{ animationDelay: `${i * STEP}ms` }}>
      {field}
    </div>
  ));
}
