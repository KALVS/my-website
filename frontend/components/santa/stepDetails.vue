<template>
  <div class="details-form">
    <div class="field">
      <label for="partyGroup">{{ copy.groupLabel }}</label>
      <input
        id="partyGroup"
        ref="group"
        type="text"
        :value="value.group"
        :maxlength="maxLength"
        :placeholder="copy.groupPlaceholder"
        @input="update('group', $event.target.value)"
      />
    </div>
    <div class="field">
      <label for="partyBudget">{{ copy.budgetLabel }}</label>
      <div class="budget">
        <span aria-hidden="true">$</span>
        <input
          id="partyBudget"
          type="text"
          inputmode="numeric"
          maxlength="4"
          :value="value.budget"
          :placeholder="copy.budgetPlaceholder"
          aria-describedby="partyBudgetError"
          @input="update('budget', $event.target.value.trim())"
        />
      </div>
      <div id="partyBudgetError" role="tooltip" :hidden="budgetValid">
        {{ copy.invalidBudget }}
      </div>
    </div>
    <div class="field">
      <label for="partyDate">{{ copy.dateLabel }}</label>
      <input
        id="partyDate"
        type="date"
        :value="value.date"
        :min="today"
        @input="update('date', $event.target.value)"
      />
    </div>
  </div>
</template>

<script lang="ts">
import Vue, { PropType } from 'vue'
import { PartyDetails, isValidBudget, MAX_DETAIL_LENGTH } from './party'
import { secretSanta } from '~/contants/copy'

export default Vue.extend({
  name: 'StepDetails',
  props: {
    value: {
      type: Object as PropType<PartyDetails>,
      required: true
    }
  },
  data() {
    return {
      copy: secretSanta.steps.details,
      maxLength: MAX_DETAIL_LENGTH,
      today: new Date().toISOString().slice(0, 10)
    }
  },
  computed: {
    budgetValid(): boolean {
      return isValidBudget(this.value.budget)
    }
  },
  mounted() {
    (this.$refs.group as HTMLInputElement).focus({ preventScroll: true })
  },
  methods: {
    update(key: keyof PartyDetails, val: string) {
      this.$emit('input', { ...this.value, [key]: val })
    }
  }
})
</script>

<style scoped>
.details-form {
  display: grid;
  gap: 12px;
}

.field label {
  display: block;
  margin-bottom: 3px;
}

.field input[type='text'] {
  width: 100%;
}

.budget {
  display: flex;
  align-items: center;
  gap: 4px;
  max-width: 140px;
}

[role='tooltip'][id] {
  position: relative;
  margin-top: 12px;
}
</style>
