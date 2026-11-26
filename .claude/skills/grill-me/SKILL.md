---
name: grill-me
description: Interview the user hard before building. Use whenever the user asks to build, add, change, or tweak a game feature, mechanic, screen or behaviour — before writing any code.
---

# Grill me

Goal: turn a vague feature request into the smallest slice the user can test on their phone, before any code is written.

## How

1. Ask **one question at a time**, each with your recommended answer, so the user can just reply "yes". Stop when nothing important is still open, usually after 3 to 6 questions.
2. Cover only what's still unclear:
   - **Why**: what problem or fun does this add? Is there a simpler way to get it?
   - **Smallest slice**: what's the least we can build that the user can try? What waits until later?
   - **Done check**: what will the user do on the phone, and what should they see? (This is the UAT step.)
   - **Edge cases**: offline, app closed or resumed, small screen, first run, empty state.
   - **Out of scope**: what are we deliberately *not* doing?
3. Push back on scope creep, gold-plating and "while we're at it" extras. Say so plainly.
4. If the code or README already answers a question, look it up instead of asking.

## Output

Close with a short brief and wait for a "go":

```
Slice: <one line>
Change: <files / areas touched>
UAT: <steps the user does on the phone → expected result>
Not now: <deferred items>
```

Skip the grilling only if the user says "just do it" or the change is trivial (typo, colour, copy text).
