# Konta przez Discord

Strona działa bez kont. Po ich włączeniu w nagłówku pojawia się przycisk **Zaloguj przez Discord**:

- Kolekcja zalogowanej osoby jest taka sama na każdym urządzeniu.
- Link do kolekcji z konta (`#u=…`) pokazuje zawsze jej aktualny stan. Nie trzeba wysyłać nowego po każdej zmianie.
- Opcjonalnie właściciel strony może zapisywać kolekcję strony prosto na swoim koncie, bez ręcznego podmieniania `kolekcja.js`.

Logowanie i bazę obsługuje [PocketBase](https://pocketbase.io) na Twoim serwerze: jeden program z bazą SQLite. Strona dalej stoi na GitHub Pages.

## Włączenie

Potrzebujesz serwera z Dockerem, subdomeny wskazującej na ten serwer (w przykładach `pb.pierdolnik.xyz`) i reverse proxy z HTTPS (Caddy, nginx, Traefik albo inne, którego już używasz).

### 1. PocketBase na serwerze

1. Na serwerze utwórz katalog i pobierz do niego trzy pliki ze strony:

   ```
   mkdir -p ~/duszki-pocketbase/pb_migrations && cd ~/duszki-pocketbase
   curl -fsSLO https://fortnite.pierdolnik.xyz/pocketbase/Dockerfile
   curl -fsSLO https://fortnite.pierdolnik.xyz/pocketbase/docker-compose.yml
   curl -fsSL -o pb_migrations/1764720000_duszki.js https://fortnite.pierdolnik.xyz/pocketbase/pb_migrations/1764720000_duszki.js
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

1. Wejdź na [discord.com/developers/applications](https://discord.com/developers/applications) i kliknij **New Application** (np. „Duszki”).
2. W **OAuth2 → Redirects** dodaj `https://fortnite.pierdolnik.xyz/`, dokładnie tak, z ukośnikiem na końcu. Po logowaniu Discord odsyła na stronę, a strona kończy logowanie w PocketBase.
3. Skopiuj **Client ID**. **Client Secret** pokaże się po kliknięciu **Reset Secret**. Discord pokazuje go tylko raz, więc od razu wklej go w PocketBase (krok 5).

### 5. Discord w PocketBase

W panelu otwórz kolekcję **users**, kliknij ikonę ustawień kolekcji, przejdź do zakładki **Options**, w sekcji **OAuth2** dodaj dostawcę **Discord**, wklej Client ID i Client Secret i zapisz.

Resztę ustawił już plik z `pb_migrations`: logowanie hasłem jest wyłączone, a konto zakłada tylko logowanie przez Discord. Strona prosi Discorda tylko o ID i nazwę, bez adresu e-mail.

### 6. Konfiguracja strony

W repozytorium otwórz [`konfiguracja.js`](konfiguracja.js) i wpisz adres serwera:

```js
window.DUSZKI_KONFIG = {
  pocketbaseUrl: "https://pb.pierdolnik.xyz",
  ownerId: ""
};
```

Zatwierdź zmianę. Po minucie lub dwóch, gdy GitHub opublikuje zmianę, na stronie pojawi się przycisk logowania.

### 7. Tryb właściciela (opcjonalnie)

1. Zaloguj się na stronie przez Discord. Swoje **ID konta** (15 znaków) znajdziesz na stronie w sekcji **Drużyna** albo w panelu PocketBase w kolekcji **users**.
2. Wpisz je jako `ownerId` w `konfiguracja.js` i zatwierdź.
3. Od tej pory, gdy jesteś zalogowany, zmiany w kolekcji „Czekoloczek (strona)” zapisują się od razu na Twoim koncie, a odwiedzający widzą je bez podmieniania `kolekcja.js`. Przy pierwszym zalogowaniu w trybie właściciela strona zapisuje na koncie obecny stan z `kolekcja.js` (razem ze zmianami zrobionymi w tej przeglądarce). Jeśli na tym koncie była już Twoja prywatna „Moja kolekcja”, zostanie zastąpiona kolekcją strony, bo w trybie właściciela konto ma jedną kolekcję.
4. Odwiedzający widzą stan z konta tylko wtedy, gdy zapisano go w trybie właściciela, nie jest pusty i jest nowszy niż `kolekcja.js`. W innym razie widzą `kolekcja.js`. Ten plik nie aktualizuje się sam, więc po włączeniu trybu właściciela pokazuje stan sprzed jego włączenia, dopóki go nie podmienisz.

### 8. Kopie zapasowe i limity (zalecane)

- W panelu w **Settings → Backups** włącz automatyczne kopie zapasowe, np. codziennie, z kilkoma ostatnimi. Wszystkie dane leżą też w katalogu `pb_data`, więc jego kopia to pełna kopia bazy.
- W **Settings → Rate limits** włącz ograniczenie liczby zapytań.

## Dobrze wiedzieć

- **Co jest w bazie:** przy koncie nazwa z Discorda, adres awatara i ID konta Discord, bez adresu e-mail i hasła. W tabeli `kolekcje` nazwa kolekcji, jej stan i czas ostatniej zmiany. Kolekcję zobaczy każdy, kto ma do niej link, ale listy wszystkich kolekcji nie da się pobrać. Wszystko widzisz tylko Ty w panelu.
- **Kilka urządzeń:** przy zapisie i po powrocie do karty strona łączy zmiany. Co zmieniono na tym urządzeniu, wygrywa tutaj, a resztę bierze z konta. Nazwa kolekcji łączy się tak samo.
- **Nieudany zapis:** zmiany czekają w przeglądarce, a strona sama ponawia zapis przez około dwie minuty. Potem prosi, żeby coś zmienić albo odświeżyć stronę. Zapisane w przeglądarce zmiany trafią na konto przy następnym udanym zapisie.
- **Pierwsze logowanie:** jeśli konto nie ma jeszcze kolekcji, a w przeglądarce jest zaznaczona „Moja kolekcja”, strona zapyta, czy ją przenieść. Bez zgody nic nie przenosi.
- **Wylogowanie** działa tylko na tym urządzeniu, telefon i inne przeglądarki zostają zalogowane. Usuwa z przeglądarki kopię kolekcji konta (zostaje na koncie) i przywraca kolekcję zaznaczoną bez logowania, jeśli była. Jeśli jakaś zmiana nie zdążyła się zapisać, kopia zostaje i połączy się z kontem przy następnym logowaniu. Sesja trwa 30 dni i odnawia się przy każdej wizycie.
- **Gdy serwer nie działa,** logowanie i linki `#u=` nie działają, a odwiedzający widzą kolekcję strony z `kolekcja.js`. Zmiany zalogowanych czekają w przeglądarce.
- **Aktualizacje PocketBase:** wersja jest przypięta w `pocketbase/Dockerfile` (`PB_VERSION`). PocketBase jest jeszcze przed wersją 1.0, więc przed podbiciem przeczytaj [listę zmian](https://github.com/pocketbase/pocketbase/releases), zrób kopię `pb_data`, a potem uruchom `docker compose up -d --build`.
- **Usunięcie konta:** w panelu usuń konto z kolekcji `users`. Jego kolekcja zniknie razem z nim.
- **Wyłączenie kont:** wyczyść `pocketbaseUrl` w `konfiguracja.js`.
- **Biblioteka PocketBase** ładuje się z jsDelivr w przypiętej wersji 0.29.0, z sumą kontrolną. Przeglądarka odrzuci plik, gdyby ktoś go podmienił.
