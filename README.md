<div align="center">

<img src="build/icon.png" width="96" alt="NoteApp ikonu" />

# NoteApp

**Serbest çalışanlar için sade, hızlı ve tamamen çevrimdışı bir iş & hayat takip uygulaması.**

Yapılacaklar panosu, müşteriler, borçlar, günlük rutinler ve kendine notlar tek bir Windows uygulamasında.

![Platform](https://img.shields.io/badge/platform-Windows-0078D6?logo=windows&logoColor=white)
![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-animasyon-black?logo=framer&logoColor=white)
![Offline](https://img.shields.io/badge/internet-gerekmez-16a34a)

<img src="docs/screenshots/dashboard.png" alt="Genel bakış ekranı" width="100%" />

</div>

---

## Neden?

Web sitesi, uygulama ve yapay zekâ çözümleri satan biri olarak işlerim farklı yerlere dağılmıştı: müşteri notları bir yerde, yapılacaklar başka yerde, borçlar kafamda, fikirler telefonda. **NoteApp** hepsini tek, düzenli ve hızlı bir masaüstü uygulamasında topluyor.

- **Hesap yok, abonelik yok, internet gerekmez.** Veriler bilgisayarında ve kendi OneDrive'ında durur.
- **Sade ama düzenli.** Gereksiz menü veya ayar yok; her bölüm tek bir işi iyi yapar.
- **Akıcı.** Mikro animasyonlar uygulamayı canlı hissettirir ama dikkatini dağıtmaz.

## Özellikler

| Bölüm | Ne işe yarar |
|---|---|
| 🏠 **Genel bakış** | Günlük rutinin, şu an yapılan işler, kalan borç ve yaklaşan müşteri teslimleri tek ekranda. |
| 📋 **Yapılacaklar** | Trello mantığında sade pano: **Yapılacak → Yapılıyor → Bitti**. Kartları sürükle-bırak ile ilerlet; tarih, öncelik, kalabalık yok. |
| 💼 **Müşteriler** | Her müşteri için tarihli görüşme notları, **yalnızca o müşteriye ait** yapılacaklar, anlaşılan ücret / tahsil edilen tutar, teslim tarihi ve iletişim bilgileri. |
| 🤝 **Borçlar** | Kime ne kadar borcun olduğu alt alta. Ödediğinde **Verdim** diye işaretle; kalan toplam her an üstte. |
| 🔁 **Rutinler** | 14 günlük alışkanlık tablosu, seri (streak) sayacı ve tamamlama oranı. |
| 📓 **Kendime notlar** | Çizgili sayfalarıyla bir not defteri: sabitleme, arama, kelime sayacı. |
| ☁️ **Otomatik yedek** | Her değişiklik OneDrive (ya da seçtiğin herhangi bir klasör / USB) içine de yazılır. Bilgisayar bozulsa bile verin kaybolmaz. |
| ⚙️ **Ayarlar** | Açık / koyu tema, yedek klasörü seçimi, yedeği dışa aktarma ve geri yükleme. |

## Ekran görüntüleri

<table>
  <tr>
    <td><img src="docs/screenshots/board.png" alt="Yapılacaklar panosu" /><p align="center"><b>Yapılacaklar</b> — sürükle-bırak pano</p></td>
    <td><img src="docs/screenshots/clients.png" alt="Müşteriler" /><p align="center"><b>Müşteriler</b> — notlar, işler ve ödemeler</p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/debts.png" alt="Borçlar" /><p align="center"><b>Borçlar</b> — ödediğinde işaretle</p></td>
    <td><img src="docs/screenshots/notes.png" alt="Kendime notlar" /><p align="center"><b>Kendime notlar</b> — not defteri</p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/routines.png" alt="Rutinler" /><p align="center"><b>Rutinler</b> — günlük alışkanlık takibi</p></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/dashboard-dark.png" alt="Koyu tema" /><p align="center"><b>Koyu tema</b></p></td>
  </tr>
</table>

## Kurulum

### Hazır kurulum dosyasıyla

1. [Releases](https://github.com/EminBayindiRli/noteapp/releases/latest) sayfasından `NoteApp-Setup-x.x.x.exe` dosyasını indir.
2. Çalıştır, kurulum klasörünü seç. Masaüstüne ve Başlat menüsüne kısayol eklenir.
3. Yeni sürüm çıktığında aynı şekilde üzerine kurman yeterli; verilerin korunur.

> İmzasız bir uygulama olduğu için Windows SmartScreen uyarı verebilir: **Ek bilgi → Yine de çalıştır**.

### Kaynak koddan

Gereksinim: [Node.js](https://nodejs.org) 20+

```bash
git clone https://github.com/EminBayindiRli/noteapp.git
cd noteapp
npm install
npm run dev        # geliştirme modu (canlı yenileme)
```

| Komut | Açıklama |
|---|---|
| `npm run dev` | Vite + Electron'u geliştirme modunda başlatır |
| `npm start` | Derleyip uygulamayı üretim modunda açar |
| `npm run dist` | Windows kurulum dosyasını `release/` klasörüne üretir |
| `npm run screenshots` | README ekran görüntülerini demo verisiyle yeniden üretir |

## Klavye kısayolları

| Kısayol | İşlev |
|---|---|
| `Ctrl` + `1` … `6` | Bölümler arasında geçiş |
| `Ctrl` + `7` | Ayarlar |
| `Ctrl` + `N` | Yeni sayfa (Kendime notlar) |
| `Enter` | Panoya kart ekle |
| Çift tık | Kartı düzenle |
| `Ctrl` + `Enter` | Müşteri notunu kaydet |
| `Esc` | Açık pencereyi kapat |

## Verilerin nerede?

Her değişiklik anında otomatik kaydedilir:

```
%APPDATA%\NoteApp\noteapp-data.json        ← tüm verin
%APPDATA%\NoteApp\backups\                 ← günlük yerel yedekler (son 30 gün)

OneDrive\NoteApp Yedek\noteapp-data.json   ← her değişiklikte güncellenen bulut kopyası
OneDrive\NoteApp Yedek\gunluk\             ← günlük bulut yedekleri (son 30 gün)
```

### Bilgisayarım bozulursa?

Bilgisayarında OneDrive varsa NoteApp ilk açılışta yedeklemeyi **kendiliğinden** açar; uygulama yine internetsiz çalışır, buluta taşıma işini Windows'un OneDrive'ı yapar. İstersen **Ayarlar → Otomatik yedek** bölümünden Google Drive, Dropbox ya da bir USB bellek klasörü seçebilirsin. Kenar çubuğundaki yeşil nokta yedeğin çalıştığını gösterir.

Yeni bilgisayarda:

1. OneDrive'a aynı hesapla giriş yap ve eşitlemenin bitmesini bekle.
2. NoteApp'i kur ve aç. Bu bilgisayarda veri yoksa yedek klasöründen **otomatik geri yüklenir**.
3. Gelmediyse **Ayarlar → Yedekten geri yükle** ile `NoteApp Yedek\noteapp-data.json` (ya da `gunluk\` içinden istediğin günün dosyasını) seç.

### Güvenlik önlemleri

- Kayıt **atomik** yapılır (önce geçici dosyaya yazılır, sonra yer değiştirilir), böylece elektrik kesintisinde dosya bozulmaz.
- Pencere kapanırken bekleyen son değişiklik de anında diske yazılır.
- Aynı anda iki NoteApp penceresi açılamaz, böylece iki pencere birbirinin kaydını ezemez.
- **Ayarlar → Yedeği dışa aktar** ile tek bir JSON dosyası alıp başka bir bilgisayara taşıyabilirsin.
- Bu depo yalnızca **kodu** içerir; kişisel verilerin asla GitHub'a gönderilmez.

## Teknik yapı

```
noteapp/
├─ electron/
│  ├─ main.cjs         # pencere, dosyaya kayıt, yedekleme, IPC
│  └─ preload.cjs      # arayüze güvenli API (contextIsolation)
├─ src/
│  ├─ App.jsx          # kenar çubuğu, sayfa geçişleri, tema
│  ├─ store.jsx        # merkezi veri deposu (React Context + gecikmeli kayıt)
│  ├─ components/ui.jsx# Button, Modal, Checkbox, Ring, Segmented… ortak bileşenler
│  ├─ pages/           # Dashboard, Board, Clients, Debts, Routines, Notes, Settings
│  ├─ constants.js     # durumlar, kategoriler, hizmet türleri
│  └─ utils.js         # tarih, para birimi (₺), CSV yardımcıları
├─ scripts/screenshots.cjs
└─ build/              # uygulama ikonu
```

- **Electron 45** — masaüstü kabuğu, Windows'a özel başlık çubuğu (title bar overlay)
- **React 19 + Vite 8** — hızlı arayüz ve derleme
- **Tailwind CSS 4** — CSS değişkenleriyle açık/koyu tema tasarım sistemi
- **dnd-kit** — panoda erişilebilir sürükle-bırak (fare ve klavye)
- **Framer Motion** — sayfa geçişleri, paylaşımlı `layoutId` animasyonları, yay (spring) fizikli mikro etkileşimler
- **Lucide** ikonları ve **Inter** yazı tipi (uygulamaya gömülü, internet gerektirmez)
- Tasarım kararları **UI UX Pro Max** tasarım sistemi önerilerine göre alındı: monokrom zinc paleti + mavi vurgu, 150–300 ms etkileşim süreleri, görünür odak halkaları ve `prefers-reduced-motion` desteği.

## Yol haritası

- [ ] Müşteriler için dosya / bağlantı ekleme
- [ ] Pano kartlarına renk etiketi
- [ ] Notlarda madde işareti / onay kutusu
- [ ] Hatırlatıcı bildirimleri

---

<div align="center">
<sub>Kişisel kullanım için ❤️ ile yapıldı.</sub>
</div>
