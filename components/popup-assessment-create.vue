<template>
  <div class="popup__content popup--assessment-create">
    <form
      id="form--assessment-create"
      class="form form--assessment-create form--mt-0"
      @submit="submit"
    >
      <div class="form__group">
        <div class="form__row">
          <div class="input input--multiselect input--1-4">
            <label class="label"
              >{{
                $t('pages.assessments.list.create.popup.labels.year')
              }}*</label
            >
            <div class="multiselect__wrap">
              <multiselect
                :placeholder="$t('pages.assessments.list.create.popup.labels.year')"
                :value="selectYear.value"
                :options="selectYear.options"
                :multiple="false"
                :searchable="true"
                :showLabels="false"
                :allow-empty="false"
                open-direction="bottom"
                :hide-selected="false"
                @input="onSelectYearChange"
              >
                <span slot="noResult">{{ $t('default.noresults') }}</span>
              </multiselect>
              <div class="multiselect__caret">
                <img src="~/assets/img/ico-select-turqy.svg" />
              </div>
            </div>
            <input
              type="number"
              name="year"
              :value="selectYear.value"
              style="display: none"
            />
          </div>
        </div>
        <div class="form__row">
          <div class="input">
            <label class="label"
              >{{
                $t('pages.assessments.list.create.popup.labels.name')
              }}*</label
            >
            <div class="note">
              {{ $t('pages.assessments.list.create.popup.nameCriteria') }}
            </div>
            <input
              type="text"
              name="name"
              :placeholder="
                $t('pages.assessments.list.create.popup.placeholders.name')
              "
              v-model="form.name"
              :minlength="minNameLength"
              :class="{ 'input--error': showNameError }"
              required
            />
            <div class="flex justify-between items-center gap-3">
              <div
                class="note mb-0"
                :class="{ 'text-[#D63C3C]': showNameError }"
              >
                {{
                  $t(
                    'pages.assessments.list.create.popup.nameMinLength',
                    { min: minNameLength },
                  )
                }}
              </div>
              <div
                class="character-counter mt-0"
                :class="{ 'is-invalid': showNameError }"
              >
                {{ nameLength }} / {{ minNameLength }}
              </div>
            </div>
          </div>
        </div>
        <div class="form__row">
          <div class="assessment-create-test">
            <div class="assessment-create-test__title">
              {{ $t('pages.assessments.list.create.popup.test.title') }}
            </div>
            <label class="assessment-create-test__option">
              <span class="check">
                <input
                  type="checkbox"
                  v-model="isTestAssessment"
                  @change="onTestAssessmentChange"
                />
                <img src="~/assets/img/check_box_blank.svg" alt="" />
                <img src="~/assets/img/check_box.svg" alt="" />
              </span>
              <span class="assessment-create-test__label">
                {{ $t('pages.assessments.list.create.popup.test.label') }}
              </span>
            </label>
            <template v-if="isTestAssessment">
              <div class="assessment-create-test__alert" role="alert">
                <img src="~/assets/img/ico-alert-error.svg" alt="" />
                <p>
                  <span>{{
                    $t(
                      'pages.assessments.list.create.popup.test.warningTitle',
                    )
                  }}</span>
                  {{
                    $t('pages.assessments.list.create.popup.test.warningBody')
                  }}
                </p>
              </div>
              <label class="assessment-create-test__option assessment-create-test__option--top">
                <span class="check">
                  <input type="checkbox" v-model="acknowledgeDeletion" />
                  <img src="~/assets/img/check_box_blank.svg" alt="" />
                  <img src="~/assets/img/check_box.svg" alt="" />
                </span>
                <span class="assessment-create-test__acknowledge">
                  {{
                    $t(
                      'pages.assessments.list.create.popup.test.acknowledge',
                    )
                  }}
                </span>
              </label>
              <input type="hidden" name="status" :value="assessmentStatus.test" />
            </template>
          </div>
        </div>
        <div class="form__row flex justify-start">
          <button
            type="submit"
            form="form--assessment-create"
            class="btn btn--md btn--new-sm"
            :class="{ 'btn--disabled': !isFormValid }"
            :disabled="!isFormValid"
          >
            <span class="btn--opacity__target">{{
              isTestAssessment
                ? $t('pages.assessments.list.create.popup.submitTest')
                : $t('pages.assessments.list.create.popup.submit')
            }}</span>
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script>
import Multiselect from 'vue-multiselect';
import { mapActions } from 'vuex';
import { assessmentStatus } from '~/config/assessment-status';
export default {
  name: 'popup-assessment-create',
  data() {
    return {
      selectYear: {
        tocuhed: false,
        value: null,
        options: [new Date().getFullYear() - 1, new Date().getFullYear()],
      },
      form: {
        name: null,
      },
      minNameLength: 20,
      isTestAssessment: false,
      acknowledgeDeletion: false,
      assessmentStatus,
    };
  },
  methods: {
    ...mapActions({
      createAssessment: 'assessments/createAssessment',
    }),
    onSelectYearChange(value) {
      this.selectYear.value = value;
    },
    onTestAssessmentChange(event) {
      if (!event.target.checked) {
        this.acknowledgeDeletion = false;
      }
    },
    submit(event) {
      event.preventDefault();
      if (!this.isFormValid) return;
      this.createAssessment(event.target);
    },
  },
  computed: {
    nameLength() {
      return (this.form.name || '').length;
    },
    isNameValid() {
      return this.nameLength >= this.minNameLength;
    },
    showNameError() {
      return this.nameLength > 0 && !this.isNameValid;
    },
    isFormValid() {
      if (this.selectYear.value === false || this.selectYear.value === null) {
        return false;
      }

      if (!this.isNameValid) {
        return false;
      }

      if (this.isTestAssessment && !this.acknowledgeDeletion) {
        return false;
      }

      return true;
    },
  },
};
</script>

<style lang="scss">
.assessment-create-test {
  @apply flex w-full flex-col gap-2;

  &__title {
    @apply text-[14px] font-semibold leading-6 text-[#2E2E2E];
  }

  &__option {
    @apply m-0 flex cursor-pointer items-center gap-2;

    &--top {
      @apply items-start;
    }
  }

  &__label {
    @apply text-[14px] font-medium leading-6 text-[#2E2E2E];
  }

  &__acknowledge {
    @apply text-[14px] font-medium leading-[22px] text-[#2E2E2E];
  }

  &__alert {
    @apply flex w-full items-start gap-2 rounded-lg border border-solid border-[#D63C3C] bg-[#FEEEEE] px-4 py-3;

    img {
      @apply flex-shrink-0;
    }

    p {
      @apply m-0 text-[14px] font-medium leading-6 text-[#A82121];

      span {
        @apply block font-bold;
      }
    }
  }

  .check {
    @apply relative block h-6 w-6 flex-shrink-0;

    input {
      @apply absolute top-0 left-0 z-10 h-6 w-6 cursor-pointer opacity-0;
    }

    img {
      @apply absolute top-0 left-0;

      &:nth-of-type(1) {
        @apply opacity-100;
      }

      &:nth-of-type(2) {
        @apply opacity-0;
      }
    }

    input:checked ~ img:nth-of-type(1) {
      @apply opacity-0;
    }

    input:checked ~ img:nth-of-type(2) {
      @apply opacity-100;
    }
  }
}
</style>
