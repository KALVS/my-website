<template>
  <div>
    <!-- one compact row per person, so a big group still fits on screen -->
    <ul v-if="participants.length !== 0" class="participant-list">
      <li
        v-for="(elf, index) in participants"
        :key="elf.number"
        class="participant"
      >
        <span class="participant-name">{{ elf.name }}</span>
        <span class="participant-number">{{ elf.number }}</span>
        <button
          type="button"
          class="remove-button"
          @click="$emit('remove', index)"
        >
          {{ copy.removeButton }}
        </button>
      </li>
    </ul>
    <p v-else class="empty">
      {{ copy.empty }}
    </p>

    <form class="add-elf" @submit.prevent="add">
      <div class="field">
        <label for="elfName">{{ copy.nameLabel }}</label>
        <input
          id="elfName"
          ref="name"
          v-model="name"
          type="text"
          autocomplete="off"
          :maxlength="maxNameLength"
          aria-describedby="elfNameError"
          @input="nameError = ''"
        />
      </div>
      <div class="field">
        <label for="elfNumber">{{ copy.numberLabel }}</label>
        <input
          id="elfNumber"
          v-model="number"
          type="text"
          inputmode="tel"
          autocomplete="off"
          :placeholder="copy.numberPlaceholder"
          aria-describedby="elfNumberError"
          @input="numberError = ''"
        />
      </div>
      <button type="submit" class="add-button">
        {{ copy.addButton }}
      </button>
    </form>
    <!-- validation balloons sit in the flow, under the fields -->
    <div id="elfNameError" role="tooltip" :hidden="!nameError">
      {{ nameError }}
    </div>
    <div id="elfNumberError" role="tooltip" :hidden="!numberError">
      {{ numberError }}
    </div>
  </div>
</template>

<script lang="ts">
import Vue, { PropType } from 'vue'
import { ParticipantType } from '../../contants/types'
import { secretSanta } from '~/contants/copy'

// keep in sync with projects/secretSanta/index.mjs
const MAX_PARTICIPANTS = 50
const MAX_NAME_LENGTH = 50

// accept the ways people write Australian mobiles ("0412 345 678",
// "+61 412 345 678", "(0412) 345-678") and store them as 0412345678
function normaliseMobile(input: string): string {
  const digits = input.replace(/[\s\-().]/g, '')
  if (/^\+?614\d{8}$/.test(digits)) {
    return `0${digits.replace(/^\+?61/, '')}`
  }
  return digits
}

export default Vue.extend({
  name: 'StepElves',
  props: {
    participants: {
      type: Array as PropType<ParticipantType[]>,
      required: true
    }
  },
  data() {
    return {
      copy: secretSanta.steps.elves,
      name: '',
      number: '',
      nameError: '',
      numberError: '',
      maxNameLength: MAX_NAME_LENGTH
    }
  },
  mounted() {
    (this.$refs.name as HTMLInputElement).focus({ preventScroll: true })
  },
  methods: {
    add() {
      const name = this.name.trim()
      const number = normaliseMobile(this.number)
      // the SMS only names the recipient, so two people with the same name
      // would be ambiguous, and one phone would get two assignments
      const nameTaken = this.participants.some(
        p => p.name.toLowerCase() === name.toLowerCase()
      )
      const numberTaken = this.participants.some(p => p.number === number)

      if (this.participants.length >= MAX_PARTICIPANTS) {
        this.nameError = this.copy.tooMany
      } else if (name === '') {
        this.nameError = this.copy.invalidName
      } else if (nameTaken) {
        this.nameError = this.copy.duplicateName
      }
      if (!/^04\d{8}$/.test(number)) {
        this.numberError = this.copy.invalidPhone
      } else if (numberTaken) {
        this.numberError = this.copy.duplicateNumber
      }
      if (this.nameError || this.numberError) {
        return
      }

      this.$emit('add', { name, number })
      this.name = ''
      this.number = ''
      ;(this.$refs.name as HTMLInputElement).focus()
    }
  }
})
</script>

<style scoped>
/* a Windows 7 list view: white, thin border, light rows */
.participant-list {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
  background: #fff;
  border: 1px solid #d5d5d5;
  max-height: 184px;
  overflow-y: auto;
}

.participant {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 2px 4px 2px 8px;
}

.participant + .participant {
  border-top: 1px solid #f0f0f0;
}

.participant:hover {
  background: #e5f3fb;
}

.participant-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.participant-number {
  color: #555;
  font-variant-numeric: tabular-nums;
}

.remove-button {
  flex-shrink: 0;
}

.empty {
  margin: 0 0 12px;
  padding: 16px;
  text-align: center;
  color: #555;
  border: 1px dashed #c5c5c5;
}

.add-elf {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.field {
  flex: 1 1 0;
  min-width: 0;
}

.field label {
  display: block;
  margin-bottom: 3px;
}

.field input {
  width: 100%;
}

.add-button {
  flex-shrink: 0;
}

[role='tooltip'][id] {
  position: relative;
  margin-top: 12px;
}

@media only screen and (max-width: 480px) {
  .add-elf {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
