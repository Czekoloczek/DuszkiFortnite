/* Synchronizacja kolekcji duszków z kontem Epic (Fortnite): kod wspólny dla duszki_epic.pb.js.
 *
 * Epic nie ma publicznego API do duszków. Ten plik robi to samo co otwarte trackery duszków
 * (np. github.com/RTantrumR/FortniteSpriteTracker): korzysta z wewnętrznych usług gry, więc Epic może to w każdej chwili zmienić.
 *
 * Przebieg:
 *  1. start: serwer prosi Epic o logowanie urządzenia (klient Fortnite na Switcha, jedyny, który to umie) i dostaje adres
 *     strony potwierdzenia oraz kod urządzenia. Kod urządzenia zostaje na serwerze, przeglądarka dostaje tylko losowe id.
 *     Epic zawsze prosi tam o logowanie od nowa (PROMPT niżej).
 *  2. Osoba loguje się na stronie Epic i potwierdza.
 *  3. poll: serwer odbiera token, wymienia go na token klienta PC (tylko ten przyjmuje usługa z duszkami), bierze token EOS
 *     i czyta inwentarz duszków („relics” w usłudze magpie): znane moduły (MODULES) i moduły, o które prosi strona (mods w zapytaniu
 *     poll). Nowy sezon duszków to nowy moduł, więc wystarczy dopisać jego id na stronie, bez zmiany tego pliku. Magpie odpowiada
 *     tylko na zapytania z filtrem modułów (bez filtra: 400 validation_failure). Gdy odrzuci zapytanie o wszystkie moduły naraz,
 *     serwer pyta o każdy osobno (readModules). Z profilu gry (athena) bierze misje ze skrzyniami, bo z nich
 *     gra liczyła skrzynie w zakładce Treasure Hunt, a ze statystyk liczbę meczów mini-sezonu (od SEASON_START do SEASON_END).
 *     Potem od razu zamyka obie sesje Epic.
 *     Kod urządzenia działa tylko raz, więc wynik (albo błąd) czeka na stronę jeszcze przez KEEP: gdy odpowiedź nie dotrze
 *     (np. telefon uśpi kartę), następne pytanie strony dostaje ten sam wynik zamiast „logowanie wygasło”. Gdy strona potwierdzi
 *     odbiór wyniku albo błędu (poll z ack), znika on z pamięci od razu.
 *     Wynik czeka tylko wtedy, gdy działa sprzątanie co minutę (zadanie z duszki_epic.pb.js). Bez niego, np. przy starym pliku
 *     duszki_epic.pb.js, serwer kończy logowanie zaraz po odpowiedzi, jak dawniej, i niczego nie trzyma.
 *  4. sweep (co minutę z duszki_epic.pb.js i przy każdym starcie): przegląda wszystkie stany w pamięci i usuwa te po terminie.
 *     Gdy wyników z danymi konta jest więcej niż MAX_KEPT, te, które wygasłyby najwcześniej, zamienia na krótki błąd 410
 *     z wyjaśnieniem, a z błędów zostawia najwyżej MAX_FAILS.
 *
 * Tokeny Epic nigdy nie wychodzą z serwera i nie są nigdzie zapisywane. Przeglądarka dostaje tylko nazwę konta, listę duszków,
 * liczniki misji (ze skrzyniami w całości, pozostałe w skrócie), liczbę meczów i krótkie opisy błędów Epic (krok, kod HTTP, kod błędu).
 * Ta sama odpowiedź leży w pamięci serwera (nie w bazie) pod losowym id, które zna tylko strona: do potwierdzenia odbioru przez stronę,
 * a najdłużej KEEP i minutę do sprzątania, razem do 10 minut. Id (32 losowe znaki) jest jedynym kluczem do tej odpowiedzi, tak jak
 * wcześniej do samego logowania: strona dostaje je tylko w odpowiedzi na start i wysyła tylko w treści zapytań POST, nie w adresie.
 */

const ACCOUNT = $os.getenv("DUSZKI_EPIC_ACCOUNT") || "https://account-public-service-prod.ol.epicgames.com";
const EOS = $os.getenv("DUSZKI_EPIC_EOS") || "https://api.epicgames.dev";
const MAGPIE = $os.getenv("DUSZKI_EPIC_MAGPIE") || "https://fngw-svc-gc-livefn.ol.epicgames.com";
const MCP = $os.getenv("DUSZKI_EPIC_MCP") || "https://fngw-mcp-gc-livefn.ol.epicgames.com";
const STATS = $os.getenv("DUSZKI_EPIC_STATS") || "https://statsproxy-public-service-live.ol.epicgames.com";
const SEASON_START = Date.UTC(2026, 10, 1) / 1000; // mini-sezon Treasure Hunters od 1 listopada 2026
/* Koniec mini-sezonu: 5 grudnia 2026 po finale, przed aktualizacją 44.00 (Rozdział 8). Licznik meczów na stronie dotyczy mini-sezonu,
 * więc mecze z nowego sezonu się do niego nie liczą. Odpowiedź podaje tę chwilę (mend), żeby strona wiedziała, że mecze są ucięte. */
