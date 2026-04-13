# PDFer - Akıllı PDF Okuyucu

Bu proje tarayıcı üzerinde çalışan, yerel dosyalarınıza güvenli şekilde erişim sağlayan gelişmiş bir PDF okuyucusudur.

---

## ▶️ Hızlı Başlangıç — Tek Tık ile Aç (Tavsiye Edilen)

> **Python veya herhangi bir kurulum gerekmez!**

1. Bu sayfanın **sağ tarafındaki "Releases" bölümüne** tıklayın *(veya [buraya tıklayın](../../releases/latest))*
2. En son sürümün altındaki **`PDF_Okuyucu - BURAYA TIKLA.exe`** dosyasını indirin
3. İndirilen EXE dosyasına **çift tıklayın**
4. Birkaç saniye bekleyin — tarayıcınız otomatik olarak açılacaktır ✅

> ⚠️ **Windows Defender uyarısı verirse:**  
> `PDF_Okuyucu.exe` → Sağ tıkla → **Özellikler** → **"Engellemeyi kaldır"** kutucuğunu işaretle → **Tamam**  
> Ardından tekrar çift tıklayın.

---

## 🚀 Diğer Yöntemler (Geliştiriciler İçin)

### Yöntem 2: Baslat.bat ile (Sadece Windows, Python Gerekli)
Klasörün içindeki `Baslat.bat` dosyasına çift tıklamanız yeterlidir.  
Eksik kütüphaneleri otomatik kurar, sunucuyu başlatır ve tarayıcıyı açar.

### Yöntem 3: Terminal ile
Bilgisayarınızda Python yüklü olmalıdır.

```bash
# Kütüphaneleri yükle
py -m pip install -r requirements.txt

# Uygulamayı başlat
py main.py
```

*(Sunucu başladığında tarayıcı otomatik açılır. Terminali kapattığınızda uygulama kapanır.)*

---

## 🛠️ Teknolojiler
- **Arayüz (Frontend):** HTML, CSS, JavaScript (PDF.js, LocalForage)
- **Sunucu (Backend):** Python (FastAPI, Uvicorn)
- **Paketleme:** PyInstaller
