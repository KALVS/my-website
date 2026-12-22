<template>
  <form class="payment-form" @submit.prevent="pay">
    <div ref="card" class="card-element" />
    <div role="alert" class="card-errors">
      {{ cardError }}
    </div>
    <button type="submit" class="pay-button" :disabled="paying || paid">
      {{ paying ? stripeCopy.payingButton : label }}
    </button>
  </form>
</template>

<script lang="ts">
import Vue from 'vue'

// eslint-disable-next-line import/default
import $stripe from 'nuxt-stripe-module'
import { StripeCardElement, StripeElements } from '@stripe/stripe-js'
import { stripe as stripeCopy } from '~/contants/copy'

// Takes the card payment and emits `paid` with the PaymentIntent id; the
// caller then asks the Lambda to send the messages for that payment.
export default Vue.extend({
  name: 'StripeComponent',
  props: {
    clientSecret: {
      type: String,
      required: true
    },
    // e.g. "Pay $3.00 AUD"
    label: {
      type: String,
      default: stripeCopy.submitButton
    }
  },
  data() {
    return {
      stripeCopy,
      $stripe: typeof $stripe,
      elements: null as unknown as StripeElements,
      cardError: '' as string,
      // a second click while a payment is in flight could charge twice
      paying: false as boolean,
      paid: false as boolean
    }
  },
  mounted() {
    this.elements = this.$stripe.elements({ clientSecret: this.clientSecret })
    const card = this.elements.create('card', { hidePostalCode: true })
    card.mount(this.$refs.card as HTMLElement)
    // Stripe reports typos (bad number, past expiry) as the user types
    card.on('change', (event) => {
      this.cardError = event.error ? event.error.message : ''
    })
  },
  methods: {
    pay() {
      if (this.paying || this.paid) {
        return
      }
      this.paying = true
      this.cardError = ''
      const card = this.elements.getElement('card') as StripeCardElement

      this.$stripe
        .confirmCardPayment(this.clientSecret, {
          payment_method: { card }
        })
        .then((result) => {
          if (result.error) {
            // e.g. a declined card or insufficient funds
            this.cardError = result.error.message || stripeCopy.paymentFailed
          } else if (result.paymentIntent.status === 'succeeded') {
            this.paid = true
            this.$emit('paid', result.paymentIntent.id)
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

<style scoped>
.card-element {
  background: #fff;
  border: 1px solid #abadb3;
  border-radius: 2px;
  padding: 6px;
}

.card-errors {
  color: #c00;
  margin-top: 6px;
  min-height: 1em;
}

.pay-button {
  margin-top: 8px;
}
</style>
