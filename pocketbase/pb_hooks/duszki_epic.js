/* Synchronizacja kolekcji duszków z kontem Epic (Fortnite): kod wspólny dla duszki_epic.pb.js.
 *
 * Epic nie ma publicznego API do duszków. Ten plik robi to samo co otwarte trackery duszków
 * (np. github.com/RTantrumR/FortniteSpriteTracker): korzysta z wewnętrznych usług gry, więc Epic może to w każdej chwili zmienić.
 *
 * Przebieg:
 *  1. start: serwer prosi Epic o logowanie urządzenia (klient Fortnite na Switcha, jedyny, który to umie) i dostaje adres
 *     strony potwierdzenia oraz kod urządzenia. Kod urządzenia zostaje na serwerze, przeglądarka dostaje tylko losowe id.
 *     Strona wybiera, czy Epic ma wymagać logowania od nowa (PROMPTS niżej).
 *  2. Osoba loguje się na stronie Epic i potwierdza.
 *  3. poll: serwer odbiera token, wymienia go na token klienta PC (tylko ten przyjmuje usługa z duszkami), bierze token EOS
 *     i czyta inwentarz duszków („relics” w usłudze magpie). Z profilu gry (athena) bierze misje ze skrzyniami, bo z nich gra liczy
 *     skrzynie w zakładce Treasure Hunt, a ze statystyk liczbę meczów od początku mini-sezonu. Potem od razu zamyka obie sesje Epic.
 *     Kod urządzenia działa tylko raz, więc wynik (albo błąd) czeka na stronę jeszcze przez KEEP: gdy odpowiedź nie dotrze
 *     (np. telefon uśpi kartę), następne pytanie strony dostaje ten sam wynik zamiast „logowanie wygasło”. Gdy strona potwierdzi
 *     odbiór wyniku (poll z ack), wynik znika z pamięci od razu.
 *  4. sweep (co minutę z duszki_epic.pb.js i przy każdym starcie): przegląda wszystkie stany w pamięci i usuwa te po terminie,
 *     a gdy gotowych wyników i błędów jest więcej niż MAX_KEPT, także te, które wygasłyby najwcześniej.
 *
 * Tokeny Epic nigdy nie wychodzą z serwera i nie są nigdzie zapisywane. Przeglądarka dostaje tylko nazwę konta, listę duszków,
 * liczniki misji (ze skrzyniami w całości, pozostałe w skrócie), liczbę meczów i krótkie opisy błędów Epic (krok, kod HTTP, kod błędu).
 * Ta sama odpowiedź leży w pamięci serwera (nie w bazie) pod losowym id, które zna tylko strona: do potwierdzenia odbioru przez stronę,
 * a najdłużej KEEP i minutę do sprzątania, razem do 10 minut.
 */

const ACCOUNT = $os.getenv("DUSZKI_EPIC_ACCOUNT") || "https://account-public-service-prod.ol.epicgames.com";
const EOS = $os.getenv("DUSZKI_EPIC_EOS") || "https://api.epicgames.dev";
const MAGPIE = $os.getenv("DUSZKI_EPIC_MAGPIE") || "https://fngw-svc-gc-livefn.ol.epicgames.com";
const MCP = $os.getenv("DUSZKI_EPIC_MCP") || "https://fngw-mcp-gc-livefn.ol.epicgames.com";
const STATS = $os.getenv("DUSZKI_EPIC_STATS") || "https://statsproxy-public-service-live.ol.epicgames.com";
const SEASON_START = Date.UTC(2026, 10, 1) / 1000; // mini-sezon Treasure Hunters od 1 listopada 2026
const DEPLOYMENT = "62a9473a2dca46b29ccf17577fcf42d7"; // Fortnite na żywo

/* Publiczne identyfikatory klientów gry („id:sekret” w base64). Są w plikach gry i w każdym takim trackerze, to nie są sekrety tej strony.
 * fortniteNewSwitchGameClient umie logowanie urządzenia, fortnitePCGameClient jest jedynym, który przyjmuje usługa z duszkami. */
const SWITCH = "OThmN2U0MmMyZTNhNGY4NmE3NGViNDNmYmI0MWVkMzk6MGEyNDQ5YTItMDAxYS00NTFlLWFmZWMtM2U4MTI5MDFjNGQ3";
const PC = "ZWM2ODRiOGM2ODdmNDc5ZmFkZWEzY2IyYWQ4M2Y1YzY6ZTFmMzFjMjExZjI4NDEzMTg2MjYyZDM3YTEzZmM4NGQ=";

/* Moduły duszków w magpie: mini-sezon Treasure Hunters, sezon 4 (Override) i moduł „Sprite Garden” (prawdopodobnie sezon 3). */
const MODULES = ["05b7e211-c684-4622-a9e2-10e6ede94d60", "828c9446-3eb8-497e-a282-d95b92243c14", "70329e8f-f377-4a73-90cf-76b7ace87a07"];

