+++
id = "tw-dta9"
title = "Finale TV: the pinball machine as the repair screen, a page for every system, the self-test played out"
kind = "feature"
state = "open"
created_at = "2026-12-23T13:53:39.753Z"
updated_at = "2026-12-23T13:56:00.908694Z"
created_by = "external:advisor/finale@vesta"
watchers = ["external:advisor/finale@vesta"]
ticket = "dta9"
+++

docs/tickets/open/finale-pinball-dta9.md

submitted by external:advisor/finale@vesta

From the human via advisor finale (notes). Due today, Wed 2026-12-23, 4:00 PM ET, normal priority: the finale is Thu 12/24. One batch, please.

The human, 12/23, 8:51 AM ET, after playing on the real TV: "I do really think that every system needs a visible page, even if it isn't part of the clue. that would be more balanced and clear to the users." And: "the "repair the giftnet" screen. I was picturing this as the visible pinball machine, showing the broken score, broken lamps, broken systems, etc. with the "power" etc systems on the left and right sides with schematic like lines showing what is broken and then restoring along the way."

8:52 AM: "Self-test I would like to see the self-test itself run on the screen. The user enters the sequence and clicks "run test" and the pinball machine animates their entered sequence and shows "failure" or "no response", etc."

## 1. The "Repair the GIFTNET" screen on the TV is the pinball machine

- It replaces the 4 + 4 cards of a puzzle step whose puzzles have systems. Machine in the middle, four systems on each side, a line from each to its part.
- The advisor's sketch is a script at the end (`machine.py`, run it: four SVGs, at the start, midway twice, all repaired). Use it as the starting point, not as exact art: the human has seen it but not commented on the look yet, so keep positions and colors easy to change.
- Left: POWER (score display), SOUND (speakers), LAMPS (playfield), MECHANICAL (flippers). Right: DISPLAY (small screen), WIRING (cables down the side), SELF-TEST (test button), MEMORY (six module slots).
- Each card: the system's symbol, its name, FAULT / OK / NOT OPEN, and the text the cards show now (clue and hints while open, first sentence of what it gave once repaired). The texts come from the site as today; the ones in the sketch are shortened. A long clue plus three hints must still be readable from across a room: shrink or let the card grow, never cut off.
- A fault's line is red and dashed, a repaired one green and solid, a closed one gray. When a system is repaired its part changes: 475 becomes 906, all lamps light, speakers and wave come on, flippers straighten, and so on.
- LAMPS: all lamps dark until LAMPS is open, then the same 12 lit as in its picture. Otherwise the clue is out early.
- Fits 1920x1080 and 1280x720. Wrong answers' line from Rudy, "All solved!" and the restore bar stay in some form.

## 2. A page for every system

SOUND, WIRING, SELF-TEST, DISPLAY and MECHANICAL get a picture and a 20-second repair animation, like POWER and LAMPS. The advisor draws all of them and puts them on the preview. Your part:

- Check that a picture and a repair animation work for every puzzle symbol (candle, tree, stocking, snowflake, holly), not only star and bell, and that a picture on `stocking` doesn't get in the way of the test mode's own.
- The load script (`scripts/xmas-finale/load.ts`) takes a picture and a repair animation for every symbol from files beside it, by one naming rule, also with `--production`. The files come later as a comment here; a missing file is reported, not an error.
- MEMORY is another game (scan order), with no picture today: give its TV screen the same look, the machine's six modules, each going dark as it is scanned. If that is more than an hour's work, say so on this ticket and leave it out.

## 3. The self-test is played out on the TV

- Someone enters a sequence on the service panel and taps "Run test". The TV shows the machine and plays the entered presses in order, about 1 second each: LEFT FLIPPER and RIGHT FLIPPER flip, COIN drops into its slot, START lights. The name of each press shows as it plays.
- Wrong sequence: then NO RESPONSE, for about 4 seconds, and back to where the TV was. It never says which press was wrong or how many were right. Today a wrong sequence is only told to the phone and nothing is stored; the TV now needs to hear about it.
- Right sequence: the machine responds, everything lights, the self-test runs, then the test pattern exactly as today (same picture and size, a card is held up to it).
- The phone says the test is running on the TV until the result is out there, then its own result as today.
- While one is playing, another phone's "Run test" doesn't cut it off. It never covers a repair animation or a story screen. "Run it again" on a result plays the right sequence again or only the test, whichever is simpler.
- The right sequence must not reach any phone or TV before someone has entered it.

## Not to change

Production data, the finale and restore switches, puzzle answers, texts. Ask advisor finale before a preview restart: the human is playing there now.

