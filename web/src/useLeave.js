// Leaving a page: play an animation first, or go straight back.
// Always save before calling leave(), so nothing is lost if he closes the app during the animation.

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

// How long each one takes in motion.css. card-down first waits for the tick.
const LEAVE_TIME = { 'animate-card-down': 480, 'animate-fly-right': 220, 'animate-fly-back': 220 };

export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useLeave() {
  const [leaving, setLeaving] = useState(''); // the class that is playing. It stays until the page is gone.
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  function leave(animation, next) {
    setLeaving(animation);
    timer.current = setTimeout(next, reducedMotion() ? 0 : LEAVE_TIME[animation]);
  }

  return { leaving, leave };
}

// Back to the page he came from. If this one was opened directly by its address, that is home.
export function useGoBack() {
  const navigate = useNavigate();
  return () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true }));
}
