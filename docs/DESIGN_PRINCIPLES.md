# Pasipoti design principles (binding)

Set by the design system owner, 2026-12-07. Every component, pattern and screen is judged against these before it ships. They override "match what exists" and "average of the benchmark systems".

## The standard

Pasipoti competes globally. A teacher in Kigali and a designer in Berlin should both feel that a person who cares made this. That means four things, in this order:

0. **Visible and obvious.** The interface never makes people think or watch. Status, next step and meaning are unmistakable at a glance, in sunlight, on a cheap phone.
1. **Human-centred.** Start from the person, their device, their language and their mood, not from a component list.
2. **Attention to detail.** The small things are the design: states, spacing, alignment, motion, wording, the empty and failure moments.
3. **Human touch.** At least one moment per flow that feels made by a person, warm, specific to Pasipoti.
4. **Innovation, with restraint.** Learn from the best, then add something of our own. Spend boldness in one place; keep everything around it quiet.

## What "visible and obvious" means (owner rule, 2026-12-07)

- **Nothing important is faint.** If someone has to squint or wonder whether it is working, it is wrong. Loading indicators, status, selected state, focus, errors and required marks meet at least 3:1 contrast against their background, and skeletons are clearly visible, not ghosts.
- **Say what is happening, in words.** A spinner alone is not enough: "Loading your courses", "Saving", "Paying". A button that is working keeps its colour and shows a spinner and the same label; it never greys out as if broken.
- **One obvious next step.** Each screen has one primary action that looks primary. Fewer choices, plainer labels (recognition over recall, progressive disclosure).
- **Low cognitive load.** No hidden gestures for essential actions, no memorising, no decoding icons without labels, no waiting without feedback.
- **Visible state, always:** selected, current page, required, saved, offline, error. If it matters, it is shown, not implied.

## What "human-centred" means here

Who uses Pasipoti: learners (6 to adult), teachers, parents, school administrators, mostly on mid-range Android phones, often on slow or metered data, in English, French and Kinyarwanda, in sunlight, one-handed, sometimes anxious (exams, fees).

- **Touch first.** Targets are 44px or more on phones (48px for primary fields). Nothing important is smaller than 14px. Text fields are 16px on phones so the browser does not zoom.
- **Language-proof.** Kinyarwanda and French run about 30% longer than English. No fixed-width labels or buttons; text wraps or truncates with a tooltip, never clips.
- **Calm and forgiving.** Prefer undo to "Are you sure?". Never lose what someone typed. Say what happened and how to fix it; never blame, never apologise.
- **Slow networks and old phones.** No blocking fonts, no heavy blur or shadow stacks, motion respects reduced-motion, every state works offline-aware.
- **Dignity.** Money, grades and fees are sensitive: clear, precise, never cute at the wrong moment.
- **Accessible by default.** Contrast, keyboard, screen reader, focus: not a phase.
- **Test with people.** Before a flow is "done", five real users complete a task on a real phone. We do not claim a human touch we have not seen work.

## Learn from the giants, do not copy them

| Learn from | The lesson, not the look |
|---|---|
| Apple | Clarity and deference: the content is the hero; one obvious next step; gentle, physical motion. |
| Google / Material | State layers and motion that explain what changed; accessible defaults; adaptive layouts. |
| Microsoft Fluent | One token model across web and native; density options; high-contrast support. |
| Stripe | Obsessive polish in forms, errors and docs; copy that is exact and calm. |
| Linear | Speed, keyboard first, almost no chrome; restraint as a style. |
| Airbnb | Warmth and trust; people and place in the interface. |
| Duolingo | Celebration at the right moment, character, a sense of progress. |
| Notion | Calm density; the interface gets out of the way. |
| Atlassian / Shopify | How to run a multi-product system (governance), not how to look. |

For each component the question is: **what would the best of these do, and what is the Pasipoti version of it that none of them could ship?**

## Anti-patterns (reject in review)

- Designing to match the current screens or the benchmark average. A component that could belong to any SaaS product has failed.
- The generic kit: identical rounded cards, one radius everywhere, the same soft grey shadow, flat grey borders, gradient washes.
- Decoration with no job: eyebrow labels, all-caps tracking, middle-dot strings, arrows on every link, a single word highlighted in a headline.
- Hover effects on everything, fade-and-slide on every section.
- Words that explain the system instead of helping the person ("Submit", "Error 500", "Something went wrong").
- Colour-only meaning. Tiny hit areas. Placeholder text as the only label.
- Faint loading states, ghost skeletons, greyed-out buttons that look broken while working, spinners with no words.

## The design gate (every new or changed component)

Before building, write (in the PR or the doc) five lines:

1. **Person:** who uses it, on what, in what situation.
2. **Best of the best:** what two or three leading systems do, and what we learn.
3. **Ours:** the one thing that makes the Pasipoti version distinct (a detail, a motion, a word, a shape).
4. **States:** rest, hover, focus, pressed, disabled, loading (unmistakable, labelled), error, empty, long text, touch.
5. **Words:** every string, in plain language, in English and Kinyarwanda.

After building: before/after screenshots at desktop and a 360px phone, a keyboard pass, and a long-text pass. A reviewer answers: *does this look like a person who cares made it?* If the honest answer is "it looks like every other product", it goes back.

## Craft details that count (checklist)

- Concentric corners: inner radius = outer radius minus padding.
- Optical alignment: icons and text share a baseline and centre; numbers use tabular figures.
- Real states: hover, pressed (1px), focus (visible, branded), disabled (muted, not just faded), loading (no layout jump).
- One easing and duration family for all state changes; motion explains what changed and stops for reduced-motion.
- Shadows and borders tinted from the palette (navy), never pure black or grey.
- Empty, success and error screens are designed, not defaults.
- Copy: sentence case, active voice, the same word for the same action everywhere.

## Pasipoti signature (PROPOSED, awaiting owner approval)

The name means passport. The product is a journey: learning, community, work, travel. The proposal:

- **The stamp.** When someone finishes something that matters (enrols, pays, submits, completes a lesson), the confirmation is a stamp pressing onto a passport page: a short, physical thump with a slightly rotated, ink-textured mark, then it settles. Everything else in the interface stays quiet so this moment is memorable. Reduced-motion users get the settled stamp with no animation.
- **Passport rhythm for records.** Receipts, certificates and tickets use perforation notches and a fine security-pattern line, so a Pasipoti document is recognisable at a glance and reads as official.
- **The highlighter focus** (built): navy border with a yellow halo, the brand's yellow doing a job.
- **Learner passport.** Progress is "stamps collected": a learner's courses, badges and milestones as stamps on pages. Warm for children, dignified for adults.

Boldness is spent on the stamp and the passport pages. Buttons, fields and tables stay disciplined.
