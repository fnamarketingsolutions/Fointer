import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import {
  LuArrowLeft as ArrowLeft,
} from 'react-icons/lu';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  signupUser,
  resendVerificationEmail,
  verifyEmailOtp,
  checkUsernameAvailability,
} from '../../../api/auth';
import { useAuth } from '../../../context/AuthContext';
import { useSocialAuth } from '../hooks/useSocialAuth';
import { useToast } from '../../../shared/components/feedback/ToastContext';
import SocialAuthButtons from './SocialAuthButtons';
import BrandLogo from '../../../shared/components/BrandLogo';
import ThemeToggle from '../../../shared/components/ThemeToggle';
import { displayImageUrl } from '../../../shared/utils/imageUrl';
import { getPostAuthPath } from '../../../shared/lib/roles';
import {
  captureReferralCode,
  captureReferralFromLocation,
  clearStoredReferralCode,
  getStoredReferralCode,
  normalizeReferralCode,
} from '../../../shared/lib/referralCapture';
import { storeUrlForCurrentDevice } from '../../../shared/lib/appStoreLinks';

const STEPS = [
  { id: 'account', label: 'Account' },
  { id: 'verify', label: 'Verify' },
];

const sanitizeUsernameInput = (value) =>
  String(value || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 30);

const suggestFromName = (name) => {
  const parts = String(name || '')
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0].slice(0, 30);
  return `${parts[0]}_${parts[1]}`.slice(0, 30);
};

