import api from '../../../shared/services/http/client';

export const signupUser = async (data) => {
  const response = await api.post(`/auth/signup`, data);
  return response.data;
};

export const checkUsernameAvailability = async ({ username, name } = {}) => {
  const response = await api.get('/auth/username-available', {
    params: {
      username: String(username || '').trim(),
      name: String(name || '').trim(),
    },
  });
  return response.data;
};

export const loginUser = async (data) => {
  const response = await api.post(`/auth/login`, data);
  return response.data;
};

export const verifyEmailOtp = async (email, otp) => {
  const response = await api.post(`/auth/verify-email-otp`, { email, otp });
  return response.data;
};

export const resendVerificationEmail = async (email) => {
  const response = await api.post(`/auth/resend-verification`, { email });
  return response.data;
};

export const requestPasswordReset = async (email) => {
  const response = await api.post(`/auth/forgot-password`, { email });
  return response.data;
};

export const resetPassword = async ({ email, otp, password, confirmPassword }) => {
  const response = await api.post(`/auth/reset-password`, {
    email,
    otp,
    password,
    confirmPassword,
  });
  return response.data;
};

export const googleAuth = async (token, referralCode) => {
  const body = { token };
  if (referralCode) body.referralCode = referralCode;
  const response = await api.post(`/auth/google`, body);
  return response.data;
};

export const facebookAuth = async (accessToken, referralCode) => {
  const body = { accessToken };
  if (referralCode) body.referralCode = referralCode;
  const response = await api.post(`/auth/facebook`, body);
  return response.data;
};

export const getMe = async () => {
  const response = await api.get(`/auth/me`);
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post(`/auth/logout`);
  return response.data;
};
