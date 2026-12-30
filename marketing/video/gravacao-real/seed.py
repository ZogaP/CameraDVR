"""Cria a empresa de demonstração pela API real: cliente, assinatura paga e 2 PCs já ativos com atividade."""
import json, random, sys
from datetime import datetime, timedelta, timezone
import httpx
out = sys.argv[1]
c = httpx.Client(base_url="http://localhost:8080"); A = {"X-Admin-Key": "adm"}
cu = c.post("/api/admin/customers", json={"name": "Comercial Silva Ltda", "email": "ti@silva.com.br"}, headers=A).json()
s = c.post("/api/admin/subscriptions", json={"customer_id": cu["id"], "plan_code": "profissional"}, headers=A).json()
c.post(f"/api/admin/subscriptions/{s['id']}/payments", json={}, headers=A)
t = c.get("/api/legal/terms").json(); n = c.get("/api/legal/notice").json()
acc = {"terms_version": t["version"], "terms_sha256": t["sha256"], "name": "Roberto Silva", "document": "529.982.247-25", "role": "Diretor"}
apps = [("EXCEL.EXE", "Fluxo de caixa dezembro.xlsx - Excel"), ("chrome.exe", "Sistema de pedidos - Google Chrome"),
        ("OUTLOOK.EXE", "Caixa de Entrada - Outlook"), ("WINWORD.EXE", "Proposta comercial v3.docx - Word"), ("explorer.exe", "Documentos")]
random.seed(7)
now = datetime.now(timezone.utc)
for i, (h, ip, user) in enumerate([("RECEPCAO-01", "192.168.0.21", "ana.souza"), ("VENDAS-03", "192.168.0.23", "julia.rocha")]):
    d = c.post("/api/agent/activate", json={"license_key": s["license_key"], "machine_id": f"maquina-demo-{i:04d}", "hostname": h,
                                            "local_ip": ip, "acceptance": acc}).json()
    H = {"X-Device-Id": str(d["device_id"]), "X-Device-Secret": d["device_secret"]}
    evs = []
    for k in range(45):
        p, w = random.choice(apps); kind = random.choice(["click"] * 4 + ["window"])
        e = {"ts": (now - timedelta(minutes=random.randint(5, 200))).isoformat(), "kind": kind, "window_title": w, "process_name": p, "user_name": user}
        if kind == "click": e.update(button=random.choice(["left", "left", "right"]), x=random.randint(0, 1919), y=random.randint(0, 1079))
        evs.append(e)
    c.post("/api/agent/events", json={"events": evs}, headers=H)
    c.post("/api/agent/notice-ack", headers=H, json={"user_name": user, "notice_version": n["version"], "notice_sha256": n["sha256"], "ts": now.isoformat()})
json.dump({"token": cu["api_token"], "license_key": s["license_key"]}, open(out, "w"))
print("ok", s["license_key"])
