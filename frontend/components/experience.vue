<template>
  <appWindow
    :title="experience.title"
    width="min(900px, 95vw)"
    v-bind="$attrs"
    v-on="$listeners"
    @close="$emit('selectedradio', false)"
  >
    <!--
      One tab per role keeps each panel short enough not to scroll: Chrome can
      render text inside a scrolling window body blurry on some displays.
    -->
    <menu role="tablist" class="job-tabs">
      <button
        v-for="(exp, index) in experience.content"
        :id="`job-tab-${index}`"
        :key="exp.heading"
        role="tab"
        :aria-controls="`job-panel-${index}`"
        :aria-selected="activeTab === index ? 'true' : 'false'"
        @click="activeTab = index"
      >
        {{ exp.heading }}
      </button>
    </menu>
    <article
      v-for="(exp, index) in experience.content"
      :id="`job-panel-${index}`"
      :key="exp.heading"
      role="tabpanel"
      class="job"
      :aria-labelledby="`job-tab-${index}`"
      :hidden="activeTab !== index"
    >
      <div class="role">
        <strong>{{ exp.role }}</strong>
        <span class="duration">{{ exp.duration }}</span>
      </div>
      <p>{{ exp.text }}</p>
      <div v-for="(group, g) in exp.groups" :key="g">
        <em v-if="group.title">{{ group.title }}</em>
        <ul>
          <li v-for="(item, i) in group.items" :key="i">
            <strong v-if="item.label">{{ item.label }}</strong>
            {{ item.text }}
          </li>
        </ul>
      </div>
      <p v-if="exp.projects" class="tech">
        <strong>{{ experience.projectsLabel }}</strong> {{ exp.projects }}
      </p>
      <p v-if="exp.tech" class="tech">
        <strong>{{ experience.techLabel }}</strong> {{ exp.tech }}
      </p>
    </article>
  </appWindow>
</template>

<script lang="ts">
import Vue from 'vue'
import AppWindow from './appWindow.vue'
import { experience } from '~/contants/copy'

export default Vue.extend({
  name: 'ExperienceComponent',
  components: { AppWindow },
  data() {
    return {
      experience,
      activeTab: 0
    }
  }
})
</script>

<style scoped>
/* five tabs don't fit on a phone, so let them wrap onto a second row */
.job-tabs {
  flex-wrap: wrap;
}

.role {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
}

.duration {
  color: #555;
}

.job p {
  margin: 8px 0;
}

.job ul {
  margin: 4px 0;
  padding-left: 20px;
}

.tech {
  color: #555;
}
</style>
