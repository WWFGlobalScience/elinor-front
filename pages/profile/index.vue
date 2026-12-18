<template>
  <article class="page page--create-account !p-0">
    <section class="section full-size full-size--scroll">
      <div class="container">
        <div class="card__signin">
          <div>
            <h4 class="uppercase">
              {{ $t('pages.profile.header.title') }}
            </h4>
            <p v-html="$t('pages.profile.header.subtitle')"></p>
          </div>
          <div class="content">
            <div
              v-if="alerts.profileUpdatedSuccessfully"
              class="bg-green-100 mb-5 text-white-700 px-4 py-2 rounded relative"
              role="alert"
            >
              <strong class="font-bold">{{
                $t('pages.home.public.alerts.profileUpdatedSuccessfully.title')
              }}</strong>
              <span class="block sm:inline">{{
                $t(
                  'pages.home.public.alerts.profileUpdatedSuccessfully.subtitle',
                )
              }}</span>
            </div>
            <form @submit="onSubmit" class="form">
              <fieldset class="form__group px-0">
                <div class="form__row">
                  <div class="input">
                    <label for="email" class="label">{{
                      $t('pages.profile.form.email')
                    }}</label>
                    <input
                      type="text"
                      id="email"
                      :placeholder="$t('pages.profile.form.email')"
                      v-model="form.email"
                      required
                    />
                  </div>
                </div>

                <div class="form__row">
                  <div class="input">
                    <label for="username" class="label"
                      >{{ $t('pages.profile.form.username') }}*</label
                    >
                    <input
                      type="text"
                      id="username"
                      :placeholder="$t('pages.profile.form.username')"
                      v-model="form.username"
                      required
                    />
                  </div>
                </div>

                <div class="form__row">
                  <div class="input">
                    <label for="password" class="label">{{
                      $t('pages.profile.form.password')
                    }}</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      v-model="form.password"
                    />
                  </div>
                </div>

                <div class="form__row">
                  <div class="input">
                    <label for="first_name" class="label"
                      >{{ $t('pages.profile.form.first_name') }}*</label
                    >
                    <input
                      type="text"
                      id="first_name"
                      :placeholder="$t('pages.profile.form.first_name')"
                      v-model="form.first_name"
                      required
                    />
                  </div>
                </div>

                <div class="form__row">
                  <div class="input">
                    <label for="last_name" class="label"
                      >{{ $t('pages.profile.form.last_name') }}*</label
                    >
                    <input
                      type="text"
                      id="last_name"
                      :placeholder="$t('pages.profile.form.last_name')"
                      v-model="form.last_name"
                      required
                    />
                  </div>
                </div>

                <div class="form__row">
                  <div class="input input--multiselect profile-affiliation">
                    <label for="affiliation" class="label">{{
                      $t('pages.profile.form.affiliation')
                    }}</label>
                    <div class="multiselect__wrap">
                      <multiselect
                        v-model="form.affiliation"
                        :placeholder="$t('pages.profile.form.affiliation')"
                        @input="markAffiliationEdited"
                        track-by="id"
                        label="name"
                        :options="organizations"
                        :multiple="false"
                        :searchable="true"
                        :show-labels="false"
                        :allow-empty="true"
                        open-direction="bottom"
                        :hide-selected="true"
                        @search-change="fetchOrganizations"
                      >
                        <span
                          slot="noResult"
                          slot-scope="props"
                          class="text-xxs text-grayy-lighter"
                        >
                          {{ $t('default.noresults') }} ({{ props.search }})
                          <hr class="my-4" />
                          <button
                            type="button"
                            class="btn btn--sm btn--tertiary"
                            @click="
                              $event.preventDefault();
                              $event.stopPropagation();
                              createOrganizationAndSelect(props.search);
                            "
                          >
                            {{ $t('default.create') }}
                          </button>
                        </span>
                      </multiselect>
                    </div>
                    <p class="affiliation-hint">
                      {{ $t('pages.profile.form.affiliationHint') }}
                    </p>
                  </div>
                </div>

                <div class="row-btn justify-end">
                  <button
                    type="submit"
                    class="btn btn--new-sm w-full justify-center"
                  >
                    {{ $t('pages.profile.form.submit') }}
                  </button>
                </div>
              </fieldset>
            </form>
            <div v-if="canDeleteAccount" class="delete-account">
              <h2 class="delete-account__title">
                {{ $t('pages.profile.deleteAccount.title') }}
              </h2>
              <div class="delete-account__copy">
                <p class="delete-account__heading">
                  {{ $t('pages.profile.deleteAccount.heading') }}
                </p>
                <ul>
                  <li>{{ $t('pages.profile.deleteAccount.bullet1') }}</li>
                  <li>{{ $t('pages.profile.deleteAccount.bullet2') }}</li>
                </ul>
              </div>
              <button
                type="button"
                class="btn btn--md"
                @click="openDeleteAccount"
              >
                {{ $t('pages.profile.deleteAccount.button') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </article>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import { toastApiError } from '~/config/api-error';

export default {
  data() {
    return {
      form: {
        email: this.$auth.user.email,
        password: null,
        username: this.$auth.user.username,
        first_name: this.$auth.user.first_name,
        last_name: this.$auth.user.last_name,
        affiliation: null,
      },
      affiliationKnown: false,
      affiliationEdited: false,
    };
  },
  computed: {
    ...mapState({
      alerts: (state) => state.authentication.alerts,
      organizations: (state) => state.organizations.list,
    }),
    canDeleteAccount() {
      const user = this.$auth.user || {};
      return !user.is_staff && !user.is_superuser;
    },
  },
  mounted() {
    this.loadAffiliation();
  },
  methods: {
    ...mapActions({
      popupState: 'popup/popupState',
      fetchOrganizations: 'organizations/fetchOrganizations',
      createOrganization: 'organizations/createOrganization',
    }),
    markAffiliationEdited() {
      this.affiliationEdited = true;
      this.affiliationKnown = true;
    },
    async loadAffiliation() {
      if (this.affiliationEdited) return;
      const current = this.$auth.user && this.$auth.user.affiliation;
      if (!current) {
        this.affiliationKnown = true;
        await this.fetchOrganizations('');
        return;
      }
      if (typeof current === 'object') {
        this.form.affiliation = current;
        this.affiliationKnown = true;
        await this.fetchOrganizations('');
        return;
      }
      await this.fetchOrganizations('');
      if (this.affiliationEdited) return;
      const match = (this.organizations || []).find(
        (organization) =>
          organization.id === current || organization.name === current,
      );
      if (match) {
        this.form.affiliation = match;
        this.affiliationKnown = true;
        return;
      }
      try {
        const organization = await this.$axios.$get(
          `v2/organizations/${current}/`,
        );
        if (this.affiliationEdited) return;
        if (organization && organization.id) {
          this.form.affiliation = organization;
          this.affiliationKnown = true;
        }
      } catch (error) {
        if (!this.affiliationEdited) {
          this.affiliationKnown = false;
        }
      }
    },
    async createOrganizationAndSelect(name) {
      const organization = await this.createOrganization(name);
      if (!organization) return;
      this.form.affiliation = organization;
      this.affiliationKnown = true;
    },
    openDeleteAccount() {
      this.popupState({
        active: true,
        component: 'popup-delete-account',
      });
    },
    onSubmit(event) {
      event.preventDefault();
      const payload = {
        email: this.form.email,
        password: this.form.password || null,
        username: this.form.username,
        first_name: this.form.first_name,
        last_name: this.form.last_name,
      };
      if (this.form.affiliation && this.form.affiliation.id) {
        payload.affiliation = this.form.affiliation.id;
        payload.affiliationObject = this.form.affiliation;
      } else if (this.affiliationKnown) {
        payload.affiliation = null;
      }
      this.$store.commit('authentication/setAlert', {
        name: 'profileUpdatedSuccessfully',
        value: false,
      });
      this.$store
        .dispatch('authentication/updateProfile', payload)
        .then(() => {
          this.form.password = null;
          setTimeout(() => {
            this.$store.dispatch(
              'authentication/resetProfileUpdatedSuccessfully',
            );
          }, 5000);
        })
        .catch((error) => {
          toastApiError(this, error);
        });
    },
  },
};
</script>

<style lang="scss" scoped>
.delete-account {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  margin-top: 32px;
}
.delete-account__title {
  margin: 0;
  font-size: 18px;
  line-height: 28px;
  font-weight: 600;
  color: #9c9c9c;
}
.delete-account__copy {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}
.delete-account__heading {
  margin: 0;
  font-size: 16px;
  line-height: 30px;
  font-weight: 600;
  color: #2e2e2e;
}
.delete-account ul {
  margin: 0;
  padding-left: 24px;
  list-style: disc;
  color: #2e2e2e;
  font-size: 16px;
  line-height: 30px;
  font-weight: 500;
  li {
    list-style: disc;
  }
  li + li {
    margin-top: 8px;
  }
}
</style>
