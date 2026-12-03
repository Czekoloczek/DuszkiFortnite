/// <reference path="../pb_data/types.d.ts" />
/* Dodawanie do drużyny po nicku. Kolekcję da się znaleźć po nicku tylko wtedy, gdy właściciel ją udostępnia (publiczna)
   i nie wyłączył dodawania po nicku (szukaj). Lista zwraca wyłącznie kolekcje o dokładnie takim nicku, jak w zapytaniu (?nick=),
   więc nie da się pobrać listy wszystkich ani szukać po fragmencie. nick to nazwa w drużynie małymi literami, zapisuje go strona.
   Dodawanie po nicku jest domyślnie włączone, więc ten plik włącza je też w kolekcjach założonych wcześniej i wpisuje im nick.
   Prywatnych kolekcji nie udostępnia: bez udostępnienia nikt ich po nicku nie znajdzie. */
migrate((app) => {
  const kolekcje = app.findCollectionByNameOrId("kolekcje");
  if (!kolekcje.fields.getByName("szukaj")) kolekcje.fields.add(new BoolField({ name: "szukaj" }));
  if (!kolekcje.fields.getByName("nick")) kolekcje.fields.add(new TextField({ name: "nick", max: 64 }));
  kolekcje.listRule = "publiczna = true && szukaj = true && nick != \"\" && nick = @request.query.nick";
  kolekcje.addIndex("idx_kolekcje_nick", false, "nick", "");
  app.save(kolekcje);

  // nick liczy się tak samo jak na stronie (nickKey). Zapis przez SQL nie zmienia czasu ostatniej zmiany kolekcji.
  // Kolekcji strony (dane.strona) nie da się dodać po nicku: każdy widzi ją i tak.
  const nickKey = (s) => Array.from(String(s || "").normalize("NFC").trim().replace(/\s+/g, " ")).slice(0, 32).join("").toLowerCase();
  for (const rec of app.findAllRecords("kolekcje")) {
    let strona = false;
    try { strona = JSON.parse(rec.getString("dane") || "{}").strona === true; } catch (e) {}
    app.db().newQuery("UPDATE kolekcje SET szukaj = {:s}, nick = {:n} WHERE id = {:id}")
      .bind({ s: strona ? 0 : 1, n: strona ? "" : nickKey(rec.getString("nazwa")), id: rec.id })
      .execute();
  }
}, (app) => {
  const kolekcje = app.findCollectionByNameOrId("kolekcje");
  kolekcje.listRule = null;
  kolekcje.removeIndex("idx_kolekcje_nick");
  kolekcje.fields.removeByName("nick");
  kolekcje.fields.removeByName("szukaj");
  app.save(kolekcje);
});
