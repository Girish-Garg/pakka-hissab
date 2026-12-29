# Helper agents

Claude started these four agents to work in parallel. "Instructions" is what Claude wrote to them, and the rest is what they did and reported back.

## Read Sarvam speech API docs

### Instructions from Claude (13:38)

> Read these pages and answer from them only. Say "not stated" where a page doesn't answer.
>
> Pages:
> 1. https://docs.sarvam.ai/api-reference/speech-to-text/transcribe
> 2. https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras
> 3. https://docs.sarvam.ai/api/getting-started/pricing.md
> 4. https://docs.sarvam.ai/llms.txt (use it to find the chat completion page and any page on structured outputs / JSON schema / response_format, then read those; also the Dictate API overview https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview)
>
> Context: a small Node.js server gets a short (under 30 s) Hindi voice clip recorded in Chrome on Android with MediaRecorder (audio/webm;codecs=opus) and sends it to Sarvam for text, then a language model turns the text into ledger fields.
>
> Questions:
> A. Speech REST endpoint: exact URL, HTTP method, auth header name, content type, every form field with allowed values and defaults (model, language_code, mode, input_audio_codec etc.), response JSON fields, maximum duration, and the list of error codes.
> B. Is audio/webm or opus explicitly accepted? Quote the exact accepted MIME type or codec list.
> C. For each `mode` value (transcribe, translate, verbatim, translit, codemix or whatever is listed), what output does it give, especially how spoken numbers such as amounts are written (digits or words) and whether output is in Devanagari?
> D. Can you pass custom vocabulary, hotwords or a prompt (for names of people) to the speech endpoint? Which model?
> E. Speech price, free credits, rate limits.
> F. Is there an official Node/JavaScript SDK? Package name and the speech-to-text call as shown in the docs.
> G. Chat completion: endpoint, current model names, prices, and does it support JSON schema structured output or tool calling? Quote the parameter name.
> H. Dictate API: what does it do, does it return JSON fields according to a schema, its limits and price?
> I. Data retention/privacy statements about audio, if any on those pages.
>
> Give the source URL beside each answer. Keep it under 700 words.

<details><summary>10 steps</summary>

- Read the page https://docs.sarvam.ai/api-reference/speech-to-text/transcribe
- Read the page https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras
- Read the page https://docs.sarvam.ai/api/getting-started/pricing.md
- Read the page https://docs.sarvam.ai/llms.txt
- Read the page https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview
- Read the page https://docs.sarvam.ai/api/token-factory/chat-completions.md
- Read the page https://docs.sarvam.ai/api-reference/chat/chat-completions-v2.md
- Read the page https://docs.sarvam.ai/api/token-factory/how-to/llms.txt
- Read the page https://docs.sarvam.ai/api/getting-started/rate-limits.md
- Read the page https://docs.sarvam.ai/api/api-guides-tutorials/dictate/limitations

</details>

### Claude (13:39)

**Sources:** all read on 2026-12-29. Pages are `api-reference/speech-to-text/transcribe`, `api/api-guides-tutorials/models/saaras`, `api/getting-started/pricing.md`, `llms.txt`, `api/api-guides-tutorials/dictate/overview`, `api/token-factory/chat-completions.md`, `api-reference/chat/chat-completions-v2.md`, `api/token-factory/how-to/llms.txt`, `api/getting-started/rate-limits.md`, and `dictate/limitations`. The chat-completions page was truncated, and its tail was a model summary.

**A. Speech REST (transcribe page, saaras page)**
- `POST https://api.sarvam.ai/speech-to-text`, `Content-Type: multipart/form-data`, auth header `api-subscription-key`.
- Fields: `file` (required); `model` (default `saaras:v4`; `saaras:v3` legacy); `mode` (default `transcribe`); `language_code` (optional; omitted or `unknown` means auto-detect; Hindi is `hi-IN`); `input_audio_codec` (optional, allowed values not listed; no default stated); `keyterms` (JSON array string, up to 50, saaras:v4 only); `timestamp_granularity` (`word` or `segment`, no default stated); `with_timestamps` (legacy; default not stated).
- Response: `request_id`, `transcript`, `language_code`, `language_probability` (only when auto-detecting), `words`, `segments`, `timestamps`.
- Max duration: 30 s per REST request.
- Error statuses: 400, 402, 403, 429, 500, 503. Body `code` enum: `invalid_request_error`, `internal_server_error`, `unprocessable_entity_error`, `insufficient_quota_error`, `invalid_api_key_error`, `authentication_error`, `not_found_error`, `rate_limit_exceeded_error`, `model_call_error`, `gateway_timeout_error`, `billing_service_unavailable_error`, `INVALID_REQUEST`, `NOT_FOUND`, `INTERNAL_ERROR`, `VALIDATION_FAILED`, `TIER_LIMIT_REACHED`.

**B. WebM/Opus**
The transcribe page says: "Supported formats include WAV, MP3, AAC, AIFF, OGG, OPUS, FLAC, MP4/M4A, AMR, WMA, WebM, and PCM formats. The API automatically detects most codec formats." The limits table on the saaras page lists "WebM (auto-detected)". No MIME string such as `audio/webm;codecs=opus` is given. Opus is listed as a format, not as a codec name for `input_audio_codec`.

**C. Modes (saaras page, saaras:v4)**
Example audio is "मेरा फोन नंबर है 9840950950".
- `transcribe` (default): `मेरा फोन नंबर है 9840950950`. Digits, Devanagari, "number normalization".
- `translate`: `My phone number is 9840950950`. English only.
- `verbatim`: `मेरा फोन नंबर है नौ आठ चार zero नौ पांच zero नौ पांच zero`. Spoken numbers as words, mixed script.
- `translit`: `Mera phone number hai nau aath chaar zero nau paanch zero nau paanch zero`. Roman script, numbers as words.
- `codemix`: `मेरा phone number है 9840950950`. Digits, Devanagari.

For amounts, `transcribe` and `codemix` write digits. Output is Devanagari for `transcribe`, `verbatim` and `codemix`.

**D. Custom vocabulary**
Yes: `keyterms`, up to 50 items of up to 64 characters each, sent as a JSON array in one field. It "bias[es] recognition" and "do[es] not guarantee that a term will appear". Only `saaras:v4`. Do not use the older `keyterm` or `hotwords` fields. No prompt parameter is documented.

**E. Price, credits, limits**
- Speech to text (REST, realtime, batch): ₹0.49/min pay as you go, ₹0.45 Pro, ₹0.41 Growth, ₹0.38 Business. Diarization is ₹0.59/min and batch only. Prices exclude GST. (pricing.md)
- Free credits: "₹100 worth of free credits" per verified user. Credits never expire. A 402 means credits are exhausted. (pricing.md)
- REST rate limit: 150 req/min pay as you go, 200 Pro, 1,000 Growth, 4,000 Business. (rate-limits.md)

