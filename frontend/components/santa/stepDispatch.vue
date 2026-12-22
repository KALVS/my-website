<template>
  <div class="dispatch" :class="status">
    <svg
      class="scene"
      viewBox="0 0 400 120"
      role="img"
      :aria-label="copy.sceneLabel"
    >
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#061226" />
          <stop offset="1" stop-color="#1b3a6b" />
        </linearGradient>
      </defs>
      <rect width="400" height="120" fill="url(#nightSky)" />
      <g class="stars" fill="#fff">
        <circle
          v-for="(star, i) in stars"
          :key="i"
          :cx="star[0]"
          :cy="star[1]"
          :r="star[2]"
          :style="{ animationDelay: `${i * 0.37}s` }"
        />
      </g>
      <circle cx="350" cy="26" r="13" fill="#f4f1d0" />
      <circle cx="356" cy="22" r="12" fill="#0a1932" />
      <path d="M0 104 Q100 92 200 102 T400 98 V120 H0 Z" fill="#eef4ff" />

      <!-- the sleigh and its digital reindeer, drawn facing right -->
      <g class="team">
        <g class="bob">
          <path
            d="M2 24 h30 l6 -12 h4 l-4 16 h-34 z"
            fill="#c0392b"
            stroke="#e8f0ff"
            stroke-width="1"
          />
          <path
            d="M0 32 h40 q6 0 8 -6"
            fill="none"
            stroke="#e8f0ff"
            stroke-width="2"
            stroke-linecap="round"
          />
          <line
            x1="4"
            y1="28"
            x2="6"
            y2="32"
            stroke="#e8f0ff"
            stroke-width="2"
          />
          <line
            x1="30"
            y1="28"
            x2="32"
            y2="32"
            stroke="#e8f0ff"
            stroke-width="2"
          />
          <path
            d="M40 18 L150 20"
            stroke="#c9a227"
            stroke-width="1"
            fill="none"
          />
          <g
            v-for="x in [60, 110]"
            :key="x"
            class="reindeer"
            :transform="`translate(${x} 0)`"
          >
            <ellipse cx="22" cy="22" rx="14" ry="6.5" fill="#e8f0ff" />
            <path d="M32 19 L42 9 L46 12 L36 23 Z" fill="#e8f0ff" />
            <ellipse cx="45" cy="9" rx="5.5" ry="3.5" fill="#e8f0ff" />
            <path
              d="M42 6 L38 -2 M40 2 L35 1 M45 6 L46 -3 M45.5 1 L50 -1"
              stroke="#e8f0ff"
              stroke-width="1.4"
              stroke-linecap="round"
              fill="none"
            />
            <path
              d="M12 26 L4 32 M17 27 L10 34 M28 27 L36 33 M32 26 L41 30"
              stroke="#e8f0ff"
              stroke-width="2"
              stroke-linecap="round"
            />
            <circle class="nose" cx="50.5" cy="9.5" r="2" />
          </g>
        </g>
      </g>
    </svg>

    <div
      role="progressbar"
      :class="{ marquee: status === 'sending', error: failed }"
      :aria-label="copy.progressLabel"
    >
      <div v-if="status !== 'sending'" :style="{ width: '100%' }" />
    </div>

    <h5 class="result-title">
      {{ title }}
    </h5>
    <p class="result-text">
      {{ text }}
    </p>
    <ul v-if="status === 'partial'" class="missed">
      <li v-for="name in missed" :key="name">
        {{ name }}
      </li>
    </ul>
  </div>
</template>

<script lang="ts">
import Vue, { PropType } from 'vue'
import { secretSanta } from '~/contants/copy'

export type DispatchStatus =
  | 'sending'
  | 'sent'
  | 'partial'
  | 'failed'
  | 'failedRetry'

export default Vue.extend({
  name: 'StepDispatch',
  props: {
    status: {
      type: String as PropType<DispatchStatus>,
      required: true
    },
    // santas whose text could not be delivered
    missed: {
      type: Array as PropType<string[]>,
      default: () => []
    }
  },
  data() {
    return {
      copy: secretSanta.steps.dispatch,
      // [x, y, radius]
      stars: [
        [20, 14, 1],
        [64, 38, 0.8],
        [102, 10, 1.2],
        [148, 30, 0.7],
        [190, 12, 1],
        [236, 40, 0.9],
        [276, 16, 0.8],
        [312, 50, 1],
        [382, 60, 0.8],
        [40, 66, 0.7],
        [168, 62, 0.8],
        [252, 72, 0.7]
      ]
    }
  },
  computed: {
    failed(): boolean {
      return this.status === 'failed' || this.status === 'failedRetry'
    },
    title(): string {
      return this.copy[this.status].title
    },
    text(): string {
      return this.copy[this.status].text
    }
  }
})
</script>

<style scoped>
.scene {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid #1b3a6b;
  border-radius: 3px;
}

.stars circle {
  animation: twinkle 2.4s ease-in-out infinite;
}

/* digital reindeer: glowing matrix-green noses */
.nose {
  fill: #39ff6a;
  filter: drop-shadow(0 0 2px #39ff6a);
}

/* parked in the middle of the sky when not flying */
.team {
  transform: translate(110px, 40px);
}

.sending .team {
  animation: fly 3.4s linear infinite;
}

.sending .bob {
  animation: bob 0.6s ease-in-out infinite alternate;
}

.failed .team,
.failedRetry .team {
  transform: translate(110px, 62px);
  opacity: 0.6;
}

[role='progressbar'] {
  margin: 10px 0 12px;
}

.result-title {
  margin: 0 0 4px;
  font-size: 13px;
}

.result-text {
  margin: 0;
}

.missed {
  margin: 6px 0 0;
}

@keyframes fly {
  from {
    transform: translate(-170px, 50px);
  }
  50% {
    transform: translate(115px, 26px);
  }
  to {
    transform: translate(410px, 8px);
  }
}

@keyframes bob {
  to {
    transform: translateY(-3px);
  }
}

@keyframes twinkle {
  50% {
    opacity: 0.3;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sending .team,
  .sending .bob,
  .stars circle {
    animation: none;
  }

  .sending .team {
    transform: translate(110px, 40px);
  }
}
</style>
