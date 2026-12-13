"""Browser contract for home and its local story fixture; run against an isolated server."""
import os
from playwright.sync_api import sync_playwright

origin = os.environ.get("CREATORHUB_TEST_WEB_ORIGIN", "http://127.0.0.1:3300")
expected = os.environ.get("CREATORHUB_DESIGN_EXPECT", "CreatorHub: publicación de prueba")
handle = os.environ.get("CREATORHUB_DESIGN_HANDLE", "fixture_e2e")
term = os.environ.get("CREATORHUB_DESIGN_QUERY", "publicación")
with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
    for width, scheme in [(320, "light"), (390, "dark"), (768, "light"), (1440, "dark")]:
        page = browser.new_page(viewport={"width": width, "height": 900}, color_scheme=scheme, reduced_motion="reduce")
        assert page.goto(origin, wait_until="networkidle").ok
        assert page.get_by_role("heading", level=1, name="Inicio").count() == 1
        assert page.get_by_role("heading", name="Creadores recientes").is_visible()
        assert page.locator(".creator-list").get_by_role("link", name="@"+handle+" Ver perfil").count() == 1
        assert page.get_by_role("searchbox", name="Encuentra creadores y contenido").count() == 1
        page.keyboard.press("Tab")
        assert page.locator(":focus").inner_text() == "Saltar al contenido"
        assert page.locator(".header-actions").get_by_role("link", name="Crear cuenta").is_visible()
        assert page.locator(".header-actions").get_by_role("link", name="Iniciar sesión").is_visible()
        assert page.get_by_role("link", name="Iniciar sesión", exact=True).count() == 1
        assert page.get_by_role("navigation", name="Principal").locator('a[href="/ingresar"],a[href="/creador"],a[href="/membresia"]').count() == 0
        assert page.locator(".mobile-nav").count() == 0
        assert page.locator(".brand-symbol").count() == 0
        assert page.get_by_text("TU COMUNIDAD", exact=True).count() == 0
        nav = page.get_by_role("navigation", name="Principal")
        assert nav.locator('a').all_text_contents() == ["Explorar", "Creadores", "Comunidad"]
        assert page.locator('header a.brand').get_attribute("href") == "/"
        assert page.locator(".compose-entry").count() == 0
        assert page.get_by_text("Comparte algo con tu comunidad", exact=True).count() == 0
        portrait = page.get_by_role("img", name="Retrato de una creadora ficticia en su estudio")
        assert portrait.count() == 1, "La portada no muestra un retrato UGC identificado"
        assert portrait.evaluate("(img) => img.complete && img.naturalWidth > 0")
        assert page.get_by_text("Retrato generado · personaje ficticio", exact=True).is_visible()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "Desbordamiento horizontal"
        assert page.get_by_role("note").get_by_text("Vista de prueba", exact=True).is_visible()
        assert not page.get_by_role("link", name="Mi cuenta").count()
        assert page.get_by_role("heading", name="Publicaciones recientes").is_visible()
        assert page.get_by_text(expected, exact=True).is_visible()
        assert "NO PUBLICAR: fixture premium" not in page.locator("body").inner_text()
        assert page.locator('meta[name="robots"]').get_attribute("content").startswith("noindex")
        print(f"PASS {width}px {scheme}: imagen, foco, ancho, enlace y feed de prueba")
        page.close()
    page = browser.new_page(viewport={"width": 390, "height": 844})
    assert page.goto(origin).ok
    page.get_by_role("searchbox", name="Encuentra creadores y contenido").fill(term)
    page.locator(".social-search").get_by_role("button", name="Buscar").click()
    assert "/explorar?q=" in page.url
    assert page.get_by_role("heading", name="Resultados").is_visible()
    assert page.get_by_role("heading", name=expected).is_visible()
    page.get_by_role("link", name="@"+handle).click()
    assert page.url.endswith("/explorar/"+handle)
    assert page.get_by_role("heading", level=1, name="@"+handle).is_visible()
    page.get_by_role("link", name="Volver a Explorar").click()
    page.get_by_role("search", name="Buscar publicaciones").get_by_role("searchbox").fill("ningunresultado")
    page.get_by_role("search", name="Buscar publicaciones").get_by_role("button", name="Buscar").click()
    assert page.get_by_text("No encontramos publicaciones con ese término.").is_visible()
    page.get_by_role("link", name="Limpiar búsqueda").click()
    assert page.get_by_role("heading", name=expected).is_visible()
    assert page.goto(origin+"/explorar/creador_inexistente").status == 404
    print("PASS explorar, buscar, abrir archivo de creador, limpiar y 404")
    for width in (320,1440):
        for creator in ("selenia","arge"):
            profile=browser.new_page(viewport={"width":width,"height":900})
            assert profile.goto(origin+"/creadores/"+creator).ok
            posts=profile.locator(".editorial-feed article").count()
            photos=profile.locator(".editorial-feed .editorial-photo").count()
            assert (posts, photos) == ((17, 8) if creator == "selenia" else (16, 7))
            cover = profile.locator(".virtual-profile-image img")
            assert cover.get_attribute("src") == f"/creadores/portadas/{creator}-estudio.webp"
            assert cover.evaluate("img => img.decode().then(() => img.naturalWidth === 960)")
            assert profile.locator(f'.gallery-tile img[src="{cover.get_attribute("src")}"]').count() == 0
            if creator == "selenia":
                assert profile.locator('article#piscina img[src="/creadores/series/selenia-piscina.webp"]').count() == 1
            assert profile.locator(".creator-gallery-grid .gallery-tile").count()==photos
            assert profile.get_by_role("link",name=f"{posts} publicaciones",exact=True).count()==1
            profile.get_by_role("navigation",name="Secciones del perfil").get_by_role("link",name="Galería").click()
            assert profile.url.endswith("#galeria")
            profile.locator(".gallery-tile").first.click()
            assert profile.url.endswith("#"+profile.locator(".editorial-feed article").first.get_attribute("id"))
            series = profile.locator(".gallery-tile:has(img[src^='/creadores/series/'])")
            assert series.count() == photos
            for tile in series.all():
                post = profile.locator(tile.get_attribute("href"))
                thumbnail = tile.locator("img")
                full = post.locator("img.editorial-photo")
                assert thumbnail.get_attribute("src") == full.get_attribute("src")
                tile.scroll_into_view_if_needed()
                assert thumbnail.evaluate("img => img.decode().then(() => img.naturalWidth > 0)")
                tile.click()
                assert profile.url.endswith(tile.get_attribute("href"))
                full.scroll_into_view_if_needed()
                assert full.evaluate("img => img.decode().then(() => img.naturalWidth > 0)")
            assert profile.evaluate("document.documentElement.scrollWidth === innerWidth")
            assert profile.locator(".virtual-disclosure").is_visible()
            locked = profile.locator(".virtual-editorial-post").filter(has_text="Exclusivo para suscriptores")
            assert locked.count() == 4
            public_cards = profile.locator("article.virtual-editorial-post")
            assert [i+1 for i,post in enumerate(public_cards.all()) if post.get_by_text("Exclusivo para suscriptores", exact=True).count()] == [4, 8, 12, 16]
            assert locked.locator("img.editorial-photo").count() == 0
            for post in locked.all():
                media = post.locator(".editorial-member-media")
                art = media.locator("img")
                assert media.locator("svg").is_visible()
                assert art.get_attribute("src").startswith("/creadores/adelantos/")
                assert art.get_attribute("alt") == ""
                art.scroll_into_view_if_needed()
                assert art.evaluate("img => img.decode().then(() => img.naturalWidth > 0 && getComputedStyle(img).filter.includes('blur') && Math.abs(img.offsetWidth-img.parentElement.clientWidth)<2)")
            assert profile.locator(".creator-gallery img[src^='/creadores/adelantos/']").count() == 0
            locked.first.get_by_role("button", name="Comprobar acceso").click()
            locked.first.get_by_text("Las suscripciones todavía no están disponibles.", exact=False).wait_for()
            assert profile.locator(".editorial-actions").count()==0
            assert profile.locator(".editorial-feed").get_by_role("link",name="Enlace a publicación").count()==0
            assert profile.get_by_role("link",name="Iniciar sesión",exact=True).count()==1
            assert profile.get_by_role("navigation",name="Principal").locator('a[href="/ingresar"],a[href="/creador"],a[href="/membresia"]').count()==0
            profile.locator('header a.brand').click()
            profile.wait_for_url(origin+"/")
            assert profile.get_by_role("heading", level=1, name="Inicio").is_visible()
            profile.close()
    print("PASS perfiles editoriales: portadas, piscina, fotos distintas y enlaces en móvil/escritorio")
    browser.close()
