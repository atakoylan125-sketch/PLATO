from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path != '/' and Path(urlsplit(self.path).path).name != 'Plato.html':
            return self.send_error(404)
        data=Path(__file__).with_name('Plato.html').read_bytes()
        self.send_response(200)
        self.send_header("Content-Type","text/html; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        if self.command=='GET': self.wfile.write(data)
    do_HEAD=do_GET
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',8794),Handler) as s:s.serve_forever()
