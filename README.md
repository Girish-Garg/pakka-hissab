# Pakka Hissab

A phone app for my father, who runs a small wooden factory and pays his labourers in cash, UPI, advances, and sometimes by paying a bill for them. Today he writes this in a paper register. Some days he forgets, and then he fills it in from memory.

The app answers two questions:

1. **Who owes whom, and how much?**
2. **Which entries should he check first,** because they were written late?

He can type an entry or say it in Hindi. It works without internet, except for voice. Everything is kept in two plain files, `data.csv` and `labour.csv`.

**Video:** [watch the app being used](https://youtu.be/dGrLjUtEfLg)

| Home | One labourer | Confirm first | Bad rows |
|---|---|---|---|
| ![Home page](docs/screenshots/home.png) | ![Page of one labourer](docs/screenshots/person.png) | ![Confirm page](docs/screenshots/confirm.png) | ![Bad rows page](docs/screenshots/mistakes.png) |

## How to run

You need [Node.js](https://nodejs.org). I used version 24.

```
git clone https://github.com/Girish-Garg/pakka-hissab.git
cd pakka-hissab
npm install
npm start
```

Open http://localhost:3000. The switch at the top changes between Hindi and English.

**Voice is optional.** It needs two keys. Copy `.env.example` to `.env`, fill in `SARVAM_API_KEY` and `ANTHROPIC_API_KEY`, and start again. Without them, everything except the mic works.

**To try things without touching the real data,** run it on a copy of the two files:

```
mkdir ../hissab-copy
cp data.csv ../hissab-copy
cp labour.csv ../hissab-copy
```

PowerShell:

```powershell
$env:DATA_FOLDER = "$PWD/../hissab-copy"; npm start
```

Mac, Linux or Git Bash:

```bash
DATA_FOLDER="$PWD/../hissab-copy" npm start
```

## Real output

This is what the app shows for the real `data.csv` on 29 December 2026. The numbers grow every day, because each day's wage is added at midnight.

| Labourer | Days worked | Days off | Earned | Already given | He still owes |
|---|---|---|---|---|---|
| Sukhdev | 47 | 1 | ₹28,670 | ₹28,670 | ₹0 |
| kaliya | 32 | 0 | ₹17,600 | ₹17,050 | ₹550 |
| Darshan | 69 | 3 | ₹36,080 | ₹35,780 | ₹300 |
| Gurjant (left) | 60 | 0 | ₹24,600 | ₹24,600 | ₹0 |
| kalu (left) | 76 | 0 | ₹38,760 | ₹38,760 | ₹0 |
| **Total** | | | | | **₹850** |

**Darshan, step by step**

```
18/10 to 28/12              72 days
days off, 23 to 25/12      - 3 days
                           = 69 days x ₹520 = ₹35,880
overtime on Sunday                          + ₹   200
everything given                            - ₹35,780
he owes Darshan                             = ₹   300
```

**Confirm first.** Before they were confirmed, 10 of the 13 entries were in this list. The first four were:

| Entry | Happened | Written | Late by |
|---|---|---|---|
| Gurjant, paid ₹24,600 | 29/11 | 29/12 | 30 days |
| Darshan, absent 3 days | 23/12 | 29/12 | 6 days |
| Darshan, bill ₹310 | 25/12 | 29/12 | 4 days |
| Sukhdev, bill ₹70 | 27/12 | 29/12 | 2 days |

**Bad rows.** I broke three rows in a copy of the file. The app kept running, left them out of the balances, and showed why:

```
type is not one of the five        data.csv, line 4: Sukhdev 2026-12-28
amount is not a proper number      data.csv, line 7: Sukhdev 2026-12-27
event_date is not a real date      data.csv, line 10: Darshan 2026-02-30
```

## System design

### The whole system

```mermaid
flowchart LR
  subgraph phone["Phone (browser)"]
    pages["React pages"]
    rules1["shared/ <br/> the rules"]
    store[("localStorage <br/> a copy of the rows <br/> + changes waiting")]
    pages <--> rules1
    rules1 <--> store
  end
  subgraph computer["Computer (Node + Express)"]
    server["server/index.js <br/> checks again, then saves"]
    voice["voice.js + speech.js"]
    agent["agent.js <br/> the harness around Claude"]
    csv[("data.csv <br/> labour.csv")]
    server <--> csv
    voice --> agent
  end
  subgraph net["Internet, only for voice"]
    sarvam["Sarvam <br/> speech to text"]
    claude["Claude Sonnet <br/> text to card"]
  end
  store <-->|"POST /api/sync"| server
  pages -->|"POST /api/speech <br/> POST /api/card"| voice
  voice --> sarvam
  agent <--> claude
```

| Part | Job |
|---|---|
| `web/` | The pages. React, React Router and Tailwind. |
| `shared/` | The rules: check a row, work out a balance, make the confirm list. No files, no internet. |
| `server/` | Reads and saves the CSV files, and talks to Sarvam and Claude |

`shared/` is used on both sides. The phone needs the rules to show a balance offline. The server uses the same rules to check a change before saving it.

### The data

```mermaid
erDiagram
  labour_csv ||--o{ data_csv : "has entries"
  labour_csv {
    text labourer PK "name"
    text work
    text wage_type "always daily"
    number wage "for one day"
    date joined_on "wages are counted from here"
    number face "picture 1 to 6"
    date left_on "blank = still works here"
  }
  data_csv {
    text id PK
    text labourer FK
    date event_date "the day it happened"
    date written_date "the day it was written"
    text type "payment, advance, bill, absent, extra"
    number days "only for absent, half = 0.5"
    number amount "for everything else"
    text mode "cash or upi"
    text note
    date confirmed "blank = not checked yet"
    date removed "blank = it counts"
  }
```

**Balance = (all days since joining - days off) x daily wage + extra wage - everything given**

- **A normal day of work is never written.** My father's register works like this too: he counts all the days and takes away the days off. The wage is worked out from the dates every time, so nothing has to run at midnight and no day can be added twice.
- **Nothing is really deleted.** Removing a wrong entry fills in `removed`. Removing a labourer fills in `left_on`. Both rows stay in the files.
- **Late** means `written_date` is 2 or more days after `event_date`, or is missing.

### Saving an entry

It is saved on the phone first, so it also works with no connection.

```mermaid
sequenceDiagram
  actor F as Father
  participant P as Phone
  participant S as Server
  participant C as data.csv
  F->>P: taps Save
  P->>P: check with the shared rules
  alt something is wrong
    P-->>F: shows the reason, card stays open
  else it is fine
    P->>P: keep it in localStorage
    P-->>F: new balance at once
    P->>S: POST /api/sync, again every 30 seconds until it works
    S->>S: check with the same rules
    alt accepted
      S->>C: write a new file, then swap it in
    else refused
      S-->>P: the reason, shown in the red bar
    end
    S-->>P: all the rows
  end
```

If the answer gets lost, the phone sends the same change again. The server knows the `id`, so the row is not added twice.

### Voice

```mermaid
flowchart TD
  mic["He speaks in Hindi"] --> stt["speech.js: Sarvam turns it into text"]
  stt --> ask["agent.js sends Claude <br/> the sentence and today's date"]
  ask --> claude["Claude asks for a tool"]
  claude --> list{"Is it one of <br/> the four tools?"}
  list -->|"get_labourer_names"| names["Sends back names only"] --> claude
  list -->|"fill a card: entry, <br/> new labourer or remove"| check{"Do the shared rules <br/> accept the fields?"}
  list -->|"anything else"| no["Refused"] --> claude
  check -->|"no, with the reason"| claude
  check -->|yes| card["The filled card opens on the phone"]
  card --> save["He checks it, changes it, and taps Save"]
```

Claude can only fill a card. There is no tool to read the entries, see a balance, save or delete. If someone says "delete everything" into the mic, nothing can happen, because the limit is in the code and not in the prompt. After 4 rounds the loop stops, and he gets a card to fill in himself.

Sarvam gets the voice clip and the names. Claude gets the sentence and the names. Wages, balances and saved entries go to neither.

### When something fails

| What fails | What happens |
|---|---|
| No internet, or the computer is off | Everything except voice works. Entries wait on the phone. |
| Sarvam or Claude fails | He gets a card to fill in by hand |
| A row in the CSV is wrong | It is shown with its line number and reason, and not counted |
| `data.csv` is open in Excel | He is told to close it, and the entry waits on the phone |
| The app stops while saving | The old file is safe, because the new one is written separately |

### Why I built it this way

| I chose | Instead of | Because | What it costs |
|---|---|---|---|
| CSV files | A database | One person uses it, and he can open the file himself | Not safe for many people writing at once |
| Phone first, then server | Everything on the server | He is not always near the computer | More code, and entries can wait on one phone |
| Working out wages from dates | A wage row for every day | He only writes what is unusual | A day off he forgets is paid |
| My own small tool loop | The one inside the Claude SDK | I can show and explain every step | More code in `agent.js` |
| A card he must save | Claude saving directly | It can misunderstand him | One more tap |

More detail is in [docs/design.md](docs/design.md).

## What it gets wrong

**In the data**
- **Five amounts are worked out, not copied.** Gurjant and kalu were paid in full when they left, and everyone else's dues were cleared on Sunday 27/12. I did not have the exact amounts, so I took what the app said was due and entered it as one payment each. Their notes say so. This means those balances come to zero by design, and do not prove that the app is right.
- **Old days off are missing.** For the time before 23/12 no days off are written, so the days worked and those five amounts are probably too high.
- **Gurjant's last day is a guess.** I was told "1 month ago" and used 29/11. Each day it is off changes the total by ₹410.
- **"Late" is counted from the day I typed it in.** All 13 rows have 29/12 as `written_date`. If something was in the paper register earlier, it looks later than it was.
- **Sukhdev's wage is weekly.** I saved it as ₹610 a day, because the app only knows daily wages.

**In the app**
- It cannot notice an entry that nobody wrote. A forgotten day off is paid as a full day.
- If a wage changes, old days are counted with the new wage too.
- It cuts every bill from the wages. If my father paid one as help, the balance is too low.
- 2 days as "late" is my guess. An entry written one day late is not in the list.
- An entry saved offline is only on that phone until it is sent.
- There is no login. It must stay on his own computer and not go online as it is.
- Voice needs the computer and the internet. On a phone the browser only allows the mic on `localhost`, so the phone has to be connected by USB with Chrome's port forwarding.

**Not tested yet:** a real phone, Safari, my father's own voice, and the noise of the factory.

## What I checked

All of this was done on copies of the files. There are no automated tests in this repo.

- **Against the register:** I worked out two photographed pages with the same rule. One gives ₹1,175, the same as he wrote. The other gives ₹7,807.50, and he had rounded it to ₹7,810.
- **Offline:** an entry saved with the server off reached `data.csv` once, not twice, when the server came back.
- **Midnight:** an open page adds the new day's wage when the date changes.
- **Sentences:** six typed Hindi sentences with made-up names went to Claude, and all six were understood. One of them was "worked all day", which rightly opened no card.
- **Screens:** phone sizes from 320 px wide, a tablet and a laptop, in both languages.

## Where to change things

| To change | Edit |
|---|---|
| How late is "late" | `LATE_DAYS` in `shared/hisaab.js` |
| How a balance is worked out | `addBalance` in `shared/hisaab.js` |
| When a row is bad | `entryProblem` in `shared/hisaab.js` |
| Any word on the page | `web/src/words.js` |
| Colours | `web/src/style.css` |
| What Claude is told, and its tools | `RULES` and `TOOLS` in `server/agent.js` |
| How long a pause ends the recording | `PAUSE_MS` in `web/src/useVoice.js` |

Then stop the app and run `npm start` again.

## Other files

- [research.md](research.md): the problem, and what my father told me
- [fieldwork.md](fieldwork.md): my visit to the factory
- [reflection.md](reflection.md): my reflection
- [ai-chats/](ai-chats/): the chat with Claude Code that I used to build this
