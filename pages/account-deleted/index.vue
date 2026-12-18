<template>
  <main class="account-deleted">
    <div class="account-deleted__card">
      <div class="account-deleted__icon" aria-hidden="true">
        <img
          src="~/assets/img/account-deleted-check.svg"
          width="32"
          height="32"
          alt=""
        />
      </div>
      <div class="account-deleted__message">
        <h1>{{ $t('pages.accountDeleted.title') }}</h1>
        <p>{{ $t('pages.accountDeleted.body') }}</p>
      </div>
      <div v-if="email" class="account-deleted__note">
        <p>{{ $t('pages.accountDeleted.email') }}</p>
        <p class="account-deleted__email">{{ email }}</p>
      </div>
      <div
        v-if="soleAdminAssessments.length"
        class="account-deleted__note account-deleted__note--list"
      >
        <p>{{ $t('pages.accountDeleted.soleAdmin') }}</p>
        <ul>
          <li v-for="assessment in soleAdminAssessments" :key="assessment.id">
            {{ assessment.name }}
          </li>
        </ul>
      </div>
      <button type="button" class="btn btn--md w-full" @click="goHome">
        {{ $t('pages.accountDeleted.home') }}
      </button>
    </div>
  </main>
</template>

<script>
const STORAGE_KEY = 'elinor.accountDeleted';

export default {
  name: 'account-deleted',
  auth: false,
  layout: 'blank',
  data() {
    return {
      email: '',
      soleAdminAssessments: [],
    };
  },
  mounted() {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : null;
      this.email = (parsed && parsed.email) || '';
      this.soleAdminAssessments =
        (parsed && parsed.soleAdminAssessments) || [];
    } catch (error) {
      this.email = '';
      this.soleAdminAssessments = [];
    }
  },
  methods: {
    goHome() {
      sessionStorage.removeItem(STORAGE_KEY);
      this.$router.push('/');
    },
  },
};
</script>

<style lang="scss" scoped>
.account-deleted {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  background: #e4f0f4;
}
.account-deleted__card {
  width: 480px;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 40px;
  background: #fff;
  border-radius: 16px;
}
.account-deleted__icon {
  width: 64px;
  height: 64px;
  border-radius: 32px;
  background: #dcfce7;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.account-deleted__message {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: center;
  h1 {
    margin: 0;
    font-size: 22px !important;
    line-height: 30px !important;
    font-weight: 600;
    color: #2e2e2e;
  }
  p {
    margin: 0;
    font-size: 16px;
    line-height: 30px;
    font-weight: 500;
    color: #52525b;
  }
}
.account-deleted__note {
  width: 100%;
  padding: 12px 16px;
  border-radius: 8px;
  background: #e4f0f4;
  text-align: center;
  p {
    margin: 0;
    font-size: 16px;
    line-height: 30px;
    font-weight: 500;
    color: #52525b;
  }
}
.account-deleted__email {
  font-weight: 700 !important;
  color: #18181b !important;
}
.account-deleted__note--list {
  text-align: left;
  ul {
    margin: 8px 0 0;
    padding-left: 20px;
    color: #18181b;
    font-size: 16px;
    line-height: 30px;
    font-weight: 700;
  }
}
</style>
