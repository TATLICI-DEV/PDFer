import sys
import os
import socket
import threading
import time
import webbrowser
import multiprocessing

# PyInstaller ile çalışırken log_config None olmalı - aksi halde hata verir
import logging
logging.basicConfig(level=logging.WARNING)

import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI(title="PDF Reader")

# EXE olarak çalışıyorsa dosyalar geçici klasördedir
if getattr(sys, 'frozen', False):
    current_dir = sys._MEIPASS
else:
    current_dir = os.path.dirname(os.path.abspath(__file__))

@app.get("/")
async def read_index():
    return FileResponse(os.path.join(current_dir, "index.html"))

app.mount("/", StaticFiles(directory=current_dir), name="static")

def find_free_port(start=8000):
    for port in range(start, start + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    return None

def open_browser(port):
    time.sleep(2.5)
    webbrowser.open(f"http://127.0.0.1:{port}")

if __name__ == "__main__":
    multiprocessing.freeze_support()

    port = find_free_port(8000)
    if port is None:
        import tkinter as tk
        from tkinter import messagebox
        root = tk.Tk()
        root.withdraw()
        messagebox.showerror("Hata", "Port bulunamadı! Lütfen tekrar deneyin.")
        sys.exit(1)

    threading.Thread(target=open_browser, args=(port,), daemon=True).start()

    # log_config=None --> uvicorn'un dahili logging yapılandırmasını devre dışı bırakır
    # Bu, PyInstaller ile çalışırken zorunludur
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=port,
        log_config=None,
        log_level="warning",
    )