const SEASON_END = Date.UTC(2026, 11, 5, 21, 0) / 1000;
const DEPLOYMENT = "62a9473a2dca46b29ccf17577fcf42d7"; // Fortnite na żywo

/* Publiczne identyfikatory klientów gry („id:sekret” w base64). Są w plikach gry i w każdym takim trackerze, to nie są sekrety tej strony.
 * fortniteNewSwitchGameClient umie logowanie urządzenia, fortnitePCGameClient jest jedynym, który przyjmuje usługa z duszkami. */
const SWITCH = "OThmN2U0MmMyZTNhNGY4NmE3NGViNDNmYmI0MWVkMzk6MGEyNDQ5YTItMDAxYS00NTFlLWFmZWMtM2U4MTI5MDFjNGQ3";
const PC = "ZWM2ODRiOGM2ODdmNDc5ZmFkZWEzY2IyYWQ4M2Y1YzY6ZTFmMzFjMjExZjI4NDEzMTg2MjYyZDM3YTEzZmM4NGQ=";

/* Moduły duszków w magpie (ModuleId nagród duszków w plikach gry): mini-sezon Treasure Hunters (Delilah), sezon 4 (Override, CosmicThunder),
 * sezon 3 (OrangeRemote) i Rozdział 8, sezon 1 (TurtlePecan). */
const MODULES = ["05b7e211-c684-4622-a9e2-10e6ede94d60", "828c9446-3eb8-497e-a282-d95b92243c14", "70329e8f-f377-4a73-90cf-76b7ace87a07",
  "9cdd0076-97b9-428c-913a-acb19654245e"];
const EXTRA_MAX = 8; // najwyżej tyle modułów spoza MODULES, o które prosi strona (mods w zapytaniu poll)
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const FORM = "application/x-www-form-urlencoded";
const KEY = "duszki-epic:";      // + id: stan logowania, a potem jego wynik albo błąd (JSON, z własnym terminem exp)
const LIMIT = "duszki-epic-rl:"; // + IP + ":" + numer okna WINDOW: czasy startów z tego okna (JSON)
const WINDOW = 10 * 60 * 1000;   // okno limitu startów na IP
const MAX_ACTIVE = 40;           // logowań w toku naraz; gotowe wyniki się nie liczą, bo już nie pytają Epic
const MAX_KEPT = 50;             // gotowych wyników z danymi konta czekających naraz na stronę; nadmiar zamienia się w krótki błąd (CUT)
const MAX_FAILS = 500;           // błędów czekających naraz na stronę (każdy to kilkaset bajtów); nadmiar sprzątanie usuwa
const CRON = "duszki-epic-sweep"; // zadanie sprzątania z duszki_epic.pb.js (ta sama nazwa tam)
const CUT = {status: 410, error: "evicted", message: "Wynik logowania został już usunięty z serwera, bo czekało tam naraz zbyt wiele wyników. Zacznij jeszcze raz.", detail: ""};
const KEEP = 9 * 60 * 1000;      // tyle wynik zużytego logowania czeka na stronę; sprzątanie co minutę usuwa go najpóźniej minutę później
const BUSY = 60 * 1000;          // tyle inne zapytania czekają na to, które właśnie pyta Epic o kod (samo pytanie trwa najwyżej 25 s)

/* Logowanie na stronie Epic zawsze od nowa: "login" prosi o hasło (i o kod z e-maila, jeśli konto go wymaga). Z "pass_through"
 * (sesja Epic z przeglądarki) strona Epic po „Potwierdź” wraca do pola z kodem i znowu prosi o potwierdzenie, bez końca,
 * więc serwer go nie używa, nawet gdy prosi o to starsza strona. */
const PROMPT = "login";

const form = o => Object.keys(o).map(k => encodeURIComponent(k) + "=" + encodeURIComponent(o[k])).join("&");
const readJSON = (s, dflt) => { try { const v = JSON.parse(s); return v == null ? dflt : v; } catch (err) { return dflt; } };

