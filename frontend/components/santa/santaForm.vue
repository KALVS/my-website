<template>
  <appWindow
    :title="secretSanta.titleBarText"
    width="min(640px, 95vw)"
    :show-okay="false"
    :close-on-escape="false"
    v-bind="$attrs"
    v-on="$listeners"
    @close="$emit('selectedradio', false)"
  >
    <h4>{{ secretSanta.secretSantaForm.title }}</h4>
    <p class="price">
      {{ secretSanta.price.perParticipant }}
      <strong v-if="participants.length > 0">
        {{ secretSanta.price.total }} {{ total }}
      </strong>
    </p>
    <p v-if="participants.length !== 0">
      {{ secretSanta.secretSantaForm.participants }}
    </p>
    <!-- one compact row per person, so a big group still fits on screen -->
    <ul v-if="participants.length !== 0" class="participant-list">
      <li
        v-for="(confirmed, index) in participants"
        :key="confirmed.number"
        class="participant"
      >
        <span class="participant-name">{{ confirmed.name }}</span>
        <span class="participant-number">{{ confirmed.number }}</span>
        <button
          type="button"
          class="remove-button"
          :disabled="checkoutStarted"
          @click="removeParticipant(index)"
        >
          {{ secretSanta.secretSantaForm.removeButton }}
        </button>
      </li>
    </ul>
    <form @submit.prevent="">
      <div class="form-group">
        <label for="name" class="form-label">{{
          secretSanta.secretSantaForm.nameLabel
        }}</label>
        <input
          id="name"
          v-model="participant.name"
          type="text"
          name="name"
          class="form-input"
          :disabled="checkoutStarted"
          :maxlength="maxNameLength"
          required
          aria-describedby="nameTooltipId"
          @keydown.enter="validateAndAddParticipant()"
          @keydown="hideNameTooltip"
        />
        <div id="nameTooltipId" role="tooltip" :hidden="nameTooltipHidden">
          {{ nameError }}
        </div>

        <label :for="'number'" class="form-label">{{
          secretSanta.secretSantaForm.phoneLabem
        }}</label>
        <div>
          <input
            id="number"
            v-model="participant.number"
            aria-describedby="numberTooltipId"
            type="text"
            inputmode="tel"
            autocomplete="tel"
            name="number"
            class="form-input"
            :disabled="checkoutStarted"
            required
            @keydown.enter="validateAndAddParticipant()"
            @keydown="hideNumberTooltip"
          />
          <div
            id="numberTooltipId"
            role="tooltip"
            :hidden="numberTooltipHidden"
          >
            {{ numberError }}
          </div>
        </div>
      </div>

      <button
        type="button"
        class="add-button"
        :disabled="checkoutStarted"
        @click="validateAndAddParticipant()"
      >
        {{ secretSanta.secretSantaForm.addButton }}
      </button>

      <button
        v-if="!checkoutStarted"
        :disabled="submitting"
        @click="submit($event)"
      >
        {{ secretSanta.secretSantaForm.submitButton }}
      </button>
      <!-- the payment is for this many people, so the list is locked while
           paying; editing drops the unpaid payment intent and starts over -->
      <button v-else type="button" @click="clientSecret = ''">
        {{ secretSanta.secretSantaForm.editButton }}
      </button>

      <div v-if="clientSecret">
        <Index
          :quantity="quantity"
          :client-secret="clientSecret"
          :participants="participants"
          @sent="onSent"
          @send-failed="onSendFailed"
        />
      </div>
    </form>
    <div v-if="showAlert">
      <Alert :alert="{ alertMessage: alertMessage }" @close="handleClose" />
    </div>
  </appWindow>
</template>

<script lang="ts">
import Vue from 'vue'
// eslint-disable-next-line import/default
import $axios from '@nuxtjs/axios'
import { ParticipantType } from '../../contants/types'
import AppWindow from '../appWindow.vue'
import Alert from './alert.vue'
import { secretSanta } from '~/contants/copy'
import { CREATE_PAYMENT_INTENT_URL } from '~/contants/api'
import Index from '@/components/stripe/index.vue'

