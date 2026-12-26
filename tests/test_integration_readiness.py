"""Offline gate tests: no Docker lifecycle, real panel, or credentials."""
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
import threading
import unittest

SOURCE = (Path(__file__).resolve().parents[1] / 'plugin/integrate-dashboard.sh').read_text()
RECONCILE = SOURCE.split('reconcile_all() {', 1)[1].split('\nmain() {', 1)[0]
PROBE = SOURCE.split("<<'CHECK_LIVE'\n", 1)[1].split('\nCHECK_LIVE', 1)[0]
ASSET = b'/* synthetic Zomorod asset */'


class ReadinessTests(unittest.TestCase):
    def test_partial_docker_cannot_be_masked_by_host_files(self):
        for docker, host, runtime, expected in [(0, 0, 0, 0), (2, 0, 0, 2),
                                                (1, 0, 0, 0), (1, 1, 0, 2),
                                                (0, 0, 1, 2), (2, 1, 0, 2)]:
            with self.subTest(docker=docker, host=host, runtime=runtime):
                script = f'''
set -e
BACKEND_PY=/bin/sh
warn() {{ :; }}
inject_subscription_runtime() {{ return {runtime}; }}
inject_pwa_loader() {{ return 1; }}
find_host_router_init() {{ echo /bin/sh; }}
patch_router_file() {{ return {host}; }}
find_dashboard_build() {{ :; }}
integrate_host_dashboard() {{ return {host}; }}
integrate_docker() {{ return {docker}; }}
reconcile_all() {{{RECONCILE}
reconcile_all
'''
                # A fixture directory with index.html is unnecessary to test mask
                # prevention, but required to exercise the all-host success case.
                import tempfile
                with tempfile.TemporaryDirectory() as d:
                    (Path(d)/'index.html').write_text('fixture')
                    script = script.replace('find_dashboard_build() { :; }', f'find_dashboard_build() {{ echo "{d}"; }}')
                    result = subprocess.run(['bash','-c',script], capture_output=True)
                    self.assertEqual(result.returncode, expected, result.stderr)

    def test_read_only_live_route_and_asset_gate(self):
        routes = ['/api/zomorod/profile','/api/zomorod/admin-profiles',
                  '/api/zomorod/admin-subscriptions','/api/zomorod/compatibility']
        for defect in ('none','missing','unprotected','catchall','asset','loader'):
            with self.subTest(defect=defect):
                seen = []
                class Handler(BaseHTTPRequestHandler):
                    def log_message(self, *_): pass
                    def do_GET(self):
                        seen.append((self.path, self.headers.get('Authorization'), self.headers.get('Cookie')))
                        code, body = 404, b''
                        if self.path == '/health': code=200
                        elif self.path in routes:
                            code=401
                            if self.path == routes[1]:
                                if defect == 'missing': code=404
                                elif defect == 'unprotected': code=200
                        elif self.path.endswith('__unknown_readiness_probe__') and defect == 'catchall': code=401
                        elif self.path == '/statics/zomorod-special.js':
                            code, body=200, ASSET if defect != 'asset' else b'old'
                        elif self.path == '/dashboard/':
                            code, body=200, b'<script id="zomorod-special-loader"></script>' if defect != 'loader' else b'<html/>'
                        self.send_response(code); self.end_headers(); self.wfile.write(body)
                server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
                thread=threading.Thread(target=server.serve_forever,daemon=True); thread.start()
                env=os.environ.copy()
                for key in ('UVICORN_UDS','UVICORN_SSL_CERTFILE','UVICORN_SSL_KEYFILE','DASHBOARD_PATH'):
                    env.pop(key,None)
                env['UVICORN_PORT']=str(server.server_port)
                try:
                    result=subprocess.run(['sh','-s','--',hashlib.sha256(ASSET).hexdigest()],
                                          input=PROBE,text=True,capture_output=True,env=env)
                finally:
                    server.shutdown(); server.server_close(); thread.join()
                self.assertEqual(result.returncode == 0, defect == 'none', result.stdout+result.stderr)
                self.assertTrue(all(auth is None and cookie is None for _,auth,cookie in seen))


if __name__ == '__main__':
    unittest.main()
