import { Suspense, useEffect, useMemo, useState } from 'react';
import {
  useNavigate,
  Routes,
  Route,
  Navigate,
  useLocation,
  Link,
} from 'react-router-dom';
import { fetchAdminNavBadges } from '../services/adminService';
import {
  LuChartColumn as BarChart3,
  LuUsers as Users,
  LuUsersRound as UsersRound,
  LuLifeBuoy as LifeBuoy,
  LuHeadset as Headset,
  LuShield as Shield,
  LuRadio as Radio,
  LuMessageSquare as MessageSquare,
  LuUserRound as UserRound,
  LuLayers as Layers,
  LuSettings as Settings,
  LuShoppingBag as ShoppingBag,
  LuGift as Gift,
  LuStore as StoreIcon,
  LuUserCog as UserCog,
  LuTriangleAlert as AlertTriangle,
  LuImage as ImageIcon,
  LuMegaphone as Megaphone,
  LuSparkles as Sparkles,
  LuUserPlus as UserPlus,
  LuCreditCard as CreditCard,
  LuMessageSquareText as MessageSquareText,
  LuBookOpen as BookOpen,
} from 'react-icons/lu';

import PanelShell from '../../../shared/layouts/PanelShell';
import { useAuth } from '../../../context/AuthContext';
import { PageLoader } from '../../../shared/components/ThemeSpinner';
import { lazyWithRetry } from '../../../shared/utils/lazyWithRetry';

const UserManagement = lazyWithRetry(() => import('./menus/UserManagement'));
const CommunityManagement = lazyWithRetry(() => import('./menus/CommunityManagement'));
const ChannelManagement = lazyWithRetry(() => import('./menus/ChannelManagement'));
const SupportTicketCenter = lazyWithRetry(() => import('./menus/SupportTicketCenter'));
const UserSupportManagement = lazyWithRetry(() => import('./menus/UserSupportManagement'));
const LiveEventManagement = lazyWithRetry(() => import('./menus/LiveEventManagement'));
const WatchGroupManagement = lazyWithRetry(() => import('./menus/WatchGroupManagement'));
const ContentModeration = lazyWithRetry(() => import('./menus/ContentModeration'));
const ReportingAnalytics = lazyWithRetry(() => import('./menus/ReportingAnalytics'));
const UserDetail = lazyWithRetry(() => import('./menus/UserDetail'));
const CommunityDetail = lazyWithRetry(() => import('./menus/CommunityDetail'));
const AdminCommunityPostPage = lazyWithRetry(() => import('./menus/AdminCommunityPostPage'));
const SystemSettings = lazyWithRetry(() => import('./menus/SystemSettings'));
const BannerManagement = lazyWithRetry(() => import('./menus/BannerManagement'));
const BroadcastManagement = lazyWithRetry(() => import('./menus/BroadcastManagement'));
const MarketplaceManagement = lazyWithRetry(() => import('./menus/MarketplaceManagement'));
const FreeListingManagement = lazyWithRetry(() => import('./menus/FreeListingManagement'));
const StoreManagement = lazyWithRetry(() => import('./menus/StoreManagement'));
const SponsorshipManagement = lazyWithRetry(() => import('./menus/SponsorshipManagement'));
const SubscriptionManagement = lazyWithRetry(() => import('./menus/SubscriptionManagement'));
const ReferralManagement = lazyWithRetry(() => import('./menus/ReferralManagement'));
const FeedbackManagement = lazyWithRetry(() => import('./menus/FeedbackManagement'));
const AdminListingDetail = lazyWithRetry(() => import('./menus/AdminListingDetail'));
const AdminManagement = lazyWithRetry(() => import('./menus/AdminManagement'));
const WarningCenter = lazyWithRetry(() => import('./menus/WarningCenter'));
const Profile = lazyWithRetry(() => import('../../profile/pages/Profile'));
const AdminGuidePage = lazyWithRetry(() => import('./AdminGuidePage'));
const UserGuidePage = lazyWithRetry(() => import('./UserGuidePage'));

const UserNotifications = lazyWithRetry(() =>
  import('../../communities/pages/dashboard/UserNotifications')
);

const pageFallback = <PageLoader minHeight="min-h-[30vh]" size="md" />;

const NAV_ITEMS = [
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'communities', label: 'Community Management', icon: UsersRound },
  { id: 'channels', label: 'Channels Management', icon: Layers },
  { id: 'commentary', label: 'Live Events Management', icon: MessageSquare },
  { id: 'watchgroups', label: 'Watch Groups Management', icon: Radio },
  { id: 'moderation', label: 'Content Management', icon: Shield },
  { id: 'marketplace', label: 'Marketplace Management', icon: ShoppingBag },
  { id: 'freelistings', label: 'Free Listings', icon: Gift },
  { id: 'stores', label: 'Stores Management', icon: StoreIcon },
  { id: 'sponsorships', label: 'Sponsorships Management', icon: Sparkles },
  { id: 'subscriptions', label: 'Subscriptions & Ads', icon: CreditCard },
  { id: 'referrals', label: 'Referrals Management', icon: UserPlus },
  { id: 'analytics', label: 'Reporting & Analytics', icon: BarChart3 },
  { id: 'warnings', label: 'Warnings Management', icon: AlertTriangle },
  { id: 'support', label: 'Support Tools', icon: LifeBuoy },
  { id: 'usersupport', label: 'User Support Management', icon: Headset },
  { id: 'feedback', label: 'Feedback', icon: MessageSquareText },
  { id: 'banners', label: 'Banner Management', icon: ImageIcon },
  { id: 'broadcasts', label: 'Broadcast Management', icon: Megaphone },
  { id: 'admins', label: 'Admin Management', icon: UserCog },
  { id: 'settings', label: 'System Settings', icon: Settings },
  { id: 'profile', label: 'Profile', icon: UserRound },
];

