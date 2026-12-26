"""Serve verified review archives from memory, without access logs."""
import argparse
import hashlib
import io
import ipaddress
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from zipfile import ZipFile

REVIEW = "94125db99186eef87ff9322ef562e355effb21ad91d4bfa9f8968afc749bc70e"
RC2 = "a1de42319862f76552a92140d5c70dd2f5be1b0ab5a7d0c46e3c178e28bd33e6"
WORLD = "d85bc5d4c332f2c8b8986d6ab756d63246ef6b74c430cc7336d612034423a0d1"
PRIVATE = tuple(map(ipaddress.ip_network, ("192.168.0.0/16","10.0.0.0/8","172.16.0.0/12")))
TYPES = {".js":"text/javascript",".css":"text/css",".html":"text/html",".json":"application/json",".jpg":"image/jpeg",".txt":"text/plain",".md":"text/plain"}

def load(tag, expected):
    raw = Path(f"data/KGRide-6-{tag}.zip").read_bytes()
    if hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError("Unexpected archive hash")
    with ZipFile(io.BytesIO(raw)) as z:
        meta = json.loads(z.read("release.json"))
        files = meta["sha256"]
        if (set(z.namelist()) != set(files) | {"release.json"} or
                len(z.namelist()) != len(files)+1 or meta["candidate"] != "6-"+tag or meta["world"] != WORLD):
            raise ValueError("Invalid archive inventory")
        payload = {name:z.read(name) for name in z.namelist()}
        for name, digest in files.items():
            if hashlib.sha256(payload[name]).hexdigest() != digest:
                raise ValueError("Member hash mismatch")
        return payload

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--bind",type=ipaddress.IPv4Address,default="127.0.0.1")
    parser.add_argument("--allow",type=ipaddress.IPv4Address,action="append",default=[])
    parser.add_argument("--port",type=int,default=4188)
    parser.add_argument("--review",action="store_true")
    args = parser.parse_args()
    local = args.bind == ipaddress.IPv4Address("127.0.0.1")
    if local and args.allow or not local and (not args.allow or not all(
        any(ip in net for net in PRIVATE) for ip in [args.bind,*args.allow])):
        parser.error("Use loopback alone or a private LAN address with explicit private tester IPs")
    allowed = {str(ip) for ip in [args.bind,*args.allow]}
    files = load("review", REVIEW) if args.review else load("rc2", RC2)
    address = f"{args.bind}:{args.port}"

    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def do_HEAD(self):
            self.do_GET()

        def do_GET(self):
            if self.client_address[0] not in allowed or self.headers.get("Host") != address:
                self.send_error(403)
                return
            key = self.path.partition("?")[0]
            name = "index.html" if key == "/" else key.removeprefix("/")
            if name not in files:
                self.send_error(404)
                return
            body = files[name]
            self.send_response(200)
            self.send_header("Content-Type",TYPES.get(Path(name).suffix,"application/octet-stream"))
            self.send_header("Content-Length",str(len(body)))
            self.send_header("Cache-Control","private, max-age=31536000, immutable" if name.startswith("assets/") else "no-cache, private")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Cross-Origin-Resource-Policy","same-origin")
            self.send_header("X-Frame-Options","DENY")
            self.end_headers()
            if self.command=="GET":
                self.wfile.write(body)

    with ThreadingHTTPServer((str(args.bind),args.port),Handler) as server:
        print(f"Verified {len(files)} entries. http://{address}/  Ctrl+C stops preview",flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    main()
