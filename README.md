# DomPilot

[Otwórz pilot](https://claclyn.github.io/dom-pilot/) · [Jednorazowa konfiguracja na iPhonie](https://claclyn.github.io/dom-pilot/setup.html)

Przytrzymaj mikrofon, powiedz normalnym językiem, czego chcesz, i puść.

| Powiedz | Co się stanie |
|---|---|
| „Chciałbym obejrzeć piąty kanał” | Włączy telewizor w razie potrzeby i wybierze 5 |
| „Trochę za głośno”, „Głośniej o pięć”, „Głośność na 20” | Zmieni głośność |
| „Włącz YouTube”, „Włącz HDMI 2”, „Następny kanał”, „Pauza” | Naciśnie odpowiedni przycisk pilota Sony |
| „Włącz TVP 1” | Zapyta o numer kanału |
| „Wydrukuj listę zakupów” | Zapyta, co wpisać, pokaże kartkę i przycisk „Drukuj” |
| „Która godzina?” | Odpowie bez telewizora |

## Jak to działa

- `commands.js` zamienia tekst na plan: urządzenie, akcja, wartość albo pytanie. Najpierw działają reguły, potem lokalny klasyfikator z `model.js`. To mały model uczony maszynowo (44 KB), który rozpoznaje 11 intencji. Nie jest modelem językowym i nie prowadzi dowolnej rozmowy. Działa w telefonie, bez kont i opłat.
- `tools/train.cjs` uczy model od nowa: `node tools/train.cjs`. Zdania w `tests/heldout.json` służą do kontroli i nie wolno ich dodawać do nauki.
- `DomPilot.js` działa w Scriptable i steruje Sony. Umie też sam słuchać przez dyktowanie iPhone’a. Plik składa `node tools/build.cjs` z `tools/skrypt.js` i plików rozumienia poleceń, więc nie edytuj go ręcznie. Po zmianie trzeba ponownie skopiować go na iPhone. W konfiguracji sam szuka telewizora Sony w typowych sieciach domowych (bez wysyłania klucza). Sprawdza stan telewizora i wraca do pilota z wynikiem.
- `link.js` tworzy losowy klucz w przeglądarce. Skrypt zapamiętuje go podczas konfiguracji i tylko takie polecenia wykonuje bez pytania. Link z innej strony zawsze wymaga potwierdzenia. Klucz widzą też inne strony pod adresem claclyn.github.io.

## Ograniczenia

- Rozpoznawanie mowy może korzystać z usług internetowych systemu. W trybie „aplikacji internetowej” na iPhonie bywa zawodne, dlatego wtedy słucha Scriptable. Zawsze można też nacisnąć „Napisz”.
- iOS wymaga dotknięcia „Drukuj” i potwierdzenia w oknie AirPrint. Aplikacja nie wie, czy kartka wyszła.
- Sony musi obsługiwać sterowanie IP z kluczem PSK. Połączenie to lokalny HTTP, tylko w zaufanej sieci. Kanały wybiera tuner TV, nie dekoder HDMI.
- iPhone, telewizor i drukarka nie były jeszcze sprawdzone fizycznie.

Testy: `node tests/check.cjs`