const getPathTab = (pathname) => {
  const segment = pathname.replace(/^\//, '').split('/')[0] || '';
  if (segment === 'subchannels') return 'channels';
  if (segment === 'notifications') return 'notifications';
  return segment;
};

function TabRoute({ tab, fallbackTo, children, soft = false }) {
  const { canAccessTab } = useAuth();
  if (!canAccessTab(tab)) {
    if (soft) {
      return (
        <div className="w-full max-w-md mx-auto py-16 px-4 text-center space-y-3">
          <p className="text-sm text-fo-text font-medium">
            You do not have access to this section.
          </p>
          <p className="text-xs text-fo-subtle">
            Ask a super admin to grant the required tab, or go back to a section
            you can use.
          </p>
          <Link
            to={`/${fallbackTo}`}
            className="inline-flex text-xs font-semibold text-fo-accent hover:underline"
          >
            Back to dashboard
          </Link>
        </div>
      );
    }
    return <Navigate to={`/${fallbackTo}`} replace />;
  }
  return children;
}

const BADGE_TABS = new Set(['support', 'usersupport', 'feedback', 'analytics']);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { canAccessTab } = useAuth();
  const [navBadges, setNavBadges] = useState({});

  const allowedNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => canAccessTab(item.id)),
    [canAccessTab]
  );
 
  const defaultTab = allowedNavItems[0]?.id || 'profile';
  const pathTab = getPathTab(location.pathname);
  const activeTab =
    allowedNavItems.some((item) => item.id === pathTab) ? pathTab : defaultTab;

  useEffect(() => {
    let active = true;
    const needsBadges = allowedNavItems.some((item) => BADGE_TABS.has(item.id));
    if (!needsBadges) {
      setNavBadges({});
      return undefined;
    }

    const loadBadges = async () => {
      try {
        const data = await fetchAdminNavBadges();
        if (active) setNavBadges(data?.badges || {});
      } catch {
        if (active) setNavBadges({});
      }
    };

    loadBadges();
    const timer = setInterval(loadBadges, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [allowedNavItems, location.pathname]);

  const onGuidePage = pathTab === 'guide' || pathTab === 'user-guide';
  const navItems = useMemo(() => {
    const mapped = allowedNavItems.map((item) => ({
      ...item,
      isActive: !onGuidePage && activeTab === item.id,
      badge: BADGE_TABS.has(item.id) ? Number(navBadges[item.id]) || 0 : 0,
    }));
    const guides = [
      {
        id: 'guide',
        label: 'Admin Guide',
        icon: BookOpen,
        isActive: pathTab === 'guide',
        badge: 0,
      },
      {
        id: 'user-guide',
        label: 'User Guide',
        icon: BookOpen,
        isActive: pathTab === 'user-guide',
        badge: 0,
      },
    ];
    const profileIndex = mapped.findIndex((item) => item.id === 'profile');
    if (profileIndex === -1) return [...mapped, ...guides];
    return [
      ...mapped.slice(0, profileIndex),
      ...guides,
      ...mapped.slice(profileIndex),
    ];
  }, [allowedNavItems, activeTab, navBadges, onGuidePage, pathTab]);

  // Deep-link / unknown segment without access → first allowed tab
  if (
    pathTab &&
    pathTab !== 'notifications' &&
    !canAccessTab(pathTab) &&
    NAV_ITEMS.some((item) => item.id === pathTab)
  ) {
    return <Navigate to={`/${defaultTab}`} replace />;
  }

  return (
    <PanelShell
      navItems={navItems}
      onSelectNav={(id) => navigate(`/${id}`)}
      homeTo={`/${defaultTab}`}
      profileTo="/profile"
      notificationsTo="/notifications"
      logoutTo="/login"
    >
      <Suspense fallback={pageFallback}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={`/${defaultTab}`} replace />}
          />
          <Route
            path="notifications"
            element={
              <UserNotifications onBack={() => navigate(`/${defaultTab}`)} />
            }
          />
          <Route
            path="users"
            element={
              <TabRoute tab="users" fallbackTo={defaultTab}>
                <UserManagement />
              </TabRoute>
            }
          />
          <Route
            path="users/:id"
            element={
              <TabRoute tab="users" fallbackTo={defaultTab}>
                <UserDetail />
              </TabRoute>
            }
          />
          <Route
            path="communities"
            element={
              <TabRoute tab="communities" fallbackTo={defaultTab}>
                <CommunityManagement />
              </TabRoute>
            }
          />
          <Route
            path="communities/:id/posts/:postId"
            element={
              <TabRoute tab="communities" fallbackTo={defaultTab}>
                <AdminCommunityPostPage />
              </TabRoute>
            }
          />
          <Route
            path="communities/:id"
            element={
              <TabRoute tab="communities" fallbackTo={defaultTab}>
                <CommunityDetail />
              </TabRoute>
            }
          />
          <Route
            path="channels"
            element={
              <TabRoute tab="channels" fallbackTo={defaultTab}>
                <ChannelManagement />
              </TabRoute>
            }
          />
          <Route
            path="subchannels"
            element={
              <TabRoute tab="channels" fallbackTo={defaultTab}>
                <Navigate to="/channels?tab=subchannels" replace />
              </TabRoute>
            }
          />
          <Route
            path="moderation"
            element={
              <TabRoute tab="moderation" fallbackTo={defaultTab}>
                <ContentModeration />
              </TabRoute>
            }
          />
          <Route
            path="marketplace/:listingId"
            element={
              <TabRoute tab="marketplace" fallbackTo={defaultTab}>
                <AdminListingDetail />
              </TabRoute>
            }
          />
          <Route
            path="freelistings/:listingId"
            element={
              <TabRoute tab="freelistings" fallbackTo={defaultTab}>
                <AdminListingDetail freeListing />
              </TabRoute>
            }
          />
          <Route
            path="sponsorships"
            element={
              <TabRoute tab="sponsorships" fallbackTo={defaultTab}>
                <SponsorshipManagement />
              </TabRoute>
            }
          />
          <Route
            path="subscriptions"
            element={
              <TabRoute tab="subscriptions" fallbackTo={defaultTab}>
                <SubscriptionManagement />
              </TabRoute>
            }
          />
          <Route
            path="referrals"
            element={
              <TabRoute tab="referrals" fallbackTo={defaultTab}>
                <ReferralManagement />
              </TabRoute>
            }
          />
          <Route
            path="marketplace"
            element={
              <TabRoute tab="marketplace" fallbackTo={defaultTab}>
                <MarketplaceManagement />
              </TabRoute>
            }
          />
          <Route
            path="freelistings"
            element={
              <TabRoute tab="freelistings" fallbackTo={defaultTab}>
                <FreeListingManagement />
              </TabRoute>
            }
          />
          <Route
            path="stores"
            element={
              <TabRoute tab="stores" fallbackTo={defaultTab}>
                <StoreManagement />
              </TabRoute>
            }
          />
          <Route
            path="commentary"
            element={
              <TabRoute tab="commentary" fallbackTo={defaultTab}>
                <LiveEventManagement />
              </TabRoute>
            }
          />
          <Route
            path="watchgroups"
            element={
              <TabRoute tab="watchgroups" fallbackTo={defaultTab}>
                <WatchGroupManagement />
              </TabRoute>
            }
          />
          <Route
            path="analytics"
            element={
              <TabRoute tab="analytics" fallbackTo={defaultTab}>
                <ReportingAnalytics />
              </TabRoute>
            }
          />
          <Route
            path="warnings"
            element={
              <TabRoute tab="warnings" fallbackTo={defaultTab}>
                <WarningCenter />
              </TabRoute>
            }
          />
          <Route
            path="support"
            element={
              <TabRoute tab="support" fallbackTo={defaultTab}>
                <SupportTicketCenter />
              </TabRoute>
            }
          />
          <Route
            path="usersupport"
            element={
              <TabRoute tab="usersupport" fallbackTo={defaultTab}>
                <UserSupportManagement />
              </TabRoute>
            }
          />
          <Route
            path="feedback"
            element={
              <TabRoute tab="feedback" fallbackTo={defaultTab}>
                <FeedbackManagement />
              </TabRoute>
            }
          />
          <Route
            path="admins"
            element={
              <TabRoute tab="admins" fallbackTo={defaultTab}>
                <AdminManagement />
              </TabRoute>
            }
          />
          <Route
            path="banners"
            element={
              <TabRoute tab="banners" fallbackTo={defaultTab}>
                <BannerManagement />
              </TabRoute>
            }
          />
          <Route
            path="broadcasts"
            element={
              <TabRoute tab="broadcasts" fallbackTo={defaultTab}>
                <BroadcastManagement />
              </TabRoute>
            }
          />
          <Route
            path="settings"
            element={
              <TabRoute tab="settings" fallbackTo={defaultTab}>
                <SystemSettings />
              </TabRoute>
            }
          />
          <Route
            path="profile"
            element={
              <TabRoute tab="profile" fallbackTo={defaultTab}>
                <Profile />
              </TabRoute>
            }
          />
          <Route path="guide" element={<AdminGuidePage />} />
          <Route path="user-guide" element={<UserGuidePage />} />
          <Route path="*" element={<Navigate to={`/${defaultTab}`} replace />} />
        </Routes>
      </Suspense>
    </PanelShell>
  );
};

export default AdminDashboard;
