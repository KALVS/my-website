<template>
  <appWindow
    :title="cyberSecurity.title"
    v-bind="$attrs"
    v-on="$listeners"
    @close="$emit('selectedradio', false)"
  >
    <section v-for="(item, index) in cyberSecurity.content" :key="index" class="entry">
      <h5 class="heading">
        {{ item.heading }}
      </h5>
      <p class="text">
        {{ item.text }}
      </p>
      <p v-if="item.link && item.link.url" class="text">
        <a :href="item.link.url" target="_blank" rel="noopener noreferrer">{{
          item.link.text
        }}</a>
      </p>
    </section>
  </appWindow>
</template>

<script lang="ts">
import AppWindow from './appWindow.vue'
import { cyberSecurity } from '~/contants/copy'

export default {
  name: 'CyberSecurityComponent',
  components: { AppWindow },
  data() {
    return {
      cyberSecurity
    }
  }
}
</script>

<style scoped>
.entry + .entry {
  margin-top: 12px;
}

.heading {
  font-size: 13px;
  margin: 0 0 2px;
}

.text {
  margin: 4px 0 0;
}
</style>