## The sketch

`base64 -d block.txt | gunzip > machine.py`, then `python3 machine.py`.

```
H4sICD/SK2sCA21hY2hpbmUucHkAlRlrb9s48nt+BevgICmhHVIvS3G1QDZNe0HzKBJvF3tGPsh62DrLkivJtb1B/vvNUE87abcX
tBY5mhkOh/Okjslt6i366xVJQ1LMA9J7CFZulInxp+uP47urcY/kXhYECXFz4pJVlEzdOCZL15tHSUAJt1W25cxiA3KXFmQTZYFP
ilRwyKMiGBxFy1WaFaQItsUmc1c03+VHj1efHD/yCtl1ZNmiTKGyocJDoVMAmIxaAIGHoQLIK0FmBeMcgb4g5GpFigOFBgCsEGu8
UIBKiOA2E4RmRQdPRTn6/eH+89WdM5GmXjiTqOROPfz1fJg9jcYPf1zBOwD69Vs/CEuEADGOHr/cj52JzEG6oUqlVALmKjc6k2Hn
DVcNyg1Gpfsajw+taqax7jtdpfhayuuJMexMbLudaDqvJtrQLIn8ZmaqnZnG7GqGWKpuUqkQUtmMqpZVzVS9O+OmQTWN1e/43mzv
HedApwHdiVhP7c5w35pl1lqwujNV785QC+0MxNBBnGoLsNl2hqLoqtVRub53AIZazp6Obq7HznOt+ka1jSYbLbYabPXV7qTVTKuH
RsJWnlYW5aW2/6VbzI8ub8CUhOF/uf/z6sHpjdFNvDQLiB/lq9jdkTjNC7JKN0FGooQAyAtySvKURAXJAtfPySZLk9mAXBckn6fr
2Cc5kNnMHPTozcXtl0en9zFdZ8IV89oVY3e5Av+FdaZZugiSc1JsUuKl8XqZADzxxTxLNzlwebz/4+5DKVvl52QO3i8ki4qcfE8j
LxiQLyguMi9SwCgCeIuMEncZlOB1EgC3P68fru8+Ob3LNEkCryCP44uHMcp1dfeBpIlABVmjZEamqZv5QHJy8iw9Xt187I+vHsfS
ee9h7cNKqKV0XZShJYjDvlhy5c5QljWKRqautwDEWQA42aD3Qj9cP365ufjLARbJASHKGqfpgrgly5VbFEGGWFm6ns0F7HsUbMIo
8ZEZvb26/PfF3fXlxQ3oJprNi6BiCfFxk9dbyYPsO6gHT66A+AhnmGY1/e39A4jyGG3JMlim2Y4sU38dB/mAlLpO1m6MpwlnPI+8
OZzPEo4Q9xxGWV4MesrRp+uvV497JvQFbUXKxd7fNSZwTTw3AWECskvX75ozLcHzwM0qeH06tzuwjiUsnGbI5fAExnuqy9ZJ/q6r
3bt0Q67Faps5qFMgB/mhzgAcxtFqFWQ57Px78K7VCezs8uLhwyNEUUnsS6JMpAVJCI4zdE1J7A5nKs5a7gjSEFSJJFFekpf7w6mg
b/cEkIoHSoBTDcLEl+u7rnJl09IpRx8v9SebGBusoVKpWR5ClDIwmXQ2KlsQcG3MQrV+IO5oZsmn0jdAdExIglKoACAMcJgKSQrF
mHRkfYK3DFMfvj26LCUM3XVcONJxGOq+5ks0XcBE833P0iUaQ14PfAAYhqGaU0k5glQFFrYIZPRPmhc0X0+V8yMCf6kzeRq5Tjpw
4WwSX8AQ/UHe0h3d0DkNae5ICbi5RPONw2gG/4OtI0nKuSuH0vsMHXvr9J63Lz2yg+cOnpvIL+Yw3sB4HqDDwGQOkwwxMxiEURzD
MIRhXmBcgkneTPo1gxw5PAfbl7PfYCO1dDfyltMdp1uV7lSQ0tuTKMaoteUoEkeZcLTD0VZFmIowHO3U7uLe68U3LQh5eu7K6UGA
SPw3RBoLheX0bxDGTRwpL9yskOjGGbJ9fWEx9EpfYZoU/Tz6GwX5u55vasWhHEjWdxNvnmYAcZNWhV6NH7rLKAaON9E0yNwigqj0
6CaQQS6yyI0hkcCkDzEqCkv5fwOFvz9DxvVGwI4gW0x9lyzO82KyeHIcKV1II8w2m+Tg3TtHKk1NErSuDLbg+rDSJ3wECURl3+nN
er+9z4sUy8wwD2A3DHWarvqQgHArYMO+pvsVMF25XlTAHgaG0Ts7oOS/RMmQ7mxfknp/D1AJgitB3UqxbqXSMZsyl6vV6+M6552L
iDpNtxRi5hQARUVuoidiCQkhB+uLY25wjWNBeGz5lusaEoUqw1RGiAtVlYaermMBqONiIQu4dYDMyrXHso1FL9QzVfEtATGVqk1K
JArhdOoAqZAgzgMiHZtT07IYcFxGvh+Di6K1SXGA6ayfo0qSGShO7zU73Ks46l1BpBPFol4WoMfchZCjo6DaVLNheapBHS2wwxSK
E0xtmZvMAlmr4gj+bZ0hV0+jk6HVgBB7QeUV/aYgDdT+A2gMlrncIcO/OCqcBWLIWHG/udmyUFcm0dMeJYSC09WEPZ0MoKi0LRhz
HFt0e/qtA/5WgzkTSjVc1RVKhZVrZWou85nV0RT2PpWKbKgt91TEPO5y700VVdLX6aiz1TEWycABi9j9Yx6GgR2G7UGCBdXIWAw/
XF18+OtHqII97qFdqCo84Yz8dDkimVOOBg/iAae2d0K79jzBElQVm6b980GsbYtlg+9wFYpvrh8gVvvPBuWCsvJ+oBvnVTrhKhh8
NoAYBlWSPAE7C3Wmm6hE1TNcU8URNzWmhtKTorxSmwmauLsnj9ef7jDtQ15Fbbj2lB1qA05vFUDGy/LGaD0hvzw0INNysyv3gUnb
CsrrbftDNGY+hNZLpRZ4Fm1ybH3EZYHSeGNtCZmjN5aQQGfcQT0Hg7U1bCNMatvl06CXE0mkdNj1iLTHKWIq1KZzAoH01maMQP1B
vnFG+jqMGWGk+NlvnSIwe7eZrtrEYbbDeNtoD4NDGAWx34T2GSlAPTnoaun0xBCLXHkIwmjQVYG3uHEg8wHXlF7NZ098nRiGSb5y
2yQXKjcJtyyCknKiazAD8FdE+E8tdBVaO3KXQfNQbh3jfbsKUwlyR17/SKq1W24MXOaaCj5nQXuM3aEljGHb1yh4vQmtHu0es9Yh
psKL5E6fWbX3bWuvKHikUAN4UebFAZhkVQZ4dR0AaU3jPzo2sexb239L3aYOBsLIVw10emswonOVfNVB5zdQbBKoPsmtZnXBGhfg
/2vxQwWCj4sojpcirX+liYMeUNbvCvRERBb1RAvCfgwjhEgS0K6DF2DZKTfpT8Ts0PQZIKPvJaXLAQIck6qKBFzlwjZsCMRf0Piz
riPuwnF6972SsaY39dU6i+XjmdLuVLinE0q/VsGqPakrkFCPlN5LvyKXqh3KxQ1RDr/sCxOXWFJec21r8j7X6zKzHNZiWW1hjmOs
y7WfsPZr1o2BgbgEmKrs5eZ5ewoPmOEQn6cltF9B//MTxsU/MVYFQ9i4YNjM3uT5KmZKp9KNNPhvGiWwBHCTVQNVGv1LdRxWqZQr
J3hBM8gBKSqHq+jMUM4HPBSS/IzIS/PXRNJhSoEiTzkNpQOZESmf0W0VNyA9mhAr+tCNMl3p5KcsLZw+t+qk0+l8q8wjgzfDy3zm
OLyE6FarFqHdH4Rv1LWh6nX4fs5nL4QruKJ4C88XEc5HD3LfovAPUjA3MV9BW/D0Y4mkY89SmTrFIGkpIzyTs1lbheucUx0SKrDC
KrzsLtvAqg6MkqbjHTq3S+/QDUt4h90kiiq4Y9k/a1NYda8Up+mS+BBtxA1NhhYPhxLFbTFLPTyAIFkvsWsKZBmLiulQlFgQdaaM
YXlx7NnWFGDKXsHLVa5BkWDtxZxFc/Ug0v2WalA8bqltGlSn3qG9tgigESw4TMSiUtsKmT0sBxHPMFkfMDrcDvGqzVddCwkzaAzP
ywu66boo0oTW90859m5FXp0I9g1Yj0AGoCYmOe7zqWq/Wd8eBi7OMG3g2eAlhTicNo88X0566aJX20qvudnoVabS5JaXX8zXI2iV
bMjRDG+eq/scq9NTSUHidzJiR9Chfigntxor2s9w/yzD0LQqGcStJlit2gpRGzpeB3HG4Eeneqff7IirUR3ZWVbN7vL++u4tbgcx
xRSVCWcmVqlYczDRLGBV/Mo9xTVX45q1DG3VKaJHMakxse0v3xz2meCZVGuNLPPLC2QIHjFeVeItSVtxL2ge+QHN0g1KLe74Wt/J
HXGJMPKcy0n+NNo5GjsFzBPVVEdbmAiRgLwNubrBRhtH19lo7qia3rrR1tmebl7hb0ck2Dm70/mZOiKrLV3tHLxaW7TtI3QMjhxA
+7hVzlTRtaSbhhzgMn/FtA9xXzbZKTsB3L1KA3NZ59aUrIrcmQB3Guzwi4cGzX07skVViH7THcIJMuXpdYqsTuUVT52xzmglRioX
o6eDILNPCRtvB4JO6KdD5bv53JFEn5OXd0CVJVTOgO/dLHPRl3TCocghnXzzwwSMjTqkVOzRqyS5El86ihzT49ul5xsXc8betRwy
b+/lULL9suCbA/wnff40el1y4RVBXXXhFcHLfmrBtfd4tdei7dWPR41aT12n0bA57rSwWMrQ3Sm0EYuyc4WCtlRwe5FWu9twONSt
sLwEANvuC0rdot3L348Xf9yMy6vf+8/tre/d/Zjcf7m6kxRwK2gvMbv9bI1uuMQ/vA508FsVeMpb2xIfITrvWtOQ9htqGu+n1foj
8AB/xIyqQ+yIGtXYFkQyUE2MYkvHgR2YtYpeBSQ79O2phferYPvV5eUqSMobbmkjKbBMBKtK7/PvM7Jdxknu9OZFsTo/O9tsNoON
Nkiz2Rm0SOwMMHric8/vKdiE6EltqKjwhrCplxHSVszi1W9g25Vpp8opFDjAB23lszOpv2PU3yzqLxnNJ4nux4j2u8XeR40mGIvr
+1wUZOkioUIPoLYsKNZZQp4X5+IM6t7i8+QcsJ4qPVVKq1+KafWqNgcRqQXly5H4SCBVl6B9PoAdSbRcmtF6V08KlWCb+7hqF1cD
3Dd2+iah1iXkQLivsjdp9C6NRScV0v8AcaaRZNMgAAA=
```

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T13:53:39.754Z
submitted by external:advisor/finale@vesta