class Fail {
  constructor(status, error, message, detail) { this.status = status; this.error = error; this.message = message; this.detail = detail || ""; }
}

/* Jedno zapytanie do Epic. Zwraca {status, data}; data to sparsowany JSON albo null. */
function call(method, url, headers, body) {
  let res;
  try {
    res = $http.send({method: method, url: url, headers: Object.assign({"User-Agent": "Duszkownik/1.0"}, headers || {}), body: body || "", timeout: 25});
  } catch (err) {
    throw new Fail(502, "unreachable", "Nie udało się połączyć z Epic. Spróbuj za chwilę.", String(err).slice(0, 160));
  }
  let data = null;
  try { data = res.json; } catch (err) { data = null; }
  return {status: res.statusCode, data: data};
}

const codeOf = r => String((r && r.data && r.data.errorCode) || "");

/* Błąd Epic na danym kroku: przyjazny komunikat dla strony i krótki opis (krok, kod HTTP, kod błędu) do logów. Bez tokenów. */
function epicFail(step, r) {
  const code = codeOf(r), detail = step + ": HTTP " + r.status + (code ? " " + code : "");
  try { $app.logger().warn("Duszkownik: synchronizacja z Epic", "detail", detail); } catch (err) {}
  if (/throttled|rate_limit/.test(code) || r.status === 429) return new Fail(429, "throttled", "Epic ogranicza teraz liczbę prób. Spróbuj za minutę.", detail);
  if (/client_disabled|client_not_found|invalid_client/.test(code)) return new Fail(503, "blocked", "Epic zablokował ten sposób logowania. Synchronizacja chwilowo nie działa.", detail);
  if (r.status >= 500 || !r.status) return new Fail(502, "epic_down", "Epic nie odpowiada. Spróbuj za chwilę.", detail);
  return new Fail(502, "epic", "Epic odrzucił zapytanie (" + step + "). Spróbuj jeszcze raz za chwilę.", detail);
}

/* Tokeny użytkownika w formacie eg1 (tak jak w grze); token samego klienta (client_credentials) bez tego pola. */
function token(basic, fields) {
  const f = fields.grant_type === "client_credentials" ? fields : Object.assign({}, fields, {token_type: "eg1"});
  return call("POST", ACCOUNT + "/account/api/oauth/token", {"Authorization": "basic " + basic, "Content-Type": FORM}, form(f));
}

/* Ten sam użytkownik w innym kliencie gry, przez jednorazowy kod wymiany. */
function exchangeTo(tok, basic) {
  const ex = call("GET", ACCOUNT + "/account/api/oauth/exchange", {"Authorization": "bearer " + tok.access_token});
  if (ex.status !== 200 || !ex.data || !ex.data.code) throw epicFail("kod wymiany", ex);
  const t = token(basic, {grant_type: "exchange_code", exchange_code: ex.data.code});
  if (t.status !== 200 || !t.data || !t.data.access_token) throw epicFail("logowanie klienta PC", t);
  return t.data;
}

function eosToken(pc) {
  const r = call("POST", EOS + "/auth/v1/oauth/token", {"Authorization": "basic " + PC, "Content-Type": FORM}, form({
    grant_type: "external_auth", external_auth_type: "epicgames_access_token", external_auth_token: pc.access_token,
    deployment_id: DEPLOYMENT, nonce: $security.randomStringWithAlphabet(16, "0123456789abcdef")
  }));
  if (r.status !== 200 || !r.data || !r.data.access_token) throw epicFail("token EOS", r);
  return r.data;
}

/* Inwentarz z podanych modułów. Magpie odpowiada tylko na zapytania z filtrem modułów, bez niego zwraca 400 (validation_failure). */
function inventory(eos, accountId, mods, step) {
  const flt = mods.map(m => m + ":*").join(",");
  const url = MAGPIE + "/api/magpie/v2/deployment/" + DEPLOYMENT + "/domain/FN1/account/" + encodeURIComponent(accountId) +
    "/workspace/default/linkMode/live/inventory?moduleFilters=" + encodeURIComponent(flt) + "&includeMetadata=true";
  const r = call("GET", url, {"Authorization": "Bearer " + eos.access_token}); // magpie chce „Bearer” wielką literą
  if (r.status !== 200 || !r.data) throw epicFail(step, r);
  return r.data.inventory || [];
}

/* Moduły spoza MODULES, o które prosi strona (mods w zapytaniu poll): tylko id w formacie UUID, bez powtórzeń, najwyżej EXTRA_MAX.
 * Lista przechodzi przez JSON, bo PocketBase podaje tablicę z treści zapytania jako obiekt Go. */
