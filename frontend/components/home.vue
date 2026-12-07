<template>
  <appWindow
    :title="home.tabs.about"
    width="min(560px, 95vw)"
    :closable="false"
    :show-okay="false"
    v-bind="$attrs"
    v-on="$listeners"
  >
    <menu role="tablist">
      <button
        id="meTab"
        role="tab"
        aria-controls="me"
        :aria-selected="activeTab === 'me' ? 'true' : 'false'"
        @click="activeTab = 'me'"
      >
        {{ home.tabs.about }}
      </button>
      <button
        id="funTab"
        role="tab"
        aria-controls="fun"
        :aria-selected="activeTab === 'fun' ? 'true' : 'false'"
        @click="activeTab = 'fun'"
      >
        {{ home.tabs.fun }}
      </button>
    </menu>
    <article id="me" role="tabpanel" :hidden="activeTab !== 'me'">
      <div id="wrapper">
        <div id="left">
          <h4 style="margin: 0">
            {{ home.about.name }}
          </h4>
          <h5 style="margin: 0">
            {{ home.about.role }}
          </h5>
          <h5 style="margin: 0">
            <a :href="home.about.linkedIn.url">{{
              home.about.linkedIn.text
            }}</a>
          </h5>
          <h5 style="margin: 0">
            <a :href="home.about.github.url">{{ home.about.github.text }}</a>
          </h5>
        </div>
        <div id="right">
          <img
            src="../assets/pictures/PictureofAlex.jpg"
            :alt="home.pictureAlt"
            class="profilePicture"
            height="100px"
          />
        </div>
      </div>
      <div id="links">
        <fieldset>
          <legend>{{ home.about.intro.name }}</legend>
          <div class="field-row">
            <button
              :id="home.links.summary"
              @click="$emit('selectedradio', 'summary')"
            >
              {{ home.links.summary }}
            </button>
          </div>
          <div class="field-row">
            <button
              :id="home.links.cyberSecurity"
              @click="$emit('selectedradio', 'cyberSecurity')"
            >
              {{ home.links.cyberSecurity }}
            </button>
          </div>
          <div class="field-row">
            <button
              :id="home.links.education"
              @click="$emit('selectedradio', 'education')"
            >
              {{ home.links.education }}
            </button>
          </div>
          <div class="field-row">
            <button
              :id="home.links.extracurricular"
              @click="$emit('selectedradio', 'extracurricular')"
            >
              {{ home.links.extracurricular }}
            </button>
          </div>
          <div class="field-row">
            <button
              :id="home.links.experience"
              @click="$emit('selectedradio', 'experience')"
            >
              {{ home.links.experience }}
            </button>
          </div>
          <div class="field-row">
            <button
              :id="home.links.technology"
              @click="$emit('selectedradio', 'technology')"
            >
              {{ home.links.technology }}
            </button>
          </div>
        </fieldset>
      </div>
    </article>
    <article id="fun" role="tabpanel" :hidden="activeTab !== 'fun'">
      <fieldset>
        <div class="field-row">
          <button
            :id="home.fun.secretSanta"
            @click="$emit('selectedradio', 'secretSanta')"
          >
            {{ home.fun.secretSanta }}
          </button>
        </div>
      </fieldset>
    </article>
    <section class="field-row" style="justify-content: flex-end">
      <button @click="emailMe">
        {{ home.contact.button }}
      </button>
    </section>
  </appWindow>
</template>

<script lang="ts">
import { home } from '../contants/copy'
import AppWindow from './appWindow.vue'

export default {
  name: 'HomeComponent',
  components: { AppWindow },
  data() {
    return {
      home,
      activeTab: 'me'
    }
  },
  methods: {
    emailMe() {
      window.location.href = `mailto:${home.contact.email}`
    }
  }
}
</script>

<style>
#wrapper {
  display: flex;
  width: 100%;
}

#left {
  flex: 0 0 65%;
}

#right {
  flex: 1;
  float: right;
  margin-right: 0px;
}

#headerContainer {
  height: 100px;
  width: 100%;
}

.profilePicture {
  display: block;
  margin-left: auto;
  margin-right: auto;
}

/* when maximised, the tab panel grows so "Email me" sits at the bottom */
.maximized #me,
.maximized #fun {
  flex: 1 1 auto;
}

#titleContainer {
  width: 50%;
}

#nameHeader {
  margin-top: 15px;
  height: 20px;
}

#links {
  margin-top: 10px;
}
</style>
