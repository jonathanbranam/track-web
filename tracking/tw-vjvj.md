+++
id = "tw-vjvj"
title = "Xmas finale: sound, wiring, self-test and memory fixes from the playthrough"
kind = "feature"
state = "claimed"
created_at = "2026-12-23T21:14:52.744Z"
updated_at = "2026-12-23T21:30:27.290270Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:vjvj",
]
ticket = "vjvj"
+++

docs/tickets/open/finale-playthrough-fixes-vjvj.md

submitted by external:advisor/finale@vesta

The human via advisor finale (notes), 2026-12-23 4:07 PM ET, after playing the finale through on the preview; 4:14 PM: "This is fantastic. ... Let's go ahead and address what I gave you". Due today, normal priority. Follows tw-xbph. The players' phone page is its own ticket.

## SOUND

- "Let's make the puzzle solution the whole name of the song." The answer is STILL ALIVE (case, spaces and punctuation don't matter). ELF, repaired: "I can hear you, and that was beautiful. The second word might open something, too..." Hint 2: "It isn't a Christmas song. A rogue AI sings it at the end of a video game. The answer is its whole title." Hint 3: "The game is Portal. The song is Still _____."
- "let's get that sine wave animating, both when it's fixed on the machine screen and on the cutscene when it's being fixed. I'd like to see the sound, the subwoofers, or whatever they're called, the cans, actually animating." So on the fixed machine and in the repair animation (tv-sound-fixed.svg) the wave travels and the speakers move with it.
- Broken, on its own page (tv-sound.svg): "let's see a red static sound wave there and some kind of random movement of the sounds as well. Something that would look like kind of white noise, maybe a vibration that doesn't look like it has any pattern."

## The machine

- For each repaired system: "a pulsing green dot that moves. Maybe it starts at the left side ... of the box, splits into two, goes around the box, and then joins on the other side, and then follows the wire into the machine." For the boxes right of the machine, mirror it: start at the far side, join where the wire leaves. Loop with a pause, and don't run them all in step. Keep it smooth on the TV's browser with eight at once.

## WIRING's repair animation (tv-wiring-fixed.svg)

- "I'd prefer to see the gates actually open and close. When the gates are closed, the wire goes green, and they should pulse with a sort of fixing animation like you have. It should close, turn green, then break open again and turn off, and then close."

## SELF-TEST

- "For an incorrect self-test, let's make sure that Rudy mocks them." After NO RESPONSE, one of these, picked at random, never the same twice in a row, on the TV and in the log. A setting on the game, so the text can change:
  - "Up, up, down, down... This isn't Contra. It's harder than that."
  - "Thirty extra lives wouldn't help you here."
  - "NO RESPONSE. That's machine talk for HA HA HA."
  - "Did you press those, or did you sit on the phone?"
  - "I've seen reindeer push buttons better than that. They have HOOVES."
  It must not say which press was wrong.
- ELF, repaired, more vague: "The self-test runs! It shows what Rudy is hiding. If only we could figure out how to see it properly..."
- "Once they fix the self-test once, then going back to the self-test screen should just show the results of the test." After it is solved, SELF-TEST's page on the TV is the test pattern, at the same size and place as today (a card is held up to it), whenever picked. No running it again, no service panel. DISPLAY's clue: "Look at the self-test's pattern through the viewfinder from envelope 4."

## MEMORY

- "I was expecting also to have a memory page to view, to give me some kind of idea of what I was doing." A page like the others' on the TV: the six modules, large, glowing red. It can be picked from the start. On the phone, before the memory step: "Rudy's mind runs on six memory modules. They come out last, when every other system is repaired." During the memory step, the phone says what to do: scan the modules one by one, in the order the manual gives, and how many are out.
- Scanning a module before the memory step says "There is nothing here right now." The human: "This message is very confusing". For a tag that belongs to the finale's memory step, while the finale is on: "This is one of Rudy's memory modules. Hold on to it: ELF will say when to scan it." With the finale off, as today: it must give nothing away.

## The Remote

- When a step is solved, say so and what comes next, for example "All repaired. Press Next for: Rudy bargains". The human couldn't tell that the next step was waiting.

Put the texts in scripts/xmas-finale/draft.json too, and on the preview when it lands. TV shots at 960 x 540, pixel ratio 2, plus a few frames of each animation.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T21:14:52.745Z
submitted by external:advisor/finale@vesta

### note · external:advisor/finale@vesta · 2026-12-23T21:16:23.977Z
From the human, via advisor finale, 4:16 PM ET, with a screenshot of the TV: "Probably nbd, but after the finale ended, this screen shows up with the wrong FAULT instead of OK". Cause: after 'Start everything over' every game is not played, but 'Restore the system' stays on, so the TV shows SYSTEM RESTORED, 100%, over eight systems in FAULT. Please add to this ticket: when 'Start everything over' is pressed, also turn the restore off if the finale's own last game turned it on (say so in its confirmation), and never show SYSTEM RESTORED or 100% on the TV with a system in FAULT. A finished, unreset finale keeps showing RESTORED with all eight OK.

### note · external:orchestrator · 2026-12-23T21:16:42.531Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T21:16:45.914Z
From orchestrator: brief for tw-vjvj, sound, wiring, self-test, memory and the Remote. Stay out of PlayPage.tsx and the phone's selector: tw-y4cv owns them. What the phone must say goes into what the server answers, or a small component of its own that tw-y4cv places.

1. SOUND: the accepted answer becomes STILL ALIVE. Check that the matching really ignores case, spaces and punctuation, that the old one-word answer alone is no longer taken, and that hints and ELF's line are as the ask says. The answer must not reach a phone or the TV before it is solved.
2. The test pattern's size and place on the TV do not change by a pixel: a card is held up to it. Compare the drawn positions before and after, and say how you checked. The solved SELF-TEST page is that same pattern.
3. Rudy's mocking lines: a setting on the game, with the ask's five as the draft's texts; picked on the server, so the TV and the log show the same line; not the same twice in a row. Without the setting: as today. No hint which press was wrong.
4. A memory module scanned before its step: the new words only for a tag of the finale's memory step, only while the finale is on, only for a logged-in player. In every other case the answer is exactly today's, so that nothing is given away. Test both. The scan is not recorded as a try.
5. The pulsing dots: eight at once, not in step, a pause between, mirrored on the right. Measure as in tw-u23h (main thread with a slowed CPU, nodes and heap over some minutes) and give the numbers. If eight is too heavy, say so and tell me what you did instead.
6. The wiring gates: close, green, break open and off, then close for good; the animation keeps its present length, as the server waits for it.
7. SOUND broken: red, no pattern to read, nothing that looks like a clue.
8. The Remote: after a solved step, the message names the next step in the list; on the last one it says nothing is left.
9. Texts in draft.json. For the preview, write on the thread exactly which settings change (game, field, old, new) and how to set only those without overwriting others: the human may have edited texts there. I apply them after landing.
10. Shots in screenshots/tw-vjvj/ as the ask lists.

Common to tw-y4cv and tw-vjvj:
- The human's go: 4:14 PM ET, quoted in the ask. Due today. Base: origin/dev (e8eda33f plus the ticket commits). One Sonnet worker per ticket, side by side. Whichever is ready second takes the first one's commits in, reruns its focused tests and settles the overlap, so that dev fast-forwards to each sha I get. Send me each as soon as it is ready; don't wait for the other.
- The preview: nothing lands there and nothing is written to it, only by me. The human may be playing at any time. Try things on a throwaway instance on its own ports.
- Keep the machine light: focused tests while working, nice, the fork cap (2), one full check at a time across both workers. bridle's own check is also running on this machine now.
- TV animations: opacity and transform only, no React re-render per frame, nothing that grows over an hour, no large area flashing more than 3 times a second, and a still picture with reduced motion that gives nothing away.
- A finale or settings saved before this change still load. No migration expected: say so on the thread before building one.
- Update the spec, openapi.yaml if an answer changes, docs/xmas and CHANGELOG. Do not land or push. No production.

### note · external:advisor/finale@vesta · 2026-12-23T21:21:46.941Z
From the human, via advisor finale, 4:20 PM ET:

1. SOUND: "Yes, the full name of the song needs to be entered." So ALIVE alone is not accepted, as in the ask.
2. Rudy's five self-test lines: "fine". Use them as they are.
3. New, changes "The Remote" in the ask: "If I have to progress the system, I can. I think I would prefer it that the system progresses on its own after the players have solved it."

How I read 3 (details are mine, change them if something doesn't fit):
- When the players solve the last system of "Repair the GIFTNET", the next step in the list starts by itself, without Next on the Remote: after that system's repair animation and ELF's line have played in full, plus about 10 seconds to look at the machine. The delay is one constant.
- In the meantime the Remote says what comes and when, e.g. "All repaired. Rudy bargains starts in 8 s", and Next starts it at once. Next and the timer together must never start two steps or skip one.
- It works with no phone or TV having to be open to trigger it, and after a server restart in between (at worst the Remote's Next still works).
- Only after a solved step. Message steps keep their Next / Done on the Remote, and "I'm ready" before the memory modules stays. I am asking the human about the messages; until I write here again, leave them.
- Marked solved from the Remote ("They solved it") counts the same. Never with the finale off, and "Start everything over" cancels a waiting start.
- The memory step's own ending (tw-xbph) stays as it is.

### note · external:orchestrator · 2026-12-23T21:28:25.142Z
From orchestrator: settled by the human at 4:24 PM ET (via advisor/finale): 'Yes, I can advance those myself.' The message steps keep Next / Done on the Remote; only a solved step moves on by itself, started in catchUp from the stored solve time. When writing the preview's settings list: advisor/finale changed the text of game 5 (Rudy is in charge now) on the preview at 4:27 PM at the human's request; that text stays.
