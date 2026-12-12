"""Browser contract for home and its local story fixture; run against an isolated server."""
import os
from playwright.sync_api import sync_playwright

origin = os.environ.get("CREATORHUB_TEST_WEB_ORIGIN", "http://127.0.0.1:3380")
with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
    for width, scheme in [(320, "light"), (390, "dark"), (768, "light"), (1440, "dark")]:
        page = browser.new_page(viewport={"width": width, "height": 900}, color_scheme=scheme, reduced_motion="reduce")
        assert page.goto(origin, wait_until="networkidle").ok
        assert page.get_by_role("heading", level=1).count() == 1
        page.keyboard.press("Tab")
        assert page.locator(":focus").inner_text() == "Saltar al contenido"
        cta = page.get_by_role("link", name="Explorar publicaciones", exact=True)
        assert cta.count() == 1, "Falta el acceso directo al feed en la portada"
        assert page.locator(".hero-art img").evaluate("(img) => img.complete && img.naturalWidth > 0")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "Desbordamiento horizontal"
        assert page.get_by_role("note").get_by_text("Vista de prueba", exact=True).is_visible()
        assert not page.get_by_role("link", name="Mi cuenta").count()
        cta.click()
        assert page.url.endswith("#publicaciones")
        assert page.get_by_role("heading", name="Publicaciones recientes").is_visible()
        expected = os.environ.get("CREATORHUB_DESIGN_EXPECT", "Contrato visual: publicación de prueba")
        assert page.get_by_text(expected, exact=True).is_visible()
        assert page.locator('meta[name="robots"]').get_attribute("content").startswith("noindex")
        print(f"PASS {width}px {scheme}: imagen, foco, ancho, enlace y feed de prueba")
        page.close()
    browser.close()
