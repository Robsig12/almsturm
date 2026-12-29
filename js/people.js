// 50 Stufen vom Neandertaler bis heute. Jede Stufe beschreibt Zeit, Name und Aussehen.
// Felder: Zeit | Name | Haar | Bart | Hut | Oberteil | Hose | Stil | Gegenstand
export const STAGES = `vor 60.000 Jahren|Neandertaler|#6b3d22|1||#9a6a3c||fell|keule
vor 50.000 Jahren|Feuerhüter|#5a3018|1||#7d5230||fell|fackel
vor 45.000 Jahren|Speerjäger|#3f2616|1||#b07c46||fell|speer
vor 40.000 Jahren|Früher Homo sapiens|#2f1c12|0|band|#a3683a||fell|speer
vor 30.000 Jahren|Mammutjäger|#4a2c1a|1|fell|#8a5a34|#6e4526|fell|speer
vor 17.000 Jahren|Höhlenmaler|#2f1c12|0|band|#c98f56|#7d5230|fell|fackel
vor 12.000 Jahren|Rentierjäger|#6b3d22|1|fell|#a98860|#7a5c3c|fell|bogen
vor 9.000 Jahren|Seefischer|#8a5a2c|0||#b8a070|#7a6a48|kittel|speer
5500 v. Chr.|Erste Bauern|#4a2c1a|1||#d8c596|#8d7448|kittel|hacke
3300 v. Chr.|Ötzis Nachbarn|#3a2415|1|fell|#94734c|#6b4a2c|fell|axt
2200 v. Chr.|Bronzegießer|#5a3018|1|band|#b5653a|#6f5433|kittel|axt
1500 v. Chr.|Hügelgräberleute|#8a5a2c|0|band|#7d8a4a|#5b4a30|kittel|schwert
1200 v. Chr.|Urnenfelderkrieger|#3a2415|1|helm|#a8483a|#5b4a30|kittel|speer
800 v. Chr.|Salzbergleute|#5a3018|1|kappe|#8a7a68|#4d4238|kittel|hacke
500 v. Chr.|Kelten|#c9782c|1|helm|#3f7a5a|#a8483a|karo|schwert
200 v. Chr.|Vindeliker|#d59a3c|1||#4a6fa0|#b58a3c|karo|speer
15 v. Chr.|Römische Legionäre|#3a2415|0|roemer|#c0392b||panzer|speer
100 n. Chr.|Römische Händler|#2f1c12|0|lorbeer|#f1ead8|#f1ead8|robe|sack
300 n. Chr.|Limeswächter|#5a3018|0|roemer|#7a2f28|#8a6a48|panzer|speer
550 n. Chr.|Erste Bajuwaren|#d59a3c|1||#2f6fa8|#8a5a34|kittel|axt
800 n. Chr.|Karls Gefolge|#8a5a2c|1|kappe|#8e3b52|#3f4d6b|kittel|schwert
955 n. Chr.|Lechfeldreiter|#5a3018|1|helm|#8b98a3|#5b4a3a|panzer|speer
1158|Münchner Marktleute|#8a5a2c|0|kappe|#d98a2b|#4a6b3f|kittel|sack
1250|Ritter|#3a2415|0|ritter|#2f6fa8|#8b98a3|raute|schwert
1350|Bogenschützen|#8a5a2c|0|gugel|#4f7f45|#7a5230|kittel|bogen
1420|Geharnischte|#3a2415|0|ritter|#a9b6c0|#8b98a3|panzer|schwert
1500|Landsknechte|#c9782c|1|barett|#d9b02f|#b03a48|streifen|hellebarde
1525|Bauernhaufen|#5a3018|1|kappe|#9a7a52|#5f4a34|kittel|gabel
1632|Musketiere|#3a2415|1|schlapp|#3d5f8f|#a8483a|mantel|flinte
1680|Barockherren|#e8dfcf|0|dreispitz|#a03a5a|#e8dfcf|mantel|stock
1705|Oberländer|#5a3018|1|tirol|#f1ead8|#6b4a2c|leder|gabel
1750|Rokokoherren|#f4efe4|0|dreispitz|#7fb0c9|#f1ead8|mantel|stock
1810|Erste Wiesngäste|#8a5a2c|0|tirol|#f1ead8|#7a5230|leder|krug
1835|Eisenbahner|#3a2415|1|muetze|#2f3f5c|#3a3f48|mantel|hammer
1869|Schlossbauer|#5a3018|1|kappe|#b9a98a|#4a5260|leder|hammer
1886|Autopioniere|#3a2415|1|brille|#7a5a3a|#4a3a2c|mantel|koffer
1900|Sommerfrischler|#8a5a2c|0|stroh|#f4efe4|#e2d6bc|streifen|koffer
1905|Bergsteiger|#5a3018|1|tirol|#7d8a5a|#5b4a3a|leder|pickel
1912|Skipioniere|#d59a3c|0|bommel|#b03a48|#3f4d6b|shirt|ski
1925|Goldene Zwanziger|#2f1c12|0|zylinder|#2b2f3a|#2b2f3a|mantel|stock
1955|Wirtschaftswunder|#5a3018|0|schlapp|#8f9aa5|#5f6872|mantel|koffer
1962|Rock 'n' Roller|#1f1612|0|tolle|#22262e|#3d5f8f|shirt|gitarre
1969|Hippies|#8a5a2c|1|band|#e0862c|#7a4f9a|batik|gitarre
1972|Olympioniken|#5a3018|0|band|#4fb0dc|#f4f4f4|shirt|ball
1979|Discotänzer|#2f1c12|0|afro|#f0d04a|#e9e4d8|shirt|radio
1986|Punks|#e0398a|0|iro|#22262e|#b03a48|shirt|radio
1994|Raver|#f0d04a|0|brille|#c4e83a|#5a3f9a|shirt|radio
2006|Fußballfans|#5a3018|0|muetze|#fafafa|#22262e|shirt|ball
2016|Wanderer|#8a5a2c|1|muetze|#e0562c|#4a5260|ruck|stoecke
heute|Selfie-Touristen|#3a2415|0|brille|#2fb5a0|#3d5f8f|ruck|handy`.split('\n').map(z => { const [when, name, hair, beard, hat, top, legs, style, item] = z.split('|'); return { when, name, hair, beard: +beard, hat, top, legs, style, item }; });