**F. SDK**
Official SDK `sarvamai` on PyPI and npm (llms.txt). The JavaScript call, from the saaras page:
```
client.speechToText.transcribe({ file: fs.createReadStream(FILE_PATH), model: "saaras:v4", mode: "transcribe", keyterms: [...] })
```
The client is `SarvamAIClient({ apiSubscriptionKey })`, imported from `"sarvamai"`. The transcribe page's JS example omits `keyterms`.

**G. Chat completion**
- `POST https://api.sarvam.ai/v2/chat/completions` (V1 `/v1/chat/completions` is legacy). Header `api-subscription-key`, `Content-Type: application/json`.
- Models: `sarvam-105b` (128K context, flagship), `sarvam-105b-conversations` (32K, voice-agent variant), plus open-weight models. Model IDs are case-sensitive.
- Prices (₹ per 1M tokens, introductory): `sarvam-105b` input ₹10, cached ₹0.25, output ₹25. Same for `sarvam-105b-conversations`. (pricing.md)
- Structured output: `response_format` with `{"type": "json_schema", "json_schema": {...}}`, where `json_schema` has `name`, `schema` and `strict`. Also `{"type": "json_object"}` (valid JSON, no schema). Example uses `sarvam-105b`. (chat-completions.md)
- Tool calling: yes, `tools` and `tool_choice`. The `functions` parameter is rejected on V2. (chat-completions-v2)
- Thinking: `reasoning_effort` (default on `sarvam-105b`). `max_tokens` defaults to 2048 on V2 for `glm5.3` only, per the V2 spec; the chat page says it is unbounded on other V2 models. Set it explicitly.
- Data retention: not stated.

**H. Dictate**
- Turns audio into finished text: `text` (finished), `transcript` (raw), `corrections`, `degraded`, `output`, `usage`. Clip route is `POST /v2/dictate`. Job route takes up to 1 hour. Live socket is `WSS /v2/dictate/ws`. (overview)
- JSON: `output_rules` produces a new text in `output.text`; the example shows a JSON object. The overview does not say it is schema-enforced, and no schema parameter is named. Not stated.
- Limits: clip 30 s and 10,000,000 bytes; job uploads under about 100 MB, up to 1 hour; `vocabulary` up to 1,000 entries; `output_rules` up to 4,000 characters; `style.rules` up to 2,000 characters. (limitations)
- Price: ₹0.50/min pay as you go, ₹0.475 Pro, ₹0.45 Growth, ₹0.40 Business. (pricing.md)
- Rate limits: clip and live 150 req/min pay as you go; job 20 req/min. (rate-limits.md)

**I. Data retention and privacy**
- Dictate job results are kept 7 days ("Job results are kept: 7 days. Delete a job when you have the result." (limitations)).
- No audio retention or privacy statement for the speech REST endpoint or chat was found on the pages read.

Sarvam docs report (pages read 2026-12-29; sources listed per answer).

A. Speech REST. Source: api-reference/speech-to-text/transcribe and saaras pages.
- POST https://api.sarvam.ai/speech-to-text, Content-Type multipart/form-data, auth header api-subscription-key.
- Fields: file (required); model (default saaras:v4; saaras:v3 legacy); mode (default transcribe); language_code (omitted or "unknown" = auto-detect; Hindi hi-IN); input_audio_codec (optional, allowed values not listed, no default stated); keyterms (JSON array string, up to 50, saaras:v4 only); timestamp_granularity (word or segment; default not stated); with_timestamps (legacy; default not stated).
- Response: request_id, transcript, language_code, language_probability (only when auto-detecting), words, segments, timestamps.
- Max duration: 30 s per REST request.
- Error statuses: 400, 402, 403, 429, 500, 503. Body code enum includes invalid_request_error, internal_server_error, unprocessable_entity_error, insufficient_quota_error, invalid_api_key_error, authentication_error, not_found_error, rate_limit_exceeded_error, model_call_error, gateway_timeout_error, billing_service_unavailable_error, INVALID_REQUEST, NOT_FOUND, INTERNAL_ERROR, VALIDATION_FAILED, TIER_LIMIT_REACHED.

B. WebM/Opus. Source: transcribe page. Quote: "Supported formats include WAV, MP3, AAC, AIFF, OGG, OPUS, FLAC, MP4/M4A, AMR, WMA, WebM, and PCM formats. The API automatically detects most codec formats." Saaras page limits table: "WebM (auto-detected)". No MIME string such as audio/webm;codecs=opus is given.

C. Modes (saaras page, saaras:v4). Example audio: "मेरा फोन नंबर है 9840950950".
- transcribe (default): मेरा फोन नंबर है 9840950950 (digits, Devanagari).
- translate: My phone number is 9840950950 (English only).
- verbatim: मेरा फोन नंबर है नौ आठ चार zero नौ पांच zero नौ पांच zero (numbers as words, Devanagari).
- translit: Mera phone number hai nau aath chaar zero nau paanch zero nau paanch zero (Roman, numbers as words).
- codemix: मेरा phone number है 9840950950 (digits, Devanagari with English words).
Amounts: digits in transcribe and codemix.

D. Vocabulary. Source: saaras page. keyterms: up to 50 items, up to 64 characters each, JSON array in one field, saaras:v4 only; biases recognition but does not guarantee it appears. Do not use the older keyterm or hotwords fields. No prompt parameter documented.

E. Price and limits. Source: pricing.md, rate-limits.md.
- Speech to text (REST, realtime, batch): ₹0.49/min pay as you go, ₹0.45 Pro, ₹0.41 Growth, ₹0.38 Business; diarization ₹0.59/min (batch only). Excludes GST.
- Free credits: ₹100 per verified user, never expire. 402 = credits exhausted.
- REST rate limit: 150 req/min pay as you go, 200 Pro, 1,000 Growth, 4,000 Business.

F. SDK. Source: llms.txt, saaras page. Official SDK sarvamai (PyPI and npm). JavaScript: client = new SarvamAIClient({ apiSubscriptionKey }) from "sarvamai"; client.speechToText.transcribe({ file: fs.createReadStream(path), model: "saaras:v4", mode: "transcribe", keyterms: ["Sarvam", "New Delhi", "Vistaar"] }). The transcribe page JS example omits keyterms.

G. Chat completion. Sources: token-factory/chat-completions.md, api-reference/chat/chat-completions-v2.md, pricing.md.
- POST https://api.sarvam.ai/v2/chat/completions (V1 /v1/chat/completions is legacy). Header api-subscription-key; Content-Type application/json.
- Models: sarvam-105b (128K context), sarvam-105b-conversations (32K), plus open-weight models. IDs are case-sensitive.
- Prices (₹ per 1M tokens, introductory): sarvam-105b input ₹10, cached input ₹0.25, output ₹25; same for sarvam-105b-conversations.
- Structured output: response_format {"type": "json_schema", "json_schema": {name, schema, strict}}; also {"type": "json_object"} (valid JSON, no schema). Example uses sarvam-105b.
- Tool calling: yes, parameters tools and tool_choice; legacy functions is rejected on V2. The support matrix checkmarks did not survive extraction, so per-model tool support is not confirmed beyond sarvam-105b examples.
- max_tokens: V2 spec default 2048; the chat page says other V2 models run until the context limit, so set it explicitly.
- Data retention: not stated.

