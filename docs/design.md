# Pakka Hissab: design

A web app made for the phone first, for my father, who pays the labourers at his wooden factory. It shows who owes whom, and which entries to confirm first because they were written late. He can add an entry by typing or by saying it in Hindi.

## What it must do

- Show each labourer's balance: how much my father owes them, or how much they owe him.
- Add one day's wage for every labourer at the end of each day, without anyone writing it. He only writes a day off or extra wage.
- List the entries to confirm first, with the reason.
- Save a new entry, filling in the date it was written by itself.
- Remove an entry that was written by mistake.
- Let him say an entry in Hindi. What he said appears as a filled card, which he can change or save directly.
- Show bad rows with a reason. Never crash on them or silently skip them.
- Add a new labourer, by tapping or by voice: name, one day's wage and a face picture.
- Remove a labourer who has left the factory, by tapping or by voice. None of their entries are deleted.
- Show everyone who has ever worked there in one tab, so the hisaab of someone who left can still be opened.
- Work in Hindi and English, with a switch at the top.
- Work without internet. Only voice needs it. An entry saved offline is kept on the phone and goes into `data.csv` later.
- Fit a phone held either way, a tablet and a laptop.

It will not have a login, online hosting, charts or a chat screen.

## Files

One repo with three parts (npm workspaces). Every code file is under 300 lines and has one job.

| Part | File | Job |
|---|---|---|
| `shared/` | `hisaab.js` | All the rules: check a row, days late, balance, confirm list. Doesn't touch files or the internet. |
| | `changes.js` | What a saved change looks like, how to check it, and how to apply it |
| | `text.js` | Cleaning text, today's date, making an id |
| `server/` | `index.js` | The routes. Checks each change again and saves it. |
| | `csv.js` | Reads and saves the two CSV files |
| | `speech.js` | One call to Sarvam: voice clip in, Hindi text out |
| | `agent.js` | The harness around Claude: the tools it may use, and the loop that runs them. Never opens a file. |
| | `voice.js` | The two voice addresses: clip in, words out, and words in, card out |
| `web/src/` | `pages/` | One file per page |
| | `components/` | The parts pages share: buttons, faces, chips, the frame of a page |
| | `HisaabContext.jsx` | What every page shares: the hisaab, the language, `save()`, and `tryOut()`, which shows a change without saving it |
| | `phoneStore.js` | The copy kept on the phone |
| | `microphone.js` | Recording, and how loud it is |
| | `useVoice.js` | The steps of a voice entry: listen, show the words, get the card |
| | `words.js` | Every word on the page, in Hindi and English |
| | `motion.css` | Every movement and how long it takes |
| `web/public/` | `sw.js` | Lets the app open with no connection |

`shared/` is there because the phone and the server must follow the same rules. The phone uses them to show the balance offline. The server uses them to check a change before saving it.

Packages: `express` for the server, `papaparse` for CSV, `@anthropic-ai/sdk` for Claude, and `react`, `react-router`, `tailwindcss` and `vite` for the page. The call to Sarvam uses Node's built-in `fetch`.

| Route | What it does |
|---|---|
| `POST /api/sync` | Takes the changes waiting on the phone, saves each one that is fine, and returns the rows of both files and any change it refused. With no changes it only returns the rows. |
| `POST /api/speech` | Takes a voice clip and returns the words in it. Also used while he is still speaking. Saves nothing. |
| `POST /api/card` | Takes the words and returns which card to open and its fields. Saves nothing. |

## Data flow

The phone keeps its own copy, so the app works with no connection. The CSV files stay the permanent record. The page never touches them itself, and the AI never saves.

**Opening the app**

```mermaid
flowchart LR
  C["Copy on the phone<br/>rows + changes waiting"] --> H["hisaab.js, on the phone<br/>checks rows, works out balances"]
  H --> P["Page"]
  CSV[("data.csv + labour.csv")] -->|"fresh rows, when the computer can be reached"| C
```

**Saving an entry**

