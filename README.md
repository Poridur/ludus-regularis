<p align="center">
  <img src="icons/icon-192.png" width="96" alt="Ludus-regularis-Logo">
</p>

<h1 align="center"><i>Ludus regularis</i> – Wibolds Tugendspiel</h1>

<p align="center">
  Das Tugend-Würfelspiel Wibolds von Cambrai (10. Jahrhundert).<br>
  Ohne Werbung, offline spielbar, im Browser auf iPad, iPhone, Mac und überall sonst.<br>
  Auf Deutsch, Englisch und Latein: <a href="https://poridur.github.io/ludus-regularis/">poridur.github.io/ludus-regularis</a>
</p>

<p align="center"><i>Wibold of Cambrai's 10th-century virtue dice game as an offline web app, in German, English and Latin.
Play it at <a href="https://poridur.github.io/ludus-regularis/">poridur.github.io/ludus-regularis</a>; a research note on its probabilities
is in <a href="docs/paper.md">docs/paper.md</a>.</i></p>

<p align="center">
  <img src="docs/handy-summe.jpg" width="230" alt="Spiel auf dem Handy: Würfel, Tugendrad und gewonnene Tugend">
  <img src="docs/handy-lesen.jpg" width="230" alt="Selbst lesen: Vokale und Konsonant antippen">
  <img src="docs/handy-vorschau.jpg" width="230" alt="Nachwurf mit Vorschau auf dem Rad">
</p>
<p align="center">
  <img src="docs/ipad-gruppe.jpg" width="700" alt="Gruppenspiel auf dem iPad">
</p>

## Worum es geht

Wibold, Kleriker und später (wohl 971/972) Bischof von Cambrai, sah seine Mitbrüder würfeln, was ihnen das
Kirchenrecht verbot. Statt nur zu verbieten, erfand er ein Würfelspiel, bei dem man Tugenden gewinnt. Drei Würfel
ergeben 56 verschiedene Würfe, jeder gehört zu einer Tugend: von *Karitas* (I·I·I) bis *Humilitas* (VI·VI·VI).

## Spielarten

| | |
|---|---|
| **Summe** (Standard) | Wibolds kurze Art: Die Augensumme gewinnt *alle* freien Tugenden dieser Summe |
| **Vokale** | Wibolds volle Regel: Vokale auf den Würfeln und ein Konsonant der Pyramide müssen das Wort ergeben; wahlweise **selbst lesen** (Buchstaben antippen). Karitas bekommt den einzigen zweiten Wurf |
| **Augen** | Wibolds Tafel mit gewöhnlichen Würfeln: jeder der 56 Würfe eine Tugend |
| **Rad** | Colveners Rundbrett (1615) mit Zeiger |

**Ende:** feste Zahl Würfe (moderne Ergänzung), wer zuerst 10/15/29 hat (Colvener) oder alle 56 (Wibold).
**Wertung:** nach Wibold die **Anzahl**; Karitas entscheidet den Gleichstand, sonst sind die Spieler „Brüder in der Liebe“.
Wahlweise **Punkte & Bünde** (Deutung nach Cardoso 2023): Bund aus Summe s und 21−s, entweder jede passende
Kombination (wie in Cardosos Rechenbeispiel) oder die 28 Zeilenpaare ihrer Tabelle 2.
**Moderne Ergänzungen (abschaltbar):** Nachwurf eines Würfels mit Vorschau (erster Tipp zeigt grün auf dem Rad,
was er bringen kann, zweiter Tipp wirft), Kränze für biblische Tugendreihen, **Lese-Rätsel** (Lösung nach dem
Passen, Bedeutung erraten) und **Gesprächsfragen** (eine offene Frage je Tugend, am Ende für jeden am Tisch).
**3D-Würfel (abschaltbar):** Würfel und Pyramide werden über das Brett in die Mitte geworfen, die wie eine
Würfelschale wirkt: Sie prallen am Rand und an der Namenstafel ab und bleiben liegen, wo sie liegen. Eine kleine
eigene Physik (ohne Bibliothek) rechnet den Wurf vorab; danach wird umbeschriftet, sodass die gewürfelte Seite oben
liegt. Jeder Aufprall klingt. Die Pyramide liegt auf einer Seite, deren Konsonanten ein Schild daneben zeigt.
**Zügige Leerwürfe:** Würfe auf schon vergebene Tugenden laufen schnell durch – so wird „alle 56“ spielbar.

