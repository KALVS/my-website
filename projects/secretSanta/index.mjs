import {
  SNSClient,
  PublishCommand,
  SetSMSAttributesCommand
} from '@aws-sdk/client-sns'

// Set the AWS Region.
const REGION = process.env.REGION

// Create SNS service object.
const snsClient = new SNSClient({ region: REGION })

// The API route is public: every request must prove a matching, unused
// Stripe payment before any SMS is sent.
const STRIPE_SKEY = process.env.STRIPE_SKEY
const PRICE_PER_PARTICIPANT = 100 // cents, must match createPaymentIntent
// fewer than 3 and someone draws themselves or can work out who has them
const MIN_PARTICIPANTS = 3
const MAX_PARTICIPANTS = 50
const MAX_NAME_LENGTH = 50
const AU_MOBILE = /^04\d{8}$/

const jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  },
  body: JSON.stringify(body)
})

const isValidParticipants = (participants) =>
  Array.isArray(participants) &&
  participants.length >= MIN_PARTICIPANTS &&
  participants.length <= MAX_PARTICIPANTS &&
  participants.every(
    (p) =>
      p &&
      typeof p.name === 'string' &&
      p.name.trim().length > 0 &&
      p.name.length <= MAX_NAME_LENGTH &&
      typeof p.number === 'string' &&
      AU_MOBILE.test(p.number)
  )

const stripeRequest = async (path, form) => {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: form ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${STRIPE_SKEY}`,
      ...(form && { 'Content-Type': 'application/x-www-form-urlencoded' })
    },
    body: form ? new URLSearchParams(form).toString() : undefined
  })
  if (!res.ok) {
    throw new Error(`Stripe request failed with status ${res.status}`)
  }
  return res.json()
}

// Checks the PaymentIntent succeeded, paid for exactly this many participants,
// and has not been used before; then marks it used.
const claimPayment = async (paymentIntentId, participantCount) => {
  if (typeof paymentIntentId !== 'string' || !/^pi_[A-Za-z0-9]+$/.test(paymentIntentId)) {
    return false
  }
  const intent = await stripeRequest(`payment_intents/${paymentIntentId}`)
  if (
    intent.status !== 'succeeded' ||
    intent.currency !== 'aud' ||
    intent.amount !== participantCount * PRICE_PER_PARTICIPANT ||
    intent.metadata?.sms_sent === 'true'
  ) {
    return false
  }
  await stripeRequest(`payment_intents/${paymentIntentId}`, {
    'metadata[sms_sent]': 'true'
  })
  return true
}

// Gives a claimed payment back when no message was delivered, so the
// customer can retry with the payment they already made.
const releasePayment = (paymentIntentId) =>
  stripeRequest(`payment_intents/${paymentIntentId}`, {
    'metadata[sms_sent]': 'false'
  })

const SEND_ATTEMPTS = 2

// Sends one SMS, retrying once on a transient failure.
const sendWithRetry = async (message) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await snsClient.send(new PublishCommand(message))
    } catch (error) {
      if (attempt >= SEND_ATTEMPTS) {
        throw error
      }
    }
  }
}

const generateSecretSantaPairs = (participants) => {
  const shuffledParticipants = shuffleArray(participants)

  return shuffledParticipants.map((santa, index) => {
    const recipient =
      shuffledParticipants[(index + 1) % shuffledParticipants.length]

    return {
      santa: santa.name,
      recipient: recipient.name,
      santaNumber: santa.number.replace('04', '+614')
    }
  })
}

// Fisher-Yates shuffle algorithm to shuffle an array randomly
function shuffleArray(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

const generateMessages = (secretSantaPairs) => {
  return secretSantaPairs.map((pair) => {
    return {
      Message: `Hello ${pair.santa}. You are assigned as the Secret Santa for ${pair.recipient}. Happy gifting!`,
      PhoneNumber: pair.santaNumber
    }
  })
}

export const handler = async (event) => {
  const { participants, paymentIntentId } = event

  if (!isValidParticipants(participants)) {
    return jsonResponse(400, { success: false, error: 'Invalid participants' })
  }

  // Set up SMS before claiming the payment, so a setup failure doesn't
  // use up a payment without sending anything.
  try {
    await snsClient.send(
      new SetSMSAttributesCommand({
        attributes: {
          DefaultSMSType: 'Transactional' /* highest reliability */
        }
      })
    )
  } catch (error) {
    console.log('Error setting up SMS:', error)
    return jsonResponse(500, { success: false, retryable: true, error: 'Could not set up SMS' })
  }

  try {
    if (!(await claimPayment(paymentIntentId, participants.length))) {
      return jsonResponse(402, { success: false, error: 'Payment not valid' })
    }
  } catch (error) {
    console.log('Error verifying payment:', error)
    return jsonResponse(500, { success: false, error: 'Could not verify payment' })
  }

  const secretSantaPairs = generateSecretSantaPairs(participants)
  const messages = generateMessages(secretSantaPairs)

  // Send every message even if some fail, so one bad number doesn't stop
  // everyone after it. Only santa names are reported, never who has whom.
  const results = await Promise.allSettled(messages.map(sendWithRetry))
  const failed = []
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.log('Error sending SMS:', result.reason)
      failed.push(secretSantaPairs[index].santa)
    }
  })

  if (failed.length === messages.length) {
    try {
      await releasePayment(paymentIntentId)
    } catch (error) {
      console.log('Error releasing payment:', error)
      return jsonResponse(500, { success: false, error: 'No messages were sent' })
    }
    return jsonResponse(502, { success: false, retryable: true, error: 'No messages were sent' })
  }

  return jsonResponse(200, { success: true, failed })
}
