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
blocked_by: [tw-34ny]
related: []
---

## The ask

**Hold: design to be agreed with the human.** Don't ready this ticket without their go.

A family of games for the GIFTNET Terminal (tw-34ny, xmas-big-screen): something shows on the TV and the phones, everyone chooses an answer, and that does something.

### The human's words, 2026-12-18 (verbatim)

> For the Kahoot, definitely, just Kahoot is the kind of idea, but we don't even have to do a Kahoot or a quiz. It's not necessarily a knowledge quiz, but just the idea of something showing up on the main screen and on the individual screens. Then everyone chooses an answer, and that does something.

> It may or may not be like a Kahoot. I think we may do one Kahoot just for fun. That's exactly like a Kahoot, where we're asking everyone five questions, everyone gets a point, there's a leaderboard, and then that ends.

> What I mean by Kahoot is that we will play games similar to how Kahoot works, but I want to support many different game styles here, not just Kahoot. I think one game that would be super fun is kind of like Kahoot. It's a Kahoot-style game, but the questions would be, let me think about it: it is basically a Kahoot, but the questions would be like, "What is Tiffany's favorite drink?" or something about each person in the family. It's like seeing how well you know somebody else in the family, and I'll have to work through some of those questions. Esther loves those kinds of things, so that would be a good game to play.

> I'll go check on other Jackbox TV games, but if you know of any, those would be good places to start too. One of them is the Telestrations: one person draws something, the next person writes the words about what they drew, and then the next person draws it again. These are just ideas. I'm not sure we're building all of these, but games that are kind of like that would be fun.

The rest is the advisor's proposal.

## One round, many styles

Every style shares one round: prompt on the TV, everyone answers on their phone, the TV shows who has answered (not what), reveal, then points. The styles differ in what an answer is and how it scores.

1. **Quiz:** choices with one right answer. Five questions, a point each, a leaderboard, the end.
2. **How well do you know...:** the question is about one family member. Either the human enters the right answer ahead of time, or that person answers secretly on their own phone while the others guess. Proposed: the second, so there is less to prepare and nothing to leak.
3. **Vote:** "Who is most likely to...", with the family's names as the choices. No right answer; the TV shows the split.

Build 1 and 2 first.

## Later ideas, not planned

- **Write and vote** (like Quiplash): everyone types a funny answer, the TV shows them without names, everyone votes.
- **Bluff** (like Fibbage): everyone types a made-up answer to a strange question, then tries to pick the real one among them.
- **Draw and guess chain** (Telestrations): needs a drawing pad on the phone, and is the biggest to build.

## Questions for the human

1. In "How well do you know...", does the person answer live on their phone, or does the human enter the answers ahead of time?
2. Is a right answer one point, or more for a faster answer as in Kahoot? Proposed: one point.
