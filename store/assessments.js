import qs from 'qs';
import { toastApiError } from '~/config/api-error';
import { getOfflineModeFromStore } from '~/config/offline-mode';
import {
  calculateProgress,
  initProgress,
  required_fields,
} from '~/config/assessment-progress';
import moment from 'moment';

// TTL for countries data cache (5 minutes in milliseconds)
const COUNTRIES_DATA_TTL = 5 * 60 * 1000;

export const state = () => ({
  list: [],
  countries: [],
  years: [],
  allCountries: [],
  allYears: [],
  // Metadata for cache invalidation
  countriesDataMeta: {
    lastFetched: null, // Timestamp of last successful fetch
    isFetching: false, // Flag to prevent concurrent fetches
  },
  search: null,
  listType: 'all',
  filters: { management_area_countries: null, status: null, year: null },
  pagination: {
    count: 0,
    next: null,
    prev: null,
  },
  assessment: {
    last_edit: moment(),
    attributes: [],
    surveyAnswers: [],
    collaborators: [],
    checkout: null,
  },
  report: [],
  edit: {
    data: true,
    ma: false,
    survey: false,
    collaborators: false,
    publish: false,
    percent: 0,
  },
  required_fields,
  progress: initProgress(),
  flag: {
    errors: [],
    sent: false,
  },
  contact: {
    errors: [],
    sent: false,
  },
  aggregateReport: {
    filters: {
      managementAreas: [],
      countries: [],
      year: [],
      type: null,
    },
    assessments: [],
    selectedAssessments: [],
  },
  reportData: [],
  surveyFile: {
    error: null,
  },
});

