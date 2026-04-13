@echo off
echo PDFer Uygulamasi Baslatiliyor...
echo.
echo Gerekli sistem ayarlari kontrol ediliyor...
py -m pip install -r requirements.txt >nul 2>&1
echo.
echo Sunucu baslatiliyor! Tarayiciniz otomatik olarak acilacaktir.
py main.py
pause
