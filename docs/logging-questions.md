# Question log

The question log records past paper questions one by one, with the marks you got. It lives under **More → Question log**. Open the form with **New question** there, on a topic page, or on a test (**Log a question**, which links it to the test). To edit a question, click the pencil on its row.

Questions also arrive in the log from elsewhere: Claude's marking (after you accept it in the [Claude inbox](/docs/claude-inbox)) and finished quizzes. Each question has a **source** (past paper, test or quiz) so [Progress](/docs/dashboard-and-insights) can show them together or apart.

Questions logged offline are saved on your device and synced when you're back online.

The log shows 100 questions at a time, with **Previous** and **Next** below the table. The filters and the sort order cover all of your questions, not just the ones on screen.

## Fields

| Field | Required | Notes |
| --- | --- | --- |
| Subject | yes | Changing it clears a topic or paper that belongs to another subject |
| Paper | no | Only papers of the chosen subject are listed |
| Topic | yes | Searchable. Only topics of the chosen subject are listed |
| Session | yes | Free text, e.g. "June 2023", "Nov 2022" |
| Variant | no | e.g. "Variant 2" |
| Question number | yes | As printed, e.g. "3(b)" |
| Subtopic | no | Free text |
| Marks available | yes | Whole number, at least 1 |
| Score gained | yes | Whole number from 0 up to the marks available |
| Command word | no | Suggestions: Calculate, Define, Describe, Determine, Explain, Show that, State, Suggest, Sketch, Compare, Deduce, Outline. You can type any word |
| Mistake type | no | Defaults to None |
| Notes | no | Up to 2000 characters |

## Mistake types

| Value | Meaning |
| --- | --- |
| `NONE` | No mistake |
| `KNOWLEDGE_GAP` | You did not know or remember the content |
| `ALGEBRA_ERROR` | A slip while rearranging or calculating by hand |
| `MISREAD_QUESTION` | You answered a different question from the one asked |
| `UNITS` | Wrong, missing or unconverted units |
| `CALCULATOR_ERROR` | Wrong button, mode (degrees/radians) or entry |
| `EXPLANATION_TOO_SHORT` | The idea was right but not enough points were made |
| `OTHER` | Anything else |

## Rules the app enforces

These are checked in the form, again by the server, and (for the first two) by the database itself:

1. **The score cannot be higher than the marks.** Negative scores and zero marks are refused.
2. **The topic must belong to the question's subject.** The same goes for the paper.
3. **You can only use your own subjects, topics and papers.** Another user's ids are treated as "not found".

## Defaults

The form remembers the last subject, paper and session you saved, in your browser. When you open the form from a topic page, that topic is chosen for you.

## Deleting

Deleting a question asks for confirmation and cannot be undone.