function wanted(list) {
  const arr = readJSON(JSON.stringify(list === undefined ? null : list), []), out = [];
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < arr.length && i < 64 && out.length < EXTRA_MAX; i++) {
    const m = typeof arr[i] === "string" ? arr[i].toLowerCase() : "";
    if (UUID.test(m) && MODULES.indexOf(m) < 0 && out.indexOf(m) < 0) out.push(m);
  }
  return out;
}

/* Moduły z duszkami: MODULES i te od strony (nowy sezon duszków to nowy moduł, a strona zna jego id wcześniej niż ten plik).
 * Najpierw jedno zapytanie o wszystkie. Gdy Epic je odrzuci, serwer pyta o każdy moduł osobno, żeby jeden moduł, którego magpie
 * nie przyjmie (np. nowy albo o złym id), nie zabrał pozostałych: tego jednego wtedy nie ma, a krótki opis trafia do diag.
 * Błąd całości tylko wtedy, gdy nie uda się żaden moduł z MODULES. Przy ograniczeniu liczby zapytań (throttled), awarii Epic albo
 * braku połączenia serwer nie pyta drugi raz, a gdy zdarzy się to przy pytaniu o moduły osobno, przerywa i oddaje ten błąd zamiast
 * części kolekcji. ok: moduły, na które Epic odpowiedział (pusty moduł też, choć nie ma go w mods). */
function readModules(eos, accountId, extra, diag) {
  const all = MODULES.concat(extra);
  try { return {mods: pack(inventory(eos, accountId, all, "lista duszków"), all), ok: all}; }
  catch (err) {
    if (!(err instanceof Fail) || err.error !== "epic") throw err;
    diag.push(String(err.detail) + ", pytam o każdy moduł osobno");
    const mods = {}, ok = [];
    all.forEach(m => {
      try { Object.assign(mods, pack(inventory(eos, accountId, [m], "moduł " + m.slice(0, 8)), [m])); ok.push(m); }
      catch (e2) {
        if (!(e2 instanceof Fail) || e2.error !== "epic") throw e2;
        diag.push(String(e2.detail || "moduł " + m.slice(0, 8) + ": błąd"));
      }
    });
    if (!ok.some(m => MODULES.indexOf(m) >= 0)) throw err;
    return {mods: mods, ok: ok};
  }
}

/* Misje z profilu gry (athena), w których jest mowa o skrzyniach: w nazwie misji, jej celów albo paczki misji (challenge bundle).
 * Z takich misji gra liczy skrzynie w zakładce Treasure Hunt (zwykłe do 1000, rzadkie i skrzynie duszków do 100). Epic nie podaje ich nazw
 * w czytelnej formie (Treasure Hunt ma w plikach gry nazwę „Delilah”), więc wracają wszystkie pasujące z licznikami celów, a którą jest która, rozpoznaje strona. Pozostałe misje z licznikami
 * wracają w skrócie (other), żeby dało się sprawdzić, czy strona dobrze rozpoznaje liczniki. Błąd tu nie przerywa pobierania duszków:
 * wtedy wraca null, a krótki opis błędu trafia do diag. */
function chestQuests(tok, accountId, diag) {
  let r;
  try {
    r = call("POST", MCP + "/fortnite/api/game/v2/profile/" + encodeURIComponent(accountId) + "/client/QueryProfile?profileId=athena&rvn=-1",
      {"Authorization": "bearer " + tok.access_token, "Content-Type": "application/json"}, "{}");
  } catch (err) { if (diag) diag.push("misje: " + ((err && err.detail) || "brak połączenia")); return null; }
  const ch = r.data && r.data.profileChanges, prof = ch && ch[0] && ch[0].profile;
  if (r.status !== 200 || !prof) { const f = epicFail("misje", r); if (diag) diag.push(f.detail); return null; }
  const items = prof.items || {}, bundles = {}, out = [], other = [];
  let n = 0, cut = 0;
  Object.keys(items).forEach(id => {
    const t = String((items[id] || {}).templateId || "");
    if (/^challengebundle:/i.test(t)) bundles[id] = t.slice(16, 116);
  });
  Object.keys(items).forEach(id => {
    const it = items[id] || {}, t = String(it.templateId || "");
    if (!/^quest:/i.test(t)) return;
    n++;
    const a = it.attributes || {}, c = {};
    Object.keys(a).forEach(k => {
      const v = Math.floor(Number(a[k]));
      if (/^completion_/i.test(k) && isFinite(v) && v >= 0 && Object.keys(c).length < 8) c[k.slice(11, 91)] = Math.min(v, 999999);
    });
    if (!Object.keys(c).length) return;
    const b = bundles[String(a.challenge_bundle_id || "")] || "";
    if (/chest|treasure|relic|booty|pirate|container|loot|delilah/i.test(t + " " + b + " " + Object.keys(c).join(" "))) {
      if (out.length < 120) out.push({t: t.slice(6, 106), b: b, s: String(a.quest_state || "").slice(0, 16), c: c});
    } else if (other.length < 400) {
      other.push(t.slice(6, 106) + (b ? " [" + b + "]" : "") + " " + Math.max.apply(null, Object.keys(c).map(k => c[k])));
    } else cut++;
  });
  if (!out.length && diag) diag.push("misje: " + n + " misji w profilu, żadna ze skrzyniami");
  if (cut && diag) diag.push("misje: lista pozostałych ucięta, pominięto " + cut);
  return {list: out, other: other};
}

