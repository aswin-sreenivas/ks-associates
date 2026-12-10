/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Administrator Login Screen (/admin/login)
 */

import React, { useState } from 'react';
import { AppRoute } from '../../types/app';
import { Icon } from '../../components/Icon';

interface AdminLoginViewProps {
  authError: string | null;
  onLogin: (username: string, password: string) => Promise<boolean>;
  onNavigate: (page: AppRoute, hashSection?: string) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  authError,
  onLogin,
  onNavigate,
}) => {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    const trimmedUser = usernameInput.trim();
    if (!trimmedUser) {
      setLocalAuthError('Please enter your username.');
      return;
    }
    if (!passwordInput) {
      setLocalAuthError('Please enter your password.');
      return;
    }

    setIsAuthenticating(true);
    try {
      const ok = await onLogin(trimmedUser, passwordInput);
      if (ok) {
        setPasswordInput('');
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
                Administrator Sign-In
              </h2>
              <p className="text-xs text-[#595B53]">
                Enter your username and password to open the admin portal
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

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-xs font-semibold text-[#292B27]">
              <span>Username</span>
              <input
                type="text"
                name="username"
                autoComplete="username"
                required
                maxLength={64}
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Enter username"
                className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
              />
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#292B27]">
                <label htmlFor="admin-password-input">Password</label>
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
                autoComplete="current-password"
                required
                maxLength={128}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password"
                className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#292B27]/20 rounded-[2px] font-normal text-sm text-[#292B27] focus:outline-none focus:border-[#343A24]"
              />
            </div>

            <button
              type="submit"
              disabled={isAuthenticating}
              className="ks-btn ks-btn--gold w-full justify-center"
            >
              <Icon name="shield-check" className="ks-icon ks-icon--md" />
              {isAuthenticating ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#292B27]/10 flex items-center justify-between text-xs text-[#595B53]">
            <span>Admin Portal</span>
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
