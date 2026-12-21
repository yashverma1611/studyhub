"""Verification tests for the static GitHub Pages + Firebase bundle."""

import functools
import http.server
import os
import re
import socketserver
import threading
import unittest
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class StaticPagesBundleTestCase(unittest.TestCase):
    def test_required_files_exist(self):
        required = [
            "index.html",
            "styles.css",
            "app.js",
            "syllabus-data.js",
            "revision-seed.js",
            "revision-helpers.js",
            "quiz-bank.js",
            "quiz-engine.js",
            "firestore.rules",
            ".nojekyll",
            "README.md",
        ]
        for rel in required:
            self.assertTrue(os.path.isfile(os.path.join(ROOT, rel)), f"Missing {rel}")

    def test_html_and_app_js_ids_match(self):
        with open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8") as f:
            html = f.read()
        with open(os.path.join(ROOT, "app.js"), "r", encoding="utf-8") as f:
            js = f.read()

        html_ids = set(re.findall(r'id="([a-zA-Z0-9_-]+)"', html))
        ref_ids = set(re.findall(r"el\('([a-zA-Z0-9_-]+)'\)", js))
        missing = ref_ids - html_ids
        self.assertEqual(missing, set(), f"app.js references missing HTML IDs: {missing}")

    def test_local_relative_imports_resolve(self):
        js_files = [
            "app.js",
            "quiz-engine.js",
            "revision-helpers.js",
        ]
        for name in js_files:
            with open(os.path.join(ROOT, name), "r", encoding="utf-8") as f:
                src = f.read()
            for rel_import in re.findall(r"from\s+['\"](\./[^'\"]+)['\"]", src):
                target = os.path.normpath(os.path.join(ROOT, rel_import))
                self.assertTrue(os.path.isfile(target), f"{name} imports missing file {rel_import}")

    def test_firestore_rules_cover_all_collections(self):
        with open(os.path.join(ROOT, "firestore.rules"), "r", encoding="utf-8") as f:
            rules = f.read()
        for expected in ("users", "semesters", "members", "progress", "quizAttempts", "chat", "revision", "trackerData"):
            self.assertIn(expected, rules, f"firestore.rules missing collection rule for {expected}")

    def test_static_http_server_serves_all_modules(self):
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
        with socketserver.TCPServer(("127.0.0.1", 0), handler) as httpd:
            port = httpd.server_address[1]
            t = threading.Thread(target=httpd.serve_forever, daemon=True)
            t.start()
            try:
                opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
                for path, ctype_sub in [
                    ("/index.html", "text/html"),
                    ("/styles.css", "text/css"),
                    ("/app.js", "javascript"),
                    ("/syllabus-data.js", "javascript"),
                    ("/quiz-engine.js", "javascript"),
                    ("/revision-helpers.js", "javascript"),
                ]:
                    with opener.open(f"http://127.0.0.1:{port}{path}") as resp:
                        self.assertEqual(resp.status, 200)
                        self.assertIn(ctype_sub, resp.headers.get("Content-Type", "").lower())
            finally:
                httpd.shutdown()
                t.join(timeout=2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
