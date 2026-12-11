import api from '../../../shared/services/http/client';

export const fetchUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const updateUserStatus = async (userId, status) => {
  const response = await api.patch(`/admin/users/${userId}/status`, {
    status,
  });
  return response.data;
};

export const fetchAdminUserDetail = async (userId) => {
  const response = await api.get(`/admin/users/${userId}/detail`);
  return response.data;
};

export const fetchAdminCommunityDetail = async (communityId) => {
  const response = await api.get(`/admin/communities/${communityId}/detail`);
  return response.data;
};

export const fetchSystemSettings = async () => {
  const response = await api.get('/admin/settings');
  return response.data;
};

export const updateSystemSettings = async (payload) => {
  const response = await api.patch('/admin/settings', payload);
  return response.data;
};

export const fetchAdminChannels = async (params = {}) => {
  const response = await api.get('/admin/channels', { params });
  return response.data;
};

export const createAdminChannel = async (payload) => {
  const response = await api.post('/admin/channels', payload);
  return response.data;
};

export const updateAdminChannel = async (channelId, payload) => {
  const response = await api.put(`/admin/channels/${channelId}`, payload);
  return response.data;
};

export const fetchAdminSubchannels = async (params = {}) => {
  const response = await api.get('/admin/subchannels', { params });
  return response.data;
};

export const createAdminSubchannel = async (payload) => {
  const response = await api.post('/admin/subchannels', payload);
  return response.data;
};

export const updateAdminSubchannel = async (subchannelId, payload) => {
  const response = await api.put(`/admin/subchannels/${subchannelId}`, payload);
  return response.data;
};

export const fetchAdminNavBadges = async () => {
  const response = await api.get('/admin/nav-badges');
  return response.data;
};

export const fetchAdminSupportTickets = async (params = {}) => {
  const response = await api.get('/admin/support', { params });
  return response.data;
};

export const updateAdminSupportTicketStatus = async (ticketId, payload) => {
  const body =
    typeof payload === "string" ? { status: payload } : payload || {};
  const response = await api.patch(`/admin/support/${ticketId}/status`, body);
  return response.data;
};

export const fetchAdminLiveEvents = async (params = {}) => {
  const response = await api.get('/admin/live-events', { params });
  return response.data;
};

export const endAdminLiveEvent = async (eventId) => {
  const response = await api.post(`/admin/live-events/${eventId}/end`);
  return response.data;
};

export const deleteAdminLiveEvent = async (eventId) => {
  const response = await api.delete(`/admin/live-events/${eventId}`);
  return response.data;
};

export const fetchAdminLiveMessages = async (eventId, params = {}) => {
  const response = await api.get(`/admin/live-events/${eventId}/messages`, {
    params,
  });
  return response.data;
};

export const deleteAdminLiveMessage = async (eventId, messageId) => {
  const response = await api.delete(
    `/admin/live-events/${eventId}/messages/${messageId}`
  );
  return response.data;
};

export const fetchAdminWatchGroups = async (params = {}) => {
  const response = await api.get('/admin/watch-groups', { params });
  return response.data;
};

export const deleteAdminWatchGroup = async (groupId) => {
  const response = await api.delete(`/admin/watch-groups/${groupId}`);
  return response.data;
};

export const fetchAdminWatchMessages = async (groupId, params = {}) => {
  const response = await api.get(`/admin/watch-groups/${groupId}/messages`, {
    params,
  });
  return response.data;
};

export const deleteAdminWatchMessage = async (groupId, messageId) => {
  const response = await api.delete(
    `/admin/watch-groups/${groupId}/messages/${messageId}`
  );
  return response.data;
};

export const fetchAdminWatchParticipants = async (groupId) => {
  const response = await api.get(`/admin/watch-groups/${groupId}/participants`);
  return response.data;
};

export const removeAdminWatchParticipant = async (groupId, memberId) => {
  const response = await api.delete(
    `/admin/watch-groups/${groupId}/participants/${memberId}`
  );
  return response.data;
};

export const fetchAdminModerationPosts = async (params = {}) => {
  const response = await api.get('/admin/moderation/posts', { params });
  return response.data;
};

export const deleteAdminModerationPost = async (postId) => {
  const response = await api.delete(`/admin/moderation/posts/${postId}`);
  return response.data;
};

export const fetchAdminModerationComments = async (params = {}) => {
  const response = await api.get('/admin/moderation/comments', { params });
  return response.data;
};

export const deleteAdminModerationComment = async (commentId) => {
  const response = await api.delete(`/admin/moderation/comments/${commentId}`);
  return response.data;
};

export const fetchAdminReports = async (params = {}) => {
  const response = await api.get('/admin/reports', { params });
  return response.data;
};

