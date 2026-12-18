import { Routes, Route } from 'react-router-dom';
import PublicSiteLayout from '../../shared/layouts/PublicSiteLayout';
import HomePage from '../../features/public/pages/home/HomePage';
import { SITE_LINKS } from '../../shared/constants/siteLinks';
import RouteSuspense, {
  routePageFallback,
} from '../../shared/components/RouteSuspense';
import { lazyWithRetry } from '../../shared/utils/lazyWithRetry';

const SignUp = lazyWithRetry(() => import('../../features/auth/components/SignUp'));
const Login = lazyWithRetry(() => import('../../features/auth/components/Login'));
const InviteRedirectPage = lazyWithRetry(() =>
  import('../../features/public/pages/invite/InviteRedirectPage')
);
const Dashboard = lazyWithRetry(() =>
  import('../../features/communities/pages/dashboard/Dashboard')
);

const AboutHero = lazyWithRetry(() =>
  import('../../features/public/pages/about/AboutHero')
);
const ContactHero = lazyWithRetry(() =>
  import('../../features/public/pages/contact/ContactHero')
);
const HowToUse = lazyWithRetry(() =>
  import('../../features/public/pages/policies/HowToUse')
);
const UserGuide = lazyWithRetry(() =>
  import('../../features/public/pages/policies/UserGuide')
);
const NetworkUseCase = lazyWithRetry(() =>
  import('../../features/public/pages/policies/NetworkUseCase')
);
const PrivacyPolicy = lazyWithRetry(() =>
  import('../../features/public/pages/policies/PrivacyPolicy')
);
const TermsAndConditions = lazyWithRetry(() =>
  import('../../features/public/pages/policies/TermsAndConditions')
);
const UserAgreement = lazyWithRetry(() =>
  import('../../features/public/pages/policies/UserAgreement')
);
const ContentPolicy = lazyWithRetry(() =>
  import('../../features/public/pages/policies/ContentPolicy')
);
const CookiePolicy = lazyWithRetry(() =>
  import('../../features/public/pages/policies/CookiePolicy')
);
const UserSupport = lazyWithRetry(() =>
  import('../../features/public/pages/support/UserSupport')
);
const CodeOfConduct = lazyWithRetry(() =>
  import('../../features/public/pages/policies/CodeofConduct')
);
const UserDelete = lazyWithRetry(() =>
  import('../../features/public/pages/policies/UserDelete')
);

const PUBLIC_PAGE_ELEMENTS = {
  about: <AboutHero />,
  'contact-us': <ContactHero />,
  'how-to-use': <HowToUse />,
  'user-guide': <UserGuide />,
  'code-of-conduct': <CodeOfConduct />,
  'network-use-cases': <NetworkUseCase />,
  'privacy-policy': <PrivacyPolicy />,
  'terms-and-conditions': <TermsAndConditions />,
  'user-agreement': <UserAgreement />,
  'content-policy': <ContentPolicy />,
  'cookie-policy': <CookiePolicy />,
  'user-support': <UserSupport />,
  'user-delete': <UserDelete />,
};

function RootHome() {
  return (
    <PublicSiteLayout>
      <HomePage />
    </PublicSiteLayout>
  );
}

const withSuspense = (element) => (
  <RouteSuspense fallback={routePageFallback}>{element}</RouteSuspense>
);

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/signup" element={withSuspense(<SignUp />)} />
      <Route path="/login" element={withSuspense(<Login />)} />
      <Route path="/invite/:code" element={withSuspense(<InviteRedirectPage />)} />
      <Route path="/" element={<RootHome />} />

      <Route element={<PublicSiteLayout />}>
        {SITE_LINKS.map((link) => (
          <Route
            key={link.segment}
            path={link.to}
            element={withSuspense(PUBLIC_PAGE_ELEMENTS[link.segment])}
          />
        ))}
      </Route>

      <Route path="/*" element={withSuspense(<Dashboard />)} />
    </Routes>
  );
}