export const mutations = {
  setCountries(state, payload) {
    state.countries = payload;
  },
  setYears(state, payload) {
    state.years = payload;
  },
  setAllCountries(state, payload) {
    state.allCountries = payload;
  },
  setAllYears(state, payload) {
    state.allYears = payload;
  },
  setCountriesDataMeta(state, payload) {
    state.countriesDataMeta = { ...state.countriesDataMeta, ...payload };
  },
  setAssessments(state, payload) {
    state.list = payload.results;
    state.pagination.count = payload.count;
    state.pagination.next = payload.next;
    state.pagination.prev = payload.prev;
  },
  setAssessment(state, payload) {
    state.assessment = payload;
  },
  clearAssessment(state) {
    state.assessment = {
      last_edit: moment(),
      attributes: [],
      surveyAnswers: [],
      collaborators: [],
      checkout: null,
    };
    state.progress = initProgress();
    state.report = [];
  },
  setAssessmentField(state, payload) {
    const { field, value } = payload;
    state.assessment[field] = value;
  },
  setLastEdit(state) {
    state.assessment.last_edit = this.$moment();
  },
  setProgress(state, payload) {
    state.progress = payload;
  },
  addCollaborator(state, payload) {
    const collaborators = [...state.assessment.collaborators, payload];
    state.assessment = { ...state.assessment, collaborators };
    state.progress = calculateProgress(state.assessment);
  },
  removeCollaborator(state, payload) {
    const collaborators = [
      ...state.assessment.collaborators.filter(
        (collaborator) => collaborator.id !== payload,
      ),
    ];
    state.assessment = { ...state.assessment, collaborators };
    state.progress = calculateProgress(state.assessment);
  },
  updateCollaborator(state, payload) {
    const { id, role } = payload;
    const collaborators = [
      ...state.assessment.collaborators.map((collaborator) => {
        if (collaborator.id === id) {
          collaborator.role = role;
        }
        return collaborator;
      }),
    ];
    state.assessment = { ...state.assessment, collaborators };
    state.progress = calculateProgress(state.assessment);
  },
  setSearch(state, payload) {
    state.search = payload;
  },
  addFilter(state, { name, value }) {
    state.filters[name] = value;
  },
  removeFilter(state, payload) {
    state.filters[payload] = undefined;
  },
  resetFilters(state) {
    state.filters = {
      management_area_countries: null,
      status: null,
      year: null,
    };
  },
  setListType(state, value) {
    state.listType = value;
  },
  setSurveyAnswers(state, answers) {
    state.assessment.surveyAnswers = answers || [];
  },
  setAssessmentReport(state, data) {
    state.report = data;
  },
  setAttributes(state, attributes) {
    state.assessment.attributes = attributes;
  },
  addSurveyAnswer(state, { answer, percent_complete }) {
    const surveyAnswers = [answer, ...state.assessment.surveyAnswers];
    state.assessment = {
      ...state.assessment,
      surveyAnswers,
      percent_complete,
    };
    state.progress = calculateProgress(state.assessment);
  },
  updateSurveyAnswer(state, answer) {
    state.assessment.surveyAnswers = state.assessment.surveyAnswers.map(
      (surveyAnswer) => {
        if (
          (answer.id && surveyAnswer.id === answer.id) ||
          surveyAnswer.question.id === answer.questionId
        ) {
          return { ...surveyAnswer, ...answer };
        }

        return surveyAnswer;
      },
    );
    state.progress = calculateProgress(state.assessment);
  },
  removeSurveyAnswer(state, id) {
    state.assessment.surveyAnswers = [
      ...state.assessment.surveyAnswers.filter(
        (surveyAnswer) => surveyAnswer.id !== id,
      ),
    ];
    state.progress = calculateProgress(state.assessment);
  },
  setManagementArea(state, managementArea) {
    state.assessment = {
      ...state.assessment,
      management_area_countries: managementArea,
    };
  },
  setContactErrors(state, errors) {
    state.contact.errors = errors;
  },
  setContactSent(state, sent) {
    state.contact.sent = sent;
  },
  setFlagErrors(state, errors) {
    state.flag.errors = errors;
  },
  setFlagSent(state, sent) {
    state.flag.sent = sent;
  },
  filterAggregateReport(state, { field, value }) {
    state.aggregateReport.filters[field] = value;
  },
  removeFilterAggregateReport(state, { field, index }) {
    if (Array.isArray(state.aggregateReport.filters[field])) {
      state.aggregateReport.filters[field].splice(index, 1);
    } else {
      state.aggregateReport.filters[field] = null;
    }
  },
  resetAggregateReportData(state) {
    state.aggregateReport.assessments = [];
    state.aggregateReport.selectedAssessments = [];
    state.aggregateReport.filters = {
      managementAreas: [],
      countries: [],
      year: [],
      type: null,
    };
  },
  assessmentAggregateReport(state, assessments) {
    const assessmentIds = assessments.map((assessment) => assessment.id);
    state.aggregateReport.selectedAssessments =
      state.aggregateReport.selectedAssessments.filter(
        (assessmentId) => assessmentIds.indexOf(assessmentId) !== -1,
      );
    state.aggregateReport.assessments = assessments;
  },
  setSurveyFileError(state, error) {
    state.surveyFile.error = error;
  },
  resetSurveyFileError(state) {
    state.surveyFile.error = null;
  },
  toggleAssessmentAggregateReport(state, { assessmentId }) {
    let found = false;
    state.aggregateReport.selectedAssessments =
      state.aggregateReport.selectedAssessments.filter((id) => {
        if (id === assessmentId) {
          found = true;
        }
        return id !== assessmentId;
      });
    if (!found) {
      state.aggregateReport.selectedAssessments.push(assessmentId);
    }
  },
  setReportData(state, data) {
    state.reportData = data;
  },
};

