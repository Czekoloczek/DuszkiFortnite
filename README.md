# Duszkownik

Album duszków (Sprites) z Fortnite, teraz z Rozdziału 8, sezonu 1: Infinite (od 5 grudnia 2026 do 3 marca 2027). Każdy zaznacza w nim swoją kolekcję: nowe duszki #70–#79 z wariantami Bezkresnymi i duszki z sezonu 3, które wracają do meczów (z datą powrotu). Mini-sezon Treasure Hunters oraz sezony 3 i 4 są w albumie jako archiwum. Z mini-sezonu zostały szanse na drop z plików gry, mapa wyspy ze wszystkimi warstwami z fortnite.gg, złote dropy z Treasure Hunt i statystyki skrzyń.

Strona: **https://fortnite.pierdolnik.xyz/**

Ma pięć zakładek: Kolekcja (album i opanowanie), Łowy (plan łowów, mapa, złote dropy), Drużyna, Statystyki i Info (skąd duszki, źródła). Na telefonie pasek zakładek jest na dole ekranu. Każda zakładka i jej część ma własny adres (np. `#mapa`, `#druzyna`), więc można wysłać link prosto do niej, a przycisk Wstecz wraca do poprzedniej zakładki w tym samym miejscu. Po końcu mini-sezonu zakładka „Łowy” nazywa się „Złoto” i zostają w niej złote dropy.

Jest statyczna i działa z GitHub Pages bez budowania. Adres ustawia plik `CNAME`.

## Język nazw

Przełącznik PL/EN w pasku u góry zmienia nazwy duszków i wariantów. PL pokazuje nazwy z polskiej wersji gry (Półskórek, Papluga, Syren, warianty Fortuny, przeklęty i złoty), wzięte z polskich tekstów gry, które Epic Games udostępnia publicznie. EN pokazuje nazwy angielskie. Duszki z archiwum mają po polsku pełne nazwy z gry („Duszek Przygody”, „Batduszek”). Warianty z archiwum, których polskich nazw gra nie podaje (np. Galaxy, Quack), zostają po angielsku. Szukanie w albumie działa po obu nazwach, z polskimi znakami i bez. Wybór zostaje w przeglądarce, a domyślnie strona bierze język przeglądarki. Klucze w zapisanych kolekcjach i linkach się nie zmieniają, więc stare linki działają w obu językach.

## Twoja kolekcja

Strona nie pokazuje niczyjej kolekcji. Każdy odwiedzający zaznacza swoje duszki, złote nagrody i poziomy: kliknięcie kółka w rogu karty zmienia status duszka (brak, mam, opanowany). W karcie duszka z mini-sezonu ustawia się jego poziom, a przy opanowanym poziom egzemplarza, który ma się teraz: opanowanie zostaje na stałe, ale po śmierci albo wyjściu z meczu gra cofa założonego duszka do 1. poziomu (Fortnite Wiki). Bez ustawienia strona przyjmuje 5. poziom. Każdy duszek ma numer z kolekcji w grze: #1–#59 w mini-sezonie (w rodzinie kolejno bazowy, Fortune, Cursed i Gold) i #70–#79 w Rozdziale 8, gdzie jeden numer ma cała rodzina (bazowy, Bezkresny, a Nox też Out of Time). Album domyślnie idzie po tych numerach i da się w nim szukać po numerze. Kolekcja zapisuje się w przeglądarce, a po zalogowaniu przez Discord na koncie. Duszki można też pobrać z konta Fortnite (niżej).

## Opanowanie

W zakładce „Kolekcja” jest też część „Opanowanie”. Pokazuje, ile PD brakuje do 5. poziomu każdemu posiadanemu duszkowi, którego da się teraz zdobyć (Rozdział 8 i duszki, które wróciły z sezonu 3), i ile to mniej więcej meczów przy ustawionym stylu gry. Tor nagród za opanowanie jest w Rozdziale 8 nowy, a jego progów wiki jeszcze nie podaje, więc strona pokazuje tylko, ile duszków jest opanowanych. Nagrody z mini-sezonu Treasure Hunters (22 progi, od 1 do 40 opanowanych duszków) zostały w podsumowaniu mini-sezonu w zakładce „Statystyki”, razem z kartą mini-sezonu do udostępnienia.

## Statystyki skrzyń