// a draw needs at least 3 people, or someone gets themselves (1) or can
// work out who has them (2); keep in sync with both Lambdas
const MIN_PARTICIPANTS = 3
const MAX_PARTICIPANTS = 50
const MAX_NAME_LENGTH = 50
// dollars; must match the 100 cents per participant in both Lambdas
const PRICE_PER_PARTICIPANT = 1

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
  name: 'SecretSanta',
  components: {
    AppWindow,
    Index,
    Alert
  },
  data() {
    return {
      secretSanta,
      $axios: typeof $axios,
      showCheckout: false as boolean,
      showAlert: false as boolean,
      alertMessage: '' as string,
      quantity: 1 as number,
      participant: { name: '', number: '' } as ParticipantType,
      participants: [] as ParticipantType[],
      nameTooltipHidden: true as boolean,
      numberTooltipHidden: true as boolean,
      nameError: secretSanta.secretSantaForm.invalidName,
      numberError: secretSanta.secretSantaForm.invalidPhone,
      clientSecret: '',
      submitting: false as boolean,
      maxNameLength: MAX_NAME_LENGTH
    }
  },
  computed: {
    total(): string {
      const amount = this.participants.length * PRICE_PER_PARTICIPANT
      return `$${amount.toFixed(2)} AUD`
    },
    checkoutStarted(): boolean {
      return this.clientSecret !== ''
    }
  },
  methods: {
    handleClose() {
      this.showAlert = false
    },
    // start a fresh draw in place, rather than reloading the whole site
    onSent(failed: string[]) {
      this.alertMessage =
        failed.length === 0
          ? secretSanta.results.sent
          : `${secretSanta.results.partlySent} ${failed.join(', ')}`
      this.showAlert = true
      this.participants = []
      this.participant = { name: '', number: '' }
      this.clientSecret = ''
      this.updateQuanity()
    },
    onSendFailed(canRetry: boolean) {
      this.alertMessage = canRetry
        ? secretSanta.results.failedRetry
        : secretSanta.results.failed
      this.showAlert = true
    },
    hideNameTooltip() {
      this.nameTooltipHidden = true
    },
    hideNumberTooltip() {
      this.numberTooltipHidden = true
    },
    validateAndAddParticipant() {
      // Keep these rules in sync with projects/secretSanta/index.mjs, which
      // rejects anything else after the customer has already paid.
      if (this.participants.length >= MAX_PARTICIPANTS) {
        this.alertMessage = `Secret Santa supports up to ${MAX_PARTICIPANTS} participants.`
        this.showAlert = true
        return
      }
      const name = this.participant.name.trim()
      const number = normaliseMobile(this.participant.number)
      const form = secretSanta.secretSantaForm
      // the SMS only names the recipient, so two people with the same name
      // would be ambiguous, and one phone would get two assignments
      const nameTaken = this.participants.some(
        p => p.name.toLowerCase() === name.toLowerCase()
      )
      const numberTaken = this.participants.some(p => p.number === number)
      this.nameError = nameTaken ? form.duplicateName : form.invalidName
      this.numberError = numberTaken ? form.duplicateNumber : form.invalidPhone
      if (name !== '' && name.length <= MAX_NAME_LENGTH && !nameTaken) {
        if (/^04\d{8}$/.test(number) && !numberTaken) {
          this.participants.push({ name, number })
          this.participant = { name: '', number: '' }
          this.updateQuanity()
          this.nameTooltipHidden = true
          this.numberTooltipHidden = true
        } else {
          this.numberTooltipHidden = false
        }
      } else {
        this.nameTooltipHidden = false
      }
    },
    updateQuanity() {
      this.quantity = this.participants.length
    },
    removeParticipant(index) {
      this.participants.splice(index, 1)
    },
    submit(event) {
      event.preventDefault()
      if (this.participants.length < MIN_PARTICIPANTS) {
        this.alertMessage = secretSanta.errors.tooFewParticipants
        this.showAlert = true
        return
      } else if (
        this.participant.name !== '' ||
        this.participant.number !== ''
      ) {
        this.alertMessage =
          'You have an incomplete participant, you should add them or clear the form.'
        this.showAlert = true
        return
      }
      this.createPaymentIntent()
    },
    createPaymentIntent() {
      if (this.submitting) {
        return
      }
      this.submitting = true
      this.$axios
        .post(CREATE_PAYMENT_INTENT_URL, { quantity: this.quantity })
        .then((response) => {
          if (response.data.statusCode !== 200) {
            throw new Error(response.data.body)
          }
          const resp = JSON.parse(response.data.body)
          this.clientSecret = resp.clientSecret
          this.showCheckout = true
        })
        .catch((error) => {
          // eslint-disable-next-line no-console
          console.log(error)
          this.alertMessage = 'Oh no! We could not start the payment.'
          this.showAlert = true
        })
        .finally(() => {
          this.submitting = false
        })
    }
  }
})
</script>

<style scoped>
/* show validation balloons in the flow, under their field, so they don't
   cover the buttons below */
.form-group [role='tooltip'][id] {
  position: relative;
  margin: 12px 0 8px;
}

.price {
  margin-top: -8px;
  color: #555;
}

.price strong {
  color: #000;
  margin-left: 6px;
}

h2 {
  font-size: 16px;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
  margin-block-start: 20px;
}

.form-label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
}

.form-input {
  width: 100%;
  padding: 5px;
  border-radius: 2px;
  height: 26px;
}
/* a Windows 7 list view: white, thin border, light rows */
.participant-list {
  list-style: none;
  margin: 8px 0;
  padding: 0;
  background: #fff;
  border: 1px solid #d5d5d5;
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

.add-button {
  margin-bottom: 16px;
}

@media only screen and (max-width: 600px) {
  .form-group {
    display: flex;
    flex-direction: column;
  }

  .form-input {
    width: 100%;
  }

  .add-button {
    margin-bottom: 16px;
  }

  .form-submit,
  .add-button {
    width: 100%;
  }
}
</style>
