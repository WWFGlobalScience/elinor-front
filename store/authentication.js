import Vue from 'vue';
import { LOCAL_STORAGE_KEY } from '~/config/localStorageKey';
import { setSuppressAuthToasts, toastApiError } from '~/config/api-error';

export const state = () => ({
  error: null,
  alerts: {
    invalidCredentials: false,
    emailVerificationSent: false,
    emailVerificationRequired: false,
    passwordChangedSuccessfully: false,
    forgotPasswordEmailSent: false,
    emailVerifiedSuccessfully: false,
    profileUpdatedSuccessfully: false,
    accountDeletedSuccessfully: false,
  },
});

export const mutations = {
  setAlert(state, { name, value }) {
    Vue.set(state.alerts, name, value);
  },
  setError(state, error) {
    state.error = error;
  },
  clearError(state) {
    state.error = null;
  },
  resetAlerts(state) {
    state.alerts = {
      invalidCredentials: false,
      emailVerificationSent: false,
      emailVerificationRequired: false,
      passwordChangedSuccessfully: false,
      forgotPasswordEmailSent: false,
      emailVerifiedSuccessfully: false,
      profileUpdatedSuccessfully: false,
      accountDeletedSuccessfully: false,
    };
  },
};

export const actions = {
  async signIn(state, credentials) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.authentication.login',
    });

    try {
      await this.$auth.loginWith('local', {
        data: {
          username: credentials.username,
          password: credentials.password,
        },
      });
      await this.dispatch('assessments/reset');
      this.$router.push('/');
    } catch (error) {
      const errors = error.response && error.response.data;
      if (errors && errors.non_field_errors) {
        if (
          errors.non_field_errors[0].indexOf('email') !== -1 ||
          errors.non_field_errors[0].indexOf('correo') !== -1
        ) {
          state.commit('setAlert', {
            name: 'emailVerificationRequired',
            value: true,
          });
          state.commit('setError', null);
        } else {
          state.commit('setError', errors.non_field_errors[0]);
        }
      }
    }

    this.dispatch('loader/loaderState', {
      active: false,
      text: '',
    });
  },
  async signUp(state, form) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.authentication.registering',
    });
    await this.$axios
      .$post('rest-auth/registration/', {
        username: form.username,
        email: form.email,
        password1: form.password1,
        password2: form.password2,
        first_name: form.first_name,
        last_name: form.last_name,
        affiliation: form.affiliation && form.affiliation.id,
        accept_tor: form.accept_tor,
      })
      .then((response) => {
        this.$router.push(`/status/email-verification-sent`);
      })
      .catch((e) => {
        const error = { ...((e.response && e.response.data) || {}) };
        if (error.non_field_errors) {
          if (
            error.non_field_errors[0] ===
            "The two password fields didn't match."
          ) {
            error.password2 = ["The two password fields didn't match."];
          }
        }
        setTimeout(() => {
          this.$scrollTo(
            '#' + Object.keys(error).filter((e) => e !== 'non_field_errors')[0],
            { offset: -100 },
          );
        });
        state.commit('setError', error);
      })
      .finally(() => {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      });
  },
  async setUserOrganization(state, organizationId) {
    await this.$axios
      .$patch('rest-auth/user/', {
        affiliation: organizationId,
      })
      .then((response) => {
        this.dispatch('popup/popupState', {
          active: false,
        });
      })
      .catch((error) => {
        state.commit('setError', error.response && error.response.data);
      });
  },
  async resendEmail(state, email) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.authentication.sendingVerificationEmail',
    });

    await this.$axios
      .$post('rest-auth/registration/resend-verification-email/', {
        email,
      })
      .then((response) => {
        this.$router.push(`/status/email-verification-sent`);
      })
      .catch((error) => {
        const data = error.response && error.response.data;
        state.commit('setError', (data && (data.message || data.detail)) || true);
      });

    this.dispatch('loader/loaderState', {
      active: false,
      text: '',
    });
  },
  async forgotPassword(state, email) {
    await this.$axios
      .$post('rest-auth/password/reset/', { email })
      .catch((error) => {
        toastApiError(this, error);
      })
      .finally(() => {
        state.commit('setAlert', {
          name: 'forgotPasswordEmailSent',
          value: true,
        });
      });
  },
  async resetForgotPassword(state) {
    state.commit('setAlert', {
      name: 'forgotPasswordEmailSent',
      value: false,
    });
  },
  async resetPassword(state, { uid, token, password1, password2 }) {
    await this.$axios
      .$post('rest-auth/password/reset/confirm/' + uid + '/' + token + '/', {
        uid,
        token,
        new_password1: password1,
        new_password2: password2,
      })
      .then((response) => {
        this.$router.push(`/status/password-changed-successfully`);
      })
      .catch((error) => {
        state.commit('setError', error.response && error.response.data);
      });
  },
  async confirmEmail(state, token) {
    await this.$axios
      .$post('rest-auth/account-confirm-email/', { key: token })
      .then((response) => {
        this.$router.push(`/status/email-verified-successfully`);
      })
      .catch((error) => {
        state.commit('setError', true);
      });
  },
  async logout(state) {
    localStorage.removeItem(LOCAL_STORAGE_KEY); // this provides us with the ability to suggest that users logout and back in if they are experiencing bugs caused by state persistance

    // Clear workbox cache if available
    if ('serviceWorker' in navigator && 'caches' in window) {
      try {
        // Clear caches
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map((cacheName) => caches.delete(cacheName)),
        );
        // console.log('Workbox caches cleared on logout');

        // Unregister all service workers
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          registrations.map((registration) => registration.unregister()),
        );
        // console.log('Service workers unregistered on logout');
      } catch (error) {
        // console.error(
        //   'Error clearing caches or unregistering service workers:',
        //   error,
        // );
      }
    }

    await this.$auth.logout();
    await this.dispatch('assessments/reset');
    state.commit('resetAlerts');
    this.dispatch('dropdown/toggleDropdown');
    this.$router.push(`/`);
  },
  async updateProfile(state, data) {
    const formdata = {
      email: data.email,
      username: data.username,
      first_name: data.first_name,
      last_name: data.last_name,
    };

    if (data.password) {
      formdata.password = data.password;
    }

    if (Object.prototype.hasOwnProperty.call(data, 'affiliation')) {
      formdata.affiliation = data.affiliation;
    }

    try {
      await this.$axios.$patch('rest-auth/user/', formdata);
      let user = null;
      try {
        user = await this.$axios.$get('rest-auth/user/');
      } catch (error) {
        user = null;
      }
      const nextUser = {
        ...(this.$auth.user || {}),
        ...(user || {}),
      };
      if (data.affiliation === null) {
        nextUser.affiliation = null;
      } else if (data.affiliationObject && data.affiliationObject.id) {
        nextUser.affiliation = data.affiliationObject;
      }
      this.$auth.setUser(nextUser);
      state.commit('setAlert', {
        name: 'profileUpdatedSuccessfully',
        value: true,
      });
    } catch (error) {
      state.commit('setError', (error.response && error.response.data) || true);
      throw error;
    }
  },
  async accountDelete(state, password) {
    const response = await this.$axios.$post('rest-auth/user/anonymize/', {
      password,
    });
    const email = (this.$auth.user && this.$auth.user.email) || '';
    if (process.client) {
      sessionStorage.setItem(
        'elinor.accountDeleted',
        JSON.stringify({
          email,
          soleAdminAssessments: response.sole_admin_assessments || [],
        }),
      );
    }
    // The token is already invalid. Clear it locally and do not call logout.
    // Resetting auth on a protected page sends the user to the logout
    // homepage. Open the confirmation page first, and keep that redirect
    // off until the logged-in watcher has run.
    const authRedirect = this.$auth.options && this.$auth.options.redirect;
    const previousLogout = authRedirect && authRedirect.logout;
    if (authRedirect) authRedirect.logout = false;
    setSuppressAuthToasts(true);
    try {
      if (this.$auth.reset) this.$auth.reset();
      if (process.client) localStorage.removeItem(LOCAL_STORAGE_KEY);
      this.dispatch('popup/popupState', { active: false });
      await this.$router.replace('/account-deleted');
      if (this.$toast && this.$toast.clear) this.$toast.clear();
      await Vue.nextTick();
    } finally {
      if (authRedirect) authRedirect.logout = previousLogout;
      setTimeout(() => setSuppressAuthToasts(false), 4000);
    }
  },
  async resetProfileUpdatedSuccessfully(state) {
    state.commit('setAlert', {
      name: 'profileUpdatedSuccessfully',
      value: false,
    });
  },
};
