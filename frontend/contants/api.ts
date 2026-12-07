// Public API Gateway routes. No credentials belong in the browser: the
// Lambdas behind these routes validate input and verify Stripe payments.
const API_BASE_URL =
  'https://6tcfaewsq8.execute-api.ap-southeast-2.amazonaws.com/secretSanta'

export const CREATE_PAYMENT_INTENT_URL = `${API_BASE_URL}/createPaymentIntent`
export const SECRET_SANTA_URL = `${API_BASE_URL}/secretSanta`
