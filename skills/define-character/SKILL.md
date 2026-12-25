---
name: define-character
description: Define a Fondale Character's identity, appearance, behaviour, starting situation and required Animations. Use for a new Character or a change to its brief. Delegate artwork and animation production to animate-character.
---

# Define Character

Decide who the Character is, where they belong and what they do. For motion
alone on an existing Character, invoke `/animate-character` directly.

## Documents

| | |
| --- | --- |
| Reads | `docs/game/world.md`, `docs/game/assets.md`, `docs/game/story.md`, `docs/game/screenplay.md` |
| Writes | the Character's identity, placement and behaviour in its `CharacterDefinition` |
| Missing input | stop and tell the author to run `/setup-game`; never run it yourself |
| Next command | `/animate-character` for artwork or motion, otherwise return to the ticket |

Paths are literal and relative to the game's own repository, which is the
working directory.

## Workflow

### 1. Take stock

Read `docs/game/world.md` for the stage and visual direction,
`docs/game/assets.md` for the declared size, `docs/game/story.md` for who
this Character is, and `docs/game/screenplay.md` for where this Character stands
in its Scene, which way it is turned, what it is doing there and whether the
game moves it — which is what its Ground Point, its Facing and its Animations
are. Read the Engine's own contract from the installed package,
which is the version the game is built against:
`node_modules/fondale/docs/public/authoring/character.md` for Appearances,
Animations and Roles, and
`node_modules/fondale/docs/public/recipes/characters.ts` for a worked
definition.

Stop at the missing-input row above when `docs/game/world.md` is absent, and
when the Character has no row in `docs/game/assets.md`: a declared size is the
author's to give and `/setup-game` is where it is given.

Finish when you can state the Character's declared size, role in the story,
Appearances and required actions.

### 2. Grill the Character brief

Invoke `$grilling`. Cover the Character's part in the story, its silhouette,
build and costume, every Appearance it needs, the Animations of each — a
`default` always, `walking` for a Character the game moves, `speaking` where the
performance differs — its Noun and the lines it answers with, its movement speed,
and, for a re-run, what must survive unchanged.

Its initial Scene, Ground Point, Facing and `default` occupation are not the
author's to give again here: `docs/game/screenplay.md` decided them and gave
each a reason. Take them from there, quote the reason into the definition, and
go back to the author only where the screenplay is silent or where the plan
shows the spot it names is outside the Walkable Region.

Carry the approved visual direction into the brief. Confirm the Appearances,
which actions each needs and which views the Player will see. Preserve the
author's decisions on a re-run.

### 3. Author the Character and hand off the performance

Author the initial Scene, Ground Point, Facing, Appearance, movement speed,
Noun and interactions in the CharacterDefinition. Keep existing dialogue and
unaffected behaviour intact. Check the starting point against the Scene's
Walkable Region. Record why the screenplay puts the Character there.

For a new Character, pass the draft definition and agreed brief to
`/animate-character` in the same task. Let it complete the presentation fields
before compiling or registering the new definition. For an existing Character,
delegate only the Appearances or actions that need artwork. A change to a Noun
or dialogue alone leaves existing artwork in place.

## Handoff

Report the Character key, initial situation, Appearances, required Roles and
actions, and any unresolved decisions. For a definition-only change, build the
game and verify the affected interactions. When delegating, resume the ticket
after the presentation has been verified.