export const updateAdminReport = async (reportId, payload) => {
  const response = await api.patch(`/admin/reports/${reportId}`, payload);
  return response.data;
};

export const fetchAdminAnalytics = async () => {
  const response = await api.get('/admin/analytics');
  return response.data;
};

export const fetchAdminTraffic = async (params = {}) => {
  const response = await api.get('/admin/traffic', { params });
  return response.data;
};

export const fetchAdminTrafficUser = async (userId, params = {}) => {
  const response = await api.get(
    `/admin/traffic/users/${encodeURIComponent(userId)}`,
    { params }
  );
  return response.data;
};

export const fetchAdminMarketplaceListings = async (params = {}) => {
  const response = await api.get('/admin/marketplace/listings', { params });
  return response.data;
};

export const fetchAdminFreeListings = async (params = {}) => {
  const response = await api.get('/admin/free-listings', { params });
  return response.data;
};

export const fetchAdminFreeListing = async (id) => {
  const response = await api.get(`/admin/free-listings/${id}`);
  return response.data;
};

export const updateAdminFreeListing = async (id, payload) => {
  const response = await api.patch(`/admin/free-listings/${id}`, payload);
  return response.data;
};

export const removeAdminFreeListing = async (id) => {
  const response = await api.post(`/admin/free-listings/${id}/remove`);
  return response.data;
};

export const restoreAdminFreeListing = async (id) => {
  const response = await api.post(`/admin/free-listings/${id}/restore`);
  return response.data;
};

export const warnAdminFreeListingSeller = async (id, payload) => {
  const response = await api.post(`/admin/free-listings/${id}/warn`, payload);
  return response.data;
};

export const fetchAdminMarketplaceListing = async (id) => {
  const response = await api.get(`/admin/marketplace/listings/${id}`);
  return response.data;
};

export const updateAdminMarketplaceListing = async (id, payload) => {
  const response = await api.patch(`/admin/marketplace/listings/${id}`, payload);
  return response.data;
};

export const removeAdminMarketplaceListing = async (id) => {
  const response = await api.post(`/admin/marketplace/listings/${id}/remove`);
  return response.data;
};

export const restoreAdminMarketplaceListing = async (id) => {
  const response = await api.post(`/admin/marketplace/listings/${id}/restore`);
  return response.data;
};

export const warnAdminMarketplaceSeller = async (id, payload) => {
  const response = await api.post(`/admin/marketplace/listings/${id}/warn`, payload);
  return response.data;
};

export const fetchAdminReportedConversations = async () => {
  const response = await api.get('/admin/marketplace/reported-conversations');
  return response.data;
};

export const fetchAdminConversationMessages = async (id) => {
  const response = await api.get(`/admin/conversations/${id}/messages`);
  return response.data;
};

export const fetchAdminSponsorshipData = async () => {
  const response = await api.get('/marketplace/admin/sponsorships');
  return response.data;
};

export const fetchAdminReferrals = async (params = {}) => {
  const response = await api.get('/referrals/admin', { params });
  return response.data;
};

export const assignAdminReferral = async (payload) => {
  const response = await api.post('/referrals/admin/assign', payload);
  return response.data;
};

export const createSponsoredPackage = async (payload) => {
  const response = await api.post('/marketplace/admin/sponsorship-packages', payload);
  return response.data;
};

export const updateSponsoredPackage = async (id, payload) => {
  const response = await api.patch(`/marketplace/admin/sponsorship-packages/${id}`, payload);
  return response.data;
};

export const deleteSponsoredPackage = async (id) => {
  const response = await api.delete(`/marketplace/admin/sponsorship-packages/${id}`);
  return response.data;
};

export const updateSponsoredCommission = async (communitySponsoredCommissionPercent) => {
  const response = await api.patch('/marketplace/admin/sponsorship-settings', {
    communitySponsoredCommissionPercent,
  });
  return response.data;
};

export const fetchAdmins = async (params = {}) => {
  const response = await api.get('/admin/admins', { params });
  return response.data;
};

export const createAdmin = async (payload) => {
  const response = await api.post('/admin/admins', payload);
  return response.data;
};

export const updateAdminTabs = async (adminId, adminTabs) => {
  const response = await api.patch(`/admin/admins/${adminId}/tabs`, {
    adminTabs,
  });
  return response.data;
};

export const updateAdminSuper = async (adminId, payload) => {
  const response = await api.patch(`/admin/admins/${adminId}/super`, payload);
  return response.data;
};

export const fetchAdminWarnings = async (params = {}) => {
  const response = await api.get('/admin/warnings', { params });
  return response.data;
};