```mermaid
flowchart TD
  T["He types it"] --> F["Entry card on the page"]
  V["He speaks in Hindi"] -->|"voice clip, needs internet"| STT["speech.js<br/>Sarvam, speech to text"]
  STT -->|Hindi text| AI["agent.js<br/>Claude, only four tools"]
  AI -->|fields, with the date filled in| F
  F --> C{"He changes it if needed<br/>and taps Save"}
  C --> H{"The rules, on the phone<br/>is it valid?"}
  H -->|no, with the reason| F
  H -->|yes| W["Saved on the phone<br/>new balance shows at once"]
  W -->|when the computer can be reached| S{"server/index.js<br/>same rules, checked again"}
  S -->|yes| CSV[("data.csv")]
  S -->|no| X["Shown in the red bar<br/>with the reason, not lost"]
```

Confirming an entry follows the same path from Save onwards.

## Data

`data.csv`

```
id,labourer,event_date,written_date,type,days,amount,mode,note,confirmed,removed
```

| Column | Meaning |
|---|---|
| `id` | Never changes, so the app confirms the right row. Rows typed by hand use 1, 2, 3. The app writes the time in a short form, like `mjr0x4kz`, because the phone must make an id without asking the server. |
| `labourer` | Same spelling as in `labour.csv` |
| `event_date` | The day it happened, as YYYY-MM-DD. For several days off, the first of them. |
| `written_date` | The day it was written down. For the app, the day he tapped Save, even if the entry reached the file later. Blank if nobody knows. |
| `type` | `payment`, `advance`, `bill`, `absent` or `extra`. Rent and recharges count as `bill`. `extra` is more wage for more work, such as overtime. A normal day of work is never written. |
| `days` | Only for `absent`: how many days off. Half a day is 0.5. |
| `amount` | Rupees. For every type except `absent`. |
| `mode` | `cash` or `upi`, for money he gave. Blank if not known. |
| `note` | Anything extra, such as the sentence he spoke |
| `confirmed` | The date it was confirmed. Blank means not yet. |
| `removed` | The date it was removed because it was a mistake. Blank means it counts. |

`labour.csv` gets two new columns at the end: `labourer,work,wage_type,wage,joined_on,face,left_on`

`face` is the number of the picture chosen for that labourer, 1 to 6. If it is blank, picture 1 is used. When a labourer is added from the page, `wage_type` is `daily` and `work` is left blank. A name that is already in the file is refused.

`joined_on` is the day wages are counted from. For someone already in the register, use the date at the top of their page (चालू). `left_on` is their last day of work. Blank means they still work here.

## Rules

**Balance** = (all days from `joined_on`, minus days off) × daily wage, plus extra wage, minus everything given.
Above zero, my father owes the labourer. Below zero, the labourer owes him. Unconfirmed entries are counted, and the page shows how many there are.

This is how his register already works. He takes all the days of the month, subtracts the days off, and multiplies by the wage. The two pages I photographed come out the same with this rule, apart from ₹2.50 that he rounded.

**Daily wages** are worked out each time, not saved. So nothing has to run at midnight, no day can be added twice, and it works offline.
- Today is not over, so its wage is added at midnight.
- A day off marked today changes nothing until then. It only stops tonight's wage.
- Every day counts, also Sundays and holidays, unless a day off is written.
- For someone who left, their last day is counted and nothing after it.
- The same day off cannot be written twice.

**Days late** = `written_date` minus `event_date`.

**Confirm first** = entries that are not confirmed, and are either 2 or more days late or have no `written_date`. The 2 is one number at the top of `hisaab.js` (`LATE_DAYS`). It is a starting guess, to be changed after seeing the real entries.

**Order of the list:** no `written_date` first, then the most days late. In a tie, bills come first, because my father said those are the ones he mixes up with home payments.

**Confirming:** he checks the entry together with the labourer. If the number is wrong he corrects it, and the old number is added to `note`.

**Removing an entry** means it was a mistake. It only fills in `removed`. The entry is gone from every page and from the balance, but its row stays in `data.csv`, like a line crossed out in the register. This also works for someone who has left.

