"""Browser account flow with disposable DB and loopback-only SMTP."""
from email import policy
from email.parser import BytesParser
from pathlib import Path
import os
import re
from playwright.sync_api import sync_playwright

origin = "http://127.0.0.1:3300"
mail = Path(os.environ["CREATORHUB_E2E_MAIL_FILE"])
address = "e2e-browser@example.test"
password = "A fictional passphrase longer than twelve."
with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":390,"height":844},color_scheme="dark")
    assert page.goto(origin).ok
    page.get_by_role("navigation",name="Navegación móvil").get_by_role("link",name="Crear").click()
    page.get_by_role("heading",name="Solicita un perfil de creador").wait_for()
    page.get_by_role("link",name="Crear una cuenta",exact=True).click()
    assert page.url.endswith("/registro?tipo=creador")
    page.get_by_role("heading",name="Crea tu cuenta",exact=True).wait_for()
    page.get_by_label("Correo electrónico").fill(address)
    page.get_by_role("button",name="Enviar enlace de verificación").click()
    page.get_by_text("Si el correo puede registrarse").wait_for()
    assert mail.is_file()
    message = BytesParser(policy=policy.default).parsebytes(mail.read_bytes())
    assert address in message["To"]
    verify = re.search(re.escape(origin) + r"/verificar\?tipo=creador#[A-Za-z0-9_-]{43}", message.get_content()).group(0)
    assert page.goto(verify).ok
    page.get_by_label("Elige una contraseña").fill(password)
    page.get_by_role("checkbox").check()
    page.get_by_role("button",name="Confirmar correo").click()
    page.get_by_text("Tu correo está confirmado.").wait_for()
    assert "#" not in page.url
    page.get_by_role("link",name="Inicia sesión").click()
    assert page.url.endswith("/ingresar?tipo=creador")
    page.get_by_label("Correo electrónico").fill(address)
    page.get_by_label("Contraseña").fill(password)
    page.get_by_role("button",name="Entrar").click()
    page.get_by_text("Sesión activa:").wait_for()
    page.reload()
    page.get_by_text("Sesión activa:").wait_for()
    page.get_by_role("button",name="Cerrar sesión").click()
    page.get_by_text("Sesión cerrada.").wait_for()
    assert page.request.get(origin+"/api/auth/session").status == 401
    mail.unlink()
    page.get_by_role("button",name="Olvidé mi contraseña").click()
    page.get_by_label("Correo electrónico").fill(address)
    page.get_by_role("button",name="Enviar enlace de recuperación").click()
    page.get_by_text("Si hay una cuenta verificada").wait_for()
    reset_mail = BytesParser(policy=policy.default).parsebytes(mail.read_bytes())
    reset = re.search(re.escape(origin) + r"/recuperar#[A-Za-z0-9_-]{43}", reset_mail.get_content()).group(0)
    assert page.goto(reset).ok
    page.get_by_label("Nueva contraseña").fill(password+" New")
    page.get_by_role("button",name="Cambiar contraseña").click()
    page.get_by_text("Contraseña cambiada.").wait_for()
    assert "#" not in page.url
    page.get_by_role("link",name="Inicia sesión").click()
    page.get_by_label("Correo electrónico").fill(address)
    page.get_by_label("Contraseña").fill(password+" New")
    page.get_by_role("button",name="Entrar").click()
    page.get_by_text("Sesión activa:").wait_for()
    print("PASS Chromium móvil: registro, verificación, sesión, correo de recuperación y acceso con nueva contraseña")
    page.get_by_role("link",name="Abrir estudio de creación").click()
    page.get_by_label("Nombre público").fill("Estudio ficticio de pruebas")
    page.get_by_label("Usuario (letras").fill("studio_e2e")
    page.get_by_label("Biografía").fill("Cuenta ficticia de esta prueba.")
    page.get_by_role("button",name="Enviar perfil a revisión").click()
    page.get_by_text("Perfil pendiente de revisión.").wait_for()
    unauthorised = page.request.post(origin+"/api/auth/studio/posts",headers={"Origin":origin},
        data={"title":"No debe guardarse","body":"bloqueado"})
    assert unauthorised.status == 403
    assert page.request.get(origin+"/api/auth/moderation/creators").status == 403
    staff=browser.new_page(viewport={"width":1280,"height":900})
    assert staff.goto(origin+"/ingresar").ok
    staff.get_by_label("Correo electrónico").fill("e2e-moderator@example.test")
    staff.get_by_label("Contraseña").fill(os.environ["CREATORHUB_E2E_STAFF_PASSWORD"])
    staff.get_by_role("button",name="Entrar").click()
    staff.get_by_role("link",name="Revisar solicitudes de creadores").click()
    candidate=staff.get_by_role("article").filter(has_text="@studio_e2e")
    candidate.get_by_label("Decisión").select_option("REJECTED")
    candidate.get_by_label("Motivo").fill("Agrega una descripción más clara.")
    candidate.get_by_role("button",name="Guardar decisión").click()
    staff.get_by_text("Solicitud rechazada.",exact=False).wait_for()
    page.reload()
    page.get_by_text("Agrega una descripción más clara.",exact=False).wait_for()
    assert page.get_by_label("Nombre público").input_value() == "Estudio ficticio de pruebas"
    page.get_by_label("Biografía").fill("Una descripción corregida para la revisión.")
    page.get_by_role("button",name="Enviar perfil a revisión").click()
    page.get_by_text("Perfil pendiente de revisión.").wait_for()
    staff.reload()
    candidate.get_by_text("Una descripción corregida para la revisión.").wait_for()
    candidate.get_by_label("Decisión").select_option("ACTIVE")
    candidate.get_by_role("button",name="Guardar decisión").click()
    staff.get_by_text("Perfil aprobado.",exact=True).wait_for()
    staff.close()
    page.reload()
    page.get_by_text("Perfil aprobado para publicar.").wait_for()
    page.get_by_label("Nombre público").fill("Estudio E2E actualizado")
    page.get_by_label("Biografía").fill("Biografía editada por el titular")
    page.get_by_role("button",name="Guardar perfil público").click()
    page.get_by_text("Cambio guardado.").wait_for()
    public = page.request.get(origin+"/api/creators/studio_e2e")
    assert public.status == 200
    assert public.json() == {"handle":"studio_e2e","displayName":"Estudio E2E actualizado","bio":"Biografía editada por el titular"}
    page.get_by_label("Título",exact=True).fill("Publicación de estudio E2E")
    page.get_by_label("Texto",exact=True).fill("Texto que solo aparece después de publicar")
    page.get_by_role("button",name="Guardar borrador",exact=True).click()
    page.get_by_role("heading",name="Publicación de estudio E2E").wait_for()
    assert not any(post["title"]=="Publicación de estudio E2E"
        for post in page.request.get(origin+"/api/feed").json()["items"])
    page.get_by_role("button",name="Publicar «Publicación de estudio E2E»").click()
    page.get_by_text("Publicación guardada.").wait_for()
    page.goto(origin)
    page.get_by_role("heading",name="Publicación de estudio E2E").wait_for()
    print("PASS Chromium móvil: solicitud de creador, revisión autorizada, borrador privado y publicación real")
    page.goto(origin+"/creador")
    page.get_by_label("Título de prueba").fill("Artículo PPV propio")
    page.get_by_label("Texto de prueba").fill("Contenido protegido de mi cuenta.")
    page.get_by_label("Precio de prueba").fill("125")
    page.get_by_role("button",name="Guardar borrador de prueba").click()
    page.get_by_role("button",name="Publicar «Artículo PPV propio»").click()
    page.get_by_text("Publicación guardada.").wait_for()
    page.goto(origin+"/sandbox")
    page.get_by_role("heading",name="Contenido PPV de prueba").wait_for()
    assert "Texto premium ficticio" not in page.locator("body").inner_text()
    assert not any(post["title"]=="Artículo PPV propio" for post in page.request.get(origin+"/api/feed").json()["items"])
    fixture=page.get_by_role("article").filter(has=page.get_by_role("heading",name="Contenido PPV de prueba"))
    fixture.get_by_role("button",name="Abrir si ya compraste").click()
    page.get_by_text("Este contenido aún no está disponible").wait_for()
    fixture.get_by_role("button",name="Comprar en sandbox").click()
    page.get_by_text("Compra de prueba registrada. No hubo cobro.").wait_for()
    page.get_by_text("Texto premium ficticio").wait_for()
    page.reload()
    fixture.get_by_role("button",name="Abrir si ya compraste").click()
    page.get_by_text("Texto premium ficticio").wait_for()
    print("PASS Chromium móvil: sandbox sin cobro, contenido protegido antes de compra y acceso persistente")
    browser.close()
