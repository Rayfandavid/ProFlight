"""Vercel Python function for the prototype's Stripe test checkout."""
import os
from http.server import BaseHTTPRequestHandler
from serve import Handler


class handler(BaseHTTPRequestHandler):
    json_response = Handler.json_response
    create_stripe_checkout = Handler.create_stripe_checkout

    def do_POST(self):
        self.create_stripe_checkout()

    def do_GET(self):
        self.json_response(405, {"error": "Use POST to start checkout."})
