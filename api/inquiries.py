"""Hosted prototype inquiry endpoint. Persistent delivery is not configured."""
from http.server import BaseHTTPRequestHandler


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        self.send_response(303)
        self.send_header("Location", "/customer-service.html?unavailable=1")
        self.end_headers()
