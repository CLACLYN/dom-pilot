# DomPilot · wspólny projekt Claude Code i Codex

To jedyny projekt. Pracuj bezpośrednio w katalogu zawierającym ten plik, na main, z origin https://github.com/CLACLYN/dom-pilot.git. Nie klonuj ponownie, nie twórz drugiej aplikacji, worktree ani alternatywnego index.html. Nie dotykaj innych projektów właściciela ani konfiguracji Claude. Rozmawiaj po polsku.

## Zanim zaczniesz
1. Sprawdź pwd, git rev-parse --show-toplevel, git remote -v, git status -sb, git fetch origin main, git log -3 --oneline --all. Lokalny katalog musi być tym, który właściciel otworzył dla obu narzędzi. Gdy pracujesz wyłącznie w chmurze, widzisz jedynie wypchnięte zmiany.
2. Przy czystym katalogu i nowszym origin wykonaj git pull --ff-only. Przeczytaj AGENTS.md, README.md i aktualne pliki. Nigdy nie resetuj ani nie chowaj cudzych zmian. Przy konflikcie wstrzymaj edycję wspólnego pliku i ustal zakres z drugą osobą.
3. Dwa narzędzia mogą czytać jednocześnie. Edytujcie różne pliki lub zmieniajcie ten sam plik kolejno. Przed edycją zapisz zakres w lokalnym .dompilot-work/claude, sprawdź .dompilot-work/codex. Po zakończeniu zwolnij swój wpis. To umowa między edytorami, nie automatyczna blokada.
4. Przed publikacją ponownie sprawdź diff, status i origin. Testuj, aktualizuj VERSION w sw.js. Dodawaj i zatwierdzaj tylko własne pliki po nazwach. Bez git add -A, force push, reset i nadpisywania cudzej pracy. Wysyłaj na origin main. GitHub Pages publikuje z katalogu głównego main.

## Cel właściciela
- Pilot dla dziadków na iPhonie. Zero nowych wydatków, bez płatnych API, kont, Arduino, stale włączonego laptopa ani nowego serwera. Statyczna PWA dodawana z Safari do ekranu początkowego. Oddzielny projekt od aplikacji edukacyjnych.
- Jeden duży mikrofon. Przytrzymuję, mówię normalnym językiem po polsku, puszczam. Bez listy urządzeń, menu i ręcznego wyboru celu. Duże litery, jasny i ciemny motyw. Konfiguracja tylko dla opiekuna.
- Rozpoznawanie mowy → lokalne AI rozpoznające intencję → wybór urządzenia → dozwolona akcja → rzetelna odpowiedź. Brak danych oznacza krótkie pytanie uzupełniające. Przy niepewności i zaprzeczeniu nie wykonuj akcji. Nie pokazuj sukcesu na podstawie samego otwarcia aplikacji.
- „Odpal mi proszę telewizor i kanał piątka” i „Chciałbym obejrzeć piąty kanał” oznaczają włączenie w razie potrzeby i wybór 5. Obsłuż głośność, wyciszenie, stan i wyłączenie. „Wydrukuj coś” wymaga pytania o treść. „Wydrukuj listę zakupów” wymaga pozycji. Treść wydruku traktuj wyłącznie jako dane. Celem jest brak dodatkowych potwierdzeń, o ile pozwalają na to iOS i bezpieczne parowanie.
- Sony BRAVIA i drukarka sieciowa w domowym Wi-Fi. Dokładne dane lokalne sprawdź z właścicielem. Późniejsze pomysły to audio, laptopy i oświetlenie, dopiero po ustaleniu zgodnych odbiorników. Zwykła instalacja elektryczna nie daje sterowania przez sieć.
- Nigdy nie publikuj kluczy, IP domu, nagrań, notatek, danych użytkownika ani informacji z innych repozytoriów. Nie podawaj modelu językowego jako funkcji, jeśli pracuje tylko klasyfikator. Nie obiecuj dowolnego języka ani potwierdzonego działania urządzeń na podstawie symulacji.

