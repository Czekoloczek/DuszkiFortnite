/// <reference path="../pb_data/types.d.ts" />
/* Kolekcje na kontach są prywatne, dopóki właściciel sam ich nie udostępni na stronie.
   Poprzednia wersja strony zapisywała każdą kolekcję jako publiczną, więc ten plik raz ustawia wszystkie istniejące jako prywatne. */
migrate((app) => {
  app.db().newQuery("UPDATE kolekcje SET publiczna = 0 WHERE publiczna = 1").execute();
}, (app) => {});
