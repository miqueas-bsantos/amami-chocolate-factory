import { Amplify } from "aws-amplify";
import {
  confirmSignIn,
  confirmResetPassword,
  fetchAuthSession,
  getCurrentUser,
  resetPassword,
  signIn,
  signOut,
} from "aws-amplify/auth";


let isConfigured = false;


function readRuntimeConfig() {
  const config = {
    region: import.meta.env.VITE_COGNITO_REGION?.trim() ?? "",
    userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID?.trim() ?? "",
    userPoolClientId: import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID?.trim() ?? ""
  };

  const missing = Object.entries({
    VITE_COGNITO_REGION: config.region,
    VITE_COGNITO_USER_POOL_ID: config.userPoolId,
    VITE_COGNITO_USER_POOL_CLIENT_ID: config.userPoolClientId,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key);

  return {
    ...config,
    isConfigured: missing.length === 0,
    errorMessage: missing.length
      ? `Admin authentication is unavailable because required frontend configuration is missing: ${missing.join(", ")}.`
      : "",
  };
}


function ensureConfigured() {
  const config = readRuntimeConfig();
  if (!config.isConfigured) {
    return config;
  }

  if (!isConfigured) {
    Amplify.configure({
      Auth: {
        Cognito: {
          region: config.region,
          userPoolId: config.userPoolId,
          userPoolClientId: config.userPoolClientId,
          loginWith: {
            email: true,
          },
        },
      },
    });
    isConfigured = true;
  }

  return config;
}


function isUnauthenticatedError(error) {
  const name = error?.name ?? "";
  const message = error?.message ?? "";
  return (
    name === "UserUnAuthenticatedException" ||
    name === "NoUserPoolError" ||
    message.includes("not authenticated") ||
    message.includes("No current user")
  );
}


export function getAdminRuntimeConfig() {
  return ensureConfigured();
}


export async function bootstrapAdminSession() {
  const config = ensureConfigured();
  if (!config.isConfigured) {
    return {
      status: "configuration-error",
      errorMessage: config.errorMessage,
    };
  }

  try {
    const [user, session] = await Promise.all([getCurrentUser(), fetchAuthSession()]);
    const accessToken = session.tokens?.accessToken?.toString() ?? "";

    if (!accessToken) {
      return { status: "signed-out" };
    }

    return {
      status: "authenticated",
      accessToken,
      user,
    };
  } catch (error) {
    if (isUnauthenticatedError(error)) {
      return { status: "signed-out" };
    }

    throw error;
  }
}


export async function loginWithEmailPassword(email, password) {
  ensureConfigured();
  return signIn({ username: email.trim(), password });
}


export async function completeNewPasswordChallenge(newPassword) {
  ensureConfigured();
  return confirmSignIn({
    challengeResponse: newPassword,
  });
}


export async function logoutFromCognito() {
  const config = ensureConfigured();
  if (!config.isConfigured) {
    return;
  }

  await signOut();
}


export async function beginPasswordReset(email) {
  ensureConfigured();
  return resetPassword({ username: email.trim() });
}


export async function completePasswordReset(email, confirmationCode, newPassword) {
  ensureConfigured();
  return confirmResetPassword({
    username: email.trim(),
    confirmationCode: confirmationCode.trim(),
    newPassword,
  });
}


export async function refreshAdminAccessToken() {
  const config = ensureConfigured();
  if (!config.isConfigured) {
    return {
      status: "configuration-error",
      errorMessage: config.errorMessage,
    };
  }

  try {
    const session = await fetchAuthSession({ forceRefresh: true });
    const accessToken = session.tokens?.accessToken?.toString() ?? "";
    if (!accessToken) {
      return { status: "signed-out" };
    }
    return {
      status: "authenticated",
      accessToken,
    };
  } catch (error) {
    if (isUnauthenticatedError(error)) {
      return { status: "signed-out" };
    }

    throw error;
  }
}