1–6 Menschen am selben Gerät (gedacht fürs iPad in der Gruppe) und bis zu 3 Computer-Gegner. Standard ist das Spiel allein, mit Bestenliste.

## Wissenschaftlicher Hintergrund

### Die Quelle

Das Spiel ist nur an einer Stelle überliefert: in den *Gesta episcoporum Cameracensium* (Taten der Bischöfe von
Cambrai), Buch I, Kapitel 89. Ein ungenannter Verfasser schrieb die erste Fassung 1024/25 für Bischof Gerhard I.,
überarbeitet wurde sie 1051–1055 (Van Mingroot 1975); die Zuschreibung an Balderich (Baudri) gilt heute als überholt. Wibold war Archidiakon und danach etwa ein Jahr Bischof von Cambrai. Die ältere Literatur nennt 965/966;
der Herausgeber Bethmann setzt das Bistum aus der Bischofsfolge und Ottos Italienzügen auf **971/972** an
(MGH SS 7, S. 438, Anm. 43). Wann das Spiel entstand, sagt keine der hier benutzten Quellen.

Der Text beschreibt eine Tafel der 56 Tugenden (jede ungeordnete Augenkombination dreier Würfel genau einmal), drei
Würfel, deren Seiten statt Augen ein bis sechs Vokale tragen, und eine vierseitige Pyramide mit 16 Konsonanten:

<p align="center">
  <img src="docs/wuerfel.svg" width="560" alt="Die drei Vokalwürfel und die Konsonanten-Pyramide nach Wibold">
</p>

Der Wurf ergibt die Tugend; gewonnen ist sie nur, wenn sich ihre Vokale aus den Würfeln „zusammensetzen“ lassen und
ein Konsonant der unten liegenden Pyramidenseite im Wort vorkommt. Einige Kernsätze (S. 436–437):

> *vocalesque illius apparentibus, si valemus, conponere vocalibus* –
> ihre Vokale aus den sichtbaren Vokalen zusammensetzen, **wenn wir es können**

> *ut karitas, quae gemina est, si oportuerit pro duabus computetur virtutibus. Quae etiam ob unius tantummodo
> litterae eclipsin, id est A, bina post primam examinetur proiectione, quod de ceteris omnimodis fieri inhibemus.* –
> Karitas, die zweifach ist, zählt nötigenfalls für zwei Tugenden; und weil ihr ein Buchstabe, das A, fehlt, wird sie
> durch einen zweiten Wurf geprüft, **was wir bei allen anderen durchaus verbieten**.

> *Potest idem et alio modo … fieri, quo quisque proiectis tribus tantummodo tesseris, non ad vim ilementorum sed ad
> summam simul collatam respiciens …* – die kurze Art: nur drei Würfel, man achtet **auf die Summe** und besitzt alle
> Tugenden dieser Zahl.

> *In quibus adquirendis si vincas, non elationem, si vincaris, non habebis confusionem.* –
> Gewinnst du, so sei nicht stolz; verlierst du, so schäme dich nicht.

Wer mehr Tugenden hat, ist „Meister“, die anderen sind „Schüler“ und sollen die fehlenden Tugenden „durch gute Sitten
erwerben“; bei Gleichstand heißen alle Brüder. Einen Einsatz oder Preis kennt Wibold nicht.

### Was ist belegt, was ist ergänzt?