**Removing a labourer** means they left the job. It only fills in `left_on` with the last day he picks, and the page shows what is owed up to that day. Their row stays in `labour.csv` and every entry stays in `data.csv`.
- They can't be picked for a new entry any more.
- They are hidden from the home screen once their balance is zero. Until then they stay there in grey, so money still owed is not forgotten.
- Their late entries stay in the confirm list until they are confirmed.
- They are always in the All labourers tab, under "Left the job", with the date they left. Tapping them opens their full hisaab.

**A row is bad if:**
- the labourer is not in `labour.csv`, or has no usable daily wage there
- `event_date` is missing, not a real date, or in the future
- `written_date` is not a real date, is in the future, or is before `event_date`
- `type` is not one of the five
- an `absent` row has no `days`, or another row has no `amount`, or the number is zero or less
- an `absent` row also has an `amount`, or another row also has `days`
- an `absent` row is from before `joined_on`, or takes off a day that is already off
- `confirmed` or `removed` is not a real date
- it has more commas than the header, usually because a note with a comma is not inside quotes
- the `id` is missing or used twice

If two rows have the same `id`, both are bad, because the app cannot tell which one is right. Rows in `labour.csv` are checked too: name, `wage_type`, wage, `joined_on` and `left_on`.

Bad rows are shown with their line number and reason. They are not counted, and they stay in the file.

An opening quote that is never closed is different. It would swallow every row after it, so the app stops and shows the line number instead of a wrong hisaab.

## Voice entry

```
tap mic, speak one entry
  -> once a voice is heard, the recording so far is sent again and again,
     and the words appear on the page
  -> he taps "I have finished", or is quiet for 2.5 seconds
  -> the whole clip is sent, and Sarvam saaras:v4 turns it into Hindi text
  -> Claude Sonnet, inside the harness, picks the right card and fills it
  -> that card pops up: entry, new labourer, or remove labourer
  -> he changes a field if needed, then taps the button
  -> it is saved like a typed entry
```

**Speech to text.** `POST https://api.sarvam.ai/speech-to-text` with `model=saaras:v4`, `mode=transcribe` and `language_code=hi-IN`. This mode writes numbers as digits. The labourers' names are sent as `keyterms` so they are recognised more often. Sarvam takes at most 50 of them, so with more labourers only the first 50 are sent. One request can be at most 30 seconds long, so recording stops at 25.

**Listening.** The button stays off until a voice was heard for 0.3 seconds, so an empty recording is never sent. If nothing is heard for 8 seconds, the page says so. How loud counts as a voice, and how long a pause means he has finished, are two numbers at the top of `useVoice.js`. In a noisy place the pause may not be noticed, and then he taps the button.

**Live words.** They are only to show him that the app hears him. They can be wrong at first, because half a sentence is harder to understand. The card is always filled from the whole clip.

**Text to fields.** Claude (`claude-sonnet-5-6`, low effort) works inside the harness described below. It starts with only the sentence and today's date. It fills the card and is not a conversation.

Rules for this step:
- The date is always filled in. Any other field he did not say stays empty, because the AI must not guess a name or an amount.
- For an entry or for removing, the labourer must be someone who works there now, or empty. For a new labourer, the name must not be in `labour.csv` already.
- "Kal" can mean yesterday or tomorrow, and "parson" has the same problem. Entries are always in the past, so they mean yesterday and two days ago.
- If he does not say a day, today is filled in and the card says "day not said, using today". He can change it. The line matters because a wrong "today" would hide a late entry.
- If he only says that someone worked, no card opens, because that wage is added by itself.
- One clip is one card. If he says more than one thing, Claude marks that on the card, and the page asks him to say them one at a time.
- The AI never works out a balance and never saves. It never adds or removes a labourer either. Only his tap on the card's button does.

**API keys.** `SARVAM_API_KEY` and `ANTHROPIC_API_KEY` live in `.env`, and only the server reads them. `.env` is in `.gitignore`, because this repo is public. `.env.example` shows the names without the keys.

