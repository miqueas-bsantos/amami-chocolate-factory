import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  beginPasswordReset,
  bootstrapAdminSession,
  completeNewPasswordChallenge,
  completePasswordReset,
  getAdminRuntimeConfig,
  loginWithEmailPassword,
  logoutFromCognito,
  refreshAdminAccessToken,
} from "./cognito";
import { fetchAdminIdentity } from "./authFetch";


const GENERIC_RESET_MESSAGE = "If the email is registered, a verification code has been sent.";

export const AdminAuthContext = createContext(null);


function toFriendlyAuthMessage(error, fallback) {
  const name = error?.name ?? "";
  const message = error?.message ?? "";

  if (name === "UserNotFoundException" || name === "NotAuthorizedException" || message.includes("Incorrect username or password")) {
    return "Email or password is incorrect.";
  }

  if (name === "LimitExceededException") {
    return "Too many attempts were made. Please wait a few minutes and try again.";
  }

  if (name === "CodeMismatchException") {
    return "The verification code is incorrect.";
  }

  if (name === "ExpiredCodeException") {
    return "The verification code has expired. Request a new reset email and try again.";
  }

  if (name === "InvalidPasswordException") {
    return "The new password does not meet the required policy.";
  }

  return fallback;
}


export function AuthProvider({ children }) {
  const [status, setStatus] = useState("bootstrapping");
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [accessToken, setAccessToken] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [configurationError, setConfigurationError] = useState("");
  const [signInChallenge, setSignInChallenge] = useState(null);

  const handleUnauthorized = useCallback(() => {
    setCurrentAdmin(null);
    setAccessToken("");
    setSignInChallenge(null);
    setStatus("signed-out");
    setErrorMessage("Your session has ended. Sign in again to continue.");
  }, []);

  const loadAdminIdentity = useCallback(
    async (token) => {
      const identity = await fetchAdminIdentity(token, handleUnauthorized);
      setCurrentAdmin(identity);
      setAccessToken(token);
      setConfigurationError("");
      setSignInChallenge(null);
      setStatus("authenticated");
      return identity;
    },
    [handleUnauthorized]
  );

  const bootstrapSession = useCallback(async () => {
    try {
      const result = await bootstrapAdminSession();
      if (result.status === "configuration-error") {
        setConfigurationError(result.errorMessage);
        setCurrentAdmin(null);
        setAccessToken("");
        setSignInChallenge(null);
        setStatus("configuration-error");
        return null;
      }

      if (result.status !== "authenticated") {
        setCurrentAdmin(null);
        setAccessToken("");
        setConfigurationError("");
        setSignInChallenge(null);
        setStatus("signed-out");
        return null;
      }

      return await loadAdminIdentity(result.accessToken);
    } catch (error) {
      const config = getAdminRuntimeConfig();
      if (!config.isConfigured || error.message.includes("unavailable")) {
        setConfigurationError(config.errorMessage || error.message);
        setCurrentAdmin(null);
        setAccessToken("");
        setSignInChallenge(null);
        setStatus("configuration-error");
        return null;
      }

      handleUnauthorized();
      return null;
    }
  }, [handleUnauthorized, loadAdminIdentity]);

  useEffect(() => {
    bootstrapSession();
  }, [bootstrapSession]);

  async function login(email, password) {
    if (!email.trim() || !password.trim()) {
      throw new Error("Email and password are required.");
    }

    try {
      const result = await loginWithEmailPassword(email, password);
      if (!result.isSignedIn) {
        const signInStep = result.nextStep?.signInStep;
        if (signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") {
          const challenge = {
            email: email.trim(),
            type: "NEW_PASSWORD_REQUIRED",
          };
          setSignInChallenge(challenge);
          setErrorMessage("");
          return {
            status: "challenge",
            challenge,
          };
        }

        throw new Error("Additional sign-in confirmation is not supported for admin access yet.");
      }

      const session = await refreshAdminAccessToken();
      if (session.status !== "authenticated") {
        throw new Error("Your admin session could not be restored after sign-in.");
      }

      setErrorMessage("");
      return {
        status: "authenticated",
        admin: await loadAdminIdentity(session.accessToken),
      };
    } catch (error) {
      throw new Error(
        toFriendlyAuthMessage(error, "We could not sign you in right now. Please try again.")
      );
    }
  }

  async function completeNewPassword(newPassword) {
    if (!newPassword.trim()) {
      throw new Error("A new password is required.");
    }

    if (!signInChallenge || signInChallenge.type !== "NEW_PASSWORD_REQUIRED") {
      throw new Error("No pending new-password challenge was found.");
    }

    try {
      const result = await completeNewPasswordChallenge(newPassword.trim());
      if (!result.isSignedIn) {
        throw new Error("The password was updated, but the admin session still requires additional confirmation.");
      }

      const session = await refreshAdminAccessToken();
      if (session.status !== "authenticated") {
        throw new Error("Your admin session could not be restored after updating the password.");
      }

      setErrorMessage("");
      return {
        status: "authenticated",
        admin: await loadAdminIdentity(session.accessToken),
      };
    } catch (error) {
      throw new Error(
        toFriendlyAuthMessage(error, "We could not complete the new-password step right now. Please try again.")
      );
    }
  }

  async function signOutAdmin() {
    try {
      await logoutFromCognito();
    } finally {
      setCurrentAdmin(null);
      setAccessToken("");
      setErrorMessage("");
      setSignInChallenge(null);
      setStatus("signed-out");
    }
  }

  async function requestPasswordReset(email) {
    if (!email.trim()) {
      throw new Error("Email is required.");
    }

    try {
      const result = await beginPasswordReset(email);
      return {
        ...result,
        message: GENERIC_RESET_MESSAGE,
      };
    } catch (error) {
      if (error?.name === "UserNotFoundException") {
        return { message: GENERIC_RESET_MESSAGE };
      }

      throw new Error(
        toFriendlyAuthMessage(error, "We could not start password recovery right now. Please try again.")
      );
    }
  }

  async function confirmPasswordReset(email, confirmationCode, newPassword) {
    if (!email.trim() || !confirmationCode.trim() || !newPassword.trim()) {
      throw new Error("Email, verification code, and new password are required.");
    }

    try {
      await completePasswordReset(email, confirmationCode, newPassword);
      return {
        message: "Your password has been updated. Sign in with the new password to continue.",
      };
    } catch (error) {
      throw new Error(
        toFriendlyAuthMessage(error, "We could not complete password recovery right now. Please try again.")
      );
    }
  }

  async function refreshIdentity() {
    try {
      const session = await refreshAdminAccessToken();
      if (session.status === "configuration-error") {
        setConfigurationError(session.errorMessage);
        setStatus("configuration-error");
        return null;
      }

      if (session.status !== "authenticated") {
        handleUnauthorized();
        return null;
      }

      return await loadAdminIdentity(session.accessToken);
    } catch {
      handleUnauthorized();
      return null;
    }
  }

  const value = useMemo(
    () => ({
      accessToken,
      bootstrapSession,
      handleUnauthorized,
      completeNewPassword,
      configurationError,
      currentAdmin,
      errorMessage,
      signInChallenge,
      status,
      login,
      signOutAdmin,
      requestPasswordReset,
      confirmPasswordReset,
      refreshIdentity,
      clearAuthError: () => setErrorMessage(""),
    }),
    [accessToken, bootstrapSession, configurationError, currentAdmin, errorMessage, handleUnauthorized, signInChallenge, status]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}


export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AuthProvider");
  }

  return context;
}