export const fetchWarningPolicy = async () => {
  const response = await api.get('/admin/warnings/policy');
  return response.data;
};

export const createAdminWarning = async (payload) => {
  const response = await api.post('/admin/warnings', payload);
  return response.data;
};

export const fetchAdminBanners = async () => {
  const response = await api.get('/admin/banners');
  return response.data;
};

export const createAdminBanner = async (payload) => {
  const response = await api.post('/admin/banners', payload);
  return response.data;
};

export const updateAdminBanner = async (id, payload) => {
  const response = await api.patch(`/admin/banners/${id}`, payload);
  return response.data;
};

export const deleteAdminBanner = async (id) => {
  const response = await api.delete(`/admin/banners/${id}`);
  return response.data;
};

export const fetchAdminBroadcasts = async () => {
  const response = await api.get('/admin/broadcasts');
  return response.data;
};

export const sendAdminBroadcast = async (payload) => {
  const response = await api.post('/admin/broadcasts', payload);
  return response.data;
};

export const fetchAdminUserSupportCategories = async () => {
  const response = await api.get('/admin/user-support/categories');
  return response.data;
};

export const createAdminUserSupportCategory = async (payload) => {
  const response = await api.post('/admin/user-support/categories', payload);
  return response.data;
};

export const updateAdminUserSupportCategory = async (id, payload) => {
  const response = await api.patch(
    `/admin/user-support/categories/${id}`,
    payload
  );
  return response.data;
};

export const fetchAdminUserSupportRequests = async (params = {}) => {
  const response = await api.get('/admin/user-support/requests', { params });
  return response.data;
};

export const updateAdminUserSupportRequestStatus = async (id, status) => {
  const response = await api.patch(`/admin/user-support/requests/${id}/status`, {
    status,
  });
  return response.data;
};

export const fetchAdminFeedbackCategories = async () => {
  const response = await api.get('/admin/feedback/categories');
  return response.data;
};

export const createAdminFeedbackCategory = async (payload) => {
  const response = await api.post('/admin/feedback/categories', payload);
  return response.data;
};

export const updateAdminFeedbackCategory = async (id, payload) => {
  const response = await api.patch(
    `/admin/feedback/categories/${id}`,
    payload
  );
  return response.data;
};

export const fetchAdminFeedback = async (params = {}) => {
  const response = await api.get('/admin/feedback', { params });
  return response.data;
};

export const updateAdminFeedback = async (id, payload) => {
  const response = await api.patch(`/admin/feedback/${id}`, payload);
  return response.data;
};

export const fetchAdminSubscriptionPlans = async () => {
  const response = await api.get('/admin/subscriptions/plans');
  return response.data;
};

export const upsertAdminSubscriptionPlan = async (payload) => {
  const response = await api.put('/admin/subscriptions/plans', payload);
  return response.data;
};

export const fetchAdminSubscribers = async (params = {}) => {
  const response = await api.get('/admin/subscriptions/subscribers', { params });
  return response.data;
};

export const fetchAdminSubscriptionTransactions = async (params = {}) => {
  const response = await api.get('/admin/subscriptions/transactions', {
    params,
  });
  return response.data;
};

export const fetchAdminAdsSettings = async () => {
  const response = await api.get('/admin/subscriptions/ads');
  return response.data;
};

export const updateAdminAdsSettings = async (payload) => {
  const response = await api.put('/admin/subscriptions/ads', payload);
  return response.data;
};

export const fetchAdminAdCampaigns = async (params = {}) => {
  const response = await api.get('/admin/subscriptions/ads/campaigns', {
    params,
  });
  return response.data;
};

export const createAdminAdCampaign = async (payload) => {
  const response = await api.post('/admin/subscriptions/ads/campaigns', payload);
  return response.data;
};

export const updateAdminAdCampaign = async (id, payload) => {
  const response = await api.put(
    `/admin/subscriptions/ads/campaigns/${id}`,
    payload
  );
  return response.data;
};

export const deleteAdminAdCampaign = async (id) => {
  const response = await api.delete(
    `/admin/subscriptions/ads/campaigns/${id}`
  );
  return response.data;
};

export const fetchAdminSubscriptionIntegration = async () => {
  const response = await api.get('/admin/subscriptions/integration');
  return response.data;
};

export const fetchAdminStores = async (params = {}) => {
  const response = await api.get('/stores/admin', { params });
  return response.data;
};

export const suspendAdminStore = async (id) => {
  const response = await api.post(`/stores/admin/${id}/suspend`);
  return response.data;
};

export const restoreAdminStore = async (id) => {
  const response = await api.post(`/stores/admin/${id}/restore`);
  return response.data;
};
