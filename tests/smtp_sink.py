"""Local-only SMTP receiver for browser E2E. Never used in the app runtime."""
from pathlib import Path
from socketserver import StreamRequestHandler, TCPServer
import sys

path = Path(sys.argv[1])
port = int(sys.argv[2])

class Receiver(StreamRequestHandler):
    def send(self, line):
        self.wfile.write(line + b"\r\n")

    def handle(self):
        self.send(b"220 localhost CreatorHub test receiver")
        while command := self.rfile.readline(8192):
            verb = command.split(maxsplit=1)[0].upper()
            if verb in (b"EHLO", b"HELO", b"MAIL", b"RCPT", b"RSET", b"NOOP"):
                self.send(b"250 OK")
            elif verb == b"DATA":
                self.send(b"354 End with <CRLF>.<CRLF>")
                contents = bytearray()
                while line := self.rfile.readline(8192):
                    if line == b".\r\n":
                        break
                    contents.extend(line[1:] if line.startswith(b"..") else line)
                    if len(contents) > 32768:
                        self.send(b"552 Fixture message too large")
                        return
                temp = path.with_suffix(".tmp")
                temp.write_bytes(contents)
                temp.replace(path)
                self.send(b"250 Stored locally")
            elif verb == b"QUIT":
                self.send(b"221 Bye")
                return
            else:
                self.send(b"502 Not supported in testing")

with TCPServer(("127.0.0.1", port), Receiver) as server:
    server.serve_forever()
