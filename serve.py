"""Serve the ProFlight preview and collect local customer inquiries."""
import argparse
import json
import os
from urllib.request import Request, urlopen
from urllib.error import URLError
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit
from uuid import uuid4

ROOT = Path(__file__).resolve().parent
INBOX = ROOT / ".inquiries"
CATEGORIES = {"Protection", "Cockpit", "Wheels", "Apparel", "Pedals", "Hydration", "Other"}
DEMO_PRODUCTS = {
    "X7 helmet study", "Knee guards", "Elbow guards", "Shin guards", "Cycling gloves",
    "Handlebar study", "Cockpit detail", "Wheel study", "Race kit study",
    "Cycling footwear", "Pedal study", "Pedal detail", "Bottle on frame",
}
DEMO_UNIT_PRICE_CENTS = 5000


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def allowed_page(self):
        path = urlsplit(self.path).path
        return path in {"/", "/index.html", "/customer-service.html"} or path.startswith("/assets/")

    def do_GET(self):
        if self.allowed_page():
            super().do_GET()
        else:
            self.send_error(404)

    def do_HEAD(self):
        if self.allowed_page():
            super().do_HEAD()
        else:
            self.send_error(404)

    def do_POST(self):
        if urlsplit(self.path).path == "/api/stripe-checkout":
            self.create_stripe_checkout()
            return
        if urlsplit(self.path).path != "/api/inquiries":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 60000:
                raise ValueError("Invalid request size")
            fields = parse_qs(self.rfile.read(length).decode("utf-8"), keep_blank_values=True)
            limits = {"name": 100, "email": 254, "category": 30, "product": 160, "question": 3000}
            inquiry = {key: fields.get(key, [""])[0].strip() for key in limits}
            if any(not inquiry[key] or len(inquiry[key]) > limit for key, limit in limits.items()):
                raise ValueError("Please complete every field")
            if "@" not in inquiry["email"] or inquiry["category"] not in CATEGORIES:
                raise ValueError("Invalid email or category")
        except (ValueError, UnicodeDecodeError):
            self.send_error(400, "Please return to the form and check your details")
            return
        inquiry["id"] = str(uuid4())
        inquiry["received_at"] = datetime.now(timezone.utc).isoformat()
        try:
            INBOX.mkdir(exist_ok=True)
            with (INBOX / "inquiries.jsonl").open("a", encoding="utf-8") as inbox:
                inbox.write(json.dumps(inquiry, ensure_ascii=False) + "\n")
        except OSError:
            self.send_error(500, "Unable to save your inquiry")
            return
        self.send_response(303)
        self.send_header("Location", "/customer-service.html?sent=1")
        self.end_headers()

    def json_response(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def create_stripe_checkout(self):
        key = os.environ.get("STRIPE_TEST_SECRET_KEY", "").strip()
        if not key.startswith("sk_test_"):
            self.json_response(503, {"error": "Stripe test checkout is not configured on this server."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                raise ValueError()
            data = json.loads(self.rfile.read(length))
            product = data["product"]
            quantity = int(data["quantity"])
            if product not in DEMO_PRODUCTS or not 1 <= quantity <= 5:
                raise ValueError()
        except (ValueError, TypeError, KeyError, UnicodeDecodeError):
            self.json_response(400, {"error": "Invalid demo order."})
            return
        origin = os.environ.get("PROFLIGHT_SITE_URL", "").rstrip("/")
        if not origin and os.environ.get("VERCEL_URL"):
            host = os.environ.get("VERCEL_PROJECT_PRODUCTION_URL") if os.environ.get("VERCEL_ENV") == "production" else None
            origin = "https://" + (host or os.environ["VERCEL_URL"])
        if not origin:
            origin = f"http://127.0.0.1:{self.server.server_port}"
        payload = {
            "mode": "payment",
            "success_url": origin + "/?checkout=complete#catalog",
            "cancel_url": origin + "/?checkout=cancelled#catalog",
            "line_items[0][price_data][currency]": "usd",
            "line_items[0][price_data][unit_amount]": DEMO_UNIT_PRICE_CENTS,
            "line_items[0][price_data][product_data][name]": product,
            "line_items[0][quantity]": quantity,
        }
        request = Request(
            "https://api.stripe.com/v1/checkout/sessions",
            data=urlencode(payload).encode(),
            headers={"Content-Type": "application/x-www-form-urlencoded", "Authorization": "Bearer " + key},
            method="POST",
        )
        try:
            with urlopen(request, timeout=20) as response:
                result = json.load(response)
            redirect = result["url"]
            if not redirect.startswith("https://checkout.stripe.com/"):
                raise ValueError()
        except (URLError, OSError, ValueError, KeyError):
            self.json_response(502, {"error": "Could not start Stripe test checkout. Check the server configuration."})
            return
        self.json_response(200, {"redirect_url": redirect})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    with HTTPServer(("127.0.0.1", args.port), Handler) as server:
        print(f"ProFlight preview at http://127.0.0.1:{args.port}", flush=True)
        server.serve_forever()