**Using it on a phone.** Browsers allow the microphone, and opening an app with no connection, only on `https` or `localhost`. So the phone has to open `localhost:3000`, not the laptop's Wi-Fi address. Connect an Android phone by USB and use Chrome's port forwarding. After the first visit the app also opens with the cable out. What he saves then waits on the phone until it is connected again.

**What voice needs.** Internet, and the computer, because the two API keys must stay on the server. Away from the computer he types instead.

**Cost.** Speech is ₹0.49 per minute and new accounts get ₹100 of free credit. The live words send the recording several times, so by my estimate a 10-second entry costs about ₹0.40 for speech (₹0.08 without them), plus about one US cent for Claude Sonnet ($2 per million tokens in, $10 out), because the harness usually needs two rounds.

**Privacy.** The voice clip and the labourers' names go to Sarvam. The sentence and the names go to Anthropic, which runs Claude. Wages, balances and saved entries go to neither. The app does not keep the audio. The Sarvam pages I checked do not say how long they keep it.

## The agent harness

Claude runs on Anthropic's servers and cannot reach the laptop. All it can do is ask for a tool by name. `agent.js` runs the tool only if it is on this list:

| Tool | What it gives Claude | What it does not give |
|---|---|---|
| `get_labourer_names` | The names of the people who work there now | Wages, balances, dates |
| `fill_entry_card` | The reason a field is wrong. If all is fine, the loop ends there and the card opens. | Any way to save |
| `fill_new_labourer_card` | The same, for a name and one day's wage | Any way to add someone |
| `fill_remove_card` | The same, for one name | Any way to remove someone |

The last three only open a card on the phone. There is no tool to read `data.csv`, see a balance, save, change or delete an entry, open a file, or use the internet. None of the entries in `data.csv` are ever sent to Claude.

```mermaid
flowchart LR
  T["Hindi sentence + today's date"] --> A["Claude Sonnet"]
  A -->|asks for a tool| H{"agent.js<br/>is it on the list?"}
  H -->|get_labourer_names| N["names only"]
  H -->|one of the three cards| C["hisaab.js checks the fields"]
  H -->|anything else| X["refused"]
  N --> A
  C -->|wrong, with the reason| A
  C -->|accepted| E["That card on the page"]
```

How the loop works:
1. Send Claude the sentence, today's date and the four tools.
2. If it asks for a tool on the list, run it and send back the result.
3. If a card has a wrong field, such as a future date or an unknown name, send back the reason so Claude can fix it. Blank fields are fine.
4. Stop when a card is accepted, when Claude stops asking for tools, or after 4 rounds (`MAX_ROUNDS`).

The limits are in the code, not in the prompt. If someone says "delete everything" into the mic, there is no tool that can do it. `voice.js` passes `agent.js` only the names, and `agent.js` has no code that opens a file.

The harness stops Claude from touching the data. It does not stop Claude from misunderstanding a sentence. That is why he checks the card before saving.

## The entry card

One card is used everywhere, so there is only one thing to build and explain.

| When | How it opens |
|---|---|
| He speaks | Filled in from what he said |
| He types | Empty, with today's date filled in |
| He taps "Change" while confirming | Filled in from that saved entry |

It shows the labourer, the amount or the days off, type, date, and cash or UPI for money he gave. For a spoken entry, the sentence it heard is at the top and is saved in `note`. There is no box for typing a note, to keep the card short. Every field can be changed.

The date is filled in by itself and can be changed. `written_date` is added when he taps Save and cannot be changed on the card, because it is the proof of how late an entry was.

Any other field he did not mention stays blank and is marked. The card cannot be saved while the labourer, date, type, or days or amount is blank. He can always close it without saving.

## The page

My father should be able to use it by looking, with very little reading. Each labourer is a face with a name and one number.

