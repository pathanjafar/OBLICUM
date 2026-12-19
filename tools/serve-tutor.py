"""Local development server. Bind to loopback and expose only the dist build."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from api.chat import handler


class LocalHandler(handler, SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / "dist"), **kwargs)

    def server_origin(self):
        host = self.headers.get("Host", "")
        return "http://" + host if host in ("127.0.0.1:4173", "localhost:4173") else ""


if __name__ == "__main__":
    print("Orbit School + tutor at http://127.0.0.1:4173", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 4173), LocalHandler).serve_forever()
