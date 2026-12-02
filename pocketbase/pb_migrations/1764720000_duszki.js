/// <reference path="../pb_data/types.d.ts" />
/* Duszki Czekoloczka: konta przez Discord i tabela kolekcji.
   PocketBase uruchamia ten plik sam przy starcie (raz). Dane logowania do Discorda (Client ID i Secret)
   wpisuje się w panelu PocketBase, nie tutaj. */
migrate((app) => {
  // Konta: tylko logowanie przez Discord. Bez hasła, bez e-maila, awatar jako sam adres (bez pobierania pliku).
  const users = app.findCollectionByNameOrId("users");
  users.passwordAuth.enabled = false;
  users.otp.enabled = false;
  users.mfa.enabled = false;
  users.oauth2.enabled = true;
  // Sesja ważna 30 dni; strona odnawia ją przy każdej wizycie.
  users.authToken.duration = 2592000;
  users.oauth2.mappedFields.name = "name";
  users.oauth2.mappedFields.avatarURL = "avatarUrl";
  users.fields.getByName("email").required = false;
  if (!users.fields.getByName("avatarUrl")) {
    users.fields.add(new TextField({ name: "avatarUrl", max: 300 }));
  }
  // Konto zakłada tylko logowanie przez Discord. Zmieniać konta przez API nie można, usunąć własne można.
  users.listRule = "id = @request.auth.id";
  users.viewRule = "id = @request.auth.id";
  users.createRule = "@request.context = \"oauth2\"";
  users.updateRule = null;
  users.deleteRule = "id = @request.auth.id";
  app.save(users);

  // Kolekcje: jeden wiersz na konto, o tym samym ID co konto.
  const kolekcje = new Collection({
    type: "base",
    name: "kolekcje",
    // Czytać można kolekcje publiczne i własną, ale nie da się pobrać listy wszystkich.
    listRule: null,
    viewRule: "publiczna = true || user = @request.auth.id",
    // Zapisać można tylko własny wiersz: ID wiersza i pole user muszą być ID zalogowanego konta.
    createRule: "@request.auth.collectionName = \"users\" && @request.body.id = @request.auth.id && @request.body.user = @request.auth.id",
    updateRule: "user = @request.auth.id && (@request.body.user:isset = false || @request.body.user = @request.auth.id)",
    deleteRule: "user = @request.auth.id",
    fields: [
      { name: "user", type: "relation", required: true, collectionId: users.id, maxSelect: 1, cascadeDelete: true },
      { name: "nazwa", type: "text", max: 32 },
      { name: "dane", type: "json", maxSize: 20000 },
      { name: "publiczna", type: "bool" },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_kolekcje_user ON kolekcje (user)"],
  });
  app.save(kolekcje);
}, (app) => {
  const kolekcje = app.findCollectionByNameOrId("kolekcje");
  app.delete(kolekcje);
});