| Regel | Herkunft |
|---|---|
| 56 Tugenden, Zuordnung zu den Würfen, Schreibungen (*Iustitia*, *Perseverancia*, *Contricio*, *Karitas*) | Wibold [W] |
| Vokalwürfel (Start A/E/I, Vokale im Kreis nach Augenzahl), Pyramide BCDF·GHKL·MNPR·STXZ, Basis wird gelesen | Wibold [W] |
| Ein passender Konsonant genügt; Karitas mit zweitem Wurf; sonst kein Nachwurf | Wibold [W] |
| Kurze Art nach der Augensumme; alle Tugenden werden verteilt; Sieg nach Anzahl; Meister/Schüler „bis zur sechsten Stunde“, bei Gleichstand Brüder | Wibold [W] |
| Karitas entscheidet den Gleichstand | Colveners Deutung von *gemina* [C] |
| Ziel 10, 15 oder 29 Tugenden; Rundbrett mit Zeiger | Colvener 1615, Anm. S. 460–471 [C] |
| Punkte nach Augensumme, Bünde zu 21 (Tabelle mit 28 Paaren), Karitas doppelt | Cardoso 2023 [K] |
| Karitas-Nachwurf mit allen drei Würfeln, ein A genügt (so auch Cardoso; Colvener erwägt in Anm. 41 zwei andere Lesarten); Bünde als *jedes* Paar mit Summe 21; Lesart von I und V; feste Wurfzahl; Kränze; Nachwurf mit Vorschau; Lese-Rätsel; Gesprächsfragen | eigene Ergänzung [G] |

Der Nachwurf widerspricht Wibold ausdrücklich (*quod de ceteris … inhibemus*) und ist deshalb abschaltbar.

### Offene Fragen und Befunde

**Bünde.** Wibold deutet die Tugenden über Zahlen und Paare, die zusammen 21 ergeben; eine feste Paarliste gibt er nicht.
Nach der Augensumme lassen sich **128** Tugendpaare zu 21 bilden. Cardosos Tabelle 2 stellt **28** Paare zeilenweise
nebeneinander; ihr eigenes Rechenbeispiel (*Fletus* mit *Fortitudo*) verbindet aber Tugenden aus verschiedenen Zeilen.
Beide Lesarten sind im Spiel wählbar.

**Wahrscheinlichkeiten.** Alle Werte sind exakt berechnet ([docs/wahrscheinlichkeiten.md](docs/wahrscheinlichkeiten.md),
`tools/probabilities.mjs`). Mit Vokalwürfeln bringt ein Wurf auf leerem Brett zu 48,6 % eine Tugend; Karitas
gelingt zu 1/216 · 3/4 · 208/216 = 0,334 %. Die Rechnung bestätigt **Pulskamp/Otero (2014)** in 54 von 56 Werten;
mit ihren zwei Entscheidungen (zweiter Karitas-Wurf mit nur einem Würfel, Schreibung *Perseverantia*) in allen 56.
**Cardosos Tabelle (2023)** weicht in 21 Werten ab: bei 18 der 20 Würfe aus drei verschiedenen Zahlen ist sie, auf die
veröffentlichte Genauigkeit gerundet, halb so groß. Gewichtet man diese Würfe mit 3/216 statt 6/216, ergeben sich 53 ihrer 56 Werte; dieses Gewicht ist
nachträglich angepasst und beschreibt nur das Muster, denn ihr Rechenweg ist nicht angegeben. Ausführlich: [Forschungsnotiz](docs/paper.md) (englisch, auch als [PDF](docs/Kuhn_2026_Wibold_Ludus_regularis_Probabilities.pdf)).

**Herkunft der Tugendliste.** Eine direkte Vorlage ist bisher nicht gefunden. Erkennbar ist ein biblischer Kern (alle zwölf
Früchte des Geistes nach Gal 5,22–23, die theologischen und Kardinaltugenden, fünf Gaben nach Jes 11), ergänzt um
monastisches Bußvokabular; Wibold selbst leitet die Liste wie Gregor der Große aus der Liebe als Wurzel ab.
Arbeitsstand: [docs/tugendquellen.md](docs/tugendquellen.md).

