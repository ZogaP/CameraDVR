"""Serve as telas do agente num navegador ligando window.pywebview.api ao código Python REAL do agente
(InstallerApi/NoticeApi), que fala com o servidor de licenças de verdade. Só troca a janela do pywebview por um navegador."""
import json, os, socket, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parents[3] / "agent"))
from cryptography.hazmat.primitives import serialization
from cameradvr_agent import license_client, ui
from cameradvr_agent.config import Config

PUB = sys.argv[1]
license_client.load_public_key = lambda: serialization.load_pem_public_key(open(PUB, "rb").read())
socket.gethostname = lambda: "FINANCEIRO-02"  # nome do PC na demonstração
license_client.local_ip = ui.local_ip = lambda: "192.168.0.25"  # IP típico de rede de escritório
cfg = Config.load(); cfg.server_url = "http://localhost:8080"; cfg.license_key = ""; cfg.save()
APIS = {"instalador.html": ui.InstallerApi(cfg), "aviso.html": ui.NoticeApi(cfg)}
SHIM = """<script>window.pywebview={api:new Proxy({},{get:(_,m)=>(...a)=>fetch('/bridge/'+location.pathname.slice(1)+'/'+m,
{method:'POST',body:JSON.stringify(a)}).then(r=>r.json())})};</script></head>"""

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _send(self, body, ctype):
        b = body.encode(); self.send_response(200); self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        name = self.path.strip("/").split("?")[0]
        self._send(ui.page(name).replace("</head>", SHIM, 1), "text/html; charset=utf-8")
    def do_POST(self):
        _, _, page, method = self.path.split("/", 3)
        args = json.loads(self.rfile.read(int(self.headers["Content-Length"])) or "[]")
        res = getattr(APIS[page], method)(*args)
        self._send(json.dumps(res), "application/json")

ThreadingHTTPServer(("127.0.0.1", 8090), H).serve_forever()