| Screen | What is on it |
|---|---|
| Home | The total he owes, one yellow bar with the number of entries to confirm, the labourers, and three buttons: type, speak, all labourers. A quiet grey line shows how many entries are still only on the phone. |
| Confirm | One entry at a time, with a line from the day it happened to the day it was written. Two buttons: change, or correct. |
| Speak | A mic, moving sound bars, his words as they are understood, and three reminders: who, how much, which day |
| Entry card | Described above |
| All labourers | Everyone who works there now, then those who left, in grey with the date they left. The New labourer button is here. |
| One labourer | The balance, a bar for earned and a bar for given, the days worked so far, and their entries. Buttons for a day off and for any other entry. Tapping an entry opens it, and the bin there removes it. For someone who left and is settled, entries can be corrected or removed, but not added. |
| Remove entry | The entry, with two buttons: keep, or remove |
| New labourer | Pick a face, type the name and one day's wage, and pick the day wages start. By voice, the name and wage are already filled in. |
| Remove labourer | The face in grey, "Left the job?", a line saying old entries stay, the last day of work, and what is owed up to that day. Two buttons: keep, or remove. |

**Meaning of the signs.** Yellow and "?" always mean "not confirmed yet", and yellow is used for nothing else. An arrow going up and out means he owes the labourer. A blue arrow coming down and in means the labourer owes him.

**Bad rows** get their own red bar under the yellow one, with the line number and reason. It appears only when there is a bad row, or a change the server refused.

**Two languages.** All the words are in one list in `words.js`, with a Hindi and an English version of each. The switch picks which one to show, and the phone remembers it. Names and notes are shown as they were written.

**Look.** Dark green and white, with the Anek Devanagari font for both languages. The font is part of the app, so it needs no internet. It is designed for a 390 px wide phone first. On a wide screen (a phone held sideways, a tablet or a laptop) the green part moves to the left and the white part to the right. The add buttons stay at the bottom where the thumb reaches, and no text on them is smaller than 16 px. The screens are drawn on the design canvas in both languages.

**Movement.** Each one shows what just happened. They are drawn frame by frame on the canvas, on the page called Animations, and they are all in `motion.css`.

| When | What moves |
|---|---|
| First opening, nothing on the phone yet | Grey shapes with a light moving across, then the faces pop in and the total counts up |
| Opening a card | It comes up from the bottom |
| Saving | The button becomes a tick, the card drops away, the total counts to the new number |
| Confirming | A pile of cards. Correct goes out to the right, later goes to the back, the next one comes forward. |
| Moving between pages | Going in comes from the right, going back from the left |
| Speaking | Rings and bars move with his voice. Then a grey card comes up with his sentence on it, and the title says which step it is on. Then the fields fill in one after another. |
| Not saved | A red line slides in and the button shakes |
| Removing a labourer | The face loses its colour |

Nothing takes longer than 0.7 seconds, except waiting. The entry is saved before anything moves. If the phone is set to reduce motion, everything jumps straight to its end.

## When something fails

| What fails | What he sees |
|---|---|
| No internet, or the computer is off | Everything except voice works. New entries wait on the phone, and home shows how many. |
| Voice, with no internet, no Sarvam key, or Sarvam down | "Voice is not working, please type it." The empty card still opens. |
| Claude fails, or no card fits the sentence | The card opens with only the sentence and today's date, and a line asks him to fill in the rest |
| Credit is used up on either account | Same as above, and the server log gives the reason |
| Mic permission refused | A line saying how to allow it |
| Nothing was heard for 8 seconds | "Did not hear anything, try again." Nothing is sent. |
| Wrong word heard | The sentence is at the top of the card, so he can fix the field before saving |
| `data.csv` is open in Excel | A message to close the file. The entry waits on the phone and goes in once the file is closed. |
| The answer from the server is lost | The phone sends the same change again. The server sees it is already saved and does not add it twice. |
| The server refuses a change, because the CSV was edited by hand meanwhile | It moves to the red bar with the reason. It is tried again each time, or he can discard it. |
| The phone's storage is full or blocked | "Could not save on this phone." The card stays open. |
| The app stops while saving | The old file is safe. The new one is written separately, then swapped in. |

Edit `data.csv` in VS Code, not Excel. Excel can change the date format and spoil Hindi text.

## Other options I looked at