/* Mecze Battle Royale z mini-sezonu ze statystyk gry: suma wszystkich trybów i sterowań. Gdy Epic ich nie poda
 * (np. statystyki ukryte w ustawieniach konta), wraca null, a krótki opis trafia do diag. */
function matches(tok, accountId, diag) {
  let r;
  try {
    r = call("GET", STATS + "/statsproxy/api/statsv2/account/" + encodeURIComponent(accountId) + "?startTime=" + SEASON_START + "&endTime=" + Math.min(Math.floor(Date.now() / 1000), SEASON_END),
      {"Authorization": "bearer " + tok.access_token});
  } catch (err) { if (diag) diag.push("statystyki: " + ((err && err.detail) || "brak połączenia")); return null; }
  if (r.status !== 200 || !r.data || !r.data.stats) { const f = epicFail("statystyki", r); if (diag) diag.push(f.detail); return null; }
  let n = 0, seen = false;
  const keys = Object.keys(r.data.stats);
  keys.forEach(k => {
    const v = Math.floor(Number(r.data.stats[k]));
    if (/^br_matchesplayed_/i.test(k) && isFinite(v) && v > 0) { n += v; seen = true; }
  });
  if (!seen && diag) diag.push("statystyki: brak pól br_matchesplayed_* wśród " + keys.length);
  return seen ? Math.min(n, 999999) : null;
}

/* Zamknięcie sesji Epic; błąd tu niczego nie psuje, token i tak wygasa sam. */
function kill(tok) {
  if (!tok || !tok.access_token) return;
  try { call("DELETE", ACCOUNT + "/account/api/oauth/sessions/kill/" + encodeURIComponent(tok.access_token), {"Authorization": "bearer " + tok.access_token}); } catch (err) {}
}

/* Z odpowiedzi magpie tylko to, czego potrzebuje strona: {moduł: {n: {duszek: liczba}, m: {duszek: [opanowany 0/1, PD]}}}.
 * mods: moduły, o które pytało zapytanie; wpisy z innych modułów serwer pomija. */
function pack(inv, mods) {
  const out = {};
  for (let i = 0; i < inv.length; i++) {
    const m = inv[i] || {}, mod = String(m.moduleId || "").split(":")[0];
    if (mods.indexOf(mod) < 0) continue;
    const o = out[mod] || (out[mod] = {n: {}, m: {}});
    const counts = m.counts || {}, meta = m.entitlementMetadata || {};
    Object.keys(counts).forEach(r => {
      const c = Math.floor(Number(counts[r]));
      if (isFinite(c) && c > 0 && Object.keys(o.n).length < 400) o.n[String(r).slice(0, 80)] = Math.min(c, 999999);
    });
    Object.keys(meta).forEach(r => {
      let x = meta[r];
      if (typeof x === "string") x = readJSON(x, null);
      if (!x || typeof x !== "object" || Object.keys(o.m).length >= 400) return;
      const xp = Math.floor(Number(x.xp));
      o.m[String(r).slice(0, 80)] = [x.ml ? 1 : 0, isFinite(xp) && xp > 0 ? Math.min(xp, 9999999) : 0];
    });
  }
  return out;
}

/* Najwyżej max startów na IP w ostatnich WINDOW. Za reverse proxy bez ustawionego „trusted proxy” wszyscy mają jedno IP, dlatego limit jest szczodry.
 * Starty leżą osobno dla każdego okna WINDOW: liczą się te z bieżącego i poprzedniego okna, młodsze niż WINDOW. Do starszych okien nikt już
 * nie zapisuje, więc sprzątanie usuwa je bez ryzyka, że skasuje świeży start. Start zapisuje się jednym krokiem (setFunc). */
