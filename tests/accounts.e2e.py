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
    assert page.goto(origin+"/ingresar").ok
    page.get_by_role("button",name="Crear cuenta").click()
    page.get_by_label("Correo electrónico").fill(address)
    page.get_by_role("button",name="Enviar enlace de verificación").click()
    page.get_by_text("Si el correo puede registrarse").wait_for()
    assert mail.is_file()
    message = BytesParser(policy=policy.default).parsebytes(mail.read_bytes())
    assert address in message["To"]
    verify = re.search(re.escape(origin) + r"/verificar#[A-Za-z0-9_-]{43}", message.get_content()).group(0)
    assert page.goto(verify).ok
    page.get_by_label("Elige una contraseña").fill(password)
    page.get_by_role("checkbox").check()
    page.get_by_role("button",name="Confirmar correo").click()
    page.get_by_text("Tu correo está confirmado.").wait_for()
    assert "#" not in page.url
    page.get_by_role("link",name="Inicia sesión").click()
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
    browser.close()
