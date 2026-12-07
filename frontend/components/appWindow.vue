<template>
  <div
    ref="dialog"
    class="window glass app-window"
    :class="{ active, maximized, minimized }"
    role="region"
    tabindex="-1"
    :aria-labelledby="titleId"
    :style="windowStyle"
    @mousedown="$emit('focus')"
    @focusin="$emit('focus')"
    @keydown.esc="closeOnEscape && close()"
  >
    <div class="title-bar" @pointerdown="startDrag" @dblclick="toggleMaximize">
      <div :id="titleId" class="title-bar-text">
        {{ title }}
      </div>
      <div class="title-bar-controls">
        <button
          :aria-label="minimized ? controls.restore : controls.minimize"
          @click="minimized = !minimized"
        />
        <button
          :aria-label="maximized ? controls.restore : controls.maximize"
          @click="toggleMaximize"
        />
        <button v-if="closable" :aria-label="controls.close" @click="close" />
      </div>
    </div>
    <div v-show="!minimized" class="window-body has-space">
      <div class="window-content">
        <slot />
      </div>
      <section v-if="showOkay" class="field-row window-actions">
        <button ref="okay" @click="close">
          {{ controls.okay }}
        </button>
      </section>
    </div>
  </div>
</template>

<script lang="ts">
  import Vue from 'vue';
  import { windowControls } from '~/contants/copy';

  let nextId = 0;

  // how much of a window must stay on screen while dragging
  const KEEP_VISIBLE = 80;
  // roughly the title bar's height: it can't be dragged off the bottom
  const TITLE_BAR_HEIGHT = 32;
  // pixels each newly opened window is offset from the last
  const CASCADE_STEP = 24;
  // below this width windows nearly fill the screen, so don't offset them
  const CASCADE_MIN_WIDTH = 768;
  // gap kept between a window and the edge of the screen
  const SCREEN_MARGIN = 8;

  function cascadeOffset(step: number): number {
    return window.innerWidth < CASCADE_MIN_WIDTH ? 0 : step * CASCADE_STEP;
  }

  export default Vue.extend({
    name: 'AppWindow',
    props: {
      title: { type: String, required: true },
      width: { type: String, default: 'min(720px, 95vw)' },
      showOkay: { type: Boolean, default: true },
      closable: { type: Boolean, default: true },
      // forms turn this off so Escape doesn't throw away what was typed
      closeOnEscape: { type: Boolean, default: true },
      // set by the page's window manager
      active: { type: Boolean, default: true },
      zIndex: { type: Number, default: 1 },
      // nth open window: each new one opens a little down and to the right
      cascade: { type: Number, default: 0 }
    },
    data() {
      nextId += 1;
      return {
        controls: windowControls,
        titleId: `window-title-${nextId}`,
        // whole-pixel position, set once the window has been measured;
        // fractional positions make text blurry, especially on retina screens
        left: null as number | null,
        top: null as number | null,
        minimized: false,
        maximized: false,
        drag: null as null | {
          pointerX: number;
          pointerY: number;
          left: number;
          top: number;
        }
      };
    },
    computed: {
      windowStyle(): Record<string, string | number> {
        if (this.maximized) {
          return { zIndex: this.zIndex };
        }
        if (this.left === null || this.top === null) {
          // first render only: centre the window (plus cascade) so it can be measured
          const offset = cascadeOffset(this.cascade);
          return {
            zIndex: this.zIndex,
            width: this.width,
            transform: `translate(calc(-50% + ${offset}px), calc(-50% + ${offset}px))`
          };
        }
        return {
          zIndex: this.zIndex,
          width: this.width,
          left: `${this.left}px`,
          top: `${this.top}px`,
          transform: 'none'
        };
      }
    },
    mounted() {
      // move focus into the new window so keyboard users land inside it
      const target = (this.$refs.okay || this.$refs.dialog) as HTMLElement;
      target.focus({ preventScroll: true });
      // swap the centring transform for whole-pixel left/top before first paint
      const rect = (this.$el as HTMLElement).getBoundingClientRect();
      this.left = Math.round(rect.left);
      this.top = Math.round(rect.top);
      this.$nextTick(this.keepOnScreen);
      window.addEventListener('resize', this.keepOnScreen);
    },
    beforeDestroy() {
      this.stopDrag();
      window.removeEventListener('resize', this.keepOnScreen);
    },
    methods: {
      close() {
        this.$emit('close');
      },
      // nudge the window back inside the screen, e.g. when the cascade offset
      // or a resize would push it past an edge; the top edge wins on short screens
      keepOnScreen() {
        if (this.maximized || this.left === null || this.top === null) {
          return;
        }
        const rect = (this.$el as HTMLElement).getBoundingClientRect();
        const maxRight = window.innerWidth - SCREEN_MARGIN;
        const maxBottom = window.innerHeight - SCREEN_MARGIN;
        let dx = 0;
        let dy = 0;
        if (rect.right > maxRight) {
          dx = maxRight - rect.right;
        }
        if (rect.left + dx < SCREEN_MARGIN) {
          dx = SCREEN_MARGIN - rect.left;
        }
        if (rect.bottom > maxBottom) {
          dy = maxBottom - rect.bottom;
        }
        if (rect.top + dy < SCREEN_MARGIN) {
          dy = SCREEN_MARGIN - rect.top;
        }
        this.left = Math.round(this.left + dx);
        this.top = Math.round(this.top + dy);
      },
      toggleMaximize() {
        this.maximized = !this.maximized;
        if (this.maximized) {
          this.minimized = false;
        }
      },
      startDrag(event: PointerEvent) {
        // the title bar buttons click, they don't drag
        if (
          this.maximized ||
          this.left === null ||
          this.top === null ||
          (event.target as HTMLElement).closest('button')
        ) {
          return;
        }
        event.preventDefault();
        this.drag = {
          pointerX: event.clientX,
          pointerY: event.clientY,
          left: this.left,
          top: this.top
        };
        window.addEventListener('pointermove', this.onDrag);
        window.addEventListener('pointerup', this.stopDrag);
      },
      onDrag(event: PointerEvent) {
        if (!this.drag) {
          return;
        }
        const width = (this.$el as HTMLElement).offsetWidth;
        const left = this.drag.left + event.clientX - this.drag.pointerX;
        const top = this.drag.top + event.clientY - this.drag.pointerY;
        // keep part of the window and its title bar reachable so it can't be lost
        this.left = Math.round(
          Math.min(
            Math.max(left, KEEP_VISIBLE - width),
            window.innerWidth - KEEP_VISIBLE
          )
        );
        this.top = Math.round(
          Math.min(Math.max(top, 0), window.innerHeight - TITLE_BAR_HEIGHT)
        );
      },
      stopDrag() {
        this.drag = null;
        window.removeEventListener('pointermove', this.onDrag);
        window.removeEventListener('pointerup', this.stopDrag);
      }
    }
  });
</script>

<style scoped>
  /* never taller than the screen, so the title bar can't end up off screen */
  body .window.app-window {
    max-height: min(600px, 90vh);
  }

  .app-window:focus {
    outline: none;
  }

  /*
 * 7.css blurs whatever is behind a glass window (backdrop-filter, on ::after
 * since 0.21). That makes
 * Chrome draw the text in a scrolling window body (e.g. Experience) soft, and
 * a 1.5px blur over the black matrix rain isn't visible anyway, so turn it off.
 */
  body .window.glass.app-window,
  body .window.glass.app-window::after {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .app-window .title-bar {
    cursor: default;
    touch-action: none;
    user-select: none;
  }

  body .window.app-window.maximized {
    position: fixed;
    inset: 0;
    width: auto;
    max-height: none;
    transform: none;
    /* a maximised Windows 7 window has square corners and no outer border */
    border-radius: 0;
  }

  /* fill the maximised window instead of leaving bare glass under the content */
  body .window.app-window.maximized > .window-body {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
  }

  .maximized .window-content {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
  }

  body .window.app-window.minimized {
    max-height: none;
  }

  .window-actions {
    justify-content: flex-end;
    margin-top: 12px;
  }
</style>
