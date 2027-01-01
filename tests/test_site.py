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
    "/support": "support.html",
    "/register": "register.html",
    "/message-received": "message-received.html",
    "/privacy": "privacy.html",
}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.references = []
        self.forms = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "form":
            self.forms.append((attributes.get("method"), attributes.get("action")))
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
                    if resolved.path == "/forms/captcha":
                        self.assertIn(resolved.query, ("form=contact", "form=support", "form=purchase"))
                        continue
                    self.assertTrue((SITE / resolved.path.lstrip("/")).is_file())
                    target, handler = self.handler_for(resolved.path)
                    self.assertEqual(target, resolved.path.lstrip("/"))
                    self.assertEqual(handler["secure"], "always")
                    self.assertIsNotNone(re.fullmatch(handler["upload"], target))

    def test_public_forms_post_to_captcha_protected_routes(self):
        for name in ("contact", "support", "purchase"):
            page = self.pages[f"/{name}"]
            self.assertEqual(page.forms, [("post", f"/forms/{name}")])
            self.assertIn(f"/forms/captcha?form={name}", page.references)
            self.assertFalse(any(link.startswith("mailto:") for link in page.references))
        self.assertIn("https://parkhopper.incq.com/", self.pages["/support"].references)

    def test_us_shipping_defaults_to_a_state_list_and_international_region_starts_disabled(self):
        purchase = (SITE / "purchase.html").read_text(encoding="utf-8")
        self.assertIn("<legend>Shipping address</legend>", purchase)
        self.assertNotIn("Shipping address (optional)", purchase)
        self.assertIn('<option value="US" selected>', purchase)
        selector = re.search(r'<select id="shippingState"[^>]*>(.*?)</select>', purchase)
        self.assertIsNotNone(selector)
        options = re.findall(r'<option value="([A-Z]{2})">', selector.group(1))
        self.assertEqual(len(options), 51)
        self.assertEqual(len(set(options)), 51)
        self.assertTrue({"CA", "NY", "DC"}.issubset(options))
        self.assertRegex(purchase, r'<input id="shippingRegion"[^>]*name="shippingRegion"[^>]*disabled>')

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