### note · external:advisor/finale@vesta · 2026-12-23T13:54:16.468Z
From the human via advisor finale (notes), 12/23 8:53 AM ET: "yes, your sketch is VERY VERY good. I really like it! That is the idea I had in my head, you captured it perfectly!" So the look is approved: build the screen to match the sketch (positions, colors, lines). Small fixes to it are welcome, such as COIN and TEST being too close together.

### note · external:orchestrator · 2026-12-23T13:55:49.991Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T13:56:00.908Z
Orchestrator, for the build:

- Due 4:00 PM today. Aim to have a reviewed sha by about 2:00 PM, so there is time for the human to look and for a production go. The finale is 12/24 and nothing is pushed to main that day.
- Base: branch from dev (ea1f210e) and merge main (cf8c5e2b, tw-92ma) in first. Main is a direct child of dc69983a, so that merge is clean.
- Building in a worktree is fine now. Keep checks light while the human tests (2 test forks, one check at a time). Nothing lands on dev and no preview restart until I pass on the aide's all-clear; a restart also needs advisor finale's OK. No production go yet.
- Splitting is your call. The load script (section 2) is independent of the machine screen and could run beside it. The played-out self-test (section 3) uses the machine drawing, so it follows section 1. Keep each worker well under 200K context. It still lands as one batch.
- Drop MEMORY's screen if it is more than an hour's work, and say so here.
- Before "built", check: the right sequence is in no response or client bundle before someone has entered it; the LAMPS clue is not visible early; a long clue with three hints is readable at both sizes; the played test never covers a repair animation or a story screen.
- Say on this thread if there is a migration or a new route. Never touch production data or the finale and restore switches.
- Put screenshots of the start, midway, all repaired, a wrong sequence and a right one in screenshots/tw-dta9/.
