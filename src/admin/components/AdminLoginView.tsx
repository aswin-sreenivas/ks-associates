/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Administrator Login Screen (/admin/login)
 */

import React, { useEffect, useState } from 'react';
import { AppRoute } from '../../types/app';
import { AdminAuthMode } from '../../services/cmsService';
import { Icon } from '../../components/Icon';

interface AdminLoginViewProps {
  authMode: AdminAuthMode;
  needsSetup: boolean;
  ephemeralStorage: boolean;
  unavailableReason: string | null;
  authError: string | null;
  onLogin: (username: string, password: string) => Promise<boolean>;
  onSetupFirstRun: (username: string, password: string) => Promise<boolean>;
  onNavigate: (page: AppRoute, hashSection?: string) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  authMode,
  needsSetup,
  ephemeralStorage,
  unavailableReason,
  authError,
  onLogin,
  onSetupFirstRun,
  onNavigate,
}) => {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    if (!needsSetup) {
      setConfirmPasswordInput('');
    }
  }, [needsSetup]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    const trimmedUser = usernameInput.trim();
    if (!trimmedUser) {
      setLocalAuthError('Please enter the administrator username.');
      return;
    }
    if (!passwordInput) {
      setLocalAuthError('Please enter the administrator password.');
      return;
    }

    if (needsSetup) {
      if (passwordInput.length < 8) {
        setLocalAuthError('Create a password with at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setLocalAuthError('Password and confirmation do not match.');
        return;
      }
    }

    setIsAuthenticating(true);
    try {
      const ok = needsSetup
        ? await onSetupFirstRun(trimmedUser, passwordInput)
        : await onLogin(trimmedUser, passwordInput);
      if (ok) {
        setPasswordInput('');
        setConfirmPasswordInput('');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const combinedAuthError = localAuthError || authError;

  return (
    <div className="ks-page-wrap">
      <section className="ks-page-header mb-12">
        <div className="corporate-container">
          <div className="ks-page-header__inner">
            <span className="ks-kicker ks-kicker--light">Private Office Workspace</span>
            <h1 className="ks-page-header__title">K S Associates · Admin Login</h1>
            <p className="ks-page-header__desc">
              Sign in with your administrator credentials to manage published construction projects, engineering gallery visuals, and company credentials.
            </p>
          </div>
        </div>
      </section>

      <div className="corporate-container">
        <div className="max-w-lg mx-auto bg-white border border-[#292B27]/15 rounded-[2px] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-[#292B27]/10">
            <div className="w-11 h-11 rounded-[2px] bg-[#343A24] text-[#C6A65B] flex items-center justify-center shrink-0">
              <Icon name="lock" className="ks-icon ks-icon--lg" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-semibold text-[#343A24]">
                {needsSetup ? 'First-Run Administrator Setup' : 'Administrator Sign-In'}
              </h2>
              <p className="text-xs text-[#595B53]">
                {needsSetup
                  ? 'Set your initial portal username and password'
                  : 'Server-verified authentication with HTTP-only session cookie'}
              </p>
            </div>
          </div>

          {combinedAuthError && (
            <div
              role="alert"
              className="p-3.5 rounded-[2px] border border-[#DC2626]/30 bg-[#FEF2F2] text-xs text-[#991B1B] leading-relaxed"
            >
              {combinedAuthError}
            </div>
          )}

          {authMode === 'unavailable' && (
            <div
              role="status"
              className="p-3.5 rounded-[2px] border border-[#C6A65B]/45 bg-[#FAF8F2] text-xs text-[#4A4D46] leading-relaxed space-y-1.5"
            >
              <p>
                Live server authentication is available when running with the full-stack Node backend (`npm run dev` or `npm start`) or deployed with Vercel API functions.
              </p>
              {unavailableReason && (
                <p className="font-mono text-[11px] text-[#7D6326]">{unavailableReason}</p>
              )}
            </div>
          )}

          {needsSetup && (
            <div className="p-3.5 rounded-[2px] border border-[#343A24]/15 bg-[#F5F4EF] text-xs text-[#343A24] leading-relaxed space-y-1.5">
              <p>
                No predefined admin credentials were detected in server environment variables yet. Create the initial administrator username and password below, or set{' '}
                <code className="font-mono">ADMIN_USERNAME</code> and{' '}
                <code className="font-mono">ADMIN_PASSWORD</code> in Vercel Environment Variables.
              </p>
              {ephemeralStorage && (
                <p className="text-[#7D6326]">
                  Configure <code className="font-mono">ADMIN_USERNAME</code>,{' '}
                  <code className="font-mono">ADMIN_PASSWORD</code>, and{' '}
                  <code className="font-mono">SESSION_SECRET</code> in Vercel Project Settings for consistent sessions across deployments.
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Username</span>
              <input
                type="text"
                name="username"
                autoComplete="username"
                required
                minLength={3}
                maxLength={64}
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Enter admin username"
                className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
              />
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#292B27]">
                <label htmlFor="admin-password-input">
                  {needsSetup ? 'Create Password (min. 8 characters)' : 'Password'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-[11px] font-medium text-[#595B53] hover:text-[#292B27] underline"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                id="admin-password-input"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                required
                minLength={needsSetup ? 8 : 1}
                maxLength={128}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={needsSetup ? 'Create strong password' : 'Enter admin password'}
                className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
              />
            </div>

            {needsSetup && (
              <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
                <span>Confirm Password</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={isAuthenticating || authMode === 'unavailable'}
              className="ks-btn ks-btn--gold w-full justify-center"
            >
              <Icon name="shield-check" className="ks-icon ks-icon--md" />
              {isAuthenticating
                ? 'Verifying...'
                : needsSetup
                  ? 'Save Admin Credentials & Sign In'
                  : 'Sign In to Admin Portal'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#292B27]/10 flex items-center justify-between text-xs text-[#595B53]">
            <span>Protected Admin Portal</span>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="ks-link-action"
            >
              Back to Website
              <Icon name="arrow-right" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