Liczby z zakładki Treasure Hunt w zadaniach (zwykłe skrzynie, rzadkie i skrzynie duszków, do tego opcjonalnie liczba meczów) wpisuje się ręcznie w zakładce „Statystyki” albo pobiera z konta Fortnite. Gra liczy je tylko do ostatniego etapu misji: zwykłe skrzynie do 1000, rzadkie i skrzynie duszków do 100. Dalsze trzeba dopisywać ręcznie. Strona liczy z nich sumę, udział każdego rodzaju, średnią na mecz i to, ile złotych nagród statystycznie powinno wypaść. Liczby zapisują się razem z kolekcją (w przeglądarce albo na koncie) i są w linku do niej, więc drużyna widzi ranking skrzyń.

## Pobierz z Fortnite

Przycisk „Pobierz z Fortnite” odczytuje z konta Epic duszki, liczniki skrzyń z misji Treasure Hunt i liczbę meczów w mini-sezonie (do jego końca, 5 grudnia). Duszki z Rozdziału 8 Epic zapisuje w nowym miejscu, którego strona jeszcze nie zna z nazwy: serwer odczytuje więc też nieznane moduły kolekcji, a strona rozpoznaje w nich nowe duszki po nazwach kodowych. Najpierw pokazuje, co się zmieni. Przy opanowanych duszkach odczytuje też poziom egzemplarza z jego PD (od 4250 PD to 5. poziom) i pokazuje zmiany tego poziomu osobno. Logowanie odbywa się na stronie Epic, a serwer kont nie zapisuje ani tokenów, ani haseł. Epic za każdym razem prosi tam o zalogowanie, czasem też o kod z e-maila. Logowania zapamiętanego w przeglądarce strona nie używa, bo wtedy strona Epic po potwierdzeniu wraca do kodu i prosi o potwierdzenie bez końca. „Weź nowy kod” zaczyna od początku, gdy Epic napisze, że kod wygasł. Gdy odpowiedź serwera nie dotrze do strony (np. telefon uśpi kartę), strona pyta jeszcze raz i dostaje ten sam wynik, zamiast zaczynać od nowa. To nieoficjalne: Epic nie ma publicznego API do duszków, więc serwer korzysta z wewnętrznych usług gry, tak jak inne trackery. Epic może to w każdej chwili zmienić albo zablokować. Przycisk jest widoczny tylko wtedy, gdy serwer kont ma to włączone ([KONTA.md](KONTA.md), krok 8).

## Kolekcje znajomych

W zakładce „Drużyna” jest przycisk, który kopiuje link z całym stanem kolekcji (np. `https://fortnite.pierdolnik.xyz/#k=…&n=Kuba`). Kto otworzy link, zobaczy tę kolekcję do podglądu i może dodać ją do drużyny, a tabela pokaże, kto ma które warianty. Link to zdjęcie stanu, więc po zmianach trzeba wysłać nowy. Kolekcja z konta Discord jest domyślnie udostępniona na żywo (link `#u=…`), a znajomych z kontem można też dodać do drużyny po nicku. Kolekcje znajomych z kontem strona odświeża sama co minutę, gdy jest otwarta, i od razu po powrocie do karty, więc zmiany widać bez przeładowania. Właściciel kolekcji może to wyłączyć. Czyją kolekcję widać, wybiera się w pasku u góry ekranu, który jest widoczny w każdej zakładce, więc kolekcję znajomego da się włączyć w albumie, na mapie czy w planie łowów.

Kto otworzy link do cudzej kolekcji albo doda kogoś do drużyny, dostaje pytanie, czy udostępnić tej osobie swoją, żeby obie osoby miały się nawzajem w drużynie. Gdy obie mają konto Discord, wystarczy jedno kliknięcie: druga osoba przy następnym wejściu zobaczy w swojej drużynie osobę, która ją zaprosiła, i powiadomienie, z którego może tę osobę od razu usunąć. Bez konta strona daje link do odesłania, a kto go otworzy, dostaje tylko pytanie o dodanie (odsyłać nic nie trzeba). Pytanie przy linku pojawia się raz.