const times = v => { const x = readJSON(v, []); return Array.isArray(x) ? x : []; };
function allow(ip, max) {
  const store = $app.store(), now = Date.now(), w = Math.floor(now / WINDOW), base = LIMIT + ip + ":";
  const before = times(store.get(base + (w - 1))).filter(t => now - t < WINDOW).length;
  let ok = false;
  store.setFunc(base + w, old => {
    const list = times(old);
    ok = before + list.length < max;
    if (ok) list.push(now);
    return JSON.stringify(list);
  });
  return ok;
}

/* Do kiedy stan logowania jest ważny: do swojego terminu, a gdy zapytanie właśnie pyta Epic o kod, także do końca tego pytania.
 * Ważny jest tylko przed tą chwilą, tak samo dla poll, claim i sprzątania. */
const until = s => s.busy ? Math.max(s.exp, s.busy + BUSY) : s.exp;
const alive = (s, now) => !!s && now < until(s);

/* Sprzątanie: przegląda wszystkie stany logowań w pamięci i usuwa te po terminie, a z limitów startów okna starsze niż poprzednie.
 * Każdy stan ma swój termin, więc żaden nie zostaje w pamięci dłużej, nawet gdy kilka zapytań zmienia go naraz. Wyników z danymi
 * konta zostaje najwyżej MAX_KEPT: ponad tę liczbę te, które wygasłyby najwcześniej, zamienia na krótki błąd CUT (strona dowie się,
 * dlaczego wyniku już nie ma), a błędów zostaje najwyżej MAX_FAILS.
 * Zwraca, ile logowań jest w toku (także tych, przy których serwer jeszcze czyta kolekcję). */
function sweep() {
  const store = $app.store(), keys = store.keys(), now = Date.now(), done = [], fails = [];
  let live = 0;
  for (let i = 0; i < keys.length; i++) {
    const k = String(keys[i]);
    if (k.indexOf(KEY) === 0) {
      /* Sprawdza i usuwa stan w jednym kroku (change), więc zapis innego zapytania nie wejdzie między sprawdzenie a usunięcie. */
      let s = null;
      change(k, old => { s = readJSON(old, null); return alive(s, now) ? old : null; });
      if (!alive(s, now)) continue;
      if (s.done) done.push([s.exp, k]);
      else if (s.fail) fails.push([s.exp, k]);
      else live++;
    } else if (k.indexOf(LIMIT) === 0 && !(Number(k.slice(k.lastIndexOf(":") + 1)) >= Math.floor(now / WINDOW) - 1)) {
      store.remove(k);
    }
  }
  /* Najpierw te, które wygasną najpóźniej. Gotowy wynik i błąd zmienia już tylko potwierdzenie odbioru (usuwa je), więc wynik
   * zamienia się na CUT (i liczy się do błędów) tylko wtedy, gdy wciąż jest wynikiem, a błąd można usunąć bez blokady. */
  const late = (a, b) => b[0] - a[0];
  done.sort(late).slice(MAX_KEPT).forEach(x => {
    let cut = false;
    change(x[1], old => { const t = readJSON(old, null); cut = !!t && !!t.done; return cut ? JSON.stringify({fail: CUT, exp: t.exp}) : old; });
    if (cut) fails.push(x);
  });
  fails.sort(late).slice(MAX_FAILS).forEach(x => store.remove(x[1]));
  return live;
}

const save = (id, s) => $app.store().set(KEY + id, JSON.stringify(s));

/* Zmienia stan w jednym kroku, pod blokadą pamięci serwera (setFunc). setFunc zostawia klucz z pustą wartością, gdy funkcja zwróci null
 * albo gdy klucza już nie było, więc pusty klucz zaraz potem usuwa. Do pustego stanu nikt już nic nie zapisze (claim, settle
 * i sprzątanie zmieniają tylko istniejący stan, a start bierze nowe id), więc usunięcie po zdjęciu blokady niczego nie gubi.
 * Funkcja w setFunc nie może sięgać do pamięci serwera, bo czekałaby na tę samą blokadę. */
function change(k, fn) {
  const store = $app.store();
  store.setFunc(k, fn);
  if (store.get(k) == null) store.remove(k);
}

/* Zajmuje logowanie dla tego zapytania, gdy to już pora zapytać Epic o kod, a nikt inny właśnie nie pyta. Zmiana idzie w jednym
 * kroku (change), więc logowanie zajmuje naraz tylko jedno zapytanie. Zwraca zajęty stan albo null. */
