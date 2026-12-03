# Duszkownik

Album duszków (Sprites) z Fortnite z mini-sezonu Treasure Hunters: każdy zaznacza w nim swoją kolekcję, a do tego szanse na drop z plików gry, plan łowów na ostatnie dni sezonu, mapa wyspy ze wszystkimi warstwami z fortnite.gg, złote dropy z Treasure Hunt (szanse, nagrody tygodni, plan 5 grudnia) i statystyki skrzyń. Sezony 3 i 4 są w albumie jako archiwum.

Strona: **https://fortnite.pierdolnik.xyz/**

Jest statyczna i działa z GitHub Pages bez budowania. Adres ustawia plik `CNAME`.

## Twoja kolekcja

Strona nie pokazuje niczyjej kolekcji. Każdy odwiedzający zaznacza swoje duszki, złote nagrody i poziomy: kliknięcie kółka w rogu karty zmienia status duszka (brak, mam, opanowany). Każdy duszek ma numer z kolekcji w grze (#1–#59, w rodzinie kolejno bazowy, Fortune, Cursed i Gold). Album domyślnie idzie po tych numerach i da się w nim szukać po numerze. Kolekcja zapisuje się w przeglądarce, a po zalogowaniu przez Discord na koncie. Duszki można też pobrać z konta Fortnite (niżej).

## Statystyki skrzyń

Liczby z zakładki Treasure Hunt w zadaniach (zwykłe skrzynie, rzadkie i skrzynie duszków, do tego opcjonalnie liczba meczów) wpisuje się ręcznie w sekcji „Statystyki” albo pobiera z konta Fortnite. Gra liczy je tylko do ostatniego etapu misji: zwykłe skrzynie do 1000, rzadkie i skrzynie duszków do 100. Dalsze trzeba dopisywać ręcznie. Strona liczy z nich sumę, udział każdego rodzaju, średnią na mecz i to, ile złotych nagród statystycznie powinno wypaść. Liczby zapisują się razem z kolekcją (w przeglądarce albo na koncie) i są w linku do niej, więc drużyna widzi ranking skrzyń.

## Pobierz z Fortnite

Przycisk „Pobierz z Fortnite” odczytuje z konta Epic duszki, liczniki skrzyń z misji Treasure Hunt i liczbę meczów w mini-sezonie. Najpierw pokazuje, co się zmieni. Logowanie odbywa się na stronie Epic, a serwer kont nie zapisuje ani tokenów, ani haseł. To nieoficjalne: Epic nie ma publicznego API do duszków, więc serwer korzysta z wewnętrznych usług gry, tak jak inne trackery. Epic może to w każdej chwili zmienić albo zablokować. Przycisk jest widoczny tylko wtedy, gdy serwer kont ma to włączone ([KONTA.md](KONTA.md), krok 8).

## Kolekcje znajomych

W sekcji „Drużyna” jest przycisk, który kopiuje link z całym stanem kolekcji (np. `https://fortnite.pierdolnik.xyz/#k=…&n=Kuba`). Kto otworzy link, zobaczy tę kolekcję do podglądu i może dodać ją do drużyny, a tabela pokaże, kto ma które warianty. Link to zdjęcie stanu, więc po zmianach trzeba wysłać nowy. Kolekcja z konta Discord jest domyślnie udostępniona na żywo (link `#u=…`), a znajomych z kontem można też dodać do drużyny po nicku. Właściciel kolekcji może to wyłączyć. Czyją kolekcję widać, wybiera się na górze strony albo w pasku u góry ekranu, który jest widoczny cały czas, więc kolekcję znajomego da się włączyć w albumie, na mapie czy w planie łowów bez przewijania.

Pod tabelą jest plan wymian: kto komu oddaje którego duszka w kolejnych meczach, żeby każdy dostał jak najwięcej brakujących w jak najmniejszej liczbie meczów. Plan zakłada zasady z Fortnite Wiki: w meczu każdy wnosi jednego, założonego duszka. Dawca go upuszcza, odbiorca podnosi i ekstrahuje, a dawca może go potem odzyskać za Pył duszków. Najpierw idą najrzadsze, a gdy kilka osób ma tego samego duszka, oddaje ten, kto go opanował (odzyska go za pół ceny). Można wybrać, kto gra razem w meczu (najwyżej 4 osoby), i skopiować plan. Panel jest zawsze w sekcji „Drużyna”, a dopóki jest w niej tylko jedna kolekcja, podpowiada, jak dodać znajomego.

## Konta przez Discord

Opcjonalne logowanie przez Discord: kolekcja na każdym urządzeniu. Domyślnie jest udostępniona: link pokazuje zawsze jej aktualny stan, a znajomi mogą dodać ją do drużyny po nicku. Właściciel może ją ukryć w sekcji „Drużyna”. Jak włączyć: [KONTA.md](KONTA.md). Dopóki `konfiguracja.js` jest pusty, strona działa bez kont.

## Pliki

- `index.html`: cała strona (wygląd, dane o duszkach, logika).
- `kolekcja.js`: kolekcja strony; jest pusta, więc strona pokazuje tylko kolekcje odwiedzających.
- `konfiguracja.js`: ustawienia kont (puste = konta wyłączone).
- `pocketbase/`: serwer kont na VPS (PocketBase w Dockerze), pliki zakładające tabelę z regułami dostępu i opcjonalne pobieranie z konta Epic (`pb_hooks/`).
- `img/`: grafiki duszków (nazwa pliku to klucz z `levels`), `img/zloto/`: złote nagrody, `img/mapa.webp`: mapa wyspy.
- `CNAME`: domena strony dla GitHub Pages.

## Źródła

- Wagi pul i szanse: [Royal Arena](https://royal-arena.net/sprites), wersja gry 43.11.
- Grafiki, numery z kolekcji w grze, koszty, źródła i terminy: [Fortnite Wiki](https://fortnite.weirdgloop.org/w/Sprites).
- Złote dropy: [Treasure Hunt](https://fortnite.weirdgloop.org/w/Treasure_Hunt) (szanse według Epic Games), [Power Hours](https://fortnite.weirdgloop.org/w/Power_Hours), [Treasure Hunters Weeks](https://fortnite.weirdgloop.org/w/Treasure_Hunters_Weeks).
- Mapa: obraz wyspy i współrzędne lokacji z [fortnite-api.com](https://fortnite-api.com/), bossowie, skarbce, punkty ekstrakcji, postacie i wszystkie warstwy z kropkami z [mapy fortnite.gg](https://fortnite.gg/map) (wersja 43.11), punkty orientacyjne z [interaktywnej mapy Fortnite Wiki](https://fortnite.weirdgloop.org/w/Crossbones_Isle/Maps).
- Skarbce: mapy i opisy z poradników [iGeeksBlog](https://www.igeeksblog.com/fortnite-treasure-hunters-vault-locations/) i [DigitalTQ](https://www.digitaltq.com/fortnite-treasure-hunters-vault-locations) (5 listopada), zdjęcia skarbców w [Fortnite Wiki](https://fortnite.weirdgloop.org/w/Vault_Key/Treasure_Hunters).
- Licznik skrzyń: [Destructoid](https://www.destructoid.com/how-to-check-how-many-chests-youve-opened-in-fortnite-treasure-hunters/), progi misji z [fnchesttracker.com](https://fnchesttracker.com/help).
- Pobieranie z Fortnite: odczyt duszków z konta Epic jak w [FortniteSpriteTracker](https://github.com/RTantrumR/FortniteSpriteTracker), nazwy kodowe części duszków z sezonu 3 za [sprite-ledger](https://github.com/awislocki/sprite-ledger), liczniki skrzyń z misji Treasure Hunt jak w [fnchesttracker.com](https://fnchesttracker.com/).
- Kolory: paleta [Evergarden](https://github.com/everviolet/nvim), wariant Winter.

## Licencja

Kod strony jest na licencji AGPL-3.0 (plik [`LICENSE`](LICENSE)). Grafiki duszków należą do Epic Games i ta licencja ich nie obejmuje.

Strona fanowska, niezwiązana z Epic Games. Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.
