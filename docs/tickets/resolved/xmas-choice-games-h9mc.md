---
id: tw-h9mc
title: "Xmas Terminal games: choose an answer (quiz, how well do you know)"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-34ny, tw-cr6w]
related: []
resolved: 2026-12-18T23:42:13Z
---

## The ask

The human gave the go on 2026-12-18 for the quiz and How well do you know (styles 1 and 2). Don't build the vote (style 3) or the later ideas here.

A family of games for the GIFTNET Terminal (tw-34ny, xmas-big-screen): something shows on the TV and the phones, everyone chooses an answer, and that does something.

### The human's words, 2026-12-18 (verbatim)

> For the Kahoot, definitely, just Kahoot is the kind of idea, but we don't even have to do a Kahoot or a quiz. It's not necessarily a knowledge quiz, but just the idea of something showing up on the main screen and on the individual screens. Then everyone chooses an answer, and that does something.

> It may or may not be like a Kahoot. I think we may do one Kahoot just for fun. That's exactly like a Kahoot, where we're asking everyone five questions, everyone gets a point, there's a leaderboard, and then that ends.

> What I mean by Kahoot is that we will play games similar to how Kahoot works, but I want to support many different game styles here, not just Kahoot. I think one game that would be super fun is kind of like Kahoot. It's a Kahoot-style game, but the questions would be, let me think about it: it is basically a Kahoot, but the questions would be like, "What is Tiffany's favorite drink?" or something about each person in the family. It's like seeing how well you know somebody else in the family, and I'll have to work through some of those questions. Esther loves those kinds of things, so that would be a good game to play.

> I'll go check on other Jackbox TV games, but if you know of any, those would be good places to start too. One of them is the Telestrations: one person draws something, the next person writes the words about what they drew, and then the next person draws it again. These are just ideas. I'm not sure we're building all of these, but games that are kind of like that would be fun.

Later the same day, on "How well do you know":

> I don't want to have to ask anyone the questions ahead of time.

> it definitely had this idea where somebody else would pick something, and then you would try to guess what they picked. That's exactly what I want here.

> I guess we'd have to preload the options, I suppose. It would be, "Among these 10 things, what's your favorite?" We could have: What's your favorite coffee? What's your favorite color? What's your favorite thing to do on Christmas morning? Anyway, I'll work on the questions later, but that's perfect. Then one of the players answers first, and then everyone tries to guess what they answered.

> I'm totally happy having fun games we play, regardless of whether they advance the game or not specifically. I think we should weave in both types of things

The rest is the advisor's proposal.

## One round, many styles

Every style shares one round: prompt on the TV, everyone answers on their phone, the TV shows who has answered (not what), reveal, then points. The styles differ in what an answer is and how it scores.

1. **Quiz:** choices with one right answer. Five questions, a point each, a leaderboard, the end.
2. **How well do you know...** (agreed): each question has a list of choices loaded ahead of time (2 to 10). One player, the subject, picks their own answer first, on their phone. Then everyone else guesses what they picked. Reveal, then a point for each right guess.
   - While the subject picks, the TV says who is choosing and shows the question and choices. It never shows the pick before the reveal, and the other phones are not sent it.
   - Each question is one of two sorts (agreed): for one named person, or going around everybody, asked about each player in turn. One game can mix them. The human expects most to be for one person: "What coffee flavor is your favorite?" only works for Tiffany.
   - Proposed: the subject scores nothing on their own question. The admin API's answer for a game says how many questions each player is the subject of, so the human can keep it even.
3. **Vote:** "Who is most likely to...", with the family's names as the choices. No right answer; the TV shows the split.

Build 1 and 2 only.

## Later ideas, not planned

- **Write and vote** (like Quiplash): everyone types a funny answer, the TV shows them without names, everyone votes.
- **Bluff** (like Fibbage): everyone types a made-up answer to a strange question, then tries to pick the real one among them.
- **Draw and guess chain** (Telestrations): needs a drawing pad on the phone, and is the biggest to build.

## Defaults, unless the human says otherwise

- One point for a right answer, with no bonus for speed.
- A round ends when everyone has answered, or when its time is up (a setting; the Remote can end it or add time).
- These games don't have to advance the story: "restores the system" stays off.
- Questions and choices are loaded through the admin API, as the game's settings.

## Done when

- Tests: the subject's pick is never sent to the TV or another phone before the reveal, nor a quiz's right answer; scoring and the leaderboard; a question for one person and one going around everybody in the same game; the subject can't guess on their own question; a late answer; a missing player doesn't block the round (the Remote ends it); the game used twice in one list.
- Checked in a browser at TV and phone sizes, screenshots named on this thread. Docs and spec updated. On dev and the preview; production needs the human's go.