Pod tabelą jest plan wymian: kto komu oddaje którego duszka w kolejnych meczach. Plan ma dwa tryby podziału. „Po równo” (domyślny) w każdym meczu daje duszka jak największej liczbie osób, a pierwszeństwo mają te, które dostały dotąd najmniej, więc nikt nie czeka wiele meczów z pustymi rękami. „Najszybciej” daje wszystkim jak najwięcej brakujących w jak najmniejszej liczbie meczów, ale najpierw dostają osoby, którym brakuje najwięcej. Na losowych drużynach „Po równo” zwykle wychodzi w tej samej liczbie meczów, a czasem o mecz lub kilka dłużej. Opis pod przełącznikiem pokazuje tę różnicę dla wybranych osób. Plan zakłada zasady z Fortnite Wiki: w meczu każdy wnosi jednego, założonego duszka. Dawca go upuszcza, odbiorca podnosi i ekstrahuje, a dawca może go potem odzyskać za Pył duszków. Najpierw idą najrzadsze. Gdy tego samego duszka ma kilka osób, a któraś z nich ma go na 5. poziomie, oddaje go ona: odbiorca od razu go opanuje, a dawca odzyska go za pół ceny. Nad planem wybiera się, kogo do niego wliczyć: osoby, które grają razem w meczu (najwyżej 4, tyle mieści drużyna w Fortnite). Wybór zostaje zapamiętany w przeglądarce, a nowa osoba w drużynie wlicza się sama, jeśli jest miejsce. Plan można skopiować. Panel jest zawsze w zakładce „Drużyna”, a dopóki jest w niej tylko jedna kolekcja, podpowiada, jak dodać znajomego.

Nad trybem podziału wybiera się, co wymieniać. „Brakujące duszki” (domyślnie) to duszki, których ktoś nie ma, a ktoś inny ma. „Na 5. poziomie” to wymiany dla opanowania: oddają osoby, które mają duszka na 5. poziomie, a dostają te, które go jeszcze nie opanowały, także te, które go nie mają. Według Fortnite Wiki duszek zachowuje poziom po upuszczeniu, a wyekstrahowany na 5. poziomie jest opanowany na stałe, więc odbiorca opanowuje go od razu, bez zbierania PD. Gdy odbiorca ma już tego duszka na niższym poziomie, plan zakłada to samo, ale wiki tego wprost nie rozstrzyga. Plan podaje, ile to opanowań i ile PD nie trzeba zbierać, a przy każdej wymianie poziom odbiorcy. Opanowanie zostaje na stałe, ale egzemplarz nie: po eliminacji albo wyjściu z meczu gra cofa założonego duszka do 1. poziomu. Dlatego oddaje tylko osoba, która ma duszka teraz na 5. poziomie. Plan bierze poziom egzemplarza z kolekcji: ustawia się go w karcie duszka w albumie, a pobieranie z Fortnite odczytuje go z PD duszka. Dopóki nikt go nie ustawi, plan zakłada 5. poziom. Wiki nie podaje, na jakim poziomie wraca duszek oddany komuś i przywołany w lobby, więc plan zakłada, że dalej na 5. poziomie podaje go już odbiorca, a nie dawca. W zwykłym planie wymiana też idzie na 5. poziomie, jeśli dawca ma duszka na 5. poziomie, i plan ją tak oznacza. Samo opanowanie nie wystarcza: po oddaniu dawca dalej ma duszka opanowanego (i odzyska go za pół ceny), ale na 5. poziomie ma go już odbiorca. Gdy kilka osób może oddać tego samego duszka i żadna nie ma go na 5. poziomie, przy remisie oddaje ta, która go opanowała, bo odzyska go za pół ceny. Wybór zostaje zapamiętany w przeglądarce.

Niżej jest panel „Duszki tylko u jednej osoby”. Przy każdej osobie z tabeli stoi liczba wariantów, których w całej drużynie nie ma nikt poza nią. Po kliknięciu osoby panel pokazuje te duszki i plan ich rozdania, przydatny, gdy ktoś kończy z Fortnite i nie chce, żeby przepadły. Do meczu wnosi się jednego duszka, więc rozdanie zajmuje tyle meczów, ile jest takich duszków, i zaczyna się od najrzadszych. Duszek, którego ta osoba ma teraz na 5. poziomie, idzie na 5. poziomie, więc odbiorca od razu go opanuje. Odbierają osoby zaznaczone w planie wymian, jeśli wybrana osoba też tam jest, a inaczej wszyscy pozostali. Każdy duszek idzie do osoby, która dostała dotąd najmniej, a przy remisie do tej, która ma najmniej duszków. Kolekcja konta, która się jeszcze nie wczytała, nie jest liczona i nie odbiera, a panel o tym mówi. Wybór osoby zostaje zapamiętany, a plan można skopiować.

## Konta przez Discord

