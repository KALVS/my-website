<template>
  <appWindow
    :title="summary.title"
    width="min(560px, 95vw)"
    v-bind="$attrs"
    v-on="$listeners"
    @close="$emit('selectedradio', false)"
  >
    <p v-for="(paragraph, index) in summary.paragraphs" :key="index">
      {{ paragraph }}
    </p>
  </appWindow>
</template>

<script lang="ts">
import Vue from 'vue'
import AppWindow from './appWindow.vue'
import { summary } from '~/contants/copy'

export default Vue.extend({
  name: 'SummaryComponent',
  components: { AppWindow },
  data() {
    return {
      summary
    }
  }
})
</script>

<style scoped>
p {
  font-size: 12px;
  line-height: 1.5;
}
</style>