function claim(id) {
  let got = null;
  change(KEY + id, old => {
    const s = readJSON(old, null), now = Date.now();
    if (!alive(s, now) || s.done || s.fail || s.used || now < s.next || (s.busy && now - s.busy < BUSY)) return old;
    got = Object.assign({}, s, {next: now + s.every, busy: now});
    return JSON.stringify(got);
  });
  return got;
}

/* Zapisuje następny stan logowania, a z null kończy logowanie i usuwa je z pamięci. Tylko gdy logowanie jest wciąż ważne
 * i należy do tego zapytania: jest przez nie zajęte (busy) albo czeka na jego wynik (own). Inaczej nic nie zmienia, więc spóźnione
 * zapytanie nie zastąpi wyniku zapisanego przez inne, nie przedłuży wygasłego logowania ani nie przywróci usuniętego przez sprzątanie.
 * Zwraca, czy zapisało. */
function settle(id, mine, next) {
  let ok = false;
  if (!$app.store().has(KEY + id)) return false;
  change(KEY + id, old => {
    const s = readJSON(old, null);
    ok = alive(s, Date.now()) && (s.busy === mine.busy || s.own === mine.busy);
    return ok ? (next ? JSON.stringify(next) : null) : old;
  });
  return ok;
}

const send = (e, f) => e.json(f.status, {error: f.error, message: f.message, detail: f.detail});

/* Czy działa sprzątanie co minutę. Bez niego (stary plik duszki_epic.pb.js) wynik nie czeka na stronę, bo nic by go nie usunęło. */
function sweeping() {
  try { return $app.cron().jobs().some(j => j.id() === CRON); } catch (err) { return false; }
}

/* modules: moduły, które serwer czyta zawsze, mods: czyta też moduły, o które prosi strona, keep: czy trzyma wynik na wypadek
 * zgubionej odpowiedzi. KONTA.md każe sprawdzić te pola po aktualizacji. */
function info() {
  return {ok: true, v: 1, modules: MODULES, mods: true, chests: true, keep: sweeping()};
}

function start(e) {
  try {
    if (!allow(e.realIP(), 20)) throw new Fail(429, "limit", "Za dużo prób synchronizacji. Spróbuj za kilka minut.");
    if (sweep() >= MAX_ACTIVE) throw new Fail(429, "busy", "Za dużo osób synchronizuje teraz kolekcję. Spróbuj za kilka minut.");
    const cc = token(SWITCH, {grant_type: "client_credentials"});
    if (cc.status !== 200 || !cc.data || !cc.data.access_token) throw epicFail("start logowania", cc);
    const da = call("POST", ACCOUNT + "/account/api/oauth/deviceAuthorization", {"Authorization": "bearer " + cc.data.access_token, "Content-Type": FORM}, form({prompt: PROMPT}));
    if (da.status !== 200 || !da.data || !da.data.device_code) throw epicFail("start logowania", da);
    const now = Date.now(), ttl = Math.max(60, Math.min(Number(da.data.expires_in) || 600, 1800));
    const every = Math.max(3, Math.min(Number(da.data.interval) || 10, 30)) * 1000;
    const id = $security.randomString(32);
    save(id, {dc: da.data.device_code, exp: now + ttl * 1000, every: every, next: now + every, busy: 0});
    /* prompt: strony z poprzedniej wersji dobierają po nim opis kroków. */
    return e.json(200, {id: id, url: da.data.verification_uri_complete || da.data.verification_uri || "", code: da.data.user_code || "", interval: every / 1000, expires: ttl, prompt: PROMPT});
  } catch (f) {
    if (f instanceof Fail) return send(e, f);
    throw f;
  }
}

