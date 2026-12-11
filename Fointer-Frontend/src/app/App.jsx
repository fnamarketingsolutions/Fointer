import React from 'react';
import { useLocation } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { scrollAppToTop } from '../shared/utils/scroll';
import { trackPageView } from '../shared/lib/analytics';

const ScrollToTop = () => {
  const { pathname, search } = useLocation();

  React.useLayoutEffect(() => {
    scrollAppToTop();
  }, [pathname]);

  React.useEffect(() => {
    trackPageView(`${pathname}${search || ''}`);
  }, [pathname, search]);

  return null;
};

const App = () => (
  <>
    <ScrollToTop />
    <AppRoutes />
  </>
);

export default App;
