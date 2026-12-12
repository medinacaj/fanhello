"""E2E against a running, isolated CreatorHub fixture stack; never run against production."""
import os
from playwright.sync_api import sync_playwright

origin=os.environ.get("CREATORHUB_TEST_WEB_ORIGIN","http://127.0.0.1:3300")
api=os.environ.get("CREATORHUB_TEST_API_ORIGIN","http://127.0.0.1:3301")
with sync_playwright() as engine:
    browser=engine.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),args=["--no-sandbox"])
    for width,height,scheme in [(390,844,"dark"),(1280,800,"light")]:
        page=browser.new_page(viewport={"width":width,"height":height},color_scheme=scheme)
        response=page.goto(origin,wait_until="networkidle")
        assert response is not None and response.ok
        page.get_by_role("heading",name="Publicaciones recientes").wait_for()
        page.get_by_role("heading",name="CreatorHub: publicación de prueba").wait_for()
        assert "NO PUBLICAR: fixture premium" not in page.locator("body").inner_text()
        page.keyboard.press("Tab")
        assert page.locator(":focus").inner_text()=="Saltar al contenido"
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        post=page.request.get(api+"/api/feed")
        assert post.ok and len(post.json()["items"])==1
        assert post.headers["cache-control"]=="no-store"
        print(f"PASS {width}x{height}, {scheme}: feed real, exclusión premium, teclado y ancho")
        page.close()
    browser.close()
