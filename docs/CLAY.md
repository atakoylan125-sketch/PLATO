# PLATO Clay 1 · İnsan modeli

![Sahada mor oyun kurucu ve sarı savunmacı](Clay.png)

**Bir oyuncunun kimliği sabit rengiyle, ne yaptığı silueti ve hareketiyle okunur.** Yakın plana girince de ayrıntı düzeyi değişmez.

## Görsel kurallar

- Her oyuncuda tek mat malzeme kullan. Pürüzlülük 0,89, metalik değer 0. Renk haritası ve yüz dokusu yok.
- Baş tek parça ovaldir. Göz, burun, ağız, kulak, saç, yüz çizgisi veya bakış işareti ekleme. Başın eğimi ve omuzlar yönü verir.
- Kol ve bacağı eklem boyunca kesintisiz tut. El sade bir hacim, ayak tabanı yere basan yuvarlak bir formdur. Parmak, tırnak, ayakkabı, kumaş kıvrımı veya eklem işareti ekleme.
- Forma, yazı, numara, logo ve aksesuar kullanma. Hikâyedeki nesneleri ayrı 3B varlıklar olarak tut. Top, bardak ve diğer nesneler kendi kimliklerine sahiptir.
- Oyuncu rengi ve kimliği planlar arasında sabittir. Işık gölgeleri değiştirebilir. Renk geçişleri kostüm gibi görünmemeli.

| Palmetto kimliği | Renk | Bu sahnedeki görev |
| --- | --- | --- |
| A | Sarı `#ffbf36` | Savunma |
| B | Mavi `#489dff` | Pota koşusu ve smaç |
| C | Mor `#b386ff` | Dripling ve pas |

## Yeni sahneye ekleme

[clay-human.js](../clay-human.js) yalnızca Three.js kullanır. Ölçü metre, yukarı yön +Y, ileri yön −Z. Varsayılan boy yaklaşık 1,82 metredir. Sahne, oyuncunun kök konumunu, boyunu, rengini ve pozunu belirler.

```js
import { clayHuman, palette } from './clay-human.js'

const actor = clayHuman(scene, { color: palette[1], height: 1.82 })
actor.root.position.set(0, 0, -3)
actor.head.rotation.y = 0.3
```

Model ayakta başlar. Hareket sürücüsü gövde ve başı yönlendirir. Her iki taraf için yerel koordinatlardaki omuz, dirsek ve el konumlarını `side.arm` fonksiyonuna, kalça, diz ve ayak konumlarını `side.leg` fonksiyonuna verir. `actor.sides` içindeki eklem işaretlerini de aynı konumlara taşı. [Basketbol uygulaması](../players.js) bir örnektir.

## Kabul kontrolü

1. Önden, yandan ve yakın planda yüz belirginleşmemeli. Form tek renkte insan olarak okunmalı.
2. Aynı anı iki kamerada aç. Oyuncu rengi, elindeki nesne ve temas anı korunmalı.
3. Ayakların zemine temasını, dirsek ve dizlerin bükülmesini ve nesnelerin ele oturmasını hareket içinde incele.
4. `npm test` ile model kimliğini, farklı renkleri, tek materyali, dokusuz başı ve varsayılan basketbol temaslarını doğrula. Yeni aksiyonların temas kontrollerini ayrıca tanımla.

Model sürümü `plato.clay/1`. Bu sürüm Alley-oop sahnesinde kullanılıyor. Eski PLATO sahneleri kendi modellerini koruyor.