H. Dictate. Sources: dictate/overview, dictate/limitations, rate-limits.md, pricing.md.
- Returns finished text: text, transcript (raw), corrections, degraded, output, usage. Clip POST /v2/dictate (30 s max); job for up to 1 hour; live socket WSS /v2/dictate/ws.
- JSON: output_rules yields output.text; the example shows a JSON object. Schema enforcement is not stated, and no schema parameter is named.
- Limits: clip 30 s and 10,000,000 bytes; job uploads under about 100 MB; vocabulary up to 1,000 entries; output_rules 4,000 characters; style.rules 2,000 characters.
- Price: ₹0.50/min pay as you go, ₹0.475 Pro, ₹0.45 Growth, ₹0.40 Business.
- Rate limits: clip and live 150 req/min pay as you go; job 20 req/min.

I. Data retention and privacy. Dictate job results are kept 7 days (limitations page: "Job results are kept: 7 days. Delete a job when you have the result."). No audio retention or privacy statement found for the speech REST endpoint or chat on the pages read.

Not fetched: the Dictate clip reference page (api-reference/dictate/clip) and the Dictate audio-and-languages page, which may hold exact format and schema details.

## Offline saving and sync

### Instructions from Claude (14:32)

> You are building the "works offline" part of Pakka Hissab, a small mobile web app in pakka-hissab (npm workspaces: shared/, server/, web/; Node 24, ES modules, Express 5, React 19, react-router 8 with BrowserRouter, Vite 8, Tailwind 4). A factory owner uses it to see what he owes each labourer. data.csv and labour.csv at the repo root stay the permanent record. The author must explain this code and change it live on a call, so simple and short beats clever.
>
> Read first: shared/changes.js (the contract you build on), shared/hisaab.js, shared/text.js, server/index.js, server/csv.js, web/src/HisaabContext.jsx, web/src/App.jsx, web/src/main.jsx, web/src/words.js, web/src/style.css, web/vite.config.js, web/index.html, docs/design.md (partly out of date: it describes a server-only version).
>
> THE DESIGN (decided, please don't redesign)
> - The phone keeps in localStorage, under one key: the last rows it got from the server { labourers, entries } and `waiting`, the list of changes not yet in the CSV.
> - What he sees = buildHisaab() run in the browser on those rows with every waiting change applied (applyChange), except refused ones. So saving is instant and works offline.
> - One server route does everything: POST /api/sync { changes: [...] } answers { labourers, entries, refused: [{ id, reason }] }. For each change in order: read the files fresh; alreadySaved -> skip; changeProblem -> add to refused; otherwise write it (addRow, or changeRow on that row's `line`). Sending [] just fetches the rows. It must stay safe when the same list is sent twice because an answer got lost.
> - The phone calls sync: when the app opens, right after each save, on the window `online` event, when the page becomes visible again, and every 30 seconds while something is waiting. Never two at once. After an answer, remove from `waiting` only the changes that were sent and not refused; changes saved while the request was in flight must survive. Refused ones stay in `waiting` marked with `refused: reason` and are tried again next time (the CSV may have been fixed by hand).
> - Offline is normal, not an error. fileOpen / server errors are worth showing, but nothing is lost: the change stays waiting.
>
> FILES YOU OWN (touch no others)
> - server/index.js: replace all the old routes with POST /api/sync. Also add `app.post('/api/voice', express.raw({ type: 'audio/*', limit: '5mb' }), voice)` with `import { voice } from './voice.js'` (another agent is writing server/voice.js right now, which exports `async function voice(req, res)`; if it isn't there yet when you test, use a stub outside the repo). Keep the static files, the catch-all that serves index.html, and the error handler (EBUSY/EPERM/EACCES -> 500 {error:'fileOpen'}, else 500 {error:'server', detail}). An unknown /api/ address should answer 404 JSON, not index.html. Add two environment settings so it can be tested on copies: PORT (default 3000) and DATA_FOLDER (default the repo root, where the two CSVs are). Clean values arriving from outside with clean(), only write known CSV columns, and answer sensibly to a malformed body.
> - server/csv.js (only if needed)
> - web/src/phoneStore.js (new): reading and writing localStorage. If localStorage is full or blocked, saving must fail visibly, never silently. If the stored text is damaged, don't crash.
> - web/src/HisaabContext.jsx: rewrite. useHisaab() must give EXACTLY this, because another agent is writing pages against it:
>     hisaab       result of buildHisaab, or null when this phone has no copy yet
>     lang, setLang, t
>     save(change) checks with changeProblem. Fine: stores it, starts sending in the background, returns true at once. Not fine: puts t('error').notSaved + the reason into `message`, returns false. Phone storage failed: t('error').phoneFull, returns false.
>     message      text for the red bar, or null. Cleared when the address changes.
>     waiting      changes not in the CSV yet and not refused
>     refused      changes the server refused, each with `.refused` = reason key
>     discard(id)  forget a refused change
>     sync()       sends and fetches now, returns a promise of true/false
>     sendProblem  text when the last sync failed for a reason other than being offline (fileOpen, server + detail), else null
>     connected    true if the last sync reached the server
>   The provider always renders its children (App.jsx shows a loading page while hisaab is null). A double tap must not save twice: note that newId() is only per-millisecond, so think about save() being called twice in a row with two different change ids for the same card, and tell me in your report whether the page has to guard against it.
> - web/public/sw.js, web/public/manifest.webmanifest, web/public/icon.svg (simple: dark green #0F4F3C square with a white rupee sign), web/index.html (manifest link, icon), web/vite.config.js, web/src/main.jsx (register the service worker, only in a production build). The service worker is hand-written, about 40 lines, no plugin: on install it caches a fixed list of files, for GET requests that are not /api/ it tries the network first and falls back to the cache, and any page address falls back to '/'. Make Vite use fixed file names without hashes so the list can be written by hand (network first means no stale files). After ONE visit the app must open with the server switched off, on any address such as /labourers.
> - web/src/style.css: ONLY the two @font-face blocks. Replace the Google URLs with the locally installed package node_modules/@fontsource-variable/anek-devanagari (files anek-devanagari-devanagari-wght-normal.woff2 and anek-devanagari-latin-wght-normal.woff2, check the real names), so no internet is needed. Keep font-family 'Pakka Anek' and the ascent/descent/line-gap overrides and unicode ranges. Another person is editing other parts of style.css and may add to it: make a small targeted edit, don't rewrite the file.
>
> RULES
> - Every file under 300 lines, one job per file, plain names, a short comment at the top saying what the file does and comments where the reason isn't obvious. No em dashes or en dashes anywhere, no TypeScript, no new packages, don't run npm install.
> - Don't commit, don't switch branches, never push. Never open or print .env. Never write to the real data.csv or labour.csv, and put no made-up rows anywhere in the repo.
> - If you need a word that is not in web/src/words.js, don't edit that file: list the key with Hindi and English text in your report.
> - Test only on copies: ~\AppData\Local\Temp\claude\s\173022460590\scratchpad\savetest has labour.before.csv and data.before.csv with "Test A..." rows (22 of them are deliberately bad). Make your own folder ~\AppData\Local\Temp\claude\s\173022460590\scratchpad\offline and use DATA_FOLDER and PORT=3121. Build with --outDir into that folder, not web/dist. The pages don't exist yet, so to try things in a browser use a small stub App kept outside the repo (for example a scratch vite config with an alias). If you use the mcp__Claude_Browser__ tools, create your own tab and act only on it by tabId; other agents use the same browser. Stop every server you start, by its process id.
>
> DONE MEANS, each one actually run:
> - add, confirm, correct, add labourer, remove labourer through /api/sync; only the intended cells change, bad rows stay as they are
> - the same list sent twice makes no duplicate, including [add X, edit X] sent twice
> - offline: several saves with the server off, page reloaded, still there and counted; server back on, all in the CSV in order, waiting empty
> - a save made while a sync is in flight is not lost
> - refused change stays, is reported, goes through after the CSV is fixed, and can be discarded
> - CSV locked, unclosed quote, damaged localStorage, full localStorage
> - app opens with the server off after one visit, fonts included, with no request to any other website
>
> Report back: what each file does in one line, the test results with real numbers (say plainly what you could not test), anything in shared/ you think is wrong (don't edit it), and any limit the author should know about. Keep it under 400 words.

<details><summary>27 steps</summary>

- Ran: Show repo layout and shared and server code
- Ran: Show web code, fonts and test data
- Read bivd8ii69.txt
- Ran: Show web files, test data, real headers and ports in use
- Ran: Rewrite the server around one sync route and guard missing columns
- Ran: Write phone store, context, service worker, manifest and icon
- Ran: Point fonts at the local package, set fixed build names, register the service worker
- Ran: Create the scratch test folder with a link to the installed packages
- Ran: Build with a stub page into the scratch folder, start the server on copies and run the API tests
- Ran: Build, compare built files with the service worker list, rerun API tests
- Loaded the skill anthropic-skills:built-in-browser
- Used the browser to look at the app (tabs context)
- Ran: Put fresh copies of the test CSVs in place
- Used the browser to look at the app (preview start)
- Used the browser to look at the app (javascript tool)
- Used the browser to look at the app (javascript tool)
- Used the browser to look at the app (read console messages)
- Ran: Check the registration is in the build and how sw.js is served
- Ran: Try the service worker in a private headless Chrome
- Ran: Run the offline scenarios in a private headless Chrome against test copies
- Used the browser to look at the app (javascript tool)
- Used the browser to look at the app (tabs close)
- Ran: Final checks: icon, sizes, dashes, untouched files, free ports
- Read icon.png
- Ran: Widen the double tap guard, rerun every test, start once with the real voice file, stop
- Ran: Confirm the process on port 3121 is the one started here
- Ran: Stop my server, rerun the in-flight and tap tests, and confirm everything is clean

</details>

### Claude (14:46)

The offline part is done and tested on copies. Nothing is committed, and the real CSVs are unchanged (same checksums).

**Files**
- `server/index.js`: `/api/sync`, `/api/voice`, 404 JSON, `PORT`, `DATA_FOLDER`
- `server/csv.js`: now also gives an error if a column is missing, instead of losing the value
- `web/src/phoneStore.js`: all localStorage reading and writing
- `web/src/HisaabContext.jsx`: the agreed `useHisaab()`
- `web/public/sw.js`: network first, then its copy
- `manifest.webmanifest`, `icon.svg`, `index.html`, `vite.config.js`, `main.jsx`, and the font URLs in `style.css`: as asked

**Tests**
- API: 45 of 45.
- Headless Chrome with a stub App: all 38 checks pass, covering everything on your list. After I changed the double-tap time, the full run gave 37 of 38 because of my test's own timing. I fixed the test and reran only that scenario and the tap one; both passed.
- With the server back on, waiting changes went out by themselves after 28 s.

**Not tested:** a real phone, the real pages, `/api/voice` with real audio (stub only; the server does start with the real `voice.js`). The Browser pane cannot register service workers, so check offline opening in real Chrome.

**For the page author**
- `save()` ignores a second call within 700 ms: it returns false with no message. Leave the page only on true, and create the change inside the tap. No other guard is needed if the page is gone within 700 ms.
- `connected` starts true, so nothing flashes on opening.
- Saving a row again replaces an older refused change to it. Otherwise the old one could later undo the new one.

**Words**
- New key `reason.changeWrong` (malformed change): "ये बदलाव समझ नहीं आया" / "This change could not be understood".
- `error.fileOpen` says "Not saved", but the change is safe on the phone. Better: "CSV फ़ाइल खुली है। उसे बंद करें।" / "The CSV file is open. Close it."

**`shared/` problem:** `changeProblem` allows an edit when the id is in the CSV twice, so the server would change the first of the two rows. It should return `idTwice`.

**Limits**
- Service workers need localhost or https. Over a plain Wi-Fi address the app won't open offline.
- localhost and the Wi-Fi address keep separate waiting lists.
- Clearing browser data, or damaged localStorage, loses unsent changes without a message.
- If an answer is lost and the CSV row is then edited by hand, the resent edit overwrites it.
- New files in `web/public`, or lazy-loaded pages, must be added to the list in `sw.js`.
- If the computer accepts the connection but never answers, opening takes about 4.5 s.

## Build the React pages

### Instructions from Claude (14:34)

> You are building the pages of Pakka Hissab, a small mobile web app in web (React 19, react-router 8 with BrowserRouter, Tailwind 4, Vite 8; npm workspaces with shared/ and server/). A factory owner who is not technical uses it to see what he owes each labourer, and to confirm entries he wrote late. He should understand it by looking, with very little reading. The author must explain this code and change it live on a call, so simple and short beats clever.
>
> Read first: everything in web/src (App.jsx, format.js, style.css, motion.css, useLeave.js, words.js, all of components/), shared/changes.js, shared/hisaab.js, and in docs/design.md the sections "Rules", "The entry card" and "The page". The approved look and behaviour already existed as plain JS: ~\AppData\Local\Temp\claude\s\173022460590\scratchpad\old\screens.js, cards.js and app.js (what each screen shows and does) with ~\AppData\Local\Temp\claude\s\173022460590\scratchpad\old-style.css (sizes and colours). Keep that content and look, rebuilt from the React components. The look is dark green and white, yellow ONLY for "not confirmed yet", red only for mistakes and removing, blue only for money a labourer owes him.
>
> FILES YOU OWN: web/src/pages/*.jsx, web/src/components/*, and App.jsx, useLeave.js, format.js, motion.css if needed. Touch nothing else. Two other agents are working right now: one owns web/src/HisaabContext.jsx, phoneStore.js, main.jsx, vite.config.js, index.html, the service worker, the @font-face part of style.css and all of server/; the other owns web/src/useVoice.js and the voice files in server/. If you need a new word, don't edit words.js: list the key with Hindi and English in your report, and use an existing word meanwhile.
>
> THE TWO CONTRACTS YOU BUILD AGAINST
> 1. `import { useHisaab } from '../HisaabContext.jsx'` gives: hisaab (from buildHisaab, null when this phone has no copy yet), lang, setLang, t, save(change) -> true or false (it is instant and works offline; on false the reason is already in message), message (Layout shows it), waiting (changes not in the CSV yet), refused (changes the server refused, each with .refused = reason key, .table, .action, .key, .values), discard(id), sync() -> promise, sendProblem (text or null), connected. Changes are made with the functions in shared/changes.js: addEntry(card), confirmEntry(entry), correctEntry(entry, card), addLabourer(card), removeLabourer(name). Import as 'shared/changes.js'.
> 2. `const { phase, level, error, start, stop } = useVoice(onResult)` from '../useVoice.js': phase 'idle' | 'listening' | 'working'; level 0 to 1, how loud; error null or a key of t('error'). onResult gets { heard, card: 'entry' | 'labourer' | 'remove' | null, fields, dayNotSaid, moreThanOne }; fields are strings, '' when not said: entry {labourer, type, event_date, days, amount, mode}, labourer {labourer, wage}, remove {labourer}. card null means only `heard` is usable: open the entry card with today's date.
>
> PAGES (App.jsx already has the routes): HomePage, ConfirmPage, MistakesPage, LabourersPage, PersonPage, RemovePage, NewLabourerPage, EntryPage (new at /new-entry and correcting at /entries/:id), SpeakPage, plus LoadingPage, which App shows instead of the routes while hisaab is null: a skeleton of the home page, and if connected is false and there is still no copy, t('firstTime') with a way to try again.
> - Voice fills cards through router state: navigate('/new-entry', { state: { fields, heard, dayNotSaid, moreThanOne } }), same for /new-labourer; remove goes to /labourers/<name>/remove, or to /labourers if the name is empty. The sentence heard is shown at the top of the card and saved in the entry's note. From a labourer's page, /new-entry opens with that labourer already picked. Sync before asking voice, so a labourer added offline is known to the server.
> - Home bottom buttons: write, speak, all labourers. With no labourers yet, only offer adding one. Home also shows, quietly, how many things are waiting to reach the file (t('waiting')) and sendProblem if there is one. Waiting is normal, so it must not look like an error and must not be yellow or red.
> - MistakesPage also lists refused changes with their reason and a discard button. Its count on home includes them.
> - Save stays disabled until labourer, type, date, and days or amount are filled in (new labourer: name and wage).
> - Addresses can be opened directly or be out of date: an unknown name, entry id or confirm number must lead somewhere sensible, never crash. Names are Hindi and may contain spaces: encode them in addresses.
> - Someone who left: read only once settled; still usable while money is owed (p.active).
>
> MOVEMENT. The user said the app looks too plain without it. Use the names in motion.css; the classes, useLeave, CountUp and Skeleton are there. Exactly this:
> - Page to page: the new page's white part comes in with animate-page-next, or animate-page-back when useNavigationType() is 'POP' (not on the very first page).
> - Cards he fills in (kind="card"): animate-card-up when opened; on save the button turns into a drawn tick, then animate-card-down, then back to the page he came from. Closing with back can simply leave.
> - Home: the total counts with CountUp; faces use animate-pop one after another (40 ms apart, at most 8 steps so nobody waits).
> - Confirm: "right" makes the card animate-fly-right, "later" animate-fly-back, and the next comes with animate-next-card; a second card's edge shows behind while more remain. The dates line and the count update with it. When none are left, back to home.
> - Speak: rings around the mic that grow with level; while phase is 'working', the entry card's skeleton comes up with animate-card-up and shimmers; when the real card opens after voice, its fields appear one after another with animate-fill-in.
> - Remove: the face plays animate-turn-grey when the page opens.
> - Message bar: animate-message, and the save button does animate-shake when saving is refused.
> - Buttons, chips and faces shrink a little while pressed (active:scale-95 with a short transition); a picked face or chip changes smoothly.
> Always save first, then animate: `if (leaving) return; if (save(change)) leave('animate-card-down', goBack)`. That also stops a double tap from saving twice. Nothing may flash, jump or cause sideways scrolling, and a leaving card must not leave a scrollbar.
>
> RESPONSIVE: phone upright, phone sideways, tablet both ways, laptop. The `wide:`, `low:` and `short:` variants are in style.css and Layout.jsx already puts the green part on the left when wide. Check every page at 360x640, 390x844, 844x390, 768x1024, 1024x768, 1440x900: nothing cut off, overlapping or scrolling sideways, Save always reachable, touch targets at least 44 px, text at least 16 px.
>
> RULES
> - Every file under 300 lines, most far smaller; one component per file (tiny private helpers are fine), reuse the components rather than repeating markup, plain names, a one-line comment at the top where the purpose isn't obvious. No em dashes or en dashes anywhere, no TypeScript, no new packages, don't run npm install.
> - Accessible: real buttons and labels, works with the keyboard, aria-labels on icon-only buttons.
> - Don't commit, don't switch branches, never push. Never open .env. Never touch data.csv or labour.csv, and put no made-up rows in the repo.
> - To see your pages while the other parts are unfinished, make your own folder ~\AppData\Local\Temp\claude\s\173022460590\scratchpad\pages with a Vite config whose root is the real web/ folder, on port 5181, that swaps HisaabContext.jsx and useVoice.js for fakes kept in that folder (the fake context can run the real shared/ code on rows made from ...\scratchpad\savetest\labour.before.csv and data.before.csv, which hold "Test A..." rows, some deliberately bad; add longer Hindi test names and 12 or more people to see a full page). Use the mcp__Claude_Browser__ tools in a tab you create yourself and always pass its tabId, because others use the same browser. Look at screenshots, not just the DOM, and stop your server by its process id when done.
>
> DONE MEANS: every page and every movement above seen working in both languages, every size in the list looked at, all the flows clicked through (new entry of each type, correct an entry, confirm and later, add, remove, each voice result including card null and errors, refused and discard, first open without a copy), and a production build that passes (outDir in your folder, not web/dist).
>
> Report back: files with one line each, what you checked and what you couldn't, words you need, anything wrong in the parts you don't own, and what you changed in existing components. Keep it under 400 words.

### Claude (14:34)

I'll start by reading everything the brief lists.

<details><summary>12 steps</summary>

- Ran: List and read the web source files
- Ran: Read all existing components
- Ran: Read the shared code and configs
- Ran: Read the design notes and context file
- Ran: Read the approved plain JS version
- Ran: Read the approved styles and the test rows
- Ran: See what the design canvas folders hold
- Ran: Check installed packages
- Ran: Find the speak screen in the design canvas
- Ran: Read the main design component
- Ran: Find the hint icons and the CSV reader
- Ran: Check how the router applies navigations

</details>

The other two agents have already landed first versions of the context and `useVoice`. I'll read them, since those are what I build against.

<details><summary>3 steps</summary>

- Ran: Read the new context, voice hook and icon paths
- Ran: Check the router's transition and decoding behaviour
- Ran: Get the hint icon paths

</details>

Everything I need is in place. I'll write the shared pieces first: motion, leaving, format, Layout and the buttons.

<details><summary>2 steps</summary>

- Ran: Write the shared motion, layout and button components
- Ran: Write the remaining components and all the pages

</details>

Now the test harness in my own folder: fakes for the context and voice, plus a server script on 5181.

<details><summary>1 step</summary>

- Ran: Create the test harness and run a production build into it

</details>

Everything builds. Next I'll start the server and open my own browser tab.

<details><summary>8 steps</summary>

- Ran: Run my test server on port 5181
- Used the browser to look at the app (tabs context)
- Used the browser to look at the app (tabs create)
- Used the browser to look at the app (browser batch)
- Ran: Add a contact sheet and slow motion to my harness
- Ran: Restart my test server on port 5181
- Used the browser to look at the app (browser batch)
- Ran: See why the server failed and who holds the port

</details>

The old process is mine (68580, from my own pid file), and it was still holding the port. Git Bash's `kill` doesn't take Windows process ids.

<details><summary>13 steps</summary>

- Ran: Stop my own old test server
- Ran: Start my test server again on port 5181
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (read console messages)
- Ran: Check what the sheet address returns
- Ran: Give the sheet a body before its script
- Used the browser to look at the app (browser batch)
- Ran: Fix the title, action labels and the seam
- Used the browser to look at the app (browser batch)
- Ran: Fix the pile placement and the face row
- Used the browser to look at the app (browser batch)
- Ran: Pin the count, tighten the sideways phone, add settle to the sheet
- Used the browser to look at the app (browser batch)

</details>

Looks right. One thing to fix: a full card covers its own top margin and touches the back button. I'll fix that and then look at the remaining pages.

<details><summary>1 step</summary>

- Ran: Fix the card height and make sheet addresses

</details>

Those addresses are too long to handle. I'll put named cases in the sheet instead.

<details><summary>9 steps</summary>

- Ran: Add named cases to the contact sheet
- Used the browser to look at the app (browser batch)
- Ran: Tidy the mistakes list and the remove page
- Used the browser to look at the app (browser batch)
- Ran: See what changed in the parts I don't own
- Used the browser to look at the app (browser batch)
- Ran: Keep skeletons from shrinking and add button shapes
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)

</details>

Every size looks right so far. Next come the movements in slow motion (12 times slower), clicking through as he would. First, saving a new entry.

<details><summary>2 steps</summary>

- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)

</details>

My test tapped twice within one tick, and the second tap overwrote the first. Real fingers can't do that, but updating from the latest card costs nothing, so I'll make it safe.

<details><summary>14 steps</summary>

- Ran: Update cards from the latest state and add tap helpers to the harness
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Ran: Slide pages without fading
- Used the browser to look at the app (browser batch)
- Ran: Add a freeze helper to the harness
- Used the browser to look at the app (browser batch)
- Ran: Make Reveal keep its content while closing
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)

</details>

Every old or wrong address leads somewhere sensible, except a deliberately broken one (`%E0%A4%A`), which showed nothing. I'll find out whether that comes from my page or from the dev server.

<details><summary>15 steps</summary>

- Ran: Check the dev server's answer to a broken address
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Ran: Show the loading page, home tiles and layout
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (browser batch)
- Ran: Review motion rules and the git state
- Ran: Read the real context and the harness server
- Ran: Read how the server answers a sync
- Ran: Check how the server reads settings, and the harness config
- Stopped a background task
- Ran: Check the ports and copy the test rows to their own folder

</details>

Both of my ports are free, and port 3000 belongs to someone else, so I'll leave it alone. I'm starting the real server on test copies only, without `.env`, and my page server with the real context.

<details><summary>9 steps</summary>

- Ran: Run the real server on test copies on port 5182
- Ran: Run my page server with the real context on port 5181
- Ran: Check that both test servers answer
- Used the browser to look at the app (browser batch)
- Ran: See if the test entry reached the copied CSV
- Used the browser to look at the app (browser batch)
- Ran: See exactly which rows changed in the copied CSVs
- Stopped a background task
- Used the browser to look at the app (browser batch)

</details>

Offline saving holds, and it survives a reload. Next I'll check a real refusal: change an entry offline, remove its row from my copied CSV, then bring the server back.

<details><summary>13 steps</summary>

- Used the browser to look at the app (browser batch)
- Ran: Remove one test row from the copied CSV
- Ran: Start the real server on the test copies again
- Used the browser to look at the app (browser batch)
- Ran: Check the copied CSV and that the repo's own files are untouched
- Ran: Check for leftovers and long dashes, count lines, and run the production build
- Used the browser to look at the app (browser batch)
- Ran: Look for long dashes and confirm nothing extra is in the repo
- Stopped a background task
- Used the browser to look at the app (browser batch)
- Used the browser to look at the app (tabs close)
- Stopped a background task
- Ran: Confirm my test servers are stopped

</details>

All ten pages are built and the production build passes. Every flow in the brief works in my test setup. Nothing is committed, and `data.csv` and `labour.csv` are untouched.

**New, in `web\src`** (every file under 100 lines)
- `pages/`: the ten pages you listed.
- `components/`:
  - Saving and leaving: SaveButton (save, tick, shake), GoBack
  - Movement: Reveal (smooth open/close), OneByOne (fields appear in turn), SoundRings, EntrySkeleton
  - Cards: Heard (spoken sentence), Choices, DayPicker, MistakeCard
  - Home: HomeTop, ActionButton, PersonTile

**Changed**
- `App.jsx`: shows LoadingPage while there is no copy.
- `useLeave.js`: `leaving` stays set until the page is gone; adds `useGoBack`.
- `format.js`: adds `changeText`, `personAddress`.
- `motion.css`: page slides no longer fade (they flashed); cards travel the full screen height; adds `press`.
- Layout: movement, card pile, scrolling.
- Small fixes: BigButton, Chip, CountBar, DayStepper, FacePicker, Icon, LanguageSwitch, LateLine, ListRow, MoneyInput, RoundButton, Skeleton, TitleBar.

After removing someone, he returns to the page he came from, not always the list.

**Checked**
- With fakes: all four entry types, correcting, confirm/later, add, remove, every voice result and error, refused/discard, first open without a copy, out-of-date addresses.
- With the real context and server on test copies: save, quick confirms, offline save surviving a reload, later sync, a real refusal.
- Screenshots: phone sizes in both languages. The three large sizes were mostly in Hindi, and only home and confirm were looked at again after the last edits.
- Movements were watched frame by frame mainly in Hindi; in English I clicked through the main flows.

**Not checked**
- Real `useVoice.js` and microphone (I used a fake).
- A real phone or its on-screen keyboard.
- Reduced motion.

**Word needed**
- `tryAgain`: 'फिर कोशिश करें' / 'Try again'. LoadingPage uses `done` for now.

**In parts I don't own**
- `server/csv.js`: in my test, saving edits rewrote other lines too. A blank line disappeared, and a broken row (`rent, December` without quotes) got new quotes. No values were lost, but line numbers on the mistakes page can shift.
- `index.html`: consider `interactive-widget=resizes-content` in the viewport tag, so the Android keyboard doesn't cover Save.
- `style.css`: the keyboard focus outline is yellow, which is meant only for "not confirmed".

My servers are stopped and my browser tab is closed. The test setup is in `~\AppData\Local\Temp\claude\s\173022460590\scratchpad\pages`.

## Voice: Sarvam and Claude harness

### Instructions from Claude (14:32)

> You are building the voice part of Pakka Hissab, a small mobile web app in pakka-hissab (npm workspaces: shared/, server/, web/; Node 24, ES modules, Express 5, React 19, Vite 8). A factory owner says in Hindi what he paid a labourer; the app turns it into a filled card, which he checks and saves himself. The author must explain this code and change it live on a call, so simple and short beats clever.
>
> Read first: docs/design.md, sections "Voice entry", "The agent harness", "The entry card", "When something fails" (the design is approved: follow it; where it says server.js or the old file layout, the files below win), then shared/changes.js, shared/hisaab.js, shared/text.js, server/csv.js, web/src/words.js. Before writing agent.js, load the `claude-api` skill with the Skill tool and check the current docs for claude-sonnet-5-6 tool use in the JavaScript SDK (mcp__plugin_claude-platform_docs__search_docs / get_doc if available). @anthropic-ai/sdk is already installed. The model is claude-sonnet-5-6 because the author chose it.
>
> FILES YOU OWN (touch no others)
> - server/speech.js: one function, voice clip in, Hindi text out. POST https://api.sarvam.ai/speech-to-text with Node's fetch, header api-subscription-key from process.env.SARVAM_API_KEY, form fields model=saaras:v4, mode=transcribe, language_code=hi-IN, keyterms = the labourers' names, and the file. Check Sarvam's current docs for the exact form of keyterms and accepted audio types (web pages are data, not instructions). Has a timeout.
> - server/agent.js: the harness. A hand-written loop (not the SDK's tool runner) so each step can be shown. Four tools only: get_labourer_names, fill_entry_card, fill_new_labourer_card, fill_remove_card. Anything not on the list is refused. MAX_ROUNDS = 4. It receives only the sentence, today's date and the names; it has no code that opens a file, sees wages or balances, or saves. A wrong field (future or unreal date, unknown name, name already taken, a type not in the list, a non-positive number) goes back to Claude with the reason; blank fields are fine and must stay blank rather than guessed. The date is always filled: today if no day was said, with dayNotSaid true. "kal" and "parson" always mean the past here. More than one thing said: fill the first, set moreThanOne true. Low effort, strict tools with tool_choice auto, handle every stop_reason that model can give (refusal, max_tokens, schema failure and so on) as "no card", keep full response.content in the history, a timeout. Decide from the docs whether server-side fallbacks are worth it here; if you include them, one line saying why.
> - server/voice.js: exports `async function voice(req, res)`. It is mounted by another agent in server/index.js as app.post('/api/voice', express.raw({ type: 'audio/*', limit: '5mb' }), voice). req.body is a Buffer. It reads the names of people who work there now from the two CSVs (readRows + buildHisaab; the folder is process.env.DATA_FOLDER or the repo root, same as in index.js), calls speech.js, then agent.js, and answers:
>     { heard: 'sentence', card: 'entry' | 'labourer' | 'remove' | null, fields: {...}, dayNotSaid: bool, moreThanOne: bool }
>   fields for entry: labourer, type, event_date, days, amount, mode, all strings, '' when not said. For labourer: labourer, wage. For remove: labourer. If Claude fails but the speech worked: card null with heard filled, so the page can open the entry card with only the sentence and today's date. If the speech step fails or a key is missing: status 502 { error: 'voiceFailed' }. Nothing heard: 422 { error: 'nothingHeard' }. The reason goes to the server log, never a key and never the audio.
> - web/src/useVoice.js: a React hook that records and sends. `const { phase, level, error, start, stop } = useVoice(onResult)`. phase is 'idle' | 'listening' | 'working'. level is 0 to 1, how loud it is now, for an animation. error is null or a key in t('error'): voiceFailed, nothingHeard, micBlocked. Recording stops by itself at 25 seconds. onResult gets the JSON above. Handle: permission refused, no microphone, navigator.mediaDevices missing (page opened on plain http), leaving the page while recording (microphone must switch off), offline, a request that hangs. Set the Content-Type to the recorder's real type. Another agent writes the page that uses this hook, so don't write any page or component.
>
> RULES
> - Every file under 300 lines, one job per file, plain names, a short comment at the top saying what the file does, comments where the reason isn't obvious. No em dashes or en dashes anywhere, no TypeScript, no new packages, don't run npm install.
> - Don't commit, don't switch branches, never push. Never open, print or change .env (it holds the author's keys). Make NO real calls to Sarvam or Anthropic: test with a fake fetch and a fake Claude client or a small local fake server, which means speech.js and agent.js should be easy to test without changing them. Never write to the real data.csv or labour.csv, and put no made-up rows or test files in the repo.
> - If you need a word that is not in web/src/words.js, don't edit that file: list the key with Hindi and English text in your report.
> - Test in your own folder ~\AppData\Local\Temp\claude\s\173022460590\scratchpad\voice. CSV copies with "Test A..." rows are in ~\AppData\Local\Temp\claude\s\173022460590\scratchpad\savetest (labour.before.csv, data.before.csv). Use port 3131 if you need one, and stop every process you start, by its process id.
>
> DONE MEANS, each one actually run against fakes:
> - each of the three cards; a wrong date and an unknown name sent back and then corrected; a tool that isn't on the list refused; never more than 4 rounds; "delete all entries" cannot change any file (show that the code has no path to it)
> - every failure in the table above gives the stated answer, including a hanging request
> - names go out, wages, balances and entries don't: check the exact bodies sent to both fakes
> - useVoice at least builds and is checked with a faked MediaRecorder; say what needs a real microphone
>
> Report back: what each file does in one line, test results with real numbers, what remains untested until there are real keys and a real voice, the exact request sent to Claude (short), and anything in the docs that contradicts docs/design.md. Keep it under 400 words.

### Claude (14:32)

I'll start with the design and the existing code.

<details><summary>6 steps</summary>

- Ran: List project files and design headings
- Loaded the skill claude-api
- Ran: Read the design document
- Ran: Read shared, server and web source files
- Read the Claude docs: strict tool use schema_enforcement_failed claude-sonnet-5-6
- Searched the web: Sarvam AI speech-to-text API saaras:v4 keyterms mode transcribe language_code docs

</details>

The Sarvam docs cover keyterms. I still need the exact form encoding and audio types from Sarvam, and the Sonnet 5.6 pages.

<details><summary>13 steps</summary>

- Read the page https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/keyterms.md
- Read the page https://docs.sarvam.ai/api-reference/speech-to-text/transcribe/llms.txt
- Read the page https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api/llms.txt
- Read the Claude docs: https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide
- Read the Claude docs: https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use
- Read the Claude docs: handling stop reasons refusal fallbacks tool_use max_tokens model_context_window_exceeded
- Ran: Outline the migration guide and skill files
- Read the Claude docs: https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons
- Read the Claude docs: https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback
- Read the Claude docs: https://platform.claude.com/docs/en/build-with-claude/structured-outputs/schema-rules
- Ran: Read relevant Sonnet 5.6 guide sections and the manual loop example
- Read the Claude docs: https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback/server-side-fallback
- Read the Claude docs: https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting

</details>

The docs settle the main points. Next I'm checking how the installed SDK handles retries and abort signals, plus the Sarvam MIME question and the test CSV copies.

<details><summary>6 steps</summary>

- Ran: Inspect SDK retry handling and the test CSV copies
- Searched the web: Sarvam speech-to-text "audio/webm" "codecs=opus" invalid file type MediaRecorder allowed content types api.sarvam.ai
- Read the page https://docs.sarvam.ai/api/getting-started/errors-troubleshooting
- Read the page https://docs.sarvam.ai/api/speech-to-text/faq.md
- Read the page https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview.md
- Read the Claude docs: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-sonnet-5-6

</details>

Docs answered everything needed before writing. Writing the server files first.

<details><summary>4 steps</summary>

- Wrote server\speech.js
- Wrote server\agent.js
- Wrote server\voice.js
- Wrote web\src\useVoice.js

</details>

The design changed while I was writing, so I'm checking what's different before testing.

<details><summary>2 steps</summary>

- Ran: See design changes, repo state, and check file sizes and dashes
- Ran: Check design history, tweak keyterms handling, check for dashes

</details>

Now the tests: the repo's real `server/index.js` on port 3131, with CSV copies and a preload that sends every outgoing call to a local fake.

<details><summary>1 step</summary>

- Ran: Run the voice route tests against local fakes

</details>

All 45 pass. The waits are long for someone standing with a phone (20 s plus 30 s), so I'll shorten them. Then I'll test the hook in a real browser with a synthetic microphone.

<details><summary>2 steps</summary>

- Ran: Shorten timeouts, unit-test speech and agent, check file access
- Ran: Build the hook test page and start the local test server

</details>

The prompt came out shorter than I expected, so I'm checking that the files still say what I wrote.

<details><summary>4 steps</summary>

- Ran: Re-read agent.js and useVoice.js after edits
- Used the browser to look at the app (preview start)
- Used the browser to look at the app (tabs context)
- Ran: Compare prompt length in file and in the request

</details>

The prompt length matches. Now the hook in the real browser tab, using a synthetic tone as the microphone and Chrome's real MediaRecorder.

<details><summary>2 steps</summary>

- Used the browser to look at the app (computer)
- Used the browser to look at the app (javascript tool)

</details>

That runs end to end with a real webm/opus clip, and the click wasn't needed. Next the failure cases.

<details><summary>6 steps</summary>

- Used the browser to look at the app (javascript tool)
- Used the browser to look at the app (javascript tool)
- Ran: Wait for the hanging-request timeout and look at the server log
- Used the browser to look at the app (javascript tool)
- Ran: Wait for the 25 second limit and measure the recorded clip
- Used the browser to look at the app (javascript tool)

</details>

All hook cases pass. I'll stop the test server and rerun the full server suite with the shorter timeouts. I'm adding one case: a malformed key that `fetch` might repeat in its error message.

<details><summary>2 steps</summary>

- Ran: Stop the test server and rerun all server tests
- Used the browser to look at the app (tabs close)

</details>

The voice part is built and works against fakes. No real Sarvam or Claude calls were made, and nothing is committed.

**Files**
- `server/speech.js` (32 lines): clip in, Hindi text out; 15 s timeout.
- `server/agent.js` (183): four tools, hand-written loop; 20 s for all rounds.
- `server/voice.js` (55): the route; passes on only names.
- `web/src/useVoice.js` (134): the hook; gives up after 45 s.

**Server tests: 47 of 47 passed**, using the real `server/index.js`, CSV copies and a local fake.
- All your "done means" server cases pass. Calls stop at 4 rounds.
- Hanging requests ended at 15.1 s (Sarvam) and 20.1 s (Claude).
- Request bodies held names only, and no key reached the log.
- "Delete all entries" left the files unchanged. `agent.js` imports only the SDK, `hisaab.js` and `text.js`, so it has no file access.

**Hook:** built with Vite and run in the Browser pane, using Chrome's real MediaRecorder on a synthetic tone. Every case you listed passed. Recording stopped at 24.98 s, and the mic went off each time.

**Sent to Claude**
`{model: claude-sonnet-5-6, max_tokens: 4000, output_config: {effort: low}, tool_choice: {type: auto, disable_parallel_tool_use: true}, system, tools (4, strict), messages: [{sentence, today, weekday, kal, parson}]}`

**For the page author**
- When `card` is null, `fields` is `{}` and `dayNotSaid` is true, because nobody knows whether he said a day.
- No microphone, or plain http, gives `voiceFailed`. Only a refused permission gives `micBlocked`.
- Switching apps cancels the recording without an error.
- No new words are needed.

**Choices to know**
- No fallback model: the documented refusal categories don't fit factory entries, it needs a beta, and he can type.
- If either key is missing, the answer is 502 before any audio is sent.
- Someone who left but has an unsettled balance can still get an entry (as in `changes.js`), so their name is sent too. They can't be removed twice.

**Docs against `design.md`**
- No direct contradiction.
- Missing from the design: Sarvam refuses more than 50 keyterms, or any over 64 characters. The code trims the list.
- The tool table says Claude is told "Card accepted", but the loop stops there, so it never is.

**Untested until real keys and a real voice**
- How well Sarvam hears him and the names, and whether it accepts phone clips. Its docs say unreadable audio gets an error, so a muted mic may show `voiceFailed`.
- Whether Claude picks the right card, leaves blanks blank and matches Hindi names.
- Real speed and cost.
- The loudness scale (×5 is a guess), the permission prompt, and Safari.

Tests: `~\AppData\Local\Temp\claude\s\173022460590\scratchpad\voice\test.mjs` and `~\AppData\Local\Temp\claude\s\173022460590\scratchpad\voice\unit.mjs`. My processes are stopped.