export default function SignUp() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginSuccess } = useAuth();
  const { showToast } = useToast();
  const {
    loading: socialLoading,
    error: socialError,
    setError: setSocialError,
    pendingVerification,
    clearPendingVerification,
    handleGoogleCredential,
    handleFacebookAuth,
  } = useSocialAuth();

  const [step, setStep] = useState('account');
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    referralCode: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState({
    checking: false,
    available: null,
    message: '',
    suggestions: [],
  });
  const usernameCheckRef = useRef(0);
  const usernameTouchedRef = useRef(false);

  const activeVerificationEmail = verificationEmail || pendingVerification?.email || '';

  useEffect(() => {
    const fromUrl = captureReferralFromLocation(searchParams.toString());
    const stored = fromUrl || getStoredReferralCode();
    if (stored) {
      setFormData((current) =>
        current.referralCode ? current : { ...current, referralCode: stored }
      );
    }

    const stayOnWebsite = searchParams.get('web') === '1';
    const codeFromLink = normalizeReferralCode(
      searchParams.get('ref') || searchParams.get('referral')
    );
    if (!stayOnWebsite && codeFromLink) {
      const storeUrl = storeUrlForCurrentDevice(codeFromLink);
      if (storeUrl) window.location.replace(storeUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    if (socialError) showToast(socialError);
  }, [socialError, showToast]);

  useEffect(() => {
    if (pendingVerification?.email) {
      setVerificationEmail(pendingVerification.email);
      setStep('verify');
    }
  }, [pendingVerification]);

  const stepIndex = useMemo(
    () => Math.max(0, STEPS.findIndex((item) => item.id === step)),
    [step]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'referralCode') {
      const cleaned = String(value || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 32);
      setFormData((current) => ({ ...current, referralCode: cleaned }));
      const normalized = normalizeReferralCode(cleaned);
      if (normalized) captureReferralCode(normalized);
      else clearStoredReferralCode();
      return;
    }
    if (name === 'username') {
      usernameTouchedRef.current = true;
      setFormData((current) => ({
        ...current,
        username: sanitizeUsernameInput(value),
      }));
      return;
    }
    if (name === 'name') {
      const nextName = value;
      setFormData((current) => {
        const next = { ...current, name: nextName };
        if (!usernameTouchedRef.current || !current.username.trim()) {
          next.username = suggestFromName(nextName);
        }
        return next;
      });
      return;
    }
    setFormData((current) => ({ ...current, [name]: value }));
  };

  useEffect(() => {
    const username = formData.username.trim();
    if (step !== 'account' || username.length < 3) {
      setUsernameStatus({
        checking: false,
        available: null,
        message: '',
        suggestions: [],
      });
      return undefined;
    }

    const requestId = ++usernameCheckRef.current;
    setUsernameStatus((current) => ({ ...current, checking: true }));
    const timer = window.setTimeout(async () => {
      try {
        const data = await checkUsernameAvailability({
          username,
          name: formData.name,
        });
        if (requestId !== usernameCheckRef.current) return;
        setUsernameStatus({
          checking: false,
          available: Boolean(data?.available),
          message: data?.message || '',
          suggestions: Array.isArray(data?.suggestions) ? data.suggestions : [],
        });
      } catch (error) {
        if (requestId !== usernameCheckRef.current) return;
        setUsernameStatus({
          checking: false,
          available: false,
          message:
            error?.response?.data?.message ||
            'Could not check username. Try again.',
          suggestions: Array.isArray(error?.response?.data?.suggestions)
            ? error.response.data.suggestions
            : [],
        });
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [formData.username, formData.name, step]);

  const applySuggestedUsername = (value) => {
    usernameTouchedRef.current = true;
    setFormData((current) => ({
      ...current,
      username: sanitizeUsernameInput(value),
    }));
  };

  const validateAccount = () => {
    if (!formData.username.trim() || !formData.name.trim() || !formData.email.trim()) {
      showToast('Please fill in all account fields.');
      return false;
    }
    if (formData.username.trim().length < 3) {
      showToast('Username must be at least 3 characters.');
      return false;
    }
    if (usernameStatus.available === false) {
      showToast(
        usernameStatus.message ||
          "Choose a different username. It's already taken."
      );
      return false;
    }
    if (formData.password.length < 8) {
      showToast('Password must be at least 8 characters.');
      return false;
    }
    if (
      !/[a-z]/.test(formData.password) ||
      !/[A-Z]/.test(formData.password) ||
      !/\d/.test(formData.password)
    ) {
      showToast(
        'Password must include uppercase, lowercase, and a number.'
      );
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAccount()) return;

    setEmailLoading(true);
    setSocialError('');
    clearPendingVerification();

    try {
      const payload = {
        username: formData.username.trim(),
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      };
      const referralCode =
        normalizeReferralCode(formData.referralCode) || getStoredReferralCode();
      if (referralCode) payload.referralCode = referralCode;
      const response = await signupUser(payload);
      if (response?.success) {
        clearStoredReferralCode();
        setVerificationEmail(response?.email || formData.email);
        setOtp('');
        setStep('verify');
        showToast(
          response?.message || 'Account created. Enter the OTP sent to your email.'
        );
      } else {
        showToast(response?.message || 'Sign up failed.');
      }
    } catch (error) {
      const data = error?.response?.data;
      if (Array.isArray(data?.suggestions) && data.suggestions.length) {
        setUsernameStatus({
          checking: false,
          available: false,
          message: data.message || "Choose a different username. It's already taken.",
          suggestions: data.suggestions,
        });
      }
      showToast(data?.message || 'Sign up failed. Please try again.');
    } finally {
      setEmailLoading(false);
    }
  };

  const handleResend = async () => {
    if (!activeVerificationEmail) return;

    setResendLoading(true);

    try {
      const response = await resendVerificationEmail(activeVerificationEmail);
      showToast(response?.message || 'OTP sent again.');
    } catch (error) {
      showToast(error?.response?.data?.message || 'Could not resend OTP.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!activeVerificationEmail || otp.length !== 6) return;

    setVerifyLoading(true);

    try {
      const response = await verifyEmailOtp(activeVerificationEmail, otp);
      if (response?.success && response.user) {
        const ok = loginSuccess(response.user);
        if (!ok) {
          showToast('Admin accounts must sign in through the admin portal.');
          return;
        }
        navigate(getPostAuthPath(response));
      }
    } catch (error) {
      showToast(error?.response?.data?.message || 'OTP verification failed.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-lg bg-fo-surface-hover border border-fo-border text-fo-auth-fg placeholder-fo-auth-muted focus:outline-none focus:border-fo-brand transition-all text-sm';

  const stepTitle = step === 'account' ? 'Create an Account' : 'Verify your email';

  const stepSubtitle =
    step === 'account'
      ? 'Enter your details to register and get started.'
      : `Enter the 6-digit OTP sent to ${activeVerificationEmail}.`;

  return (
    <div className="auth-page relative min-h-screen w-full flex flex-col md:flex-row font-sans overflow-x-hidden">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <div
        className="auth-hero relative md:w-1/2 w-full min-h-[450px] md:min-h-screen flex flex-col justify-between p-8 md:p-14 bg-cover bg-center overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(19, 13, 8, 0.65), rgba(19, 13, 8, 0.85)), url('${displayImageUrl("https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=60&w=640&auto=format&fit=crop", 640)}')`,
        }}
      >
        <div>
          <BrandLogo />
          <h1 className="auth-hero-title text-4xl md:text-6xl font-serif leading-tight mt-6">
            Connect. Engage.<br />
            <span className="italic font-normal">Grow.</span>
          </h1>
        </div>

        <div className="mt-12 md:mt-0 space-y-6">
          <p className="auth-hero-lead text-sm md:text-base max-w-md leading-relaxed font-light">
          A community for every interest. 
Discover your people. Find where you belong.  </p>

          <div className="auth-hero-separator pt-4 border-t flex items-center space-x-3">
            <div className="flex -space-x-2 overflow-hidden">
              {["AA", "VS", "MK"].map((initials) => (
                <span
                  key={initials}
                  className="auth-hero-avatar inline-flex h-8 w-8 items-center justify-center rounded-full ring-2 text-[10px] font-semibold uppercase"
                  aria-hidden="true"
                >
                  {initials}
                </span>  
              ))}
            </div>
            <span className="auth-hero-meta text-xs font-medium">
              <strong>12k+</strong> Users active today
            </span>
          </div>
        </div>
      </div>

      <div className="md:w-1/2 w-full flex flex-col justify-between p-8 md:p-14">
        <div className="max-w-md w-full mx-auto my-auto py-8">
          <div className="mb-8">
            <button
              onClick={() => {
                if (step === 'verify' && !pendingVerification) setStep('account');
                else window.history.back();
              }}
              className="mb-4 inline-flex items-center text-xs font-medium text-fo-text hover:text-fo-brand transition-colors group cursor-pointer border-b border-fo-border hover:border-fo-brand pb-1 gap-1"
              aria-label="Go back"
            >
              <div className="transition-all">
                <ArrowLeft className="w-4 h-4 text-fo-text group-hover:text-fo-brand group-hover:-translate-x-0.5 transition-transform" />
              </div>
              <span className="tracking-wide text-fo-text group-hover:text-fo-brand transition-colors">
                {step === 'account' ? 'Go Back' : 'Back'}
              </span>
            </button>

            <div className="flex items-center gap-2 mb-5" aria-label="Signup progress">
              {STEPS.map((item, index) => {
                const active = index === stepIndex;
                const done = index < stepIndex;
                return (
                  <React.Fragment key={item.id}>
                    {index > 0 ? (
                      <div
                        className={`h-px flex-1 ${done || active ? 'bg-fo-brand/50' : 'bg-fo-border'}`}
                      />
                    ) : null}
                    <div className="flex flex-col items-center gap-1 min-w-[4.5rem]">
                      <span
                        className={`w-7 h-7 rounded-full text-[11px] font-semibold inline-flex items-center justify-center border ${
                          active
                            ? 'bg-fo-brand text-fo-brand-fg border-fo-brand'
                            : done
                              ? 'bg-fo-brand/15 text-fo-brand border-fo-brand/40'
                              : 'bg-fo-surface-hover text-fo-subtle border-fo-border'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-wide ${
                          active ? 'text-fo-text font-semibold' : 'text-fo-subtle'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            <h2 className="text-3xl font-serif text-fo-text">{stepTitle}</h2>
            <p className="text-xs text-fo-subtle mt-2">{stepSubtitle}</p>
          </div>

          {step === 'account' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-fo-muted uppercase tracking-wider mb-1.5">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="john_doe"
                  autoComplete="username"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  minLength={3}
                  maxLength={30}
                  className={`${inputClass} lowercase`}
                />
                <p className="mt-1.5 text-[11px] text-fo-subtle">
                  Lowercase only. Letters, numbers, underscores, and dots. No
                  spaces.
                </p>
                {usernameStatus.checking ? (
                  <p className="mt-1.5 text-[11px] text-fo-subtle">
                    Checking username…
                  </p>
                ) : null}
                {!usernameStatus.checking &&
                usernameStatus.available === true ? (
                  <p className="mt-1.5 text-[11px] text-emerald-600">
                    Username is available.
                  </p>
                ) : null}
                {!usernameStatus.checking &&
                usernameStatus.available === false ? (
                  <div className="mt-1.5 space-y-1.5">
                    <p className="text-[11px] text-red-500">
                      {usernameStatus.message ||
                        "Choose a different username. It's already taken."}
                    </p>
                    {usernameStatus.suggestions.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-[11px] text-fo-subtle">
                          Try:
                        </span>
                        {usernameStatus.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => applySuggestedUsername(suggestion)}
                            className="rounded-full border border-fo-border px-2 py-0.5 text-[11px] text-fo-text hover:border-fo-brand hover:text-fo-brand"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div>
                <label className="block text-xs font-medium text-fo-muted uppercase tracking-wider mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-fo-muted uppercase tracking-wider mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-fo-muted uppercase tracking-wider mb-1.5">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 8 chars, upper, lower, number"
                    required
                    minLength={8}
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-fo-subtle hover:text-fo-brand transition-colors"
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-fo-muted uppercase tracking-wider mb-1.5">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    required
                    minLength={8}
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-fo-subtle hover:text-fo-brand transition-colors"
                  >
                    {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-fo-muted uppercase tracking-wider mb-1.5">
                  Referral code{' '}
                  <span className="normal-case tracking-normal text-fo-subtle">
                    (optional)
                  </span>
                </label>
                <input
                  type="text"
                  name="referralCode"
                  value={formData.referralCode}
                  onChange={handleChange}
                  placeholder="Enter a friend's invite code"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={32}
                  className={`${inputClass} uppercase tracking-wider`}
                />
                <p className="mt-1.5 text-[11px] text-fo-subtle">
                  Have an invite link or code? Paste the code here — or open their
                  link and it will fill in automatically.
                </p>
              </div>

              <SocialAuthButtons
                primarySlot={
                  <button
                    type="submit"
                    disabled={emailLoading}
                    className="w-full py-3 px-4 bg-fo-brand text-fo-brand-fg font-bold text-sm rounded-lg hover:bg-fo-brand-hover transition-colors shadow-md shadow-fo-brand/10 active:scale-[0.98] disabled:opacity-50"
                  >
                    {emailLoading ? 'Creating account…' : 'Create account'}
                  </button>
                }
                onGoogleCredential={handleGoogleCredential}
                onFacebookClick={handleFacebookAuth}
                googleLoading={socialLoading.google}
                facebookLoading={socialLoading.facebook}
              />
            </form>
          ) : null}

          {step === 'verify' ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-fo-muted uppercase tracking-wider mb-1.5">
                  6-Digit OTP
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  required
                  className={`${inputClass} text-center tracking-[0.35em] text-lg`}
                />
              </div>

              <button
                type="submit"
                disabled={verifyLoading || otp.length !== 6}
                className="w-full py-3 px-4 bg-fo-brand text-fo-brand-fg font-bold text-sm rounded-lg hover:bg-fo-brand-hover transition-colors shadow-md shadow-fo-brand/10 active:scale-[0.98] disabled:opacity-50"
              >
                {verifyLoading ? 'Verifying...' : 'Verify & Login'}
              </button>
            </form>
          ) : null}

          <p className="text-center text-xs text-fo-subtle mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-fo-brand hover:underline font-medium">
              Log in
            </Link>
          </p>

          {step === 'verify' && activeVerificationEmail ? (
            <div className="mt-4 text-center text-xs text-fo-subtle">
              Didn&apos;t get the OTP?{' '}
              <button
                type="button"
                onClick={handleResend}
                disabled={resendLoading}
                className="text-fo-brand hover:underline font-medium disabled:opacity-50"
              >
                {resendLoading ? 'Sending...' : 'Resend OTP'}
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-fo-border text-[11px] text-fo-subtle gap-2">
          <span>© 2026 Fointer</span>
          <div className="flex space-x-4">
            <Link to="/privacy-policy" className="hover:text-fo-muted transition-colors">Privacy</Link>
            <Link to="/terms-and-conditions" className="hover:text-fo-muted transition-colors">Terms</Link>
            <Link to="/user-delete" className="hover:text-fo-muted transition-colors">Delete account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