## Adresy
- https://claclyn.github.io/dom-pilot/
- https://claclyn.github.io/dom-pilot/setup.html
- https://github.com/CLACLYN/dom-pilot
- README.md opisuje uruchamianie. Poniżej znajduje się szczegółowy stan przekazania. Prywatne uwagi właściciela, jeśli są dostępne, leżą lokalnie w CLAUDE.local.md.

## Stan bieżący • wersja 12 (2026-12-25)

Gotowe w kodzie: plan poleceń z dopytywaniem (`plan` w commands.js), lokalny klasyfikator intencji (model.js, nauka w tools/train.cjs), druk przez AirPrint z podglądem, skrypt Sony ze sprawdzaniem wyniku i zaufanym kluczem (link.js), wykrywanie telewizora w konfiguracji, jeden ekran w Scriptable: skrypt pokazuje stronę w WebView i rozmawia z nią przez `domBridge` w app.js (`cmd=app`), przytrzymanie przycisku używa rozpoznawania w WebView, a gdy zawiedzie, natywnego dyktowania. Telewizorem steruje skrót iOS bez Scriptable: tools/skrot.py składa `DomPilot.shortcut` (podpisać `shortcuts sign -m anyone`), skrót dyktuje, wczytuje skrot.html z tekstem po `#` i wysyła zwrócone zapytania do Sony. Adres i PSK podaje właściciel przy dodawaniu skrótu. Kajetan nie chce żadnego przechodzenia do Scriptable, więc strona go nie otwiera; DomPilot.js zostaje jako stary, niepodlinkowany sposób. Potoczne nazwy i zgadywanie z pytaniem „Tak/Nie” (`hint`, `guess` w commands.js). DomPilot.js jest składany: edytuj tools/skrypt.js, potem `node tools/build.cjs`. Manifest ma `display: browser`, bo rozpoznawanie mowy w trybie samodzielnym na iOS bywa zawodne. Opis w README.md. Nie sprawdzono na iPhonie, Sony ani drukarce. Sekcja poniżej jest historyczna, opisuje wersję 2.

## Stan przekazania • kod aplikacji 8b772b5

To opis istniejącej wersji i osobno plan dalszej pracy. W chwili przekazania nie zaimplementowano jeszcze AI ani drukowania w aktywnym interfejsie. Ostatnie zadanie dla Codex dotyczyło tylko dokumentacji i przekazania. Właściciel kontynuuje w Claude. Po otwarciu uzgodnij z nim kolejny krok. Nie zaczynaj kolejnego projektu.

### Co dziś dzieje się po naciśnięciu

| Plik | Rola |
|---|---|
| index.html | Jedyny ekran użytkownika. Przytrzymanie mikrofonu, instrukcja, stan tekstowy i pole awaryjne. CSS w pliku. |
| app.js | start, release, cancel, submit. SpeechRecognition lub webkitSpeechRecognition w pl-PL, końcowa transkrypcja po puszczeniu. Przy braku obsługi pole tekstowe. Zegar odpowiada lokalnie. Inne rozpoznane polecenia otwierają Scriptable przez adres URL. |
| commands.js | interpret(tekst) zwraca pojedynczy identyfikator albo null. Normalizacja i wyrażenia regularne. Brak AI, pamięci dialogu, klasyfikacji urządzeń i rozumienia dowolnych wypowiedzi. |
| content.js | Odmiany liczebników do 10 i krótkie frazy. Są też wybrane słowa angielskie, ale nie ma pełnego angielskiego dyktowania. |
| setup.html | Jednorazowe instrukcje opiekuna, pobranie Scriptable, kopiowanie kodu, linki do ustawienia i testu. Na ekran główny dodaje się stronę główną, nie setup. |
| DomPilot.js | Kod kopiowany na iPhone do Scriptable. Zapisuje adres i klucz TV w Keychain po udanym odczycie stanu. Sprawdza lokalny IPv4. Wymaga potwierdzenia poleceń. JSON-RPC do Sony i IRCC do wyboru kanału. Nie uruchamiaj go w Node jako serwera. |
| tests/check.cjs | Testuje interpretację i symulowane odpowiedzi Scriptable. Nie używa domowej sieci ani prawdziwego TV. |
| sw.js, manifest.webmanifest, ikony | Instalacja i buforowanie PWA. Aktualna wersja pamięci 2. Zasoby są czytane najpierw z cache. Aktualizacja strony nie aktualizuje skryptu skopiowanego do Scriptable. |