export const actions = {
  async fetchCountries(state, options = {}) {
    const { forceRefresh = false } = options;

    // Skip if offline mode enabled
    const offlineModeEnabled = getOfflineModeFromStore(
      state.rootState.layout,
      this.app,
    );
    if (offlineModeEnabled) {
      return;
    }

    // Check if data exists and is fresh
    const hasData =
      state.state.allCountries?.length > 0 && state.state.allYears?.length > 0;
    const now = Date.now();
    const lastFetched = state.state.countriesDataMeta?.lastFetched;
    const isStale = !lastFetched || now - lastFetched > COUNTRIES_DATA_TTL;

    // Skip if fresh and not forcing refresh
    if (hasData && !isStale && !forceRefresh) {
      return;
    }

    // If stale, refresh in background
    if (hasData && isStale && !forceRefresh) {
      this.dispatch('assessments/fetchCountries', { forceRefresh: true });
      return;
    }

    // Prevent concurrent fetches
    if (state.state.countriesDataMeta?.isFetching) {
      return;
    }

    state.commit('setCountriesDataMeta', { isFetching: true });

    try {
      const response = await this.$axios.get('v2/assessments/');
      const responseCountries = await this.$axios.get(
        'v2/countries?used_in_mas=true',
      );
      const countries = responseCountries.data;
      const responseData = response.data.results;
      let countriesList = [];
      let yearsList = [];
      let allYearsList = [];
      let allCountriesList = [];
      responseData.forEach((a) => {
        if (a.published_version) {
          if (!yearsList.includes(a.year)) {
            yearsList.push(a.year);
          }
          // Safety check: ensure management_area_countries exists and has countries array
          if (a.management_area_countries?.countries) {
            a.management_area_countries.countries.forEach((c) => {
              if (!countriesList.includes(c)) {
                countriesList.push(c);
              }
            });
          }
        }
        if (!allYearsList.includes(a.year)) {
          allYearsList.push(a.year);
        }
        // Safety check: ensure management_area_countries exists and has countries array
        if (a.management_area_countries?.countries) {
          a.management_area_countries.countries.forEach((c) => {
            if (!allCountriesList.includes(c)) {
              allCountriesList.push(c);
            }
          });
        }
      });

      const selectedCountries = countries.filter((c) =>
        countriesList.includes(c.code),
      );
      const allSelectedCountries = countries.filter((c) =>
        allCountriesList.includes(c.code),
      );
      // console.log('selectedCountries', selectedCountries);
      // console.log('allSelectedCountries', allSelectedCountries);
      // console.log('years', yearsList);
      // console.log('allYears', allYearsList);
      // // // console.log('responseData', responseData.filter(a => a.published_version));
      // // state.commit('setCountries', allSelectedCountries);
      state.commit(
        'setYears',
        yearsList.sort((a, b) => b - a),
      );
      state.commit(
        'setAllYears',
        allYearsList.sort((a, b) => b - a),
      );
      state.commit('setAllCountries', allSelectedCountries);
      state.commit('setCountries', selectedCountries);
      state.commit('setCountriesDataMeta', {
        lastFetched: Date.now(),
        isFetching: false,
      });
    } catch (error) {
      state.commit('setCountriesDataMeta', { isFetching: false });
      toastApiError(this, error);
    }
  },
  async fetchReportData(state) {
    try {
      const response = await this.$axios.get('v2/reports/assessments/');
      state.commit('setReportData', response.data.results.filter(a => a.published_version));
    } catch (error) {
      toastApiError(this, error);
    }
  },
  async refreshCountries(state) {
    return this.dispatch('assessments/fetchCountries', { forceRefresh: true });
  },
  async fetchAssessments(state) {
    // Check if offline mode feature flag is enabled using centralized utility
    const offlineModeEnabled = getOfflineModeFromStore(
      state.rootState.layout,
      this.app,
    );

    // Skip API call when offline mode feature flag is enabled
    // This prevents API calls when OFFLINE_MODE=true regardless of explicit offline state
    // Use cached data from vuex-persist (localStorage) instead
    if (offlineModeEnabled) {
      // Don't clear assessments - let vuex-persist restore cached data from localStorage
      // Ensure loader is deactivated
      this.dispatch('loader/loaderState', { active: false });
      return;
    }

    let params = {};

    if (state.state.search) {
      params.search = state.state.search;
    }

    params = { ...params, ...state.state.filters };
    if (this.$auth.loggedIn && state.state.listType === 'own') {
      params.collaborators = this.$auth.user.id;
    }
    const notHasParams = Object.keys(params).length === 0;

    const loaderText = notHasParams
      ? 'statusMessaging.loader.assessments.gettingAssessments'
      : 'statusMessaging.loader.assessments.filteringAssessments';

    this.dispatch('loader/loaderState', {
      active: true,
      text: loaderText,
    });

    // Return the promise so callers can await it properly
    return this.$axios
      .get('v2/assessments/', { params })
      .then((response) => {
        state.commit('setAssessments', response.data);
        // Reset error flag on successful request
        this.commit('loader/setErrorOccurred', false, { root: true });
        // Deactivate loader on success
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
        return response;
      })
      .catch((error) => {
        toastApiError(this, error);
        // Error handling is done in axios plugin (onError interceptor)
        // which will show user-friendly error notification and forcefully deactivate loader
      });
  },

  clearAssessment(state) {
    state.commit('clearAssessment');
  },

  async fetchAssessment(state, id) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.gettingAssessmentData',
    });

    const isOffline = state.rootState.layout.offline;

    if (!isOffline) {
      try {
        const assessmentResponse = await this.$axios({
          method: 'get',
          url: `v2/assessments/${id}/`,
        });

        const assessment = assessmentResponse.data;
        if (assessment.management_area) {
          state.dispatch(
            'managementareas/fetchManagementArea',
            assessment.management_area,
            { root: true },
          );
        }
        if (!assessment.surveyAnswers) {
          assessment.surveyAnswers = [];
        }
        state.commit('setAssessment', assessment);
        state.commit('setProgress', calculateProgress(assessment));

        const surveyAnswersResponse = await this.$axios({
          method: 'get',
          url: `v2/surveyanswerlikerts/?assessment=${id}`,
        });
        state.commit('setSurveyAnswers', surveyAnswersResponse.data.results);
      } catch (e) {
        this.$router.push('/assessments/');
      } finally {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      }
    }
  },

  async fetchReport(state, id) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.gettingReportData',
    });

    try {
      const assessmentReportResponse = await this.$axios({
        method: 'get',
        url: `v2/reports/assessments/${id}/`,
      });
      // console.log('assessmentReportResponse', assessmentReportResponse.data);
      state.commit('setAssessmentReport', assessmentReportResponse.data);
    } catch (error) {
      toastApiError(this, error);
    } finally {
      this.dispatch('loader/loaderState', {
        active: false,
        text: '',
      });
    }
  },

  async createAssessment(state, form) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.creatingAssessment',
    });
    const payload = this.$formDataStringify(form);
    const affiliation = this.$auth.user && this.$auth.user.affiliation;
    const organizationId =
      affiliation && (affiliation.id || affiliation);
    if (organizationId && !payload.organization) {
      payload.organization = organizationId;
    }
    this.$axios({
      method: 'post',
      url: 'v2/assessments/',
      data: qs.stringify(payload),
    })
      .then((response) => {
        this.dispatch('popup/popupState', {
          active: false,
          component: '',
          title: '',
        });
        this.$router.push(
          `/assessments/edit/${response.data.id}/assessment-data/`,
        );
      })
      .catch((error) => {
        toastApiError(this, error);
      })
      .finally(() => {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      });
  },

  async editAssessment(state, { form, id }) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.savingAssessmentData',
    });
    this.$axios({
      method: 'patch',
      url: `/v2/assessments/${id}/`,
      data: qs.stringify(this.$formDataStringify(form)),
    })
      .then((response) => {
        state.commit('setAssessment', response.data);
        state.commit('setLastEdit');
        state.commit('setProgress', calculateProgress(response.data));
      })
      .catch((error) => {
        toastApiError(this, error);
      })
      .finally(() => {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      });
  },

  async editAssessmentField(state, { field, value, id }) {
    try {
      const response = await this.$axios({
        method: 'patch',
        url: `/v2/assessments/${id}/`,
        data: {
          [field]: (value && value.id) || value,
        },
      });
      state.commit('setProgress', calculateProgress(response?.data));
      state.commit('setAssessmentField', { field, value });
      state.commit('setLastEdit');
    } catch (error) {
      toastApiError(this, error);
    }
  },

  async editAssessmentFields(state, { fields, id }) {
    // Build data object from fields array
    const data = {};
    fields.forEach(({ field, value }) => {
      data[field] = (value && value.id) || value;
    });

    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.clearingData',
      showText: true,
    });

    this.$axios({
      method: 'patch',
      url: `/v2/assessments/${id}/`,
      data,
    })
      .then((response) => {
        state.commit('setProgress', calculateProgress(response?.data));
        for (const { field, value } of fields) {
          state.commit('setAssessmentField', { field, value });
        }
        state.commit('setLastEdit');
      })
      .catch((error) => {
        toastApiError(this, error);
      })
      .finally(() => {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      });
  },

  async updateAssessmentProgress(state) {
    const assessment = state.state.assessment;
    const progress = calculateProgress(assessment);
    state.commit('setProgress', progress);
  },

  async editAssessmentFileField(state, { field, file, id }) {
    let formData = new FormData();
    formData.append(field, file, file.name);
    try {
      const response = await this.$axios({
        method: 'patch',
        url: `/v2/assessments/${id}/`,
        data: formData,
        config: { headers: { 'Content-Type': 'multipart/form-data' } },
      });
      await state.commit('setAssessmentField', {
        field,
        value: response.data[field],
      });
      state.commit('setProgress', calculateProgress(response.data));
      state.commit('setLastEdit');
    } catch (e) {
      toastApiError(this, e);
    }
  },

  async publish(state, id) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.publishingAssessment',
    });
    this.dispatch('popup/popupState', { active: false });
    try {
      const versionResponse = await this.$axios.get('v2/assessmentversion');
      const published_version = versionResponse.data;
      await this.$axios({
        method: 'patch',
        url: `/v2/assessments/${id}/`,
        data: { data_policy: 90, published_version },
      });
      state.commit('setAssessmentField', {
        field: 'data_policy',
        value: 90,
      });
      state.commit('setLastEdit');
      this.$toast.success(
        this.$i18n.t(
          'statusMessaging.assessments.publishingAssessmentSuccess',
        ),
      );
      setTimeout(() => {
        window.location.href = `/assessments/${id}/publish-settings`;
      }, 1000);
    } catch (error) {
      toastApiError(this, error);
      this.$toast.error(
        this.$i18n.t('statusMessaging.assessments.publishingAssessmentError'),
      );
    } finally {
      this.dispatch('loader/loaderState', {
        active: false,
        text: '',
      });
    }
  },

  async unpublish(state, id) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.unpublishingAssessment',
    });
    this.dispatch('popup/popupState', { active: false });
    this.$axios({
      method: 'patch',
      url: `/v2/assessments/${id}/`,
      data: { data_policy: 10 },
    })
      .then(() => {
        state.commit('setAssessmentField', {
          field: 'data_policy',
          value: 10,
        });
        state.commit('setLastEdit');
        this.$toast.success(
          this.$i18n.t(
            'statusMessaging.assessments.unpublishingAssessmentSuccess',
          ),
        );
        setTimeout(() => {
          window.location.href = `/assessments/${id}/publish-settings`;
        }, 1000);
      })
      .catch(() => {
        this.$toast.error(
          this.$i18n.t(
            'statusMessaging.assessments.unpublishingAssessmentError',
          ),
        );
      })
      .finally(() => {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      });
  },

  async finalize(state, id) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.finalizingAssessment',
    });
    this.$axios({
      method: 'patch',
      url: `/v2/assessments/${id}/`,
      data: { status: 10 },
    })
      .then((response) => {
        state.commit('setAssessmentField', {
          field: 'status',
          value: 10,
        });
        state.commit('setLastEdit');
        this.dispatch('popup/popupState', { active: false });
        this.$router.push(`/assessments/${id}/publish-settings`);
      })
      .catch((error) => {
        toastApiError(this, error);
      })
      .finally(() => {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      });
  },

  async toggleAttribute(state, { assessmentId, attributeId }) {
    const attributes = [...state.state.assessment.attributes];
    const position = attributes.indexOf(attributeId);
    if (position === -1) {
      attributes.push(attributeId);
    } else {
      attributes.splice(position, 1);
    }

    await state.dispatch('editAssessmentField', {
      field: 'attributes',
      value: attributes,
      id: assessmentId,
    });
  },

  async storeSurveyAnswer(
    state,
    { assessmentId, questionId, choice, explanation },
  ) {
    const isOffline = state.rootState.layout.offline;

    if (isOffline) {
      const answer = {
        question: state.rootState.surveyquestions.list.find(
          ({ id }) => id === questionId,
        ),
        assessment: state.state.assessment,
        choice,
        explanation,
      };

      return state.commit('addSurveyAnswer', {
        answer,
        percent_complete: answer.assessment.percent_complete,
      });
    }

    try {
      const response = await this.$axios({
        method: 'post',
        url: `/v2/surveyanswerlikerts/`,
        data: {
          question: questionId,
          assessment: assessmentId,
          choice,
          explanation,
        },
      });

      const assessmentResponse = await this.$axios.get(
        `v2/assessments/${assessmentId}/`,
      );
      state.commit('addSurveyAnswer', {
        answer: response.data,
        percent_complete: assessmentResponse.data.percent_complete,
      });
    } catch (error) {
      toastApiError(this, error);
    }
  },

  async updateSurveyAnswer(
    state,
    { id, assessmentId, questionId, choice, explanation },
  ) {
    const isOffline = state.rootState.layout.offline;

    if (isOffline) {
      return state.commit('updateSurveyAnswer', {
        ...(id && { id }),
        questionId,
        choice,
        explanation,
      });
    }

    try {
      const response = await this.$axios({
        method: 'patch',
        url: `/v2/surveyanswerlikerts/${id}/`,
        data: {
          question: questionId,
          assessment: assessmentId,
          choice,
          explanation,
        },
      });

      state.commit('updateSurveyAnswer', response.data);
    } catch (error) {
      toastApiError(this, error);
    }
  },

  async removeSurveyAnswer(state, id) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.deletingSurveyAnswer',
    });

    this.$axios({
      method: 'delete',
      url: `v2/surveyanswerlikerts/${id}/`,
    })
      .then((response) => {
        state.commit('removeSurveyAnswer', id);
        this.dispatch('popup/popupState', { active: false });
      })
      .catch((error) => {
        toastApiError(this, error);
      })
      .finally(() => {
        this.dispatch('loader/loaderState', {
          active: false,
          text: '',
        });
      });
  },

  async contactAssessmentAdmin(
    state,
    { assessmentId, name, email, subject, message, recaptcha },
  ) {
    try {
      const response = await this.$axios({
        method: 'post',
        url: `v2/contactassessmentadmins`,
        data: {
          assessment: assessmentId,
          name,
          email,
          subject,
          message,
          recaptcha,
        },
      });
      state.commit('setContactSent', true);
    } catch (error) {
      state.commit('setContactSent', false);
      state.commit(
        'setContactErrors',
        (error.response && error.response.data) || {},
      );
    }
  },

  async flagAssessment(
    state,
    { assessmentId, reporter, flag_type, flag_type_other, explanation },
  ) {
    try {
      const response = await this.$axios({
        method: 'post',
        url: `v2/assessmentflags/`,
        data: {
          assessment: assessmentId,
          reporter,
          flag_type,
          flag_type_other,
          explanation,
        },
      });
      state.commit('setFlagSent', true);
    } catch (error) {
      state.commit('setFlagSent', false);
      state.commit(
        'setFlagErrors',
        (error.response && error.response.data) || {},
      );
    }
  },

  async deleteAssessment(state, assessmentId) {
    try {
      const response = await this.$axios({
        method: 'delete',
        url: `v2/assessments/${assessmentId}/`,
      });

      this.$router.push('/assessments');
    } catch (error) {
      toastApiError(this, error);
    }
  },

  async downloadAssessment(state, assessmentId) {
    this.dispatch('loader/loaderState', {
      active: true,
      showText: true,
      text: 'statusMessaging.loader.assessments.downloadingAssessment',
    });
    try {
      const responseType = 'blob';
      const response = await this.$axios.get(
        `/v2/reports/assessments/${assessmentId}/csv/`,
        { responseType },
      );
      const objectURL = window.URL.createObjectURL(new Blob([response.data]));
      const link = window.document.createElement('a');
      link.href = objectURL;
      link.setAttribute('download', 'assessment-' + assessmentId);
      window.document.body.appendChild(link);
      link.click();
    } catch (error) {
      toastApiError(this, error);
    } finally {
      this.dispatch('loader/loaderState', { active: false });
    }
  },

  async downloadAssessments(state) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.downloadingAssessments',
    });
    try {
      const responseType = 'blob';
      const response = await this.$axios.get(`/v2/reports/assessments/csv/`, {
        responseType,
      });
      const objectURL = window.URL.createObjectURL(new Blob([response.data]));
      const link = window.document.createElement('a');
      link.href = objectURL;
      link.setAttribute('download', 'assessments.csv');
      window.document.body.appendChild(link);
      link.click();
    } catch (error) {
      toastApiError(this, error);
    } finally {
      this.dispatch('loader/loaderState', { active: false });
    }
  },

  async downloadSurveyFile(state, assessmentId) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.downloadingSurveyFile',
    });
    try {
      const responseType = 'blob';
      const response = await this.$axios.get(
        `/v2/assessments/${assessmentId}/xlsx/`,
        { responseType },
      );
      const blob = new Blob([response.data], {
        type: response.headers['content-type'],
      });
      const objectURL = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = objectURL;
      link.setAttribute('download', `assessment-${assessmentId}.xlsx`);
      window.document.body.appendChild(link);
      link.click();
    } catch (error) {
      toastApiError(this, error);
    } finally {
      this.dispatch('loader/loaderState', { active: false });
      state.dispatch('popup/popupState', { active: false }, { root: true });
    }
  },

  async uploadSurveyFile(
    state,
    { assessmentId, file, dryRun, onUploadProgress },
  ) {
    this.dispatch('loader/loaderState', {
      active: true,
      text: 'statusMessaging.loader.assessments.uploadingSurveyFile',
    });

    let formData = new FormData();
    if (dryRun) {
      formData.append('dryrun', '1');
    }

    formData.append('file', file, file.name);

    try {
      const config = {
        onUploadProgress,
        headers: { 'Content-Type': 'multipart/form-data' },
      };
      const response = await this.$axios.$post(
        `/v2/assessments/${assessmentId}/xlsx/`,
        formData,
        config,
      );
    } catch (error) {
      state.commit(
        'setSurveyFileError',
        (error.response && error.response.data) || true,
      );
    } finally {
      this.dispatch('loader/loaderState', { active: false });
    }
  },

  async resetSurveyFileError(state) {
    state.commit('resetSurveyFileError');
  },

  async filterAggregateReport(store, { field, value }) {
    store.commit('filterAggregateReport', { field, value });
    try {
      const filters = { ...store.state.aggregateReport.filters };
      filters[field] = value;

      let queryParams = [];

      // if (filters.year) {
      //     queryParams.push(`year=${filters.year}`);
      // }

      if (filters.type) {
        queryParams.push(`collection_method=${filters.type.id}`);
      }
      const queryParamsString = `&${queryParams.join('&')}`;
      let results = [];
      for (const managementArea of filters.managementAreas) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&management_area=${managementArea.id}${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      for (const country of filters.countries) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&management_area_countries=${country.code}${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      for (const year of filters.year) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&year=${year}${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      if (
        filters.managementAreas.length === 0 &&
        filters.countries.length === 0 &&
        filters.year.length === 0 &&
        filters.type
      ) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      const processed = [];
      const withoutDuplicates = results.filter((result) => {
        if (processed.indexOf(result.id) === -1) {
          processed.push(result.id);
          return true;
        }
      });

      store.commit('assessmentAggregateReport', withoutDuplicates);
    } catch (error) {
      toastApiError(this, error);
    }
  },

  async removeFilterAggregateReport(store, { field, index }) {
    store.commit('removeFilterAggregateReport', { field, index });
    try {
      const filters = store.state.aggregateReport.filters;

      let queryParams = [];

      // if (filters.year) {
      //     queryParams.push(`year=${filters.year}`);
      // }

      if (filters.type) {
        queryParams.push(`collection_method=${filters.type.id}`);
      }
      const queryParamsString = `&${queryParams.join('&')}`;
      let results = [];
      for (const managementArea of filters.managementAreas) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&management_area=${managementArea.id}${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      for (const country of filters.countries) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&management_area_countries=${country.code}${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      for (const year of filters.year) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&year=${year}${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      if (
        filters.managementAreas.length === 0 &&
        filters.countries.length === 0 &&
        filters.year.length === 0 &&
        filters.type
      ) {
        const response = await this.$axios.get(
          `v2/reports/assessments/?limit=99999&${queryParamsString}`,
        );
        results = results.concat(response.data.results);
      }

      const processed = [];
      const withoutDuplicates = results.filter((result) => {
        if (processed.indexOf(result.id) === -1) {
          processed.push(result.id);
          return true;
        }
      });

      store.commit('assessmentAggregateReport', withoutDuplicates);
    } catch (error) {
      toastApiError(this, error);
    }
  },
  reset(state) {
    state.dispatch('fetchAssessments');
  },
  filter(state, { name, value }) {
    state.commit('addFilter', { name, value });
    state.dispatch('fetchAssessments');
  },
  removeFilter(state, filterName) {
    state.commit('addFilter', filterName);
    state.dispatch('fetchAssessments');
  },
  search(state, search) {
    state.commit('setSearch', search);
    state.dispatch('fetchAssessments');
  },
  resetFilters(state) {
    state.commit('resetFilters');
    state.dispatch('popup/popupState', { active: false }, { root: true });
    state.dispatch('fetchAssessments');
  },
  filterAssessmentsBy(state, type) {
    state.commit('setListType', type);
    state.dispatch('fetchAssessments');
  },
  toggleAssessmentAggregateReport(state, { assessmentId, selected }) {
    state.commit('toggleAssessmentAggregateReport', {
      assessmentId,
      selected,
    });
  },
  async setOffline(state) {
    // Only allow offline mode if feature flag is enabled
    // process.env.OFFLINE_MODE defaults to true unless explicitly set to 'false'
    if (process.env.OFFLINE_MODE === 'false') {
      console.warn(
        'Offline mode is disabled. Remove OFFLINE_MODE=false or set OFFLINE_MODE=true in .env to enable.',
      );
      return;
    }
    state.dispatch('layout/setOffline', { isOffline: true }, { root: true });
    state.commit('setAssessmentField', {
      field: 'checkout',
      value: this.$auth.user.id,
    });
    await state.dispatch('editAssessmentField', {
      field: 'checkout',
      value: this.$auth.user.id,
      id: state.state.assessment.id,
    });
  },
  async setOnline(state) {
    // Only allow online mode if feature flag is enabled
    // process.env.OFFLINE_MODE defaults to true unless explicitly set to 'false'
    if (process.env.OFFLINE_MODE === 'false') {
      console.warn(
        'Offline mode is disabled. Set OFFLINE_MODE=true in .env to enable.',
      );
      return;
    }
    state.dispatch('layout/setOffline', { isOffline: false }, { root: true });
    this.dispatch('loader/loaderState', {
      active: true,
      showText: true,
      text: 'pages.assessments.edit.tabs.survey.turningOnline',
    });

    const attributes = [...state.state.assessment.attributes];
    const surveyAnswers = [...state.state.assessment.surveyAnswers];

    for (let answer of surveyAnswers) {
      if (!attributes.includes(answer.question.attribute)) {
        await this.$axios({
          method: 'delete',
          url: `v2/surveyanswerlikerts/${answer.id}/`,
        })
          .then((response) => {
            state.commit('removeSurveyAnswer', answer.id);
          })
          .catch((error) => {
            toastApiError(this, error);
          });
      }
    }

    state.state.assessment.surveyAnswers.forEach((answer) => {
      if (attributes.indexOf(answer.question.attribute) === -1) {
        attributes.push(answer.question.attribute);
      }
    });

    await this.$axios({
      method: 'patch',
      url: `/v2/assessments/${state.state.assessment.id}/`,
      data: {
        checkout: null,
        attributes,
      },
    })
      .then((response) => {
        state.commit('setProgress', calculateProgress(response?.data));
        state.commit('setAssessmentField', {
          field: 'checkout',
          value: null,
        });
        state.commit('setLastEdit');
      })
      .catch((error) => {
        toastApiError(this, error);
      });

    state.state.assessment.surveyAnswers.forEach((answer) => {
      state.dispatch(answer.id ? 'updateSurveyAnswer' : 'storeSurveyAnswer', {
        ...(answer.id && { id: answer.id }),
        assessmentId: answer.assessment.id,
        questionId: answer.question.id,
        choice: answer.choice,
        explanation: answer.explanation,
      });
    });

    this.dispatch('loader/loaderState', { active: false });
  },
};
