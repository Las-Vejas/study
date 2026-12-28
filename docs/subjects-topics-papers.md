# Subjects, topics and papers

## Subjects

On **Subjects** you can add, edit and delete subjects. A subject has:

- **Name** (required, unique among your subjects), e.g. "Chemistry"
- **Code** (optional), e.g. "9701"
- **Level** (optional), e.g. "A Level"
- **Colour** (optional hex like `#7c3aed`), used for dots and badges

**Deleting a subject** also deletes its topics and papers. If it has logged questions, the app tells you how many and asks you to confirm; confirming deletes those questions too.

## Topics

On **Topics**, pick a subject with the switcher. The **Topics** tab lists its topics. A topic has:

- **Number**, unique within the subject, e.g. 3
- **Name**, e.g. "Dynamics"
- **Level** (optional), e.g. "AS" or "A2"

Use the up and down arrows to **reorder**. Reordering renumbers the topics 1, 2, 3… in the new order.

**Deleting a topic** that has questions asks for confirmation and deletes those questions too.

A topic's subject cannot be changed, because its questions would end up in the wrong subject.

Click a topic's name to open its **topic page**: average score, number of questions, most common mistake and the questions on that topic, 100 at a time.

**Add … from Bracket** adds the syllabus topics that [Bracket](/docs/bracket) has for the subject's **code** and you don't have yet, after your own. Topics you already have stay as they are, and you don't need a Bracket account. If yours is connected, the list is as new as your last copy from Bracket; otherwise it is the one that came with this version of the app. The button is only there when something is missing.

## Papers

The **Papers** tab on the same page lists the subject's papers. A paper has a **code** (unique within the subject, e.g. "P4") and a **name** (e.g. "Paper 4: A Level Structured Questions"). Papers are optional when logging.

Deleting a paper keeps its questions; they just no longer have a paper.

## Picking your subjects on first sign-in

The first time you sign in to a new account with no subjects, a **Welcome** page asks what you are studying:

- **Cambridge A Level** lists common syllabuses (Accounting 9706, Biology 9700, Chemistry 9701, Mathematics 9709, Physics 9702 and more). Tick the ones you take. **Physics** comes with its topics 1–26 and papers P1–P6. The others come with Bracket's topics, except English Language, English Literature and Further Mathematics, which start with none.
- **Add your own** is for anything not listed: type a name, and optionally a level and code, then **Add**.
- **Continue** creates them all. **Skip for now** goes straight to the app; add subjects later on Subjects & topics.

The page only shows once. Claude can do the same with the `subject_presets` and `subject_setup` tools.

## Starting subjects

A superadmin adding a user can tick **Give them the starting subjects** instead. That account skips the welcome page and gets:

- **Physics**, 9702, A Level, with topics 1–26 (1–11 AS, 12–26 A2) and papers P1–P6. Cambridge 9702 has five papers, so P6 is a placeholder you can rename or delete.
- **Computer Science**, 9608, A Level, with its topics.
- **Biology**, 9700, AS Level, with its AS and A2 topics.

## Adding many topics at once

Use **Add … from Bracket** (above), or import a CSV with `topic` rows. See [Import and export](/docs/import-export).
