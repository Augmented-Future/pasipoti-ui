/**
 * DEV ONLY. Drop-in stand-in for `@augmented-future/auth-web` used when an app is started with
 * VITE_DEV_NO_AUTH=1 (see vite-dev-no-auth.mjs). Always "signed in" as a fake user, no Keycloak,
 * no redirects, no 2FA. Never bundled into a production build (the plugin only runs on `vite serve`).
 * Stateless on purpose: no hooks, so it works whichever React instance resolves it.
 */
import { createElement as h, Fragment, type ReactNode } from 'react';
// The "Still there?" window is the real one, so that it can be looked at inside an app with that app's own words.
import { IdlePrompt, type IdlePromptOptions } from '../../learnershood-auth/packages/auth-web/src/IdlePrompt';

export { useInUse, inUseFor } from '../../learnershood-auth/packages/auth-web/src/idle';

export const DEV_USER = {
  id: 'dev-user-0001',
  email: 'dev@pasipoti.local',
  firstName: 'Dev',
  lastName: 'User',
  name: 'Dev User',
  username: 'dev.user',
  roles: ['admin', 'user', 'owner', 'teacher', 'student', 'parent', 'creator'],
  raw: { sub: 'dev-user-0001', email: 'dev@pasipoti.local', devNoAuth: true } as Record<string, unknown>,
};
/** Unsigned, but shaped like the real thing: apps read the person's id and email from the token. */
export const DEV_TOKEN = `dev.${btoa(JSON.stringify({ ...DEV_USER.raw, given_name: 'Dev', family_name: 'User' }))}.dev`;
export const RETURN_TO_KEY = 'ls_auth_return_to';
export const SESSION_KEY = 'ls_auth_session';
export const ACCOUNTS_KEY = 'ls_auth_accounts';
export const ACTIVE_ACCOUNT_EVENT = 'pasipoti:active-account';
export const DEFAULT_BROKER_URL = 'https://auth.pasipoti.com/broker';
export const resolveBrokerUrl = (u?: string) => u;

const noop = () => {};
const authValue = {
  mode: 'legacy' as const,
  initialized: true,
  authenticated: true,
  user: DEV_USER,
  token: DEV_TOKEN,
  authError: null,
  keycloak: null,
  login: noop,
  register: noop,
  logout: noop,
  getToken: async () => DEV_TOKEN,
  hasRole: () => true,
  accounts: [DEV_USER],
  addAccount: noop,
  switchAccount: noop,
  removeAccount: noop,
};
const frag = (children?: ReactNode) => h(Fragment, null, children);

export const AuthProvider = (p: { children?: ReactNode; idlePrompt?: boolean | IdlePromptOptions }) =>
  h(Fragment, null, p.children, p.idlePrompt ? h(IdlePrompt, { ...(p.idlePrompt === true ? {} : p.idlePrompt), onContinue: () => undefined }) : null);
export const useAuth = () => authValue;
export const RequireAuth = (p: { children?: ReactNode }) => frag(p.children);
export const AuthCallback = () => frag(null);
export const Spinner = () => h('div', { role: 'status' }, 'Loading…');
export const NoAccessScreen = () => h('div', null, 'No access');
export const SwitchAccountList = () => frag(null);
export const useAccountProfile = () => ({ avatarUrl: null, displayName: DEV_USER.name, loading: false });

export const isSharedAuthenticated = () => true;
export const getSharedToken = async () => DEV_TOKEN;
export const getSharedTokenSync = () => DEV_TOKEN;
export const triggerSharedLogin = noop;
export const triggerSharedLogout = noop;

// keycloak-js look-alike for apps that build their own instance.
const fakeKeycloak = {
  authenticated: true,
  token: DEV_TOKEN,
  tokenParsed: DEV_USER.raw,
  idTokenParsed: DEV_USER.raw,
  subject: DEV_USER.id,
  init: async () => true,
  login: async () => {},
  logout: async () => {},
  register: async () => {},
  updateToken: async () => true,
  loadUserProfile: async () => ({ id: DEV_USER.id, email: DEV_USER.email, firstName: 'Dev', lastName: 'User', username: DEV_USER.username }),
  hasRealmRole: () => true,
  hasResourceRole: () => true,
  createAccountUrl: () => '#',
  createLoginUrl: () => '#',
  createLogoutUrl: () => '#',
};
export const createKeycloak = () => fakeKeycloak as any;
export const getKeycloak = () => fakeKeycloak as any;
export const initKeycloakOnce = async () => true;
export const readPersisted = (k: string) => localStorage.getItem(k);
export const writePersisted = (k: string, v: string) => localStorage.setItem(k, v);
export const clearPersisted = (k: string) => localStorage.removeItem(k);
export const onPersistedChange = () => noop;

// ---- plan limits
export const PlanLimitProvider = (p: { children?: ReactNode }) => frag(p.children);
export const dispatchPlanLimit = noop;

// ---- two-factor: always set up and verified
const twoFactorValue = {
  resolved: true,
  setupRequired: false,
  challengeRequired: false,
  channel: null,
  destinationMasked: null,
  whatsappPhoneVerified: true,
  statusError: false,
  accountApiUrl: '',
  accountWebUrl: null,
  markVerified: noop,
  refreshStatus: async () => {},
};
export const TwoFactorProvider = (p: { children?: ReactNode }) => frag(p.children);
export const useTwoFactor = () => twoFactorValue;
export const RequireTwoFactor = (p: { children?: ReactNode }) => frag(p.children);
export const TwoFactorSetupPage = () => frag(null);
export const TwoFactorChallengePage = () => frag(null);
export const TwoFactorSetupFlow = () => frag(null);
export const TwoFactorSetupScreen = () => frag(null);
export const TwoFactorChallengeScreen = () => frag(null);
export const TwoFactorHandoff = () => frag(null);
export const TwoFactorSignOut = () => frag(null);
export const TwoFactorShell = (p: { children?: ReactNode }) => frag(p.children);
export const TwoFactorHeading = (p: { children?: ReactNode }) => frag(p.children);
export const TwoFactorMessage = (p: { children?: ReactNode }) => frag(p.children);
export const useTwoFactorStyles = noop;
export const deriveAccountWebUrl = () => null;
export const buildVerifyUrl = () => '#';
export const failureMessage = () => '';
const twoFactorStatus = { setupRequired: false, challengeRequired: false, channel: null, destinationMasked: null, whatsappPhoneVerified: true };
export const getTwoFactorStatus = async () => twoFactorStatus;
export const startTwoFactorSetup = async () => ({ status: 'sent' });
export const confirmTwoFactorSetup = async () => ({ verified: true });
export const sendTwoFactorLoginChallenge = async () => ({ status: 'not_applicable' });
export const verifyTwoFactorLoginChallenge = async () => ({ verified: true });
export const requestWhatsappPhoneVerification = async () => ({ status: 'sent' });
export const confirmWhatsappPhoneVerification = async () => ({ verified: true });

export type AuthUser = typeof DEV_USER;
export type TwoFactorChannel = 'whatsapp' | 'email' | 'totp' | 'sms';
export type TwoFactorStatus = typeof twoFactorStatus;
