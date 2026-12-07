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
    </form>

    <div v-if="showAlert">
      <Alert :alert="{ alertMessage: alertMessage }" @close="handleClose" />
    </div>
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
import Alert from '../santa/alert.vue'
import { stripe as stripeCopy } from '~/contants/copy'
import { SECRET_SANTA_URL } from '~/contants/api'

export default Vue.extend({
  name: 'StripeComponent',
  components: {
    Alert
  },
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
      showAlert: false,
      alertMessage: '' as string,
      cardError: '' as string,
      // a second click while a payment is in flight could charge twice
      paying: false as boolean,
      paid: false as boolean,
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
    handleClose() {
      this.showAlert = false
      location.reload()
    },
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
            // Show a success message to your customer

            // The Lambda re-checks this PaymentIntent with Stripe before
            // sending any SMS, so the request cannot be replayed for free.
            this.$axios
              .post(SECRET_SANTA_URL, {
                participants: this.participants,
                paymentIntentId: result.paymentIntent.id
              })
              .then((response) => {
                if (response.data.statusCode !== 200) {
                  throw new Error(response.data.body)
                }
                this.alertMessage =
                  'Success! You should be receiving your text messages shortly!'
                this.showAlert = true
              })
              .catch((_error) => {
                this.alertMessage = 'Oh no! Something went wrong!'
                this.showAlert = true
              })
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
