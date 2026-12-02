# Konta przez Discord

Strona działa bez kont. Po ich włączeniu w nagłówku pojawia się przycisk **Zaloguj przez Discord**:

- Kolekcja zalogowanej osoby zapisuje się w bazie, więc jest taka sama na każdym urządzeniu.
- Link do kolekcji z konta (`#u=…`) pokazuje zawsze jej aktualny stan. Nie trzeba wysyłać nowego po każdej zmianie.
- Opcjonalnie właściciel strony może zapisywać kolekcję strony prosto na swoim koncie, bez ręcznego podmieniania `kolekcja.js`.

Logowanie i bazę obsługuje [Supabase](https://supabase.com), na darmowym planie. Strona dalej jest statyczna na GitHub Pages.

## Włączenie, około 15 minut

### 1. Projekt w Supabase

1. Załóż konto na supabase.com i utwórz nowy projekt (dowolna nazwa, region najlepiej w Europie). Hasło bazy zapisz u siebie, strona go nie potrzebuje.
2. W projekcie otwórz **Project Settings → API** (albo **Data API**) i zanotuj:
   - **Project URL**, np. `https://abcdefghijklmnop.supabase.co`,
   - klucz publiczny **anon** albo **publishable**. Ten klucz jest jawny z założenia. Nie używaj klucza `service_role` ani `secret`.

### 2. Aplikacja na Discordzie

1. Wejdź na [discord.com/developers/applications](https://discord.com/developers/applications) i kliknij **New Application** (np. „Duszki”).
2. W **OAuth2 → Redirects** dodaj adres zwrotny z Supabase. Znajdziesz go w Supabase w **Authentication → Sign In / Providers → Discord** jako **Callback URL**. Wygląda tak: `https://abcdefghijklmnop.supabase.co/auth/v1/callback`. Zapisz zmiany.
3. Skopiuj **Client ID** i **Client Secret** (w **OAuth2**).

### 3. Discord w Supabase

1. W Supabase: **Authentication → Sign In / Providers → Discord**. Włącz, wklej Client ID i Client Secret, zapisz.
2. **Authentication → URL Configuration**:
   - **Site URL**: `https://fortnite.pierdolnik.xyz`
   - **Redirect URLs**: dodaj `https://fortnite.pierdolnik.xyz/`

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

Zatwierdź zmianę. Po minucie na stronie pojawi się przycisk logowania.

### 6. Tryb właściciela (opcjonalnie)

1. Zaloguj się na stronie przez Discord. W sekcji **Drużyna** zobaczysz swoje **ID konta**.
2. Wpisz je jako `ownerId` w `konfiguracja.js` i zatwierdź.
3. Od tej pory, gdy jesteś zalogowany, zmiany w kolekcji „Czekoloczek (strona)” zapisują się od razu na Twoim koncie, a odwiedzający widzą je bez podmieniania `kolekcja.js`. Przy pierwszym zalogowaniu strona przenosi na konto obecny stan z `kolekcja.js`. Plik `kolekcja.js` zostaje jako zapas, gdy konta nie działają.

## Dobrze wiedzieć

- **Co jest w bazie:** nazwa z Discorda (da się zmienić na stronie), adres awatara i stan kolekcji. Kolekcje są publiczne, żeby działały linki i drużyna: kto zna ID konta, zobaczy kolekcję.
- **Wylogowanie** zostawia kolekcję w przeglądarce. Po ponownym zalogowaniu wygrywa nowszy zapis, z konta albo z przeglądarki.
- **Darmowy plan Supabase** może wstrzymać projekt po dłuższym braku ruchu. Wtedy wznawiasz go w panelu Supabase. Dopóki projekt stoi, strona działa jak bez kont.
- **Wyłączenie kont:** wyczyść pola w `konfiguracja.js`.
- **Biblioteka Supabase** ładuje się z jsDelivr w przypiętej wersji 2.119.0, z sumą kontrolną. Przeglądarka odrzuci plik, gdyby ktoś go podmienił.
