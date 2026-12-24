# Konta przez Discord

Strona działa bez kont. Po ich włączeniu w pasku u góry strony, obok zakładek, pojawia się przycisk **Zaloguj przez Discord**. Po zalogowaniu jest tam awatar z nazwą, a pod nim menu z ustawieniami udostępniania i wylogowaniem.

- Kolekcja zalogowanej osoby jest taka sama na każdym urządzeniu.
- Kolekcja jest od razu udostępniona: link do niej (`#u=…`) pokazuje zawsze jej aktualny stan, a znajomi mogą dodać ją do drużyny, wpisując nick właściciela. Właściciel może to wyłączyć w zakładce **Drużyna**.

Logowanie i bazę obsługuje [PocketBase](https://pocketbase.io) na Twoim serwerze: jeden program z bazą SQLite. Strona dalej stoi na GitHub Pages.

## Włączenie

Potrzebujesz serwera z Dockerem, subdomeny wskazującej na ten serwer (w przykładach `pb.pierdolnik.xyz`) i reverse proxy z HTTPS (Caddy, nginx, Traefik albo inne, którego już używasz).

### 1. PocketBase na serwerze

1. Na serwerze utwórz katalog i pobierz do niego pliki ze strony:

   ```
   mkdir -p ~/duszki-pocketbase/pb_migrations ~/duszki-pocketbase/pb_hooks && cd ~/duszki-pocketbase
   curl -fsSLO https://fortnite.pierdolnik.xyz/pocketbase/Dockerfile
   curl -fsSLO https://fortnite.pierdolnik.xyz/pocketbase/docker-compose.yml
   curl -fsSL -o pb_migrations/1764720000_duszki.js https://fortnite.pierdolnik.xyz/pocketbase/pb_migrations/1764720000_duszki.js
   curl -fsSL -o pb_migrations/1764740000_prywatne.js https://fortnite.pierdolnik.xyz/pocketbase/pb_migrations/1764740000_prywatne.js
   curl -fsSL -o pb_migrations/1764760000_nick.js https://fortnite.pierdolnik.xyz/pocketbase/pb_migrations/1764760000_nick.js
   curl -fsSL -o pb_migrations/1764780000_zaproszenia.js https://fortnite.pierdolnik.xyz/pocketbase/pb_migrations/1764780000_zaproszenia.js
   ```

   Zamiast tego możesz sklonować repozytorium i wejść do jego katalogu `pocketbase/`.
2. W tym katalogu uruchom `docker compose up -d --build`. Docker pobierze PocketBase, sprawdzi jego sumę kontrolną i uruchomi go w tle. Przy pierwszym starcie PocketBase sam założy tabelę `kolekcje` i ustawi logowanie (plik z `pb_migrations`). Działanie sprawdzisz poleceniem `curl http://127.0.0.1:8090/api/health`, które powinno zwrócić `API is healthy`. Jeśli port 8090 jest zajęty, zmień w `docker-compose.yml` pierwszą liczbę w `127.0.0.1:8090:8090`, np. na 8091, i użyj jej w reverse proxy.
3. Jeśli strona ma inny adres niż `https://fortnite.pierdolnik.xyz`, popraw go w `docker-compose.yml` w linii `--origins`. PocketBase przyjmuje zapytania tylko od tej strony.

### 2. HTTPS

Wystaw `127.0.0.1:8090` pod subdomeną przez reverse proxy. Przykład dla Caddy (certyfikat zrobi się sam):

```
pb.pierdolnik.xyz {
    reverse_proxy 127.0.0.1:8090
}
```

W nginx wystarczy `proxy_pass http://127.0.0.1:8090;` w bloku `server` z certyfikatem dla tej subdomeny.

### 3. Konto administratora

Polecenie `docker compose logs pocketbase` pokaże jednorazowy link do założenia pierwszego konta administratora. Zamień w nim początek adresu na `https://pb.pierdolnik.xyz` i otwórz go w przeglądarce. Możesz też założyć konto z terminala:

```
docker compose exec pocketbase /pb/pocketbase superuser upsert twoj@email.pl TwojeHaslo --dir=/pb/pb_data
```

Panel jest pod `https://pb.pierdolnik.xyz/_/`.

### 4. Aplikacja na Discordzie

1. Wejdź na [discord.com/developers/applications](https://discord.com/developers/applications) i kliknij **New Application** (np. „Duszkownik”).
2. W **OAuth2 → Redirects** dodaj `https://fortnite.pierdolnik.xyz/`, dokładnie tak, z ukośnikiem na końcu. Po logowaniu Discord odsyła na stronę, a strona kończy logowanie w PocketBase.
3. Skopiuj **Client ID**. **Client Secret** pokaże się po kliknięciu **Reset Secret**. Discord pokazuje go tylko raz, więc od razu wklej go w PocketBase (krok 5).

### 5. Discord w PocketBase

W panelu otwórz kolekcję **users**, kliknij ikonę ustawień kolekcji, przejdź do zakładki **Options**, w sekcji **OAuth2** dodaj dostawcę **Discord**, wklej Client ID i Client Secret i zapisz.

Resztę ustawił już plik z `pb_migrations`: logowanie hasłem jest wyłączone, a konto zakłada tylko logowanie przez Discord. Strona prosi Discorda tylko o ID i nazwę, bez adresu e-mail.

### 6. Konfiguracja strony

W repozytorium otwórz [`konfiguracja.js`](konfiguracja.js) i wpisz adres serwera:

```js
window.DUSZKI_KONFIG = {
  pocketbaseUrl: "https://pb.pierdolnik.xyz"
};
```

Zatwierdź zmianę. Po minucie lub dwóch, gdy GitHub opublikuje zmianę, na stronie pojawi się przycisk logowania.

### 7. Kopie zapasowe i limity (zalecane)

- W panelu w **Settings → Backups** włącz automatyczne kopie zapasowe, np. codziennie, z kilkoma ostatnimi. Wszystkie dane leżą też w katalogu `pb_data`, więc jego kopia to pełna kopia bazy.
- W **Settings → Rate limits** włącz ograniczenie liczby zapytań.

### 8. Pobieranie z Fortnite (opcjonalne)

Przycisk **Pobierz z Fortnite** odczytuje z konta Epic trzy rzeczy: duszki z albumu, liczniki skrzyń z misji Treasure Hunt i liczbę meczów w mini-sezonie. Przed zmianą pokazuje, co się zmieni, a kolekcję zmienia dopiero po kliknięciu **Zastosuj**. Logowanie przez Discord nie jest potrzebne, ale serwer z PocketBase z tej instrukcji już tak.

Przebieg:

1. Serwer prosi Epic o logowanie urządzenia, a strona pokazuje link do strony Epic.
2. Osoba loguje się tam i potwierdza.
3. Serwer odczytuje dane i przekazuje stronie tylko nazwę konta, duszki i liczniki. Ten wynik (albo błąd) trzyma tylko w pamięci, w bazie nic, żeby strona mogła zapytać jeszcze raz, gdy odpowiedź do niej nie dotrze. Wynik i błąd usuwa, gdy strona je odbierze, a najpóźniej po 10 minutach. Gdy naraz czeka więcej niż 50 wyników, najstarsze usuwa wcześniej, a strona dostaje wtedy komunikat, że wynik już nie czeka.
4. Serwer od razu zamyka sesję Epic. Tokenów ani haseł nigdzie nie zapisuje.

**To nieoficjalne.** Epic nie ma publicznego API do duszków. Serwer korzysta z tych samych wewnętrznych usług gry co inne trackery duszków i skrzyń. Regulamin Epic tego nie przewiduje, a Epic może to w każdej chwili zmienić albo zablokować. Wtedy przycisk pokaże błąd, a reszta strony działa dalej.

1. W katalogu z `docker-compose.yml` na serwerze pobierz dwa pliki:

   ```
   mkdir -p pb_hooks
   curl -fsSL -o pb_hooks/duszki_epic.pb.js https://fortnite.pierdolnik.xyz/pocketbase/pb_hooks/duszki_epic.pb.js
   curl -fsSL -o pb_hooks/duszki_epic.js https://fortnite.pierdolnik.xyz/pocketbase/pb_hooks/duszki_epic.js
   ```

2. W `docker-compose.yml` w sekcji `volumes` dopisz pod linią z `pb_migrations`:

   ```
         - ./pb_hooks:/pb/pb_hooks:ro
   ```

   Resztę pliku, np. zmieniony port, zostaw bez zmian. PocketBase sam szuka tych plików w `/pb/pb_hooks`, obok `/pb/pb_data`.
3. Uruchom `docker compose up -d`.
4. Sprawdź działanie poleceniem `curl https://pb.pierdolnik.xyz/api/duszki/epic`. Odpowiedź powinna zawierać `"ok":true` i `"keep":true`. Po odświeżeniu strony przycisk jest w pasku u góry strony i w zakładce „Archiwum” (w mini-sezonie „Statystyki”).
   - Bez `"keep":true` pobieranie działa, ale gdy odpowiedź z wynikiem nie dotrze do strony, trzeba zacząć od nowa. Zwykle to znak, że jeden z dwóch plików jest starszy. Pobierz wtedy oba jeszcze raz (krok 1).
5. Zalecane: ustaw prawdziwy adres IP odwiedzających. Bez tego serwer widzi wszystkich pod adresem reverse proxy, a limit 20 prób na 10 minut obejmuje wszystkich razem.
   1. W panelu otwórz **Settings → Application → IP proxy headers**.
   2. W polu **Trusted IP proxy headers** wpisz `X-Forwarded-For` i zapisz. Caddy wysyła ten nagłówek sam, a nginx po dodaniu `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`.
   3. Sprawdź, czy panel w tym miejscu pokazuje Twój adres IP.

Wyłączenie: usuń oba pliki z `pb_hooks`. PocketBase sam się przeładuje, a przycisk zniknie ze strony.

## Dobrze wiedzieć

- **Co jest w bazie:** przy koncie nazwa z Discorda, adres awatara i ID konta Discord, bez adresu e-mail i hasła. W tabeli `kolekcje` nazwa kolekcji, jej nick (ta sama nazwa małymi literami), stan, czas ostatniej zmiany, to, czy jest udostępniona, i to, czy można ją dodać po nicku. Listy wszystkich kolekcji nie da się pobrać: po nicku serwer zwraca tylko kolekcje o dokładnie takim nicku. W tabeli `zaproszenia` są pary kont: kto komu udostępnia swoją kolekcję i dodaje tę osobę do drużyny. Każde zaproszenie widzą tylko te dwie osoby. Wszystko widzisz tylko Ty w panelu.
- **Widoczność:** nowa kolekcja jest udostępniona. Widzą ją osoby, które dostaną link `#u=…`, a znajomi mogą ją dodać do drużyny, wpisując w zakładce **Drużyna** nick, czyli nazwę w drużynie jej właściciela. Wielkość liter i spacje na początku i końcu nie mają znaczenia, reszta musi się zgadzać. Dwa przełączniki w zakładce **Drużyna** to zmieniają: „Pokazuj moją kolekcję osobom z linkiem” ukrywa całą kolekcję, a „Pozwól dodać mnie do drużyny po nicku” wyłącza samo dodawanie po nicku. Prywatnej kolekcji nikt nie znajdzie po nicku. Przy prywatnej kolekcji przycisk udostępniania daje migawkę (`#k=…`), która się nie aktualizuje.
- **Wzajemne dodawanie:** kto otworzy cudzy link do kolekcji albo doda kogoś do drużyny, dostaje pytanie, czy udostępnić tej osobie swoją kolekcję. Gdy obie osoby mają konto, strona zapisuje zaproszenie, a przy następnym wejściu drugiej osoby sama dodaje do jej drużyny osobę, która ją zaprosiła, i o tym mówi. Wybór „Dodajmy się wzajemnie” udostępnia kolekcję, jeśli była prywatna (pytanie to zaznacza). Bez konta, przy linku `#k=…` albo na serwerze bez pliku `1764780000_zaproszenia.js` strona daje link do wysłania. Usunięcie osoby z drużyny usuwa zaproszenia między tymi dwiema osobami.
- **Kilka urządzeń:** przy zapisie i po powrocie do karty strona łączy zmiany. Co zmieniono na tym urządzeniu, wygrywa tutaj, a resztę bierze z konta. Nazwa kolekcji łączy się tak samo.
- **Nieudany zapis:** zmiany czekają w przeglądarce, a strona sama ponawia zapis przez około dwie minuty. Potem prosi, żeby coś zmienić albo odświeżyć stronę. Zapisane w przeglądarce zmiany trafią na konto przy następnym udanym zapisie.
- **Pierwsze logowanie:** jeśli konto nie ma jeszcze kolekcji, a w przeglądarce jest zaznaczona „Moja kolekcja”, strona zapyta, czy ją przenieść. Bez zgody nic nie przenosi.
- **Wylogowanie** działa tylko na tym urządzeniu, telefon i inne przeglądarki zostają zalogowane. Usuwa z przeglądarki kopię kolekcji konta (zostaje na koncie) i przywraca kolekcję zaznaczoną bez logowania, jeśli była. Jeśli jakaś zmiana nie zdążyła się zapisać, kopia zostaje i połączy się z kontem przy następnym logowaniu. Sesja trwa 30 dni i odnawia się przy każdej wizycie.
- **Gdy serwer nie działa,** logowanie i linki `#u=` nie działają. Zmiany zalogowanych czekają w przeglądarce.
- **Aktualizacja z wcześniejszej wersji:** pobierz do `pb_migrations` pliki z kroku 1, których tam brakuje, i uruchom `docker compose restart`. PocketBase przy starcie wykona każdy nowy plik raz.
  - `1764740000_prywatne.js` ustawia wszystkie kolekcje, które już były, jako prywatne.
  - `1764760000_nick.js` dodaje dodawanie do drużyny po nicku i włącza je w kolekcjach, które już były (poza kolekcją strony). Prywatnych nie udostępnia. Dopóki go nie ma, strona przyjmuje w drużynie tylko linki, a nowe kolekcje są udostępnione tylko przez link.
  - `1764780000_zaproszenia.js` dodaje tabelę `zaproszenia` do wzajemnego dodawania do drużyny. Niczego w kolekcjach nie zmienia. Dopóki go nie ma, pytanie o wzajemne dodanie daje link do wysłania.
- **Co zmienia „Pobierz z Fortnite”:**
  - Duszki z Rozdziału 8: dodaje i zmienia poziomy. Epic zapisuje je w osobnym module kolekcji, razem z duszkami, które wróciły z poprzednich sezonów. Identyfikator modułu i nazwy kodowe duszków są z plików gry. Strona wysyła serwerowi listę modułów, które zna, a serwer odczytuje je razem ze swoimi (najwyżej 8 spoza swojej listy), więc moduł kolejnego sezonu wystarczy dopisać na stronie. Gdy Epic odrzuci zapytanie o wszystkie moduły naraz, serwer pyta o każdy osobno: moduł, którego Epic nie odda, nie zabiera pozostałych, a podgląd mówi, z których sezonów duszków brakuje (w uwagach serwera obok początku identyfikatora modułu jest nazwa sezonu). Duszki z tych sezonów, które wróciły w Rozdziale 8, są też w module Rozdziału 8, więc te podgląd dalej uwzględnia. Przy limicie zapytań, awarii Epic albo braku połączenia serwer przerywa i pokazuje ten błąd zamiast części kolekcji. Gdy Epic odda pusty moduł Rozdziału 8, podgląd też to mówi: Noxa gra daje każdemu przy pierwszym logowaniu w sezonie, więc pusty moduł zwykle znaczy kłopot po stronie Epic. Czego strona nie rozpozna, nie zmienia i pokazuje jako „Nierozpoznane”, a przycisk „Kopiuj dane z konta” daje listę identyfikatorów do poprawienia rozpoznawania. Starsza wersja plików serwera nie odczytuje modułu Rozdziału 8: wtedy podgląd mówi, że serwer ma starszą wersję.
  - Duszki z mini-sezonu Treasure Hunters: dodaje i zmienia poziomy. Duszki, których nie ma na koncie Epic, usuwa tylko po zaznaczeniu tego w podglądzie. Gdy zmian do usunięcia jest więcej niż 3, to pole jest domyślnie odznaczone.
  - Duszki z archiwum sezonów 3 i 4: dodaje i podnosi poziomy, nie obniża ich. Wyjątek to poziom egzemplarza okiełznanych duszków, które wracają w Rozdziale 8: ustawia go tak jak na koncie Epic, więc może go też obniżyć (np. z 4 na 2). Podgląd pokazuje taką zmianę, a „Zastosuj” ją zapisuje. Epic zapisuje je pod nazwami kodowymi z plików gry (np. `WinnerB` to X-Ray), a strona zna je wszystkie. Gdyby Epic dodał nowe, strona nie zmieni ich i pokaże jako „Nierozpoznane”, a „Kopiuj dane z konta” dopisze ich identyfikatory przy module sezonu.
  - Liczniki skrzyń: bierze je z misji Treasure Hunt (w Epic `treasurehunt_count`, `_rarity` i `_sprites`). Gra liczy je tylko do ostatniego etapu: zwykłe do 1000, rzadkie i skrzynie duszków do 100. Strona nigdy nie zmniejsza liczników, więc wpisane ręcznie większe liczby zostają.
  - Mecze: liczba meczów w mini-sezonie, do jego końca 5 grudnia o 22:00. Epic czasem nie podaje ich liczby, np. przy ukrytych statystykach konta. Starsza wersja plików serwera liczy mecze do chwili pobrania, więc strona po końcu mini-sezonu ich od niej nie bierze.
  - Złotych nagród Epic nie podaje, więc dalej zaznacza się je ręcznie.
- **Sprawdź liczniki po pierwszym pobraniu:** Epic nie podaje czytelnych nazw misji, a strona rozpoznaje je po nazwach wewnętrznych. Porównaj liczby z zakładką Treasure Hunt w grze. W podglądzie rozwiń „Misje ze skrzyniami z konta”, a zobaczysz, z czego je wzięła. Jeśli się nie zgadzają, kliknij „Kopiuj dane misji”: tekst zawiera wszystkie misje z licznikami (bez nazwy konta) i pozwala poprawić rozpoznawanie.
- **Błędy Epic:** okno pobierania pokazuje je jako „Szczegóły” albo „Uwagi serwera”: krok, kod HTTP i kod błędu Epic, bez tokenów. Te same wpisy są w panelu PocketBase w zakładce **Logs**. W `docker compose logs` ich nie ma.
- **Aktualizacja pobierania z Fortnite:** gdy w repozytorium zmienią się pliki w `pocketbase/pb_hooks`, pobierz oba pliki jeszcze raz poleceniami z kroku 8. PocketBase sam się przeładuje. Do Rozdziału 8 potrzebna jest wersja z modułem tego sezonu: odpowiedź `curl https://pb.pierdolnik.xyz/api/duszki/epic` zawiera wtedy `9cdd0076-97b9-428c-913a-acb19654245e` i `"mods":true`. Wcześniejsza wersja z 6 grudnia (z `"extra":true`) pytała Epic o cały inwentarz bez filtra, a Epic takie zapytanie odrzuca.
- **Aktualizacje PocketBase:** wersja jest przypięta w `pocketbase/Dockerfile` (`PB_VERSION`). PocketBase jest jeszcze przed wersją 1.0, więc przed podbiciem przeczytaj [listę zmian](https://github.com/pocketbase/pocketbase/releases), zrób kopię `pb_data`, a potem uruchom `docker compose up -d --build`.
- **Usunięcie konta:** w panelu usuń konto z kolekcji `users`. Jego kolekcja zniknie razem z nim.
- **Wyłączenie kont:** wyczyść `pocketbaseUrl` w `konfiguracja.js`.
- **Biblioteka PocketBase** ładuje się z jsDelivr w przypiętej wersji 0.29.0, z sumą kontrolną. Przeglądarka odrzuci plik, gdyby ktoś go podmienił.