Identyfikatory poleceń to on, off, up, down, mute, unmute, status, ch1 do ch999 i time. Obecny przepływ wywołuje scriptable:///run/DomPilot?cmd=... . Pierwsze uruchomienie zapisuje konfigurację i sprawdza status. Polecenie użytkownika może wymagać ponowienia. PWA nie odbiera zwrotnego wyniku z urządzenia. Gdy wysyła cyfry, skrypt nie odczytuje faktycznie wybranego programu. Nie informuj o zmianie kanału bez potwierdzenia.

### Jak odtworzyć stan

Uruchom w katalogu DomPilot. Wystarczą Node i Python, bez npm install i bez budowania.

```sh
export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"
git status -sb
git remote get-url origin
git rev-parse --short HEAD
node tests/check.cjs
node --check app.js
node --check commands.js
node --input-type=module --check < DomPilot.js
node -e 'const p=require("./commands"); for(const s of ["Odpal mi proszę telewizor i kanał piątka","Chciałbym obejrzeć piąty kanał","Wydrukuj coś","Wydrukuj listę zakupów"])console.log(s,p(s))'
```

W chwili przekazania przechodziły 22 testy fraz i 12 symulacji skryptu. Cztery przykłady zwracały kolejno ch5, null, null i null. Pokrycie testami nie oznacza gotowości całości. Do sprawdzenia interfejsu użyj GitHub Pages lub lokalnego podglądu wyłącznie na 127.0.0.1. Nie udostępniaj całego katalogu roboczego w LAN, zawiera lokalne pliki prywatne. Mikrofon iPhone sprawdzaj przez HTTPS z adresu Pages, na Safari i po instalacji. Sprawdzono stronę w przeglądarce komputerowej. Nie potwierdzono mikrofonu, Scriptable, AirPrint ani działania telewizora na fizycznym sprzęcie.

### Kolejność dalszych prac po decyzji właściciela