Opcjonalne logowanie przez Discord: kolekcja na każdym urządzeniu. Domyślnie jest udostępniona: link pokazuje zawsze jej aktualny stan, a znajomi mogą dodać ją do drużyny po nicku. Właściciel może ją ukryć w zakładce „Drużyna”. Jak włączyć: [KONTA.md](KONTA.md). Dopóki `konfiguracja.js` jest pusty, strona działa bez kont.

## Pliki

- `index.html`: cała strona (wygląd, dane o duszkach, logika).
- `kolekcja.js`: kolekcja strony; jest pusta, więc strona pokazuje tylko kolekcje odwiedzających.
- `konfiguracja.js`: ustawienia kont (puste = konta wyłączone).
- `pocketbase/`: serwer kont na VPS (PocketBase w Dockerze), pliki zakładające tabelę z regułami dostępu i opcjonalne pobieranie z konta Epic (`pb_hooks/`).
- `img/`: grafiki duszków (nazwa pliku to klucz z `levels`), `img/zloto/`: złote nagrody, `img/mapa.webp`: mapa wyspy.
- `CNAME`: domena strony dla GitHub Pages.

## Źródła

- Rozdział 8: [Update v44.00](https://fortnite.weirdgloop.org/w/Update_v44.00) (opis aktualizacji: nowe duszki, warianty Bezkresny i Unvaulted, powroty z sezonu 3, gadżety, tor opanowania), [Infinite: Season 1](https://fortnite.weirdgloop.org/w/Infinite:_Season_1) (daty sezonu) i [Nox](https://fortnite.weirdgloop.org/w/Nox) w Fortnite Wiki. Numery, nazwy, rzadkości i grafiki nowych duszków też są z wiki. Polskie nazwy z polskich tekstów gry od Epic Games.
- Wagi pul i szanse (mini-sezon): [Royal Arena](https://royal-arena.net/sprites), wersja gry 43.11.
- Grafiki, numery z kolekcji w grze, koszty, źródła, terminy i nagrody za opanowanie: [Fortnite Wiki](https://fortnite.weirdgloop.org/w/Sprites).
- Złote dropy: [Treasure Hunt](https://fortnite.weirdgloop.org/w/Treasure_Hunt) (szanse według Epic Games), [Power Hours](https://fortnite.weirdgloop.org/w/Power_Hours), [Treasure Hunters Weeks](https://fortnite.weirdgloop.org/w/Treasure_Hunters_Weeks).
- Mapa: obraz wyspy i współrzędne lokacji z [fortnite-api.com](https://fortnite-api.com/), bossowie, skarbce, punkty ekstrakcji, postacie i wszystkie warstwy z kropkami z [mapy fortnite.gg](https://fortnite.gg/map) (wersja 43.11), punkty orientacyjne z [interaktywnej mapy Fortnite Wiki](https://fortnite.weirdgloop.org/w/Crossbones_Isle/Maps).
- Skarbce: mapy i opisy z poradników [iGeeksBlog](https://www.igeeksblog.com/fortnite-treasure-hunters-vault-locations/) i [DigitalTQ](https://www.digitaltq.com/fortnite-treasure-hunters-vault-locations) (5 listopada), zdjęcia skarbców w [Fortnite Wiki](https://fortnite.weirdgloop.org/w/Vault_Key/Treasure_Hunters).
- Licznik skrzyń: [Destructoid](https://www.destructoid.com/how-to-check-how-many-chests-youve-opened-in-fortnite-treasure-hunters/), progi misji z [fnchesttracker.com](https://fnchesttracker.com/help).
- Pobieranie z Fortnite: odczyt duszków z konta Epic jak w [FortniteSpriteTracker](https://github.com/RTantrumR/FortniteSpriteTracker), nazwy kodowe części duszków z sezonu 3 za [sprite-ledger](https://github.com/awislocki/sprite-ledger), liczniki skrzyń z misji Treasure Hunt jak w [fnchesttracker.com](https://fnchesttracker.com/).
- Wygląd: własny motyw „Bezkres” w duchu sezonu Infinite (nocne niebo z zorzą, opalizujące pastele od różu przez lawendę do błękitu, znak nieskończoności za gablotą), w stylu menu gry, czcionki [Barlow i Barlow Condensed](https://fonts.google.com/specimen/Barlow) z Google Fonts (licencja SIL Open Font License).

## Licencja

Kod strony jest na licencji AGPL-3.0 (plik [`LICENSE`](LICENSE)). Grafiki duszków należą do Epic Games i ta licencja ich nie obejmuje.

Strona fanowska, niezwiązana z Epic Games. Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.
