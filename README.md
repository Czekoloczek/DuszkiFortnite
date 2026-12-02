# Duszki Czekoloczka

Album duszków (Sprites) z Fortnite: kolekcja z mini-sezonu Treasure Hunters, szanse na drop z plików gry, plan łowów na ostatnie dni sezonu, mapa wyspy z bossami i złote dropy z Treasure Hunt (szanse, nagrody tygodni, plan 5 grudnia). Sezony 3 i 4 są w albumie jako archiwum.

Strona: **https://fortnite.pierdolnik.xyz/**

Jest statyczna i działa z GitHub Pages bez budowania. Adres ustawia plik `CNAME`.

## Jak zaktualizować kolekcję

Stan, który widzi każdy odwiedzający, jest w pliku [`kolekcja.js`](kolekcja.js).

1. Na stronie kliknij kółko w rogu karty, żeby zmienić status duszka (brak, mam, opanowany). Zmiana zapisuje się od razu w tej przeglądarce.
2. Pod filtrami albumu pojawi się ramka z przyciskiem **Kopiuj plik kolekcji**. Kliknij go.
3. Otwórz `kolekcja.js` w edytorze GitHuba (przycisk **Otwórz kolekcja.js na GitHubie**), zaznacz wszystko, wklej i zatwierdź. Po około minucie, gdy GitHub opublikuje zmianę, odśwież stronę: ramka zniknie, a nowy stan zobaczy każdy.

Plik można też poprawić ręcznie. Ma trzy części: `levels` to duszki (`1` mam, `5` opanowany, brak wpisu nie mam), `gold` to złote nagrody Treasure Hunt, które masz, a `prog` to poziom posiadanego duszka od 2 do 4. Klucze złotych nagród: `t_w1_outfit`, `t_w1_extra`, `t_w1_ls`, `t_w1_car` (tak samo dla tygodni `w2` do `w5`) i `t_psa`. W pliku z przycisku przy każdym wpisie jest nazwa.

## Kolekcje znajomych

Każdy może w nagłówku strony przełączyć się na „Moja kolekcja” i zaznaczać swoje duszki, złote nagrody i poziomy. Taka kolekcja zapisuje się w przeglądarce. W sekcji „Drużyna” jest przycisk, który kopiuje link z całym stanem kolekcji (np. `https://fortnite.pierdolnik.xyz/#k=…&n=Kuba`). Kto otworzy link, zobaczy tę kolekcję do podglądu i może dodać ją do drużyny, a tabela pokaże, kto ma które warianty. Link to zdjęcie stanu, więc po zmianach trzeba wysłać nowy.

## Konta przez Discord

Opcjonalne logowanie przez Discord: kolekcja na każdym urządzeniu, linki pokazujące zawsze aktualny stan i zapis kolekcji strony prosto z konta. Jak włączyć: [KONTA.md](KONTA.md). Dopóki `konfiguracja.js` jest pusty, strona działa bez kont.

## Pliki

- `index.html`: cała strona (wygląd, dane o duszkach, logika).
- `kolekcja.js`: stan kolekcji.
- `konfiguracja.js`: ustawienia kont (puste = konta wyłączone).
- `pocketbase/`: serwer kont na VPS (PocketBase w Dockerze) i plik zakładający tabelę z regułami dostępu.
- `img/`: grafiki duszków (nazwa pliku to klucz z `levels`), `img/zloto/`: złote nagrody, `img/mapa.webp`: mapa wyspy.
- `CNAME`: domena strony dla GitHub Pages.

## Źródła

- Wagi pul i szanse: [Royal Arena](https://royal-arena.net/sprites), wersja gry 43.11.
- Grafiki, koszty, źródła i terminy: [Fortnite Wiki](https://fortnite.weirdgloop.org/w/Sprites).
- Złote dropy: [Treasure Hunt](https://fortnite.weirdgloop.org/w/Treasure_Hunt) (szanse według Epic Games), [Power Hours](https://fortnite.weirdgloop.org/w/Power_Hours), [Treasure Hunters Weeks](https://fortnite.weirdgloop.org/w/Treasure_Hunters_Weeks).
- Mapa: obraz wyspy i współrzędne z [fortnite-api.com](https://fortnite-api.com/), punkty z [interaktywnej mapy Fortnite Wiki](https://fortnite.weirdgloop.org/w/Crossbones_Isle/Maps).
- Stan kolekcji z 1 grudnia 2026: [fortnite.gg](https://fortnite.gg/sprites?id=270842).
- Kolory: paleta [Evergarden](https://github.com/everviolet/nvim), wariant Winter.

## Licencja

Kod strony jest na licencji AGPL-3.0 (plik [`LICENSE`](LICENSE)). Grafiki duszków należą do Epic Games i ta licencja ich nie obejmuje.

Strona fanowska, niezwiązana z Epic Games. Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.
