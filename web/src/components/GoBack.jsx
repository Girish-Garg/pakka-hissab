// For a page that has nothing to show, like an old address. It goes back, or home.

import { useEffect } from 'react';
import { useGoBack } from '../useLeave.js';

export default function GoBack() {
  const goBack = useGoBack();
  useEffect(() => {
    goBack();
  }, []);
  return null;
}
