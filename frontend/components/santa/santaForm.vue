<template>
  <appWindow
    :title="copy.titleBarText"
    width="min(560px, 95vw)"
    :show-okay="false"
    :close-on-escape="false"
    v-bind="$attrs"
    v-on="$listeners"
    @close="close"
  >
    <!-- a Windows 7 "Aero wizard": back arrow, instruction, pages, command bar -->
    <div class="wizard">
      <header class="wizard-header">
        <button
          type="button"
          class="wizard-back"
          :aria-label="copy.buttons.back"
          :disabled="!canGoBack"
          @click="back"
        />
        <span class="wizard-brand">{{ copy.tagline }}</span>
        <span class="wizard-step">
          {{ copy.stepLabel }} {{ step + 1 }} {{ copy.stepOf }}
          {{ steps.length }}
        </span>
      </header>

      <section class="wizard-page">
        <h4 class="wizard-instruction">
          {{ steps[step].instruction }}
        </h4>
        <p class="wizard-hint">
          {{ steps[step].hint }}
        </p>

        <stepElves
          v-if="step === 0"
          :participants="participants"
          @add="participants.push($event)"
          @remove="participants.splice($event, 1)"
        />

        <stepDetails v-else-if="step === 1" v-model="details" />

        <div v-else-if="step === 2" class="review">
          <dl class="review-list">
            <dt>{{ copy.steps.review.elves }}</dt>
            <dd>{{ participantNames }}</dd>
            <dt>{{ copy.steps.review.details }}</dt>
            <dd>{{ detailsSummary }}</dd>
            <dt>{{ copy.steps.review.total }}</dt>
            <dd>
              <strong>{{ priceLine }}</strong>
            </dd>
          </dl>
          <Index
            v-if="clientSecret"
            :client-secret="clientSecret"
            :label="`${copy.steps.review.pay} ${total}`"
            @paid="onPaid"
          />
        </div>

        <stepDispatch v-else :status="dispatchStatus" :missed="missed" />
      </section>

      <footer class="wizard-commands">
        <span v-if="step === 0" class="wizard-count">
          {{ participants.length }} {{ copy.steps.elves.count }} · {{ total }}
        </span>
        <template v-if="step < 2">
          <button
            type="button"
            :disabled="!canGoNext || creatingPayment"
            @click="next"
          >
            {{ creatingPayment ? copy.buttons.preparing : copy.buttons.next }}
          </button>
          <button type="button" @click="close">
            {{ copy.buttons.cancel }}
          </button>
        </template>
        <template v-else-if="step === 2">
          <button type="button" @click="close">
            {{ copy.buttons.cancel }}
          </button>
        </template>
        <template v-else>
          <button
            v-if="dispatchStatus === 'failedRetry'"
            type="button"
            @click="sendMessages"
          >
            {{ copy.buttons.retry }}
          </button>
          <button
            v-if="dispatchStatus !== 'sending' && dispatchStatus !== 'failedRetry'"
            type="button"
            @click="restart"
          >
            {{ copy.buttons.startAnother }}
          </button>
          <button
            type="button"
            :disabled="dispatchStatus === 'sending'"
            @click="close"
          >
            {{ copy.buttons.close }}
          </button>
        </template>
      </footer>
    </div>

    <div v-if="alertMessage">
      <Alert :alert="{ alertMessage }" @close="alertMessage = ''" />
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
import StepElves from './stepElves.vue'
import StepDetails from './stepDetails.vue'
import StepDispatch, { DispatchStatus } from './stepDispatch.vue'
import {
  PartyDetails,
  emptyDetails,
  isValidBudget,
  formatPartyDate,
  toPayload
} from './party'
import { secretSanta } from '~/contants/copy'
import { CREATE_PAYMENT_INTENT_URL, SECRET_SANTA_URL } from '~/contants/api'
import Index from '@/components/stripe/index.vue'

