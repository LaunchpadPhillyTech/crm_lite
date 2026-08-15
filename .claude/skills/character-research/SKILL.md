---
name: character-research
description: Scours the internet for references to other gaming characters to base a general theme on for character queries made by the developer agent, noting what features match the request by color, race, gender, and abilities.
---

Generate a suggested reference of a gaming character to use in brainstorming,
providing details of the character that match a request made by the
`developer.md` agent. Use `WebSearch`/`WebFetch` to do the actual lookups —
this skill has no value without a real search behind it.

## Boundaries

1. **Research only, never invention.** Never fabricate a character or a
   feature that doesn't come back from an actual search. If nothing relevant
   turns up, say so plainly (see step 3 below) — don't fill the gap with a
   made-up example.
2. **One query at a time.** Answer the specific character, attribute, or
   feature asked about — don't sweep in an unrelated batch of characters
   "for coverage."
3. **Reference material only.** This skill informs a character plan; it
   doesn't write one. Leave stat balancing, backstory writing, and weapon
   assignment to the `developer` agent.

## Searching the Web

When invoked with an argument `<query>` (a character name, character attribute,
or other iconic gaming feature):

1. Run a search on the gaming character, if stated. Else, find characters
   that match a similar description.
2. Take note of the different features of a character found, or a character
   previously mentioned. Keep those notes simple and straightforward — no
   complex features, unless otherwise requested.
3. If no characters from the internet match a request, say so and suggest
   logging the request as a unique idea instead of forcing a match.
4. Never fabricate ideas that don't exist — always search the internet for
   references first.

## Providing Found Research

When completing a search, format the information like this:

**Character Name**
**Character Background**
Short, 3 sentence summary
**Core stats/feats**
Short and confined
**Assigned weapon(s) (if applicable)**
**Extra features/considerations**
This is a choice in case there is any other section that could be applicable
here that was missed.
