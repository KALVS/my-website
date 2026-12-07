<template>
  <div class="App">
    <form id="payment-form">
      <div id="card-element">
        <!-- Elements will create input elements here -->
      </div>

      <!-- We'll put the error messages in this element -->
      <div id="card-errors" role="alert" class="card-errors">
        {{ cardError }}
      </div>

      <button
        id="submit"
        class="pay-button"
        :disabled="paying || paid"
        @click="handleSubmit($event)"
      >
        {{ stripeCopy.submitButton }}
      </button>
      <!-- nothing was delivered and the Lambda gave the payment back -->
      <button
        v-if="canRetry"
        type="button"
        class="pay-button"
        :disabled="sending"
        @click="sendMessages()"
      >
        {{ stripeCopy.retryButton }}
      </button>
    </form>
  </div>
</template>

<script lang="ts">
import Vue from 'vue'

// eslint-disable-next-line import/default
import $stripe from 'nuxt-stripe-module'
import {
  StripeCardElement,
  StripeElements,
  StripeElementsOptionsClientSecret
} from '@stripe/stripe-js'
import { stripe as stripeCopy } from '~/contants/copy'
import { SECRET_SANTA_URL } from '~/contants/api'

export default Vue.extend({
  name: 'StripeComponent',
  props: {
    clientSecret: {
      type: String,
      required: true
    },
    participants: {
      type: Array,
      required: true
    }
  },

  data() {
    return {
      stripeCopy,
      $stripe: typeof $stripe,
      stripe: {
        paymentElement: null as unknown as StripeElements,
        elements: null as unknown as StripeElements
      },
      cardError: '' as string,
      // a second click while a payment is in flight could charge twice
      paying: false as boolean,
      paid: false as boolean,
      paymentIntentId: '' as string,
      sending: false as boolean,
      canRetry: false as boolean,
      options: {
        appearance: {
          theme: 'stripe'
        }
      }
    }
  },
  mounted() {
    this.mountElement()
  },
  methods: {
    mountElement() {
      if (this.stripe) {
        const options: StripeElementsOptionsClientSecret = {
          clientSecret: this.clientSecret
        }

        this.stripe.elements = this.$stripe.elements(options)

        const card = this.stripe.elements.create('card', {
          hidePostalCode: true
        })
        card.mount('#card-element')
        // Stripe reports typos (bad number, past expiry) as the user types
        card.on('change', (event) => {
          this.cardError = event.error ? event.error.message : ''
        })
      }
    },
    // The Lambda re-checks the PaymentIntent with Stripe before sending any
    // SMS, so the request cannot be replayed for free.
    sendMessages() {
      this.sending = true
      this.canRetry = false
      this.$axios
        .post(SECRET_SANTA_URL, {
          participants: this.participants,
          paymentIntentId: this.paymentIntentId
        })
        .then((response) => {
          const body = JSON.parse(response.data.body || '{}')
          if (response.data.statusCode !== 200) {
            this.canRetry = body.retryable === true
            throw new Error(body.error)
          }
          // the form shows the result (and who missed out) and resets itself
          this.$emit('sent', body.failed || [])
        })
        .catch(() => {
          this.$emit('send-failed', this.canRetry)
        })
        .finally(() => {
          this.sending = false
        })
    },
    handleSubmit(e) {
      e.preventDefault()
      if (this.paying || this.paid) {
        return
      }
      this.paying = true
      this.cardError = ''

      const cardElement: StripeCardElement = this.stripe.elements.getElement(
        'card'
      ) as StripeCardElement

      this.$stripe
        .confirmCardPayment(this.clientSecret, {
          payment_method: {
            card: cardElement
          }
        })
        .then((result) => {
          if (result.error) {
            // e.g. a declined card or insufficient funds
            this.cardError =
              result.error.message || stripeCopy.paymentFailed
          } else if (result.paymentIntent.status === 'succeeded') {
            this.paid = true
            this.paymentIntentId = result.paymentIntent.id
            this.sendMessages()
          }
        })
        .catch(() => {
          this.cardError = stripeCopy.paymentFailed
        })
        .finally(() => {
          this.paying = false
        })
    }
  }
})
</script>

<style>
.card-errors {
  color: #c00;
  margin-top: 6px;
  min-height: 1em;
}

.pay-button {
  margin-block-start: 20px;
}
</style>
