<template>
  <div class="popup__content popup--keep-permanently">
    <div class="flex flex-col gap-4">
      <div class="flex items-start gap-4">
        <p class="keep-permanently__title">
          {{ $t('pages.assessments.edit.test.keepTitle') }}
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
              id="mask-keep-permanently-close"
              style="mask-type: alpha"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="32"
              height="32"
            >
              <rect width="32" height="32" fill="#D9D9D9" />
            </mask>
            <g mask="url(#mask-keep-permanently-close)">
              <path
                d="M8.53268 25.3333L6.66602 23.4666L14.1327 16L6.66602 8.53329L8.53268 6.66663L15.9993 14.1333L23.466 6.66663L25.3327 8.53329L17.866 16L25.3327 23.4666L23.466 25.3333L15.9993 17.8666L8.53268 25.3333Z"
                fill="#43A0BD"
              />
            </g>
          </svg>
        </button>
      </div>
      <p class="keep-permanently__text">
        {{ $t('pages.assessments.edit.test.keepBefore') }}
        <span>{{ $t('pages.assessments.edit.test.keepEmphasis') }}</span>
        {{ $t('pages.assessments.edit.test.keepAfter') }}
      </p>
    </div>
    <div class="flex gap-2">
      <button
        type="button"
        class="btn btn--md !min-w-0 flex-1"
        :disabled="saving"
        @click="confirm"
      >
        {{ $t('pages.assessments.edit.test.keepConfirm') }}
      </button>
      <button
        type="button"
        class="btn btn--md btn--tertiary !min-w-0 flex-1"
        :disabled="saving"
        @click="close"
      >
        {{ $t('pages.assessments.edit.test.keepCancel') }}
      </button>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import { assessmentStatus } from '~/config/assessment-status';

export default {
  name: 'popup-assessment-keep-permanently',
  data() {
    return {
      saving: false,
    };
  },
  computed: {
    ...mapState({
      assessment: (state) => state.assessments.assessment,
      progress: (state) => state.assessments.progress,
    }),
  },
  methods: {
    ...mapActions({
      popupState: 'popup/popupState',
      editAssessmentField: 'assessments/editAssessmentField',
    }),
    async confirm() {
      if (this.saving || !this.assessment) return;
      this.saving = true;
      const previousStatus = this.assessment.status;
      const status = assessmentStatus.inProgress;
        // this.progress && this.progress.overall_percentage === 100 ? assessmentStatus.inProgress : assessmentStatus.finalized;
      await this.editAssessmentField({
        field: 'status',
        value: status,
        id: this.assessment.id,
      });
      if (this.assessment.status !== previousStatus) {
        this.$toast.success(this.$t('pages.assessments.edit.test.keepSuccess'));
        this.close();
        return;
      }
      this.saving = false;
    },
    close() {
      this.popupState({ active: false });
    },
  },
};
</script>

<style lang="scss">
.popup--keep-permanently {
  @apply flex flex-col gap-6;

  .keep-permanently__title {
    @apply m-0 flex-1 text-[22px] font-semibold leading-[30px] text-[#2E2E2E];
  }

  .keep-permanently__text {
    @apply m-0 text-[16px] font-medium leading-[30px] text-[#2E2E2E];

    span {
      @apply font-bold;
    }
  }

  .btn {
    flex: 0 0 calc((100% - 8px) / 2) !important;
    width: calc((100% - 8px) / 2) !important;
    max-width: none !important;
    min-width: 0 !important;
    padding: 16px 24px !important;
    letter-spacing: -0.02em !important;
  }
}
</style>
