import {
  authToastsSuppressed,
  isValidationError,
  setSuppressAuthToasts,
  toastApiError,
} from '~/config/api-error';

let isHandling401 = false;

export default function ({ $axios, app, store }) {
  // A 401 while logged out should only logout and toast once. Clear the guard
  // when that finishes, and again on the next login, so a later 401 in the same
  // SPA session is not ignored.
  if (app.$auth && app.$auth.$storage && app.$auth.$storage.watchState) {
    app.$auth.$storage.watchState('loggedIn', (loggedIn) => {
      if (loggedIn) {
        isHandling401 = false;
        setSuppressAuthToasts(false);
      }
    });
  }

  $axios.onError((error) => {
    // ALWAYS deactivate loader on any error - this ensures spinner stops immediately
    // when an error is detected, regardless of error type (401, 500, network errors, etc.)
    // This is done FIRST before any error type checking to ensure loader never stays active on errors
    // Use disableLoader mutation directly to forcefully set active to 0 (not decrement counter)
    // This prevents issues when multiple API calls are active simultaneously
    store.commit('loader/disableLoader');
    // Follow-up requests after account deletion use a token the server
    // already invalidated. Don't treat that as a logout or an error toast.
    if (authToastsSuppressed()) {
      throw error;
    }
    // Set error flag to prevent loader from being reactivated by other pending requests
    store.commit('loader/setErrorOccurred', true);

    const status = error.response && error.response.status;

    // Handle 401 errors (unauthorized) - only once per burst to prevent duplicate logout/toast
    if (status === 401) {
      if (!isHandling401) {
        isHandling401 = true;
        Promise.resolve(app.$auth.logout())
          .catch(() => {})
          .finally(() => {
            isHandling401 = false;
          });
        app.$toast.info(
          app.i18n.t('statusMessaging.authentication.logoutError'),
        );
      }
      throw error;
    }

    // Validation errors (400/422) are handled by the calling form/action
    if (isValidationError(error)) {
      throw error;
    }

    toastApiError(app, error);

    throw error;
  });
}
