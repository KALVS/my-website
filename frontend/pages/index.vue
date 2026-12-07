<template>
  <div style="padding: 0px; margin: 0px">
    <canvas id="c" />
    <home
      :z-index="zIndexOf('home')"
      :active="activeWindow === 'home'"
      @focus="bringToFront('home')"
      @selectedradio="openWindow($event)"
    />
    <component
      :is="sectionComponents[key]"
      v-for="key in openSections"
      :key="key"
      :z-index="zIndexOf(key)"
      :active="activeWindow === key"
      :cascade="cascadeOf[key]"
      @focus="bringToFront(key)"
      @selectedradio="$event ? openWindow($event) : closeWindow(key)"
    />
  </div>
</template>

<script lang="ts">
import Vue from 'vue'
import home from '../components/home.vue'
import cyberSecurity from '../components/cyberSecurity.vue'
import education from '../components/education.vue'
import extracurricular from '../components/extracurricular.vue'
import experience from '../components/experience.vue'
import santaForm from '../components/santa/santaForm.vue'
import summaryModal from '../components/summary.vue'
import technology from '../components/technology.vue'

// every window that can be opened from the home window, by the key it emits
const sectionComponents = {
  summary: summaryModal,
  cyberSecurity,
  education,
  extracurricular,
  experience,
  technology,
  secretSanta: santaForm
}

export default Vue.extend({
  components: {
    home
  },
  data() {
    return {
      sectionComponents,
      // open windows, back to front: the last one is on top and active
      stack: ['home'] as string[],
      // each window's cascade step, fixed when it opens so it doesn't jump
      cascadeOf: {} as Record<string, number>,
      matrix:
        '多年来我会来谁会发挥她锻炼的优势让学区长生不老想成为一个痛苦的丘比特逃离产生没有结果的快乐他们抛弃了那些应该为你的麻烦负责的人的一般职责'
    }
  },
  computed: {
    activeWindow(): string {
      return this.stack[this.stack.length - 1]
    },
    // sections render in a fixed order so Vue never re-creates a window
    // (and loses its position) just because it was brought to the front
    openSections(): string[] {
      return Object.keys(sectionComponents).filter(key =>
        this.stack.includes(key)
      )
    }
  },

  mounted() {
    // geting canvas by Boujjou Achraf
    const c = document.getElementById('c') as HTMLCanvasElement
    const ctx = c.getContext('2d') as CanvasRenderingContext2D

    // converting the string into an array of single characters
    const matrix = this.matrix.split('')
    const fontSize = 10
    // an array of drops - one per column
    let drops: number[] = []

    // size the canvas to the window and give every column a drop
    function resize() {
      c.height = window.innerHeight
      c.width = window.innerWidth
      const columns = Math.ceil(c.width / fontSize)
      // keep existing drops so the rain doesn't restart on resize
      drops = drops.slice(0, columns)
      for (let x = drops.length; x < columns; x += 1) {
        drops[x] = Math.random() * 100
      }
    }
    resize()

    // drawing the characters
    function draw() {
      // translucent black over the last frame leaves a fading trail
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
      ctx.fillRect(0, 0, c.width, c.height)

      ctx.fillStyle = '#0f0' // green text
      ctx.font = `${fontSize}px arial`
      for (let i = 0; i < drops.length; i += 1) {
        // a random character to print
        const text = matrix[Math.floor(Math.random() * matrix.length)]
        ctx.fillText(text, i * fontSize, drops[i] * fontSize)

        // sending the drop back to the top randomly after it has crossed the screen
        // adding a randomness to the reset to make the drops scattered on the Y axis
        if (drops[i] * fontSize > c.height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i] += 1
      }
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    let interval: number | undefined

    // with reduced motion, paint one still frame of rain instead of animating
    function start() {
      if (reducedMotion) {
        for (let i = 0; i < 100; i += 1) {
          draw()
        }
      } else {
        interval = window.setInterval(draw, 33)
      }
    }

    function onResize() {
      resize()
      if (reducedMotion) {
        start()
      }
    }

    start()
    window.addEventListener('resize', onResize)
    this.$once('hook:beforeDestroy', () => {
      window.clearInterval(interval)
      window.removeEventListener('resize', onResize)
    })
  },
  methods: {
    zIndexOf(key: string): number {
      return this.stack.indexOf(key) + 1
    },
    bringToFront(key: string): void {
      if (this.activeWindow !== key) {
        this.stack = [...this.stack.filter(k => k !== key), key]
      }
    },
    openWindow(key: string): void {
      if (!(key in sectionComponents)) {
        return
      }
      if (!this.stack.includes(key)) {
        // step each new window down and right of the ones already open
        this.$set(this.cascadeOf, key, this.stack.length)
      }
      this.bringToFront(key)
    },
    closeWindow(key: string): void {
      this.stack = this.stack.filter(k => k !== key)
    }
  }
})
</script>

<style>
body {
  background: black;
  overflow: hidden;
  margin: 0;
  padding: 0;
}

#c {
  display: block;
  width: 100vw;
}
</style>