// a draw needs at least 3 people, or someone gets themselves (1) or can
// work out who has them (2); keep in sync with both Lambdas
const MIN_PARTICIPANTS = 3
// dollars; must match the 100 cents per participant in both Lambdas
const PRICE_PER_PARTICIPANT = 1
// keep the reindeer on screen long enough to enjoy, even on a fast send
const MIN_DISPATCH_MS = 2800

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export default Vue.extend({
  name: 'SecretSanta',
  components: {
    AppWindow,
    Alert,
    Index,
    StepElves,
    StepDetails,
    StepDispatch
  },
  data() {
    return {
      copy: secretSanta,
      $axios: typeof $axios,
      step: 0,
      participants: [] as ParticipantType[],
      details: emptyDetails() as PartyDetails,
      clientSecret: '',
      creatingPayment: false,
      paymentIntentId: '',
      dispatchStatus: 'sending' as DispatchStatus,
      missed: [] as string[],
      alertMessage: ''
    }
  },
  computed: {
    steps(): { instruction: string; hint: string }[] {
      const { elves, details, review, dispatch } = secretSanta.steps
      return [elves, details, review, dispatch]
    },
    total(): string {
      const amount = this.participants.length * PRICE_PER_PARTICIPANT
      return `$${amount.toFixed(2)} AUD`
    },
    priceLine(): string {
      return `${this.participants.length} × $${PRICE_PER_PARTICIPANT.toFixed(
        2
      )} = ${this.total}`
    },
    participantNames(): string {
      return this.participants.map(p => p.name).join(', ')
    },
    detailsSummary(): string {
      const { group, budget, date } = this.details
      const parts = [
        group.trim(),
        budget && `$${budget} ${this.copy.steps.review.budget}`,
        formatPartyDate(date)
      ].filter(Boolean)
      return parts.length ? parts.join(' · ') : this.copy.steps.review.none
    },
    canGoNext(): boolean {
      if (this.step === 0) {
        return this.participants.length >= MIN_PARTICIPANTS
      }
      return this.step === 1 && isValidBudget(this.details.budget)
    },
    // no going back once paid: the payment is for this exact group
    canGoBack(): boolean {
      return this.step > 0 && this.step < 3
    }
  },
  methods: {
    close() {
      this.$emit('selectedradio', false)
    },
    back() {
      if (this.step === 2) {
        // the unpaid payment intent is for this group size; make a new one
        // if they come back after changing it
        this.clientSecret = ''
      }
      this.step -= 1
    },
    next() {
      if (!this.canGoNext) {
        return
      }
      if (this.step === 1) {
        this.createPaymentIntent()
      } else {
        this.step += 1
      }
    },
    createPaymentIntent() {
      if (this.creatingPayment) {
        return
      }
      this.creatingPayment = true
      this.$axios
        .post(CREATE_PAYMENT_INTENT_URL, {
          quantity: this.participants.length
        })
        .then((response) => {
          if (response.data.statusCode !== 200) {
            throw new Error(response.data.body)
          }
          this.clientSecret = JSON.parse(response.data.body).clientSecret
          this.step = 2
        })
        .catch(() => {
          this.alertMessage = this.copy.errors.paymentSetup
        })
        .finally(() => {
          this.creatingPayment = false
        })
    },
    onPaid(paymentIntentId: string) {
      this.paymentIntentId = paymentIntentId
      this.step = 3
      this.sendMessages()
    },
    // The Lambda re-checks the PaymentIntent with Stripe before sending any
    // SMS, so the request cannot be replayed for free.
    async sendMessages() {
      this.dispatchStatus = 'sending'
      this.missed = []
      const request = this.$axios.post(SECRET_SANTA_URL, {
        participants: this.participants,
        details: toPayload(this.details),
        paymentIntentId: this.paymentIntentId
      })
      const [outcome] = await Promise.allSettled([
        request,
        wait(MIN_DISPATCH_MS)
      ])
      if (outcome.status === 'rejected') {
        this.dispatchStatus = 'failed'
        return
      }
      let body: { failed?: string[]; retryable?: boolean } = {}
      try {
        body = JSON.parse(outcome.value.data.body || '{}')
      } catch {
        body = {}
      }
      if (outcome.value.data.statusCode === 200) {
        this.missed = body.failed || []
        this.dispatchStatus = this.missed.length ? 'partial' : 'sent'
      } else {
        this.dispatchStatus = body.retryable ? 'failedRetry' : 'failed'
      }
    },
    restart() {
      this.step = 0
      this.participants = []
      this.details = emptyDetails()
      this.clientSecret = ''
      this.paymentIntentId = ''
      this.missed = []
    }
  }
})
</script>

<style scoped>
.wizard {
  background: #fff;
  border: 1px solid #d9d9d9;
  display: flex;
  flex-direction: column;
}

.wizard-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px 0;
}

/* the round blue back arrow from Windows 7 wizards */
.wizard-back {
  min-width: 0;
  width: 26px;
  height: 26px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid #1f4f99;
  background: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M12 7H3M7 2.5 2.5 7 7 11.5' fill='none' stroke='%23fff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
      center no-repeat,
    radial-gradient(circle at 50% 30%, #8cc4ff, #2a6fd6 60%, #1b4ea8);
  box-shadow: inset 0 1px 0 #ffffff80;
}

.wizard-back:not(:disabled):hover {
  filter: brightness(1.12);
}

.wizard-back:disabled {
  border-color: #b5b5b5;
  background: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M12 7H3M7 2.5 2.5 7 7 11.5' fill='none' stroke='%23fff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
      center no-repeat,
    radial-gradient(circle at 50% 30%, #e6e6e6, #b9b9b9);
}

.wizard-brand {
  flex: 1 1 auto;
  color: #555;
}

.wizard-step {
  color: #555;
  white-space: nowrap;
}

.wizard-page {
  padding: 8px 20px 16px 46px;
  min-height: 280px;
}

/* Windows 7 main instruction: larger, dark blue, not bold */
.wizard-instruction {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: normal;
  color: #1e3287;
}

.wizard-hint {
  margin: 0 0 12px;
  color: #555;
}

.wizard-commands {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: #f0f0f0;
  border-top: 1px solid #dfdfdf;
}

.wizard-count {
  margin-right: auto;
  color: #555;
}

.review-list {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 6px 12px;
  margin: 0 0 12px;
}

.review-list dt {
  color: #555;
}

.review-list dd {
  margin: 0;
}

@media only screen and (max-width: 480px) {
  .wizard-page {
    padding: 8px 12px 16px;
  }

  .wizard-brand {
    display: none;
  }

  .review-list {
    grid-template-columns: 1fr;
  }
}
</style>
