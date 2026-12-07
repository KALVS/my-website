<template>
  <appWindow
    :title="technology.title"
    v-bind="$attrs"
    v-on="$listeners"
    @close="$emit('selectedradio', false)"
  >
    <menu role="tablist" class="tech-tabs">
      <button
        v-for="(tab, index) in technology.tabs"
        :id="`tech-tab-${index}`"
        :key="tab.label"
        role="tab"
        :aria-controls="`tech-panel-${index}`"
        :aria-selected="activeTab === index ? 'true' : 'false'"
        @click="activeTab = index"
      >
        {{ tab.label }}
      </button>
    </menu>
    <article
      v-for="(tab, index) in technology.tabs"
      :id="`tech-panel-${index}`"
      :key="tab.label"
      role="tabpanel"
      :aria-labelledby="`tech-tab-${index}`"
      :hidden="activeTab !== index"
    >
      <ul class="tech-list">
        <li v-for="item in tab.items" :key="item">
          {{ item }}
        </li>
      </ul>
    </article>
  </appWindow>
</template>

<script lang="ts">
import Vue from 'vue'
import AppWindow from './appWindow.vue'
import { technology } from '~/contants/copy'

export default Vue.extend({
  name: 'TechnologyComponent',
  components: { AppWindow },
  data() {
    return {
      technology,
      activeTab: 0
    }
  }
})
</script>

<style scoped>
/* six tabs don't fit on a phone, so let them wrap onto a second row */
.tech-tabs {
  flex-wrap: wrap;
}

.tech-list {
  margin: 0;
  padding-left: 20px;
  columns: 2 200px;
  column-gap: 24px;
}

.tech-list li {
  break-inside: avoid;
  line-height: 1.8;
}
</style>
