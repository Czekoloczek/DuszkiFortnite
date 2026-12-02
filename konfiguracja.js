/* Konta przez Discord. Dopóki pola są puste, konta są wyłączone i strona działa bez logowania.
   Jak je włączyć: KONTA.md w repozytorium.
   supabaseUrl: adres projektu Supabase, np. "https://abcdefghijklmnop.supabase.co".
   supabaseKey: klucz publiczny projektu (anon albo publishable). Ten klucz może być jawny, dostęp do danych pilnują reguły z supabase.sql.
   ownerId: opcjonalnie ID Twojego konta (widać je na stronie po zalogowaniu, w sekcji Drużyna). Wtedy kolekcja strony zapisuje się na Twoim koncie
   i nie trzeba już ręcznie podmieniać kolekcja.js. */
window.DUSZKI_KONFIG = {
  supabaseUrl: "",
  supabaseKey: "",
  ownerId: ""
};