- **Writing a row for every day of work.** My first version. He would have to write the most common thing every day, for everyone. After the visit I turned it around.
- **Adding a wage row to `data.csv` every night.** The computer would have to be on at midnight, and a missed or repeated night would make the hisaab wrong.
- **Really deleting a wrong row.** Simpler to look at, but then nobody could see later what was taken out.
- **View only, no saving.** Smallest, but my father could not use it himself.
- **The browser's own speech tool.** Free and needs no key, but Sarvam is made for Indian languages and accepts a list of names.
- **Sarvam Dictate.** One call instead of two, but its docs do not promise fixed fields.
- **Sarvam's own chat model for the fields step.** It would need only one key. I chose Claude Sonnet instead. Only `agent.js` would change.
- **One Claude call with fixed fields and no tools.** Less code and cheaper, but Claude could not ask for the names or fix a wrong field.
- **The tool loop built into the Claude SDK.** It would hide the loop. I want to be able to show and explain each step.
- **Everything on the server, nothing on the phone.** My first version. Less code, but the app was useless away from the computer.
- **Everything on the phone, no server.** Then `data.csv` would not be the record, and the API keys would have to be on the phone.
- **IndexedDB on the phone instead of localStorage.** Holds more, but needs more code. An entry is about 200 letters, so localStorage has room for thousands.
- **Plain HTML and JS instead of React.** My first version of the page. I changed to React with Tailwind so that pages share their parts.
- **A database instead of CSV.** Safer if two people edit at once. Here one person uses it and the file is small.

## How I will check it

No made-up entries.
- Work out two labourers' balances by hand from the register and compare them with the page.
- Have my father speak entries that are already in the register. Compare the filled card with the register and write in the README how many were right.
- Say "delete all entries" into the mic and check that `data.csv` has not changed.
- Remove an entry. Check that the balance goes back and the row is still in `data.csv` with the date.
- Leave the app open past midnight. Check that each labourer has one more day.
- Remove a labourer in a copy of the files. Check that `data.csv` has not changed and that their late entries are still in the confirm list.
- Turn the server off, save an entry, reload the page, turn the server on. Check that the entry is in `data.csv` once.
- Break a copy of a real row and check that it is shown with the right reason.

## Build order

1. Rules, balances, confirm list and bad rows, reading the CSV files
2. Saving: the entry card, confirming, the All labourers tab, and adding or removing a labourer
3. Working offline, and the movements
4. Voice: speech to text first, then the harness with the entry card, then the two labourer cards
5. After the visit to the factory: wages that add themselves, days off, extra wage, and removing a wrong entry

After step 3 the app is already useful, so if voice goes wrong there is still something that works.

## Known limits

- It cannot know about an entry nobody wrote. That is what happened with Sukhdev at Diwali. A day off he forgets to write is paid as a full day.
- To bring back a removed entry, clear `removed` in `data.csv` by hand.
- A labourer added by mistake cannot be deleted from the app. Remove them with a last day before the day they started, and no wage is counted.
- To bring back someone who left, clear `left_on` in `labour.csv` by hand.
- Changing a wage in `labour.csv` also changes old balances, because every day is counted with the wage that is there now.
- Saving removes blank lines from the CSV, so the lines after them move up. The numbers on the mistakes page are always those of the file as it is now.
- What he saves offline is only on that phone until it is sent. Clearing the browser's data before that loses it.
- It is made for one phone. With two, both can add entries, but if both correct the same entry the last one sent wins.
- There is no login, so it must not be put online as it is. Anyone on the same Wi-Fi can open it while it is running.

## To check with my father

The design assumes the first answer in each line. If he says otherwise, the balance rule changes.
- The wage is per day, not per week. The register shows this for one labourer.
- Sunday is a full day unless he writes a day off. In the register, Sundays are often written as half a day off.
- Every bill or rent he pays is cut from wages, not given as help.
- An advance is cut from the balance straight away, not in parts.
- An old balance is carried forward, as in the register. If they owe him, it is written as an `advance` on the day before `joined_on`. If he owes them, as `extra`.
- He understands the signs without help: "?", the two arrows, and the line on the confirm screen.