function poll(e) {
  let body = {};
  try { body = e.requestInfo().body || {}; } catch (err) { body = {}; }
  const id = String(body.id || "");
  if (!/^[A-Za-z0-9]{32}$/.test(id)) return send(e, new Fail(400, "bad_request", "Nieprawidłowe zapytanie."));
  const store = $app.store(), s = readJSON(store.get(KEY + id), null);
  /* Strona potwierdza, że dostała wynik albo błąd: znika z pamięci od razu, zamiast czekać KEEP na wypadek zgubionej odpowiedzi. */
  if (body.ack) {
    if (s && (s.done || s.fail)) store.remove(KEY + id); // gotowy wynik i błąd już się nie zmieniają, więc można je usunąć bez blokady
    return e.json(200, {state: "gone"});
  }
  /* Po terminie 410, bez żadnego zapisu w pamięci: wygasły stan usuwa sprzątanie. Gdy inne zapytanie właśnie pyta Epic o ten kod,
   * stan czeka na jego wynik albo błąd (niżej „czekam”). */
  if (!alive(s, Date.now())) return send(e, new Fail(410, "expired", "Logowanie w Epic wygasło. Zacznij jeszcze raz."));
  /* Logowanie już się skończyło: ta sama odpowiedź jeszcze raz, bo poprzednia mogła nie dotrzeć do strony. */
  if (s.done) return e.json(200, s.done);
  if (s.fail) return send(e, new Fail(s.fail.status, s.fail.error, s.fail.message, s.fail.detail));
  /* Kod urządzenia jest już zużyty i serwer jeszcze czyta kolekcję: strona czeka, a Epic nie dostaje drugi raz tego samego kodu. */
  if (s.used) return e.json(200, {state: "pending"});
  /* Epic pozwala pytać nie częściej niż co kilka sekund, a o kod pyta naraz tylko jedno zapytanie. Pozostałe dostają od razu „czekam”. */
  const mine = claim(id);
  if (!mine) return e.json(200, {state: "pending"});

  let sw = null, pc = null, used = false, saved = false;
  try {
    const t = token(SWITCH, {grant_type: "device_code", device_code: mine.dc});
    if (t.status !== 200 || !t.data || !t.data.access_token) {
      const code = codeOf(t);
      if (/authorization_pending|slow_down/.test(code)) {
        settle(id, mine, Object.assign({}, mine, {next: Date.now() + mine.every * (/slow_down/.test(code) ? 2 : 1), busy: 0}));
        return e.json(200, {state: "pending"});
      }
      settle(id, mine, null);
      if (/expired|not_found|invalid_grant/.test(code)) throw new Fail(410, "expired", "Logowanie w Epic wygasło albo zostało anulowane. Zacznij jeszcze raz.");
      if (/denied|cancel|declin/.test(code)) throw new Fail(403, "denied", "Logowanie w Epic zostało odrzucone.");
      throw epicFail("logowanie", t);
    }
    /* Kod urządzenia jest już zużyty. Od teraz wynik albo błąd czeka na stronę przez KEEP (gdy działa sprzątanie), o ile logowanie
     * wciąż należy do tego zapytania. Jeśli nie (np. wygasło albo sprzątanie już je usunęło), zapytanie kończy się 410, a sesje Epic
     * i tak się zamykają (finally). */
    sw = t.data;
    used = true;
    if (!settle(id, mine, {used: 1, own: mine.busy, exp: Date.now() + KEEP})) throw new Fail(410, "expired", "Logowanie w Epic wygasło. Zacznij jeszcze raz.");
    pc = exchangeTo(sw, PC);
    const eos = eosToken(pc);
    const acc = sw.account_id || pc.account_id, diag = [], rd = readModules(eos, acc, wanted(body.mods), diag);
    const q = chestQuests(pc, acc, diag), m = matches(pc, acc, diag);
    /* mq: moduły, które serwer odczytał. Po nim strona poznaje, czy serwer czytał moduł bieżącego sezonu (pusty moduł nie trafia do mods). */
    const out = {state: "done", name: String(sw.displayName || pc.displayName || "").slice(0, 64), mods: rd.mods, mq: rd.ok,
      quests: q ? q.list : null, qx: q ? q.other : null, matches: m, mend: SEASON_END, diag: diag.map(d => String(d).slice(0, 200))};
    /* Bez sprzątania co minutę (stary duszki_epic.pb.js) wynik nie czeka na stronę: logowanie kończy się tu, jak dawniej. */
    settle(id, mine, sweeping() ? {done: out, exp: Date.now() + KEEP} : null);
    saved = true; // błąd przy wysyłaniu odpowiedzi nie może zastąpić zapisanego wyniku
    return e.json(200, out);
  } catch (f) {
    if (used && !saved) {
      const g = f instanceof Fail ? f : new Fail(500, "server", "Serwer kont nie odczytał kolekcji. Spróbuj jeszcze raz.");
      settle(id, mine, sweeping() ? {fail: {status: g.status, error: g.error, message: g.message, detail: g.detail}, exp: Date.now() + KEEP} : null);
    }
    if (f instanceof Fail) return send(e, f);
    throw f;
  } finally {
    kill(pc);
    kill(sw);
  }
}

module.exports = {info: info, start: start, poll: poll, sweep: () => { sweep(); }, pack: pack, chestQuests: chestQuests, matches: matches};
