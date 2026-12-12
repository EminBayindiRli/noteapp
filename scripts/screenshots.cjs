// README ekran görüntülerini demo verisiyle üretir.
// Kullanım: npm run build && npx electron scripts/screenshots.cjs
const { app, BrowserWindow } = require('electron')
const path = require('path')
const fs = require('fs')

const out = path.join(__dirname, '..', 'docs', 'screenshots')
const k = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const iso = (n) => new Date(Date.now() + n * 86400000).toISOString()
const log = (...days) => Object.fromEntries(days.map((d) => [k(d), true]))

const demo = (theme) => ({
  version: 1,
  settings: { theme, name: 'Emin' },
  clients: [
    { id: 'c1', name: 'Kahve Durağı', company: 'Ayşe Yılmaz', phone: '0532 000 00 00', email: 'info@kahveduragi.com', service: 'Web sitesi', status: 'devam', budget: 25000, deadline: k(3), createdAt: iso(-20),
      notes: [
        { id: 'n1', text: 'Menü sayfası istiyorlar; kahverengi ve krem tonlar. Instagram akışı ana sayfada görünsün.', date: iso(-2) },
        { id: 'n2', text: 'İlk görüşme yapıldı. Mobil öncelikli, hızlı açılan bir site istiyorlar.', date: iso(-12) },
      ] },
    { id: 'c2', name: 'Mavi Diş Kliniği', company: 'Dr. Can Demir', service: 'AI çözümü', status: 'teklif', budget: 40000, deadline: k(10), createdAt: iso(-6), notes: [] },
    { id: 'c3', name: 'Atölye Mobilya', company: 'Mert Kaya', service: 'E-ticaret', status: 'devam', budget: 60000, deadline: k(21), createdAt: iso(-30), notes: [] },
    { id: 'c4', name: 'Yoga Evi', service: 'Mobil uygulama', status: 'tamamlandi', budget: 35000, deadline: k(-15), createdAt: iso(-60), notes: [] },
  ],
  tasks: [
    // Müşteriye bağlı işler (yalnızca müşteri sayfasında görünür)
    { id: 'c-t1', title: 'Ana sayfa tasarımını gönder', done: false, clientId: 'c1' },
    { id: 'c-t2', title: 'Chatbot demo videosu hazırla', done: false, clientId: 'c2' },
    { id: 'c-t3', title: 'Ürün yükleme şablonunu hazırla', done: false, clientId: 'c3' },
    // Genel pano
    { id: 't1', title: 'Portfolyoyu güncelle', stage: 'todo', order: 0, done: false, clientId: '' },
    { id: 't2', title: 'Instagram için 3 gönderi hazırla', stage: 'todo', order: 1, done: false, clientId: '' },
    { id: 't3', title: 'Araba bakımı', stage: 'todo', order: 2, done: false, clientId: '' },
    { id: 't4', title: 'AI chatbot paketi fiyat listesi', stage: 'doing', order: 0, done: false, clientId: '' },
    { id: 't5', title: 'Ekim faturasını kes', stage: 'doing', order: 1, done: false, clientId: '' },
    { id: 't6', title: 'Domain yenile', stage: 'done', order: 0, done: true, clientId: '' },
    { id: 't7', title: 'Kira öde', stage: 'done', order: 1, done: true, clientId: '' },
  ],
  routines: [
    { id: 'r1', title: 'Sabah yürüyüşü', log: log(0, -1, -2, -3, -4, -6, -7, -8, -10, -11, -12) },
    { id: 'r2', title: '20 sayfa kitap', log: log(-1, -2, -4, -5, -8, -9, -13) },
    { id: 'r3', title: 'E-postaları kontrol et', log: log(0, -1, -2, -3, -4, -5, -6, -7, -8, -9) },
    { id: 'r4', title: '10 yeni müşteriye mesaj at', log: log(-1, -3, -6, -10) },
  ],
  debts: [
    { id: 'd1', to: 'Kredi kartı', amount: 4200, note: 'Ayın 15\'i son gün', paid: false, createdAt: iso(-3) },
    { id: 'd2', to: 'Ahmet', amount: 1500, note: 'Laptop tamiri', paid: false, createdAt: iso(-6) },
    { id: 'd3', to: 'Mert', amount: 800, note: '', paid: true, paidAt: iso(-1), createdAt: iso(-10) },
  ],
  // Müşteri tahsilatları
  transactions: [
    { id: 'x1', type: 'income', amount: 10000, category: 'Kapora', note: 'Kahve Durağı kapora', date: k(0), clientId: 'c1' },
    { id: 'x4', type: 'income', amount: 20000, category: 'Proje ödemesi', note: 'Atölye Mobilya 1. ödeme', date: k(-3), clientId: 'c3' },
  ],
  notes: [
    { id: 'no1', title: 'Hizmet paketleri', body: 'Başlangıç: tek sayfa site\nProfesyonel: çok sayfalı site + SEO\nAI paketi: site + WhatsApp chatbot', pinned: true, updatedAt: iso(0) },
    { id: 'no2', title: 'İçerik fikirleri', body: 'Önce/sonra site dönüşümleri paylaş', pinned: false, updatedAt: iso(-3) },
  ],
})

const shots = [
  { file: 'dashboard.png', page: 'dashboard', theme: 'light' },
  { file: 'board.png', page: 'board', theme: 'light' },
  { file: 'clients.png', page: 'clients', theme: 'light' },
  { file: 'debts.png', page: 'debts', theme: 'light' },
  { file: 'routines.png', page: 'routines', theme: 'light' },
  { file: 'notes.png', page: 'notes', theme: 'light' },
  { file: 'dashboard-dark.png', page: 'dashboard', theme: 'dark' },
]

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

app.whenReady().then(async () => {
  setTimeout(() => app.exit(1), 90000)
  fs.mkdirSync(out, { recursive: true })
  const win = new BrowserWindow({ width: 1360, height: 860, show: false, webPreferences: { partition: 'screens', backgroundThrottling: false } })
  const file = path.join(__dirname, '..', 'dist', 'index.html')
  for (const s of shots) {
    await win.loadURL('about:blank')
    await win.loadFile(file, { hash: s.page })
    await win.webContents.executeJavaScript(`localStorage.setItem('noteapp-data', ${JSON.stringify(JSON.stringify(demo(s.theme)))})`)
    win.reload()
    await wait(2500)
    const img = await win.webContents.capturePage()
    fs.writeFileSync(path.join(out, s.file), img.toPNG())
    console.log('kaydedildi', s.file)
  }
  await win.webContents.session.clearStorageData()
  app.quit()
})
