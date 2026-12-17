<template>
  <div
    class="map-legend absolute z-40 bottom-2 md:bottom-5 left-8 md:left-2 bg-white px-4 py-2 border-radius--card"
  >
    <!-- Desktop: single row -->
    <div class="map-legend__desktop">
      <div
        v-for="item in items"
        :key="'desktop-' + item.key"
        class="map-legend__item"
        :class="itemClass(item.key)"
        @click="changeFilter(item.key)"
      >
        <img
          class="map-legend__icon"
          :src="isActive(item.key) ? item.on : item.off"
          alt=""
          width="24"
          height="24"
        />
        <div class="map-legend__label">{{ $t(item.label) }}</div>
      </div>
    </div>

    <!-- Mobile/Tablet: two rows -->
    <div class="map-legend__mobile">
      <div class="flex flex-row items-center">
        <div
          v-for="item in items.slice(0, 2)"
          :key="'mobile-' + item.key"
          class="map-legend__item"
          :class="itemClass(item.key)"
          @click="changeFilter(item.key)"
        >
          <img
            class="map-legend__icon"
            :src="isActive(item.key) ? item.on : item.off"
            alt=""
            width="24"
            height="24"
          />
          <div class="map-legend__label">{{ $t(item.label) }}</div>
        </div>
      </div>
      <div class="flex flex-row items-center mt-2">
        <div
          v-for="item in items.slice(2)"
          :key="'mobile-' + item.key"
          class="map-legend__item"
          :class="itemClass(item.key)"
          @click="changeFilter(item.key)"
        >
          <img
            class="map-legend__icon"
            :src="isActive(item.key) ? item.on : item.off"
            alt=""
            width="24"
            height="24"
          />
          <div class="map-legend__label">{{ $t(item.label) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';

const RANGE_KEYS = ['plan', 'build', 'strengthen', 'mantain'];

const LEGEND_ITEMS = [
  {
    key: 'plan',
    label: 'pages.map.legend.plan',
    on: require('~/assets/img/map-legend-plan-on.svg'),
    off: require('~/assets/img/map-legend-plan-off.svg'),
  },
  {
    key: 'build',
    label: 'pages.map.legend.build',
    on: require('~/assets/img/map-legend-build-on.svg'),
    off: require('~/assets/img/map-legend-build-off.svg'),
  },
  {
    key: 'strengthen',
    label: 'pages.map.legend.strengthen',
    on: require('~/assets/img/map-legend-strengthen-on.svg'),
    off: require('~/assets/img/map-legend-strengthen-off.svg'),
  },
  {
    key: 'mantain',
    label: 'pages.map.legend.mantain',
    on: require('~/assets/img/map-legend-mantain-on.svg'),
    off: require('~/assets/img/map-legend-mantain-off.svg'),
  },
];

export default {
  name: 'map-legend',
  computed: {
    items() {
      return LEGEND_ITEMS;
    },
    ...mapState({
      range: (state) => state.map.filters.range,
    }),
    activeRanges() {
      if (!this.range) return RANGE_KEYS.slice();
      if (Array.isArray(this.range)) return this.range;
      return RANGE_KEYS.includes(this.range) ? [this.range] : RANGE_KEYS.slice();
    },
  },
  methods: {
    isActive(key) {
      return this.activeRanges.indexOf(key) !== -1;
    },
    itemClass(key) {
      return this.isActive(key) ? 'is-active' : 'is-inactive';
    },
    changeFilter(value) {
      if (!value) return;
      const active = this.activeRanges.slice();
      const index = active.indexOf(value);
      if (index === -1) {
        active.push(value);
      } else {
        active.splice(index, 1);
      }
      if (active.length === RANGE_KEYS.length) {
        this.$store.commit('map/removeFilter', 'range');
      } else {
        this.$store.commit('map/addFilter', { name: 'range', value: active });
      }
    },
  },
};
</script>
