# ProFlight X7 Marketing Website

A portfolio project for a premium cycling helmet product.

Static marketing website for the ProFlight X7 premium cycling helmet.

## Files
- `index.html` — main page
- `assets/css/style.css` — styles
- `assets/js/script.js` — interactivity (countdown, forms)
- `assets/images/helmet-placeholder.svg` — helmet illustration

## Deployment

### Stripe test checkout

Catalog orders redirect to Stripe-hosted Checkout in test mode.
Get a test secret key from the Stripe Dashboard and set it in PowerShell before starting the preview.

```powershell
$env:STRIPE_TEST_SECRET_KEY = "sk_test_your_key"
python serve.py
```

Open a catalog item, select **Order demo**, then **Continue to Stripe**.
The demo uses USD prices and Stripe test payment methods. The key stays on the
server. Without a test key checkout displays a configuration message.
Stripe account availability and supported currencies depend on the account country.
Stripe's Indonesia accounts currently support IDR only. USD checkout requires
an eligible account that supports USD.
This local portfolio preview does not verify or fulfill orders after payment.
See [Stripe Checkout documentation](https://docs.stripe.com/payments/checkout)
and [test payment methods](https://docs.stripe.com/testing).

For the customer-service inquiry form, run `python serve.py` and open
`http://127.0.0.1:8000`. Use `python serve.py --port 8001` if the port is occupied.
Submitted inquiries are stored locally in `.inquiries/inquiries.jsonl`.
The included server is intended for local previews. A public deployment needs
a hosted form backend and an appropriate process for handling customer data.
The site is static and can be deployed to any static host (Netlify, GitHub Pages, Vercel, etc.).

A ready-to-deploy `dist/` folder has been generated (excludes `.a0proj` and helper files).
