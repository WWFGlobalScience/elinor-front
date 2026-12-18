<template>
  <div class="popup__content popup--delete-account">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-4">
        <p class="delete-account__title">
          {{ $t('pages.profile.delete.title') }}
        </p>
        <button type="button" class="btn--opacity flex-shrink-0" @click="close">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
          >
            <mask
              id="mask-delete-account-close"
              style="mask-type: alpha"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="32"
              height="32"
            >
              <rect width="32" height="32" fill="#D9D9D9" />
            </mask>
            <g mask="url(#mask-delete-account-close)">
              <path
                d="M8.53268 25.3333L6.66602 23.4666L14.1327 16L6.66602 8.53329L8.53268 6.66663L15.9993 14.1333L23.466 6.66663L25.3327 8.53329L17.866 16L25.3327 23.4666L23.466 25.3333L15.9993 17.8666L8.53268 25.3333Z"
                fill="#43A0BD"
              />
            </g>
          </svg>
        </button>
      </div>
      <p class="delete-account__text">
        {{ $t('pages.profile.deleteAccount.popup.body') }}
      </p>
    </div>
    <form class="flex flex-col gap-6 mt-6" @submit.prevent="confirm">
      <div class="flex flex-col gap-2">
        <label class="label" for="delete-account-password">{{
          $t('pages.profile.deleteAccount.popup.passwordLabel')
        }}:</label>
        <div class="input">
          <input
            id="delete-account-password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            :disabled="saving"
            @input="passwordError = ''"
          />
        </div>
        <span v-if="passwordError" class="msg msg--error">{{
          passwordError
        }}</span>
        <span v-if="formError" class="msg msg--error">{{ formError }}</span>
      </div>
      <div class="flex gap-2 md:flex-col">
        <button
          type="submit"
          class="btn btn--md !min-w-0 flex-1"
          :disabled="saving"
          :aria-busy="saving"
        >
          <svg
            v-if="saving"
            class="animate-spin w-5 h-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          {{ $t('pages.profile.deleteAccount.popup.confirm') }}
        </button>
        <button
          type="button"
          class="btn btn--md btn--tertiary !min-w-0 flex-1"
          :disabled="saving"
          @click="close"
        >
          {{ $t('pages.profile.deleteAccount.popup.cancel') }}
        </button>
      </div>
    </form>
  </div>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'popup-delete-account',
  data() {
    return {
      password: '',
      passwordError: '',
      formError: '',
      saving: false,
    };
  },
  methods: {
    ...mapActions({
      popupState: 'popup/popupState',
      accountDelete: 'authentication/accountDelete',
    }),
    close() {
      if (this.saving) return;
      this.popupState({ active: false });
    },
    confirm() {
      this.passwordError = '';
      this.formError = '';
      if (!this.password) {
        this.passwordError = this.$t(
          'pages.profile.deleteAccount.passwordRequired',
        );
        return;
      }
      this.saving = true;
      this.accountDelete(this.password).catch((error) => {
        this.saving = false;
        const data = error.response && error.response.data;
        const passwordMessage = data && data.password;
        if (Array.isArray(passwordMessage) && passwordMessage.length) {
          this.passwordError = passwordMessage[0];
        } else if (typeof passwordMessage === 'string') {
          this.passwordError = passwordMessage;
        } else if (data && data.message) {
          this.formError = Array.isArray(data.message)
            ? data.message[0]
            : data.message;
        } else if (data && data.detail) {
          this.formError = data.detail;
        }
      });
    },
  },
};
</script>

<style lang="scss">
.delete-account__title {
  @apply flex-1 text-[22px] leading-[30px] font-semibold text-[#2e2e2e];
}
.delete-account__text {
  @apply text-[16px] leading-[30px] font-medium text-[#2e2e2e];
}
.popup--delete-account .label {
  @apply text-[16px] leading-6 font-medium text-[#2e2e2e];
}
</style>
