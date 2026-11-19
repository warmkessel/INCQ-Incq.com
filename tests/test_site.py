"""Check that the static site can serve its pages and their local references."""
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest
from urllib.parse import urljoin, urlsplit


SITE = Path(__file__).resolve().parents[1] / "src" / "main" / "appengine"
PAGES = {
    "/": "index.html",
    "/parkhopper": "parkhopper.html",
    "/purchase": "purchase.html",
    "/contact": "contact.html",
    "/privacy": "privacy.html",
}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.references = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if "id" in attributes:
            self.ids.add(attributes["id"])
        for name in ("href", "src", "data-image"):
            if attributes.get(name):
                self.references.append(attributes[name])


class SiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {route: Page(SITE / filename) for route, filename in PAGES.items()}
        # The App Engine file declares a flat list of static handler entries.
        config = (SITE / "app.yaml").read_text(encoding="utf-8")
        cls.handlers = []
        for entry in re.split(r"(?m)^\s*- url: ", config)[1:]:
            pattern, *lines = entry.splitlines()
            properties = dict(line.strip().split(": ", 1) for line in lines if ": " in line)
            cls.handlers.append((pattern, properties))

    def handler_for(self, url):
        for pattern, properties in self.handlers:
            match = re.fullmatch(pattern, url)
            if match:
                return match.expand(properties["static_files"]), properties
        self.fail(f"No App Engine static handler for {url}")

    def test_public_routes_serve_the_expected_pages_over_https(self):
        for route, filename in PAGES.items():
            variants = (route, route + "/") if route != "/" else (route,)
            for variant in variants:
                with self.subTest(route=variant):
                    target, handler = self.handler_for(variant)
                    self.assertEqual(target, filename)
                    self.assertEqual(handler["secure"], "always")
                    self.assertRegex(filename, f'^(?:{handler["upload"]})$')

    def test_internal_links_and_assets_resolve(self):
        for route, page in self.pages.items():
            for reference in page.references:
                resolved = urlsplit(urljoin(route, reference))
                if resolved.scheme or resolved.netloc:
                    continue
                with self.subTest(route=route, reference=reference):
                    if resolved.path in PAGES:
                        if resolved.fragment:
                            self.assertIn(resolved.fragment, self.pages[resolved.path].ids)
                        continue
                    self.assertTrue((SITE / resolved.path.lstrip("/")).is_file())
                    target, handler = self.handler_for(resolved.path)
                    self.assertEqual(target, resolved.path.lstrip("/"))
                    self.assertEqual(handler["secure"], "always")
                    self.assertIsNotNone(re.fullmatch(handler["upload"], target))

    def test_theme_gallery_script_images_are_served(self):
        script = (SITE / "js" / "site.js").read_text(encoding="utf-8")
        images = set(re.findall(r"'([a-z0-9-]+\.webp)'", script))
        self.assertTrue(images)
        for name in sorted(images):
            with self.subTest(image=name):
                target, handler = self.handler_for(f"/assets/{name}")
                self.assertEqual(target, f"assets/{name}")
                self.assertTrue((SITE / target).is_file())
                self.assertIsNotNone(re.fullmatch(handler["upload"], target))
