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
      <!-- an Explorer-style "Details" list view -->
      <table class="details">
        <thead>
          <tr>
            <th scope="col">
              {{ technology.columns.name }}
            </th>
            <th scope="col">
              {{ technology.columns.where }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in tab.rows" :key="row.name">
            <td class="name">
              {{ row.name }}
            </td>
            <td>{{ row.where }}</td>
          </tr>
        </tbody>
      </table>
    </article>
  </appWindow>
</template>

<script lang="ts">
  import Vue from 'vue';
  import AppWindow from './appWindow.vue';
  import { technology } from '~/contants/copy';

  export default Vue.extend({
    name: 'TechnologyComponent',
    components: { AppWindow },
    data() {
      return {
        technology,
        activeTab: 0
      };
    }
  });
</script>

<style scoped>
  /* the tabs wrap onto a second row on narrow screens */
  .tech-tabs {
    flex-wrap: wrap;
  }

  .details {
    width: 100%;
    border-collapse: collapse;
    background: #fff;
    border: 1px solid #d5d5d5;
  }

  /* Windows 7 list view column headers */
  .details th {
    text-align: left;
    font-weight: normal;
    padding: 4px 8px;
    background: linear-gradient(#fff, #f3f4f6);
    border-bottom: 1px solid #d5d5d5;
    border-right: 1px solid #e3e3e3;
    white-space: nowrap;
  }

  .details td {
    padding: 3px 8px;
    vertical-align: top;
  }

  .details .name {
    width: 38%;
  }

  /* the Windows 7 light-blue hover highlight */
  .details tbody tr:hover td {
    background: #e5f3fb;
    box-shadow:
      inset 0 1px 0 #70c0e7,
      inset 0 -1px 0 #70c0e7;
  }

  /* on phones, stack each row so long names and places don't squeeze */
  @media only screen and (max-width: 480px) {
    .details thead {
      display: none;
    }

    .details tr,
    .details td {
      display: block;
      width: auto;
    }

    .details tr {
      padding: 4px 0;
      border-bottom: 1px solid #eee;
    }

    .details .name {
      width: auto;
      font-weight: bold;
    }
  }
</style>