**Spielbarkeit.** Wibolds volle Regel ist zäh: Etwa jeder zweite Wurf bringt nichts, gegen Ende fast jeder. „Alle 56“
mit der Summenregel braucht im Mittel rund 338 Würfe, davon 95 % Leerwürfe. Darum gibt es feste Wurfzahlen, die
Ziele nach Colvener und den schnellen Durchlauf von Leerwürfen.

### Quellen und Literatur

- *Gesta episcoporum Cameracensium* I 89, hg. L. C. Bethmann, MGH SS 7 (Hannover 1846), S. 433–437; Datierung S. 438, Anm. 43
- Georg Colvener (Hg.), *Chronicon Cameracense et Atrebatense*, Douai 1615, I 88 (S. 142–153) mit Anmerkungen S. 460–471
- E. Van Mingroot, „Kritisch onderzoek omtrent de datering van de *Gesta episcoporum Cameracensium*“, *Revue belge de
  philologie et d'histoire* 53 (1975), S. 281–332, [doi:10.3406/rbph.1975.3039](https://doi.org/10.3406/rbph.1975.3039)
- Richard J. Pulskamp, Daniel E. Otero, „Wibold's Ludus Regularis, a 10th Century Board Game“, *MAA Convergence* (2014),
  [doi:10.4169/convergence20140601](https://doi.org/10.4169/convergence20140601)
- Carla Cardoso, „Ludus Regularis: The Clergy Game“, *Board Game Studies Journal* 17/1 (2023), S. 47–92,
  [doi:10.2478/bgs-2023-0002](https://doi.org/10.2478/bgs-2023-0002)

Lesart: I und V sind Vokale, außer am Wortanfang vor einem Vokal (*Iustitia*, *Vigilantia*); Pulskamp/Otero sagen das für *Iustitia*.
Die deutschen Erläuterungen der Tugenden und die Gesprächsfragen sind eigene Texte. Zitiervorschlag: [CITATION.cff](CITATION.cff).

## Entwicklung

Reines HTML, CSS und JavaScript – kein Build-Schritt, keine Laufzeit-Abhängigkeiten.

```sh
npm test          # Spielregeln testen
npm run serve     # lokal starten: http://localhost:8080
npm install       # einmalig, nur für Icons und Browser-Test
npm run icons     # App-Icons aus tools/icon.html erzeugen (braucht Google Chrome)
node tools/smoke.mjs /tmp/shots   # Browser-Test mit Bildschirmfotos
node tools/probabilities.mjs > docs/wahrscheinlichkeiten.md
node tools/rechnung.mjs           # unabhängige Nachrechnung aller Zahlen der Forschungsnotiz
node tools/dice-svg.mjs > docs/wuerfel.svg
node tools/docs-images.mjs        # Bilder für dieses README
```

Tugenden und Bünde stehen in `src/virtues.js`, die Regeln in `src/logic.js`, das Zeichnen in `src/render.js`,
der Spielablauf in `src/main.js`.

**Neue Version veröffentlichen:** neue Dateien in `version.json` unter `files` eintragen, `version` erhöhen, pushen;
in der App: Einstellungen → „Nach Updates suchen“. `sw.js` möglichst unverändert lassen.

## Lizenz

Copyright © 2026 J. G. Kuhn

**Programm:** freie Software unter der [GNU General Public License, Version 3](LICENSE) oder (nach deiner Wahl)
jeder späteren Version. Es wird ohne jede Gewährleistung bereitgestellt.

**Texte:** die Erläuterungen und Gesprächsfragen zu den Tugenden (`src/virtues.js`) und der Text „Regeln &
Geschichte“ (`index.html`) stehen zusätzlich unter [CC BY-SA 4.0](LICENSE-CC-BY-SA-4.0.txt) – zum Beispiel für
Arbeitsblätter im Unterricht. Bitte nennen: „Ludus regularis – Wibolds Tugendspiel, J. G. Kuhn, CC BY-SA 4.0“.

Die Tugenden, ihre Würfe und die Belegung der Würfel stammen aus dem 10. Jahrhundert und sind gemeinfrei.
