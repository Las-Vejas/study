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

Click a topic's name to open its **topic page**: average score, number of questions, most common mistake and every question on that topic.

## Papers

The **Papers** tab on the same page lists the subject's papers. A paper has a **code** (unique within the subject, e.g. "P4") and a **name** (e.g. "Paper 4: A Level Structured Questions"). Papers are optional when logging.

Deleting a paper keeps its questions; they just no longer have a paper.

## Starting subjects

New accounts can be given these subjects (the superadmin chooses when adding the user):

- **Physics**, 9702, A Level, with topics 1–26 (1–11 AS, 12–26 A2) and papers P1–P6. Cambridge 9702 has five papers, so P6 is a placeholder you can rename or delete.
- **Computer Science**, 9608, A Level, no topics.
- **Biology**, 9700, AS Level, no topics.

## Adding many topics at once

Import a CSV with `topic` rows. See [Import and export](/docs/import-export).
