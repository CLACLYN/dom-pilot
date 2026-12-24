# DomPilot

Polski pilot na iPhone’a z komendami po polsku i angielsku. Otwórz [DomPilot](https://claclyn.github.io/dom-pilot/) w Safari i wybierz Udostępnij → Do ekranu początkowego. Stuknij „Jak zacząć?”.

- Wypróbuj „Która godzina?” i „What time is it?”. Gdy rozpoznawanie głosu w przeglądarce jest niedostępne, użyj dyktowania na klawiaturze. Dostawca systemu lub przeglądarki może przetwarzać mowę online. Dopasowanie komend odbywa się lokalnie, bez API ChatGPT.
- Sony BRAVIA wymaga zgodnego modelu z JSON-RPC i PSK. Wejdź w Połączenie i zainstaluj skrypt DomPilot w Scriptable. Przy pierwszym połączeniu włącz telewizor pilotem. Sekret wprowadzaj wyłącznie w Scriptable. Skrypt zapisuje połączenie w Keychain, bez wysyłania ustawień na GitHub. Używa lokalnego HTTP, więc korzystaj tylko w zaufanej sieci. Nie przekierowuj portów. Zmiana adresu telewizora wymaga ponownego ustawienia. Włączanie ze stanu czuwania zależy od funkcji zdalnego startu. Po komendzie potwierdź wykonanie na telefonie.
- Drukuj notatkę otwiera okno systemowe. Wymaga drukarki AirPrint. Oświetlenie oczekuje na ustalenie typu sterownika.
- Strona działa na GitHub Pages. Komendy nie wymagają uruchomionego komputera. To pierwsza wersja, testowana z symulacją telewizora. Nie potwierdzono działania na fizycznym iPhonie ani telewizorze.

Testy lokalne: `node tests/check.cjs`. Przy aktualizacji plików zwiększ wersję pamięci podręcznej w sw.js.
