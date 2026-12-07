<template>
  <appWindow
    :title="extracurricular.title"
    v-bind="$attrs"
    v-on="$listeners"
    @close="$emit('selectedradio', false)"
  >
    <section v-for="(exc, index) in extracurricular.content" :key="index" class="entry">
      <h5 class="heading">
        {{ exc.heading }}
      </h5>
      <p class="text">
        {{ exc.text }}
      </p>
      <p v-if="exc.link && exc.link.url" class="text">
        <a :href="exc.link.url" target="_blank" rel="noopener noreferrer">{{
          exc.link.text
        }}</a>
      </p>
    </section>
  </appWindow>
</template>

<script lang="ts">
import AppWindow from './appWindow.vue'
import { extracurricular } from '~/contants/copy'

export default {
  name: 'ExtracurricularComponent',
  components: { AppWindow },
  data() {
    return {
      extracurricular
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
