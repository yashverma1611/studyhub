"""Verification tests for the static GitHub Pages + Firebase bundle."""

import functools
import http.server
import json
import os
import re
import socketserver
import threading
import unittest
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class StaticPagesBundleTestCase(unittest.TestCase):
    def test_required_files_exist_and_legacy_removed(self):
        required = [
            "index.html",
            "styles.css",
            "firebase-init.js",
            "app.js",
            "admin.js",
            "syllabus-data.js",
            "revision-helpers.js",
            "quiz-bank.js",
            "quiz-engine.js",
            "firestore.rules",
            "storage.rules",
            ".nojekyll",
            "README.md",
        ]
        for rel in required:
            self.assertTrue(os.path.isfile(os.path.join(ROOT, rel)), f"Missing {rel}")

        self.assertFalse(
            os.path.exists(os.path.join(ROOT, "revision-seed.js")),
            "Obsolete revision-seed.js should have been removed",
        )

    def test_html_and_js_ids_match(self):
        with open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8") as f:
            html = f.read()
        html_ids = set(re.findall(r'id="([a-zA-Z0-9_-]+)"', html))

        for js_name in ("app.js", "admin.js"):
            with open(os.path.join(ROOT, js_name), "r", encoding="utf-8") as f:
                js = f.read()
            ref_ids = set(re.findall(r"el\('([a-zA-Z0-9_-]+)'\)", js))
            missing = ref_ids - html_ids
            self.assertEqual(missing, set(), f"{js_name} references missing HTML IDs: {missing}")

    def test_no_legacy_text_qa_revision_remnants(self):
        for rel in ("index.html", "app.js", "admin.js", "revision-helpers.js", "quiz-engine.js"):
            with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
                src = f.read()
            for forbidden in (
                "revisionView",
                "revSubjectTabs",
                "revSubjectPanels",
                "CURATED_REVISION",
                "getCuratedRevisionForUnit",
                "revision-seed.js",
                "parseQABlock",
                "makeRevisionAddBox",
            ):
                self.assertNotIn(forbidden, src, f"Legacy text-Q&A artifact '{forbidden}' still in {rel}")

    def test_student_ui_has_no_visible_admin_links(self):
        with open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8") as f:
            html = f.read()
        student_part = html.split("<!-- ============ HIDDEN ADMIN LOGIN PORTAL")[0]
        self.assertNotIn("admin-portal", student_part)
        self.assertNotIn("Admin Panel", student_part)

    def test_local_relative_imports_resolve(self):
        js_files = [
            "firebase-init.js",
            "app.js",
            "admin.js",
            "quiz-engine.js",
            "revision-helpers.js",
        ]
        for name in js_files:
            with open(os.path.join(ROOT, name), "r", encoding="utf-8") as f:
                src = f.read()
            for rel_import in re.findall(r"from\s+['\"](\./[^'\"]+)['\"]", src):
                target = os.path.normpath(os.path.join(ROOT, rel_import))
                self.assertTrue(os.path.isfile(target), f"{name} imports missing file {rel_import}")

    def test_three_level_syllabus_structure(self):
        with open(os.path.join(ROOT, "syllabus-data.js"), "r", encoding="utf-8") as f:
            raw = f.read()
        prefix = "export const SEMESTERS = "
        self.assertTrue(raw.startswith(prefix))
        semesters = json.loads(raw[len(prefix):].rstrip(";\n\r "))
        self.assertEqual(len(semesters), 6)
        for sem in semesters:
            self.assertGreaterEqual(len(sem["subjects"]), 5)
            for subj in sem["subjects"]:
                self.assertTrue(subj.get("paper_code"), f"Missing paper_code on {subj['code']}")
                self.assertGreater(len(subj["topics"]), 0)
                for entry in subj["topics"]:
                    self.assertEqual(len(entry), 3, f"Expected 3-tuple [unit, main, sub] in {subj['code']}: {entry}")
                    self.assertTrue(all(isinstance(x, str) and x.strip() for x in entry))

    def test_firestore_and_storage_rules(self):
        with open(os.path.join(ROOT, "firestore.rules"), "r", encoding="utf-8") as f:
            rules = f.read()
        for expected in (
            "users",
            "admins",
            "isAdmin()",
            "semesters",
            "members",
            "progress",
            "quizAttempts",
            "chat",
            "pdfs",
            "isValidPdfDoc",
            "trackerData",
        ):
            self.assertIn(expected, rules, f"firestore.rules missing rule for {expected}")
        self.assertNotIn("isValidRevisionItem", rules)
        self.assertNotIn("match /revision/", rules)

        with open(os.path.join(ROOT, "storage.rules"), "r", encoding="utf-8") as f:
            srules = f.read()
        self.assertIn("studyPdfs", srules)
        self.assertIn("application/pdf", srules)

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
                    ("/firebase-init.js", "javascript"),
                    ("/app.js", "javascript"),
                    ("/admin.js", "javascript"),
                    ("/syllabus-data.js", "javascript"),
                    ("/quiz-bank.js", "javascript"),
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
