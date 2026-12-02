# Konta przez Discord

Strona działa bez kont. Po ich włączeniu w nagłówku pojawia się przycisk **Zaloguj przez Discord**:

- Kolekcja zalogowanej osoby zapisuje się w bazie, więc jest taka sama na każdym urządzeniu.
- Link do kolekcji z konta (`#u=…`) pokazuje zawsze jej aktualny stan. Nie trzeba wysyłać nowego po każdej zmianie.
- Opcjonalnie właściciel strony może zapisywać kolekcję strony prosto na swoim koncie, bez ręcznego podmieniania `kolekcja.js`.

Logowanie i bazę obsługuje [Supabase](https://supabase.com), na darmowym planie. Strona dalej jest statyczna na GitHub Pages.

## Włączenie, około 15 minut

### 1. Projekt w Supabase

1. Załóż konto na supabase.com i utwórz nowy projekt:
   - nazwa dowolna, region **Europe**, repozytorium GitHub niepotrzebne;
   - **Database password**: kliknij **Generate a password** i zapisz hasło u siebie, strona go nie potrzebuje;
   - **Data access**: **Enable Data API** zostaw zaznaczone, bo przez nie strona czyta i zapisuje kolekcje. **Grant API access to new tables automatically** może zostać odznaczone, bo `supabase.sql` sam daje dostęp do swojej tabeli. **Enable RLS on new tables automatically** warto zaznaczyć;
   - **Postgres Type**: zostaw domyślny **Postgres**.
2. Kliknij w projekcie przycisk **Connect**. Okno pokazuje instrukcję dla Next.js, ale niczego nie instaluj ani nie dodawaj plików. Potrzebne są tylko dwie wartości z zakładki `.env.local`: `NEXT_PUBLIC_SUPABASE_URL` to adres projektu (np. `https://abcdefghijklmnop.supabase.co`), a `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to klucz publishable (zaczyna się od `sb_publishable_`). Klucze są też w **Project Settings → API Keys**. Klucz publishable jest jawny z założenia. Nie używaj klucza `secret` (`sb_secret_…`) ani `service_role`.

### 2. Aplikacja na Discordzie

1. Wejdź na [discord.com/developers/applications](https://discord.com/developers/applications) i kliknij **New Application** (np. „Duszki”).
2. W **OAuth2 → Redirects** dodaj adres zwrotny z Supabase. Znajdziesz go w Supabase w **Authentication → Sign In / Providers → Discord** jako **Callback URL**. Wygląda tak: `https://abcdefghijklmnop.supabase.co/auth/v1/callback`. Zapisz zmiany.
3. Skopiuj **Client ID** i **Client Secret** (w **OAuth2**). Sekret pokaże się po kliknięciu **Reset Secret**. Discord pokazuje go tylko raz, więc od razu wklej go w Supabase (krok 3).

### 3. Discord w Supabase

1. W Supabase: **Authentication → Sign In / Providers → Discord**. Włącz, wklej Client ID i Client Secret, zapisz.
2. **Authentication → URL Configuration**:
   - **Site URL**: `https://fortnite.pierdolnik.xyz`
   - **Redirect URLs**: dodaj `https://fortnite.pierdolnik.xyz/**` (gwiazdki obejmują każdą stronę w domenie, np. `/index.html`)

### 4. Tabela

W Supabase otwórz **SQL Editor → New query**, wklej całą zawartość pliku [`supabase.sql`](supabase.sql) i kliknij **Run**. Powstanie tabela `kolekcje` z regułami: każdy czyta kolekcje publiczne, a zapisać można tylko własną.

### 5. Konfiguracja strony

W repozytorium otwórz [`konfiguracja.js`](konfiguracja.js) i wpisz adres projektu oraz klucz publiczny:

```js
window.DUSZKI_KONFIG = {
  supabaseUrl: "https://abcdefghijklmnop.supabase.co",
  supabaseKey: "twój klucz anon albo publishable",
  ownerId: ""
};
```

Zatwierdź zmianę. Po minucie lub dwóch, gdy GitHub opublikuje zmianę, na stronie pojawi się przycisk logowania.

### 6. Tryb właściciela (opcjonalnie)

1. Zaloguj się na stronie przez Discord. Swoje **ID konta** znajdziesz w Supabase w **Authentication → Users** (kolumna UID) albo na stronie w sekcji **Drużyna**.
2. Wpisz je jako `ownerId` w `konfiguracja.js` i zatwierdź.
3. Od tej pory, gdy jesteś zalogowany, zmiany w kolekcji „Czekoloczek (strona)” zapisują się od razu na Twoim koncie, a odwiedzający widzą je bez podmieniania `kolekcja.js`. Przy pierwszym zalogowaniu w trybie właściciela strona zapisuje na koncie obecny stan z `kolekcja.js` (razem ze zmianami zrobionymi w tej przeglądarce). Jeśli na tym koncie była już Twoja prywatna „Moja kolekcja”, zostanie zastąpiona kolekcją strony, bo w trybie właściciela konto ma jedną kolekcję.
4. Odwiedzający widzą stan z konta tylko wtedy, gdy zapisano go w trybie właściciela, nie jest pusty i jest nowszy niż `kolekcja.js`. W innym razie widzą `kolekcja.js`. Ten plik nie aktualizuje się sam, więc po włączeniu trybu właściciela pokazuje stan sprzed jego włączenia, dopóki go nie podmienisz.

## Dobrze wiedzieć

- **Co jest w bazie:** w tabeli `kolekcje` nazwa (z Discorda, da się zmienić na stronie), stan kolekcji i czas ostatniej zmiany. Awatar nie jest zapisywany. Tabela jest publiczna: każdy, kto ma klucz z `konfiguracja.js`, może pobrać listę wszystkich kolekcji razem z nazwami, nie tylko tę, do której ma link. Supabase Auth zapisuje też adres e-mail i ID konta Discord; widzi je tylko właściciel projektu w panelu Supabase.
- **Kilka urządzeń:** przy zapisie i po powrocie do karty strona łączy zmiany. Co zmieniono na tym urządzeniu, wygrywa tutaj, a resztę bierze z konta.
- **Nieudany zapis:** zmiany czekają w przeglądarce, a strona sama ponawia zapis przez około dwie minuty. Potem prosi, żeby coś zmienić albo odświeżyć stronę. Zapisane w przeglądarce zmiany trafią na konto przy następnym udanym zapisie.
- **Pierwsze logowanie:** jeśli konto nie ma jeszcze kolekcji, a w przeglądarce jest zaznaczona „Moja kolekcja”, strona zapyta, czy ją przenieść. Bez zgody nic nie przenosi.
- **Wylogowanie** działa tylko na tym urządzeniu, telefon i inne przeglądarki zostają zalogowane. Usuwa z przeglądarki kopię kolekcji konta (zostaje na koncie) i przywraca kolekcję zaznaczoną bez logowania, jeśli była. Jeśli jakaś zmiana nie zdążyła się zapisać, kopia zostaje i połączy się z kontem przy następnym logowaniu.
- **Darmowy plan Supabase** wstrzymuje projekt po około tygodniu bez ruchu. Wtedy wznawiasz go w panelu Supabase. Dopóki projekt stoi, logowanie i linki `#u=` nie działają (przycisk logowania nadal widać), a odwiedzający widzą kolekcję strony z `kolekcja.js`.
- **Wyłączenie kont:** wyczyść pola w `konfiguracja.js`.
- **Biblioteka Supabase** ładuje się z jsDelivr w przypiętej wersji 2.119.0, z sumą kontrolną. Przeglądarka odrzuci plik, gdyby ktoś go podmienił.
