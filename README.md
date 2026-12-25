# DomPilot

[Otwórz pilot](https://claclyn.github.io/dom-pilot/) · [Jednorazowa konfiguracja na iPhonie](https://claclyn.github.io/dom-pilot/setup.html)

Dotknij ikony DomPilot, powiedz normalnym językiem, czego chcesz, i gotowe. Strona służy do konfiguracji i druku.

| Powiedz | Co się stanie |
|---|---|
| „Chciałbym obejrzeć piąty kanał” | Włączy telewizor w razie potrzeby i wybierze 5 |
| „Trochę za głośno”, „Głośniej o pięć”, „Głośność na 20” | Zmieni głośność |
| „Włącz YouTube”, „Włącz HDMI 2”, „Następny kanał”, „Pauza” | Naciśnie odpowiedni przycisk pilota Sony |
| „YT”, „ty”, „jutub”, „telka”, „nie słyszę” | Domyśli się, o co chodzi |
| „Filmiki”, „Dobranoc” | Zapyta „Włączyć YouTube?” albo „Wyłączyć telewizor?” i poczeka na „tak” |
| „Włącz TVP 1” | Zapyta o numer kanału |
| „Wydrukuj listę zakupów” | Zapyta, co wpisać, pokaże kartkę i przycisk „Drukuj” |
| „Która godzina?” | Odpowie bez telewizora |

## Jak to działa

- `commands.js` zamienia tekst na plan: urządzenie, akcja, wartość albo pytanie. Najpierw działają reguły, potem lokalny klasyfikator z `model.js`. To mały model uczony maszynowo (44 KB), który rozpoznaje 11 intencji. Nie jest modelem językowym i nie prowadzi dowolnej rozmowy. Działa w telefonie, bez kont i opłat.
- `tools/train.cjs` uczy model od nowa: `node tools/train.cjs`. Zdania w `tests/heldout.json` służą do kontroli i nie wolno ich dodawać do nauki.
- `DomPilot.shortcut` to ikona na iPhonie. Dyktuje tekst, pyta telewizor o stan, wczytuje `skrot.html` i wysyła do telewizora zwrócone zapytania. Nie używa Scriptable. Składa go `tools/skrot.py`, a podpisuje `shortcuts sign -m anyone` na Macu. Adres i klucz telewizora wpisuje się przy dodawaniu, w repozytorium ich nie ma.
- `skrot.js` zamienia zdanie na zapytania do Sony. Tekst dostaje po znaku `#`, więc nie trafia on na serwer. Nowe słowa działają od razu, bez ponownego dodawania skrótu.
- `DomPilot.js` (Scriptable) to starszy sposób, już niepodlinkowany. Składa go `node tools/build.cjs` z `tools/skrypt.js`.

## Ograniczenia

- Rozpoznawanie mowy może korzystać z usług internetowych systemu. W trybie „aplikacji internetowej” na iPhonie bywa zawodne. Zawsze można też nacisnąć „Napisz”.
- iOS wymaga dotknięcia „Drukuj” i potwierdzenia w oknie AirPrint. Aplikacja nie wie, czy kartka wyszła.
- Sony musi obsługiwać sterowanie IP z kluczem PSK. Połączenie to lokalny HTTP, tylko w zaufanej sieci. Kanały wybiera tuner TV, nie dekoder HDMI.
- Skrót sprawdzono w Skrótach na Macu, z udawanym telewizorem. Na iPhonie, prawdziwym telewizorze i drukarce jeszcze nie.

Testy: `node tests/check.cjs`
