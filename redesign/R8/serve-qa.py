from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from subprocess import check_output

baseline = {name: check_output(["git", "show", "6be02e4:" + name]) for name in ("index.html", "ui.css", "site.js")}

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/baseline/"):
            self.path = self.path.removeprefix("/baseline")
            name = self.path.split("?")[0].lstrip("/") or "index.html"
            if name in baseline:
                self.send_response(200)
                self.send_header("Content-Type", self.guess_type(name) + "; charset=utf-8")
                self.send_header("Content-Length", str(len(baseline[name])))
                self.end_headers()
                self.wfile.write(baseline[name])
                return
        if self.path.startswith("/momowang-city/"):
            self.path = self.path.removeprefix("/momowang-city")
        super().do_GET()

    def log_message(self, format, *args):
        pass

ThreadingHTTPServer(("127.0.0.1", 8798), Handler).serve_forever()
