# DomPilot

[Otwórz pilot](https://claclyn.github.io/dom-pilot/) · [Jednorazowa konfiguracja na iPhonie](https://claclyn.github.io/dom-pilot/setup.html)

Przytrzymaj mikrofon, powiedz „Odpal mi proszę telewizor i kanał piątka”, puść. Potwierdź w Scriptable. Dostępne są też „Wyłącz telewizor”, „Głośniej”, „Ciszej”, „Wycisz”, „Włącz dźwięk” i „Która godzina?”. Ostatnie pytanie pozwala sprawdzić mowę bez telewizora.

Aplikacja dopasowuje polskie polecenia lokalnie. Rozpoznawanie głosu może korzystać z usług internetowych systemu. Gdy przeglądarka go nie obsługuje, pozostaje dyktowanie na klawiaturze. Nie ma połączenia z API ChatGPT. Na ekranie startowym jest tylko pilot.

Do komunikacji z Sony potrzebny jest Scriptable i zgodny model ze sterowaniem IP przez PSK. Połączenie lokalne HTTP wyłącznie w zaufanej sieci. Kanały od 1 do 999 wybiera tuner TV, bez sterowania dekoderem HDMI. Wybudzanie i kody pilota zależą od modelu. Po zmianie skryptu trzeba zaktualizować jego kopię w Scriptable.

Testy komend i symulacji telewizora uruchamia się przez `node tests/check.cjs`. Fizyczne urządzenia wymagają sprawdzenia.
