<template>
  <appWindow
    :title="education.title"
    v-bind="$attrs"
    v-on="$listeners"
    @close="$emit('selectedradio', false)"
  >
    <section
      v-for="(edu, index) in education.content"
      :key="index"
      class="entry"
    >
      <h5 class="heading">
        {{ edu.heading }}
      </h5>
      <div v-if="edu.duration" class="duration">
        {{ edu.duration }}
      </div>
      <p class="text">
        {{ edu.text }}
      </p>
    </section>
  </appWindow>
</template>
<script lang="ts">
import AppWindow from './appWindow.vue'
import { education } from '~/contants/copy'

export default {
  name: 'EducationComponent',
  components: { AppWindow },
  data() {
    return {
      education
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

.duration {
  color: #555;
}

.text {
  margin: 4px 0 0;
}
</style>