const FORM = "application/x-www-form-urlencoded";
const KEY = "duszki-epic:";      // + id: stan logowania, a potem jego wynik albo błąd (JSON, z własnym terminem exp)
const LIMIT = "duszki-epic-rl:"; // + IP + ":" + numer okna WINDOW: czasy startów z tego okna (JSON)
const WINDOW = 10 * 60 * 1000;   // okno limitu startów na IP
const MAX_ACTIVE = 40;           // logowań w toku naraz; gotowe wyniki się nie liczą, bo już nie pytają Epic
const MAX_KEPT = 50;             // gotowych wyników i błędów czekających na stronę naraz (górna granica pamięci na nie)
const KEEP = 9 * 60 * 1000;      // tyle wynik zużytego logowania czeka na stronę; sprzątanie co minutę usuwa go najpóźniej minutę później
const BUSY = 60 * 1000;          // tyle inne zapytania czekają na to, które właśnie pyta Epic o kod (samo pytanie trwa najwyżej 25 s)

/* Logowanie na stronie Epic: "login" zawsze prosi o hasło (i o kod z e-maila, jeśli konto go wymaga), a "pass_through" bierze
 * sesję Epic, która już jest w przeglądarce, i wtedy wystarczy potwierdzić. Strona wybiera; bez wyboru jest "login", jak wcześniej. */
const PROMPTS = ["pass_through", "login"];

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

