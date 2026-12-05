/// <reference path="../pb_data/types.d.ts" />
/* Synchronizacja kolekcji duszków z kontem Epic dla strony Duszkownik. Opis działania jest w duszki_epic.js.
 * PocketBase uruchamia każdy handler osobno i handler nie widzi zmiennych z tego pliku, dlatego cały kod jest w module wczytywanym przez require. */

// Strona sprawdza tym adresem, czy synchronizacja jest włączona na serwerze.
routerAdd("GET", "/api/duszki/epic", (e) => e.json(200, require(`${__hooks}/duszki_epic.js`).info()));

// Początek logowania: adres strony potwierdzenia w Epic i id do odpytywania.
routerAdd("POST", "/api/duszki/epic/start", (e) => require(`${__hooks}/duszki_epic.js`).start(e));

// Czy osoba już potwierdziła w Epic; jeśli tak, odczyt duszków i zamknięcie sesji Epic.
routerAdd("POST", "/api/duszki/epic/poll", (e) => require(`${__hooks}/duszki_epic.js`).poll(e));

// Co minutę usuwa z pamięci wygasłe logowania i wyniki, także gdy nikt w tym czasie nie synchronizuje. Nazwę zadania sprawdza
// duszki_epic.js (CRON): bez niego wynik nie czeka na stronę. Starszy duszki_epic.js nie ma sweep i niczego nie trzyma, więc wtedy nic nie robi.
cronAdd("duszki-epic-sweep", "* * * * *", () => {
  const m = require(`${__hooks}/duszki_epic.js`);
  if (typeof m.sweep === "function") m.sweep();
});
