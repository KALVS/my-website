import { Stripe } from 'stripe'
const stripe = new Stripe(process.env.STRIPE_SKEY)

// fewer than 3 and someone draws themselves or can work out who has them
const MIN_PARTICIPANTS = 3
const MAX_PARTICIPANTS = 50

export const handler = async (event, context) => {
  try {
    const { quantity } = event
    // The API route is public, so never trust the client's quantity blindly.
    if (!Number.isInteger(quantity) || quantity < MIN_PARTICIPANTS || quantity > MAX_PARTICIPANTS) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Invalid quantity' })
      }
    }
    const paymentIntent = await stripe.paymentIntents.create({
      amount: quantity * 100,
      currency: 'aud',
      automatic_payment_methods: {
        enabled: true
      }
    })

    return {
      statusCode: 200,
      body: JSON.stringify({ clientSecret: paymentIntent.client_secret })
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message
      })
    }
  }
}