function inventory(eos, accountId) {
  const flt = MODULES.map(m => m + ":*").join(",");
  const url = MAGPIE + "/api/magpie/v2/deployment/" + DEPLOYMENT + "/domain/FN1/account/" + encodeURIComponent(accountId) +
    "/workspace/default/linkMode/live/inventory?moduleFilters=" + encodeURIComponent(flt) + "&includeMetadata=true";
  const r = call("GET", url, {"Authorization": "Bearer " + eos.access_token}); // magpie chce „Bearer” wielką literą
  if (r.status !== 200 || !r.data) throw epicFail("lista duszków", r);
  return r.data.inventory || [];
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

/* Mecze Battle Royale od początku mini-sezonu ze statystyk gry: suma wszystkich trybów i sterowań. Gdy Epic ich nie poda
 * (np. statystyki ukryte w ustawieniach konta), wraca null, a krótki opis trafia do diag. */
function matches(tok, accountId, diag) {
  let r;
  try {
    r = call("GET", STATS + "/statsproxy/api/statsv2/account/" + encodeURIComponent(accountId) + "?startTime=" + SEASON_START + "&endTime=" + Math.floor(Date.now() / 1000),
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

/* Z odpowiedzi magpie tylko to, czego potrzebuje strona: {moduł: {n: {duszek: liczba}, m: {duszek: [opanowany 0/1, PD]}}}. */
function pack(inv) {
  const out = {};
  for (let i = 0; i < inv.length; i++) {
    const m = inv[i] || {}, mod = String(m.moduleId || "").split(":")[0];
    if (MODULES.indexOf(mod) < 0) continue;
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

/* Sprzątanie: przegląda wszystkie stany logowań w pamięci i usuwa te po terminie (także puste, po zakończonym logowaniu),
 * a z limitów startów okna starsze niż poprzednie. Każdy stan ma swój termin, więc żaden nie zostaje w pamięci dłużej,
 * nawet gdy kilka zapytań zmienia go naraz. Gotowych wyników i błędów zostaje najwyżej MAX_KEPT: ponad tę liczbę znikają te,
 * które wygasłyby najwcześniej. Zwraca, ile logowań jest w toku (także tych, przy których serwer jeszcze czyta kolekcję). */
function sweep() {
  const store = $app.store(), keys = store.keys(), now = Date.now(), kept = [];
  let live = 0;
  for (let i = 0; i < keys.length; i++) {
    const k = String(keys[i]);
    if (k.indexOf(KEY) === 0) {
      const s = readJSON(store.get(k), null);
      if (!alive(s, now)) store.remove(k);
      else if (s.done || s.fail) kept.push([s.exp, k]);
      else live++;
    } else if (k.indexOf(LIMIT) === 0 && !(Number(k.slice(k.lastIndexOf(":") + 1)) >= Math.floor(now / WINDOW) - 1)) {
      store.remove(k);
    }
  }
  kept.sort((a, b) => b[0] - a[0]).slice(MAX_KEPT).forEach(x => store.remove(x[1]));
  return live;
}

const save = (id, s) => $app.store().set(KEY + id, JSON.stringify(s));

/* Zajmuje logowanie dla tego zapytania, gdy to już pora zapytać Epic o kod, a nikt inny właśnie nie pyta. setFunc zmienia stan
 * pod blokadą pamięci serwera, więc logowanie zajmuje naraz tylko jedno zapytanie. Zwraca zajęty stan albo null.
 * Funkcja w setFunc nie może sięgać do pamięci serwera, bo czekałaby na tę samą blokadę. */
function claim(id) {
  let got = null;
  $app.store().setFunc(KEY + id, old => {
    const s = readJSON(old, null), now = Date.now();
    if (!alive(s, now) || s.done || s.fail || s.used || now < s.next || (s.busy && now - s.busy < BUSY)) return old;
    got = Object.assign({}, s, {next: now + s.every, busy: now});
    return JSON.stringify(got);
  });
  return got;
}

/* Zapisuje następny stan logowania, a z null kończy logowanie (pusty stan usuwa sprzątanie). Tylko gdy logowanie wciąż należy do
 * tego zapytania: jest przez nie zajęte (busy) albo czeka na jego wynik (own). Inaczej nic nie zmienia, więc spóźnione zapytanie
 * nie zastąpi wyniku zapisanego przez inne ani nie przywróci logowania usuniętego przez sprzątanie. Zwraca, czy zapisało. */
function settle(id, mine, next) {
  const store = $app.store();
  let ok = false;
  if (!store.has(KEY + id)) return false;
  store.setFunc(KEY + id, old => {
    const s = readJSON(old, null);
    ok = !!s && (s.busy === mine.busy || s.own === mine.busy);
    return ok ? (next ? JSON.stringify(next) : null) : old;
  });
  return ok;
}

const send = (e, f) => e.json(f.status, {error: f.error, message: f.message, detail: f.detail});

function info() {
  return {ok: true, v: 1, modules: MODULES, chests: true};
}

function start(e) {
  let body = {};
  try { body = e.requestInfo().body || {}; } catch (err) { body = {}; }
  const prompt = PROMPTS.indexOf(String(body.prompt || "")) >= 0 ? String(body.prompt) : "login";
  try {
    if (!allow(e.realIP(), 20)) throw new Fail(429, "limit", "Za dużo prób synchronizacji. Spróbuj za kilka minut.");
    if (sweep() >= MAX_ACTIVE) throw new Fail(429, "busy", "Za dużo osób synchronizuje teraz kolekcję. Spróbuj za kilka minut.");
    const cc = token(SWITCH, {grant_type: "client_credentials"});
    if (cc.status !== 200 || !cc.data || !cc.data.access_token) throw epicFail("start logowania", cc);
    const da = call("POST", ACCOUNT + "/account/api/oauth/deviceAuthorization", {"Authorization": "bearer " + cc.data.access_token, "Content-Type": FORM}, form({prompt: prompt}));
    if (da.status !== 200 || !da.data || !da.data.device_code) throw epicFail("start logowania", da);
    const now = Date.now(), ttl = Math.max(60, Math.min(Number(da.data.expires_in) || 600, 1800));
    const every = Math.max(3, Math.min(Number(da.data.interval) || 10, 30)) * 1000;
    const id = $security.randomString(32);
    save(id, {dc: da.data.device_code, exp: now + ttl * 1000, every: every, next: now + every, busy: 0});
    return e.json(200, {id: id, url: da.data.verification_uri_complete || da.data.verification_uri || "", code: da.data.user_code || "", interval: every / 1000, expires: ttl, prompt: prompt});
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
  /* Strona potwierdza, że dostała wynik: znika z pamięci od razu, zamiast czekać KEEP na wypadek zgubionej odpowiedzi. */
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
    /* Kod urządzenia jest już zużyty. Od teraz wynik albo błąd czeka na stronę przez KEEP, o ile logowanie wciąż należy do tego
     * zapytania. Jeśli nie (np. sprzątanie usunęło je po terminie), zapytanie kończy się 410, a sesje Epic i tak się zamykają (finally). */
    sw = t.data;
    used = true;
    if (!settle(id, mine, {used: 1, own: mine.busy, exp: Date.now() + KEEP})) throw new Fail(410, "expired", "Logowanie w Epic wygasło. Zacznij jeszcze raz.");
    pc = exchangeTo(sw, PC);
    const eos = eosToken(pc);
    const acc = sw.account_id || pc.account_id, mods = pack(inventory(eos, acc)), diag = [];
    const q = chestQuests(pc, acc, diag), m = matches(pc, acc, diag);
    const out = {state: "done", name: String(sw.displayName || pc.displayName || "").slice(0, 64), mods: mods,
      quests: q ? q.list : null, qx: q ? q.other : null, matches: m, diag: diag.map(d => String(d).slice(0, 200))};
    settle(id, mine, {done: out, exp: Date.now() + KEEP});
    saved = true; // błąd przy wysyłaniu odpowiedzi nie może zastąpić zapisanego wyniku
    return e.json(200, out);
  } catch (f) {
    if (used && !saved) {
      const g = f instanceof Fail ? f : new Fail(500, "server", "Serwer kont nie odczytał kolekcji. Spróbuj jeszcze raz.");
      settle(id, mine, {fail: {status: g.status, error: g.error, message: g.message, detail: g.detail}, exp: Date.now() + KEEP});
    }
    if (f instanceof Fail) return send(e, f);
    throw f;
  } finally {
    kill(pc);
    kill(sw);
  }
}

module.exports = {info: info, start: start, poll: poll, sweep: () => { sweep(); }, pack: pack, chestQuests: chestQuests, matches: matches};
