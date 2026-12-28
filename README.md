# PLATO · Palmetto

**[7 saniyelik filmi izle](Palmetto-Alley-Oop.mp4) · [PLATO dosyasını indir](https://github.com/atakoylan125-sketch/PLATO/raw/refs/heads/main/Plato.html) · [Clay insan standardı](docs/CLAY.md)**

![Mavi oyuncu pası yakaladıktan sonra tek elle smaç basarken sarı oyuncu bloğa çıkıyor](docs/Smac.png)

Mor oyun kurucu çapraz driplingle savunmayı geçer ve topu potaya doğru kaldırır. Mavi oyuncu soldan kat eder, topu havada yakalar ve sarı savunmacının üzerinden tek elle smaç basar.

## Provayı aç

[Plato.html](Plato.html) dosyasını indirip WebGL 2 destekleyen bir tarayıcıda aç. Kod, yazı tipleri ve sahne dosyanın içinde. GitHub dosya görünümü 3B uygulamayı çalıştırmaz.

**Boşluk** oynatır ve durdurur. **Kamera → Hücum anları → Smaç** ile setin 3,97. saniyesine git. Ardından kamera değiştir. Kurguda ağır çekim olduğu için film zaman kodu değişir, set saati aynı kalır.

| Tuş | Görüntü | Süre |
| --- | --- | --- |
| 1 | Kurgu · 7 plan, çemberde ¼ hız | 7 sn |
| 2 | Yandan takip | 5 sn |
| 3 | Tüm saha | 5 sn |
| 4 | Dip çizgi | 5 sn |
| 5 | Çember üstü | 5 sn |

**Blocking** sekmesinde A, B veya C oyuncusunu seçip rota noktalarını sürükle. Kamera için WASD ile yürü, Q ve E ile yükselip alçal, fareyi sürükleyerek bakışı yönlendir. **K** kamera konumunu kaydeder. **Dışa aktar** ile kendi çekimini al. Repodaki sessiz MP4, 1280 × 720 çözünürlükte 30 kare/sn hızında 210 karedir.

## Sahneyi geliştirme

| Dosya | Görevi |
| --- | --- |
| [clay-human.js](clay-human.js) | Tek renk, yüzsüz insan geometrisi, hareketten bağımsız |
| [players.js](players.js) | Eklem çözümü, adım, topa uzanma ve el teması |
| [attack.js](attack.js) | Oyuncu rotaları, topun uçuşu, sekmeler, set saati |
| [views.js](views.js) | Planlar, kesmeler ve kamera anahtarları |
| [blocking.js](blocking.js) | Ortak 3B sahne ve kuşbakışı rota editörü |
| [test.mjs](test.mjs) | Zaman, temas, çember açıklığı ve clay standardı kontrolleri |

Node.js ve npm kurulu bir ortamda çalıştır.

```sh
npm ci
npm test
npm run build
python3 preview.py
```

Önizleme [yerel PLATO adresinde](http://127.0.0.1:8794/basketbol/Plato.html) açılır. Sunucu sadece kendi bilgisayarından bağlantı kabul eder. Kaynak kodunu değiştirdikten sonra HTML'yi yeniden derle.

## Doğrulamanın kapsamı

Test, varsayılan hücumun beş saniyesini birer milisaniye arayla 5.001 noktada örnekler. El ile top merkezlerinin uzaklığı, çember, zemin ve seçili vücut bölgeleri için yaklaşık geometrik sınırları ölçer. Kamera geçişi ve oyun saati birbirinden bağımsızdır.

Bu sürümde hücum önceden kurgulanmıştır. Oyuncunun rotasını veya zamanlamasını değiştirince topun elde olduğu bölümler oyuncuyu izler. Smaç hedefi, plan zamanları ve kameralar kendiliğinden yeniden hesaplanmaz. Büyük rota değişikliklerinde teması ve kadrajı tekrar kontrol et. Bu örnek senaryodan otomatik koreografi üretmez.

Bu klasör Palmetto basketbol sürümünü içerir. Diner, World Memory ve kişisel proje kayıtları ayrıdır. [Bağımlılık lisansları](LICENSES.txt)
