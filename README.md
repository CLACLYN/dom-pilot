# DomPilot

[Otwórz pilot](https://claclyn.github.io/dom-pilot/) · [Jednorazowa konfiguracja na iPhonie](https://claclyn.github.io/dom-pilot/setup.html)

Przytrzymaj „Mów”, powiedz normalnym językiem, czego chcesz, i puść. Jeśli iPhone na to nie pozwoli, pilot sam przejdzie na dyktowanie: dotknij „Mów”, powiedz i dotknij „Done”.

| Powiedz | Co się stanie |
|---|---|
| „Chciałbym obejrzeć piąty kanał” | Włączy telewizor w razie potrzeby i wybierze 5 |
| „Trochę za głośno”, „Głośniej o pięć”, „Głośność na 20” | Zmieni głośność |
| „Włącz YouTube”, „Włącz HDMI 2”, „Następny kanał”, „Pauza” | Naciśnie odpowiedni przycisk pilota Sony |
| „YT”, „ty”, „jutub”, „telka”, „nie słyszę” | Domyśli się, o co chodzi |
| „Filmiki”, „Dobranoc” | Zapyta „Włączyć YouTube?” albo „Wyłączyć telewizor?” z przyciskiem „Tak” |
| „Włącz TVP 1” | Zapyta o numer kanału |
| „Wydrukuj listę zakupów” | Zapyta, co wpisać, pokaże kartkę i przycisk „Drukuj” |
| „Która godzina?” | Odpowie bez telewizora |

## Jak to działa

- `commands.js` zamienia tekst na plan: urządzenie, akcja, wartość albo pytanie. Najpierw działają reguły, potem lokalny klasyfikator z `model.js`. To mały model uczony maszynowo (44 KB), który rozpoznaje 11 intencji. Nie jest modelem językowym i nie prowadzi dowolnej rozmowy. Działa w telefonie, bez kont i opłat.
- `tools/train.cjs` uczy model od nowa: `node tools/train.cjs`. Zdania w `tests/heldout.json` służą do kontroli i nie wolno ich dodawać do nauki.
- `DomPilot.js` działa w Scriptable i steruje Sony. Uruchomiony bez polecenia pokazuje pilota na pełnym ekranie (WebView), słucha (przytrzymanie przycisku, a awaryjnie dyktowanie iPhone’a) i wykonuje polecenia w tle. Strona rozmawia z nim przez `domBridge` w `app.js` i nie dostaje adresu ani klucza telewizora. Ikona dla dziadków to skrót iOS: „Dyktuj tekst”, „Uruchom skrypt” z podyktowanym tekstem jako parametrem i „Odczytaj tekst”. Skrypt działa wtedy w tle, bez otwierania Scriptable, i oddaje zdanie do przeczytania. Wydruk jest tylko na stronie. Plik składa `node tools/build.cjs` z `tools/skrypt.js` i plików rozumienia poleceń, więc nie edytuj go ręcznie. Po zmianie trzeba ponownie skopiować go na iPhone. W konfiguracji sam szuka telewizora Sony w typowych sieciach domowych (bez wysyłania klucza). Sprawdza stan telewizora i pokazuje wynik w pilocie.
- `link.js` tworzy losowy klucz w przeglądarce. Skrypt zapamiętuje go podczas konfiguracji i tylko takie polecenia wykonuje bez pytania. Link z innej strony zawsze wymaga potwierdzenia. Klucz widzą też inne strony pod adresem claclyn.github.io.

## Ograniczenia

- Rozpoznawanie mowy może korzystać z usług internetowych systemu. W trybie „aplikacji internetowej” na iPhonie bywa zawodne, dlatego wtedy słucha Scriptable. Zawsze można też nacisnąć „Napisz”.
- iOS wymaga dotknięcia „Drukuj” i potwierdzenia w oknie AirPrint. Aplikacja nie wie, czy kartka wyszła.
- Sony musi obsługiwać sterowanie IP z kluczem PSK. Połączenie to lokalny HTTP, tylko w zaufanej sieci. Kanały wybiera tuner TV, nie dekoder HDMI.
- Na iPhonie udało się połączyć skrypt z telewizorem. Jednego ekranu, poleceń głosowych i wydruku nie sprawdzono jeszcze na sprzęcie.

Testy: `node tests/check.cjs`