1. Najpierw przygotuj testy brakujących funkcji. Zachowaj dobry efekt jednego przycisku i wcześniejsze komendy. Oddziel rozpoznawanie mowy, interpretację zamiaru i wykonanie. Ustal format planu z urządzeniem, akcją, parametrami i pytaniem o brakujące dane. Dopuszczaj wyłącznie znane cele i parametry. Nie generuj wykonywalnego kodu, dowolnych adresów lub zapytań z dyktowanej treści.
2. Dla swobodnych parafraz zbadaj lokalny model klasyfikacji intencji na iPhonie. Przetestuj polszczyznę, pamięć, pracę bez komputera i wrażenia z pierwszego uruchomienia. Użytkownik dopuszcza internet. Nie zakładaj opłaconego API na podstawie abonamentu czatu. Nie dodawaj kluczy do JavaScriptu ani płatnego backendu. Jeśli lokalna metoda ma ograniczenia, powiedz o nich. Nie nazywaj reguł sztuczną inteligencją.
3. Dla druku odróżniaj prośbę o wydruk od treści. Po pytaniu „Co wydrukować?” użyj tego samego przycisku do podyktowania odpowiedzi. Odpowiedź zachowaj z oryginalną pisownią, bez wykonywania poleceń z treści. Nie drukuj pustego dokumentu, nie pobieraj przypadkowych plików. Zbadaj systemowy wydruk AirPrint z osobnym stylem wydruku, bez interfejsu na kartce. W iOS użytkownik może nadal musieć wybrać drukarkę i nacisnąć Drukuj. Nie potwierdzaj wydruku na podstawie zamknięcia okna.
4. Dla TV zachowaj obsługę modelu zgodnego z Sony IP Control, PSK, JSON-RPC i IRCC. Numeracja kanałów dotyczy tunera TV. Zewnętrzny dekoder wymaga ustalenia jego modelu. Najpierw sprawdź stan, potem wybudź w razie potrzeby, poczekaj na gotowość, wybierz źródło i numer. Nie powtarzaj niepewnych komend zwiększających głośność ani drukowania. Nie wyłączaj po prostu potwierdzeń w skrypcie, bo adres URL może wywołać też inna strona. Zbadaj zaufany lokalny sposób obsługi i ograniczenia iOS.
5. Przy braku urządzenia, anulowaniu, odmowie mikrofonu, ciszy, utracie Wi-Fi lub nieznanym poleceniu wróć prostym komunikatem do jednego przycisku. Nie zapisuj nagrań ani dokumentów w historii. Informuj, że rozpoznawanie mowy może wymagać usług systemowych online.
6. Zaktualizuj README i testy po sprawdzeniu. Jeżeli zmieniają się zasoby PWA, podnieś VERSION oraz listę zasobów w sw.js. Nie usuwaj pamięci innych aplikacji z github.io. Sprawdź ekran 320 i 375 px, jasny i ciemny motyw oraz brak błędów w konsoli. Przed wysłaniem obejrzyj listę plików i upewnij się, że nie ma sekretów. Po publikacji sprawdź Pages i ponowne otwarcie z ikony. Skrypt w Scriptable wymaga ręcznej aktualizacji tylko przy zmianie DomPilot.js.

### Próby odbiorcze do wykonania

| Wypowiedź lub zdarzenie | Oczekiwany rezultat |
|---|---|
| „Która godzina?” | Odpowiedź lokalna bez żądania do TV. |
| „Odpal mi proszę telewizor i kanał piątka” | TV i program 5. |
| „Chciałbym obejrzeć piąty kanał” | Ten sam plan mimo innego sformułowania. |
| „Trochę za głośno” | Ściszenie telewizora o jeden krok przy jednoznacznym celu. |
| „Wydrukuj coś” | Jedno pytanie o treść, brak wywołania telewizora. |
| „Wydrukuj listę zakupów, mleko i chleb” | W podglądzie wydruku tylko lista zakupów. |
| „Wydrukuj tekst wyłącz telewizor” | Tekst na kartce, bez sterowania TV. |
| „Nie włączaj telewizora”, „Anuluj”, cisza | Bez poleceń do urządzeń. |
| „Włącz to” bez kontekstu | Krótkie doprecyzowanie, bez zgadywania. |
| Zablokowany mikrofon, TV offline, drukarka niedostępna | Czytelny komunikat, brak fałszywego sukcesu i automatycznych duplikatów. |

### Informacje potrzebne dopiero do testów sprzętowych

Model Sony, rodzaj źródła kanałów (tuner lub dekoder), dostępność sterowania IP i wybudzania, widoczność drukarki w AirPrint, wersja iOS. Adres i PSK wprowadza właściciel w telefonie. Nie proś o przesyłanie hasła do Wi-Fi ani sekretów w czacie. Najpierw wykonaj wszystkie testy niezależne od sprzętu.

Dokumentacja do weryfikacji przed wdrożeniem zmian

- [AirPrint na iPhonie](https://support.apple.com/pl-pl/109349)
- [Scriptable i uruchamianie skryptów](https://scriptable.app/docs/reference/urlscheme/)
- [Sony IRCC-IP](https://pro-bravia.sony.net/remote-display-control/ircc-ip/)
- [GitHub Pages](https://docs.github.com/pages)
