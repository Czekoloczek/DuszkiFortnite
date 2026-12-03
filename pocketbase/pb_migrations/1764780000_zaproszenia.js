/// <reference path="../pb_data/types.d.ts" />
/* Wzajemne dodawanie do drużyny. Gdy ktoś doda Cię do drużyny i zgodzi się udostępnić Ci swoją kolekcję, strona zapisuje tu
   zaproszenie (od kogo, dla kogo). Przy następnym wejściu na stronę Twoja przeglądarka dodaje tę osobę do Twojej drużyny.
   Zapisać można tylko zaproszenie od siebie. Zaproszenia widzą i mogą usunąć tylko obie strony, nikt inny nie pobierze ich listy.
   Jedna para osób ma najwyżej jedno zaproszenie w każdą stronę. Usunięcie konta usuwa jego zaproszenia. */
migrate((app) => {
  const users = app.findCollectionByNameOrId("users");
  const zaproszenia = new Collection({
    type: "base",
    name: "zaproszenia",
    listRule: "od = @request.auth.id || dla = @request.auth.id",
    viewRule: "od = @request.auth.id || dla = @request.auth.id",
    createRule: "@request.auth.collectionName = \"users\" && @request.body.od = @request.auth.id && @request.body.dla != @request.auth.id",
    updateRule: null,
    deleteRule: "od = @request.auth.id || dla = @request.auth.id",
    fields: [
      { name: "od", type: "relation", required: true, collectionId: users.id, maxSelect: 1, cascadeDelete: true },
      { name: "dla", type: "relation", required: true, collectionId: users.id, maxSelect: 1, cascadeDelete: true },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
    ],
    indexes: [
      "CREATE UNIQUE INDEX idx_zaproszenia_para ON zaproszenia (od, dla)",
      "CREATE INDEX idx_zaproszenia_dla ON zaproszenia (dla)",
    ],
  });
  app.save(zaproszenia);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("zaproszenia"));
});
