#!/usr/bin/env python3
"""Contact form → Telegram (preferred) and/or email via FormSubmit."""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = os.environ.get("CONTACT_HOST", "127.0.0.1")
PORT = int(os.environ.get("CONTACT_PORT", "8787"))
TG_TOKEN = os.environ.get("TG_BOT_TOKEN", "").strip()
TG_CHAT = os.environ.get("TG_CHAT_ID", "").strip()
MAIL_TO = os.environ.get("MAIL_TO", "camber62@mail.ru").strip()


def _json_response(handler: BaseHTTPRequestHandler, code: int, payload: dict) -> None:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(code)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.end_headers()
    handler.wfile.write(body)


def _read_json(handler: BaseHTTPRequestHandler) -> dict:
    length = int(handler.headers.get("Content-Length") or 0)
    if length <= 0 or length > 50_000:
        raise ValueError("empty")
    raw = handler.rfile.read(length)
    data = json.loads(raw.decode("utf-8"))
    if not isinstance(data, dict):
        raise ValueError("object")
    return data


def _clean(value: object, limit: int = 500) -> str:
    text = " ".join(str(value or "").split())
    return text[:limit]


def _send_telegram(text: str) -> None:
    url = f"https://api.telegram.org/bot{TG_TOKEN}/sendMessage"
    payload = json.dumps(
        {"chat_id": TG_CHAT, "text": text, "disable_web_page_preview": True},
        ensure_ascii=False,
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=12) as res:
        if res.status >= 300:
            raise RuntimeError(f"telegram {res.status}")


def _send_email(data: dict) -> None:
    payload = {
        "name": data["name"],
        "email": data["email"],
        "phone": data["phone"],
        "company": data["company"],
        "_subject": "Portfolio · camber-family.online",
        "_template": "table",
    }
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        f"https://formsubmit.co/ajax/{MAIL_TO}",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as res:
        if res.status >= 300:
            raise RuntimeError(f"email {res.status}")


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        return

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:
        if self.path.rstrip("/") in ("", "/health", "/contact"):
            _json_response(self, 200, {"ok": True})
            return
        _json_response(self, 404, {"ok": False, "error": "not_found"})

    def do_POST(self) -> None:
        if self.path.rstrip("/") not in ("", "/contact"):
            _json_response(self, 404, {"ok": False, "error": "not_found"})
            return
        try:
            raw = _read_json(self)
        except Exception:
            _json_response(self, 400, {"ok": False, "error": "bad_json"})
            return

        # honeypot
        if _clean(raw.get("website") or raw.get("_honey"), 80):
            _json_response(self, 200, {"ok": True})
            return

        name = _clean(raw.get("name"), 120)
        email = _clean(raw.get("email"), 200)
        phone = _clean(raw.get("phone"), 80) or "—"
        company = _clean(raw.get("company"), 160) or "—"
        if not name or not email or "@" not in email:
            _json_response(self, 400, {"ok": False, "error": "validation"})
            return

        text = (
            "Portfolio contact\n"
            f"Имя: {name}\n"
            f"Email: {email}\n"
            f"Телефон: {phone}\n"
            f"Компания: {company}"
        )
        data = {"name": name, "email": email, "phone": phone, "company": company}
        sent = []
        errors = []

        if TG_TOKEN and TG_CHAT:
            try:
                _send_telegram(text)
                sent.append("telegram")
            except Exception as exc:
                errors.append(f"telegram:{exc}")
        else:
            # Frontend also sends email via FormSubmit; without TG we still ack.
            _json_response(self, 200, {"ok": True, "via": ["pending_telegram"]})
            return

        if not sent:
            _json_response(self, 502, {"ok": False, "error": "delivery", "detail": errors})
            return
        _json_response(self, 200, {"ok": True, "via": sent})


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.serve_forever()


if __name__ == "__main__":
    main()
