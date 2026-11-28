# Import and export (CSV)

Open **Data**.

- **Export** downloads one CSV with all *your* subjects, topics, papers and questions.
- **Import** reads a CSV in the same format and adds or updates your data. Bad rows are skipped and listed with their line number; the rest still import.

## Format

The first row is the header:

```
type,subject,subject_code,subject_level,subject_colour,topic_number,topic_name,topic_level,paper_code,paper_name,session,variant,question_number,subtopic,marks,score_gained,command_word,mistake_type,notes,created_at
```

The `type` column says what each row is. Columns a row does not use are left empty.

| type | Uses | What import does |
| --- | --- | --- |
| `subject` | subject, subject_code, subject_level, subject_colour | Creates the subject, or updates it if you already have one with that name |
| `topic` | subject, topic_number, topic_name, topic_level | Creates the topic, or renames it if the number already exists in that subject |
| `paper` | subject, paper_code, paper_name | Creates the paper, or renames it if the code exists |
| `question` | subject, topic_number, paper_code (optional), session, variant, question_number, subtopic, marks, score_gained, command_word, mistake_type, notes, created_at | Adds the question |

Rules for `question` rows:

- The subject must already exist (in your account or earlier in the file).
- The topic is found by **number within that subject**, so a question can never be attached to another subject's topic.
- `paper_code` must exist in that subject if given.
- `score_gained` must be between 0 and `marks`.
- `mistake_type` is one of `NONE`, `KNOWLEDGE_GAP`, `ALGEBRA_ERROR`, `MISREAD_QUESTION`, `UNITS`, `CALCULATOR_ERROR`, `EXPLANATION_TOO_SHORT`, `OTHER`. Lower case and spaces are accepted ("algebra error").
- `created_at` is an ISO date such as `2026-11-01T10:00:00.000Z`. Empty means now.
- A question that matches an existing one exactly (subject, topic, paper, session, variant, question number and `created_at`) is counted as a **duplicate** and skipped. That means importing the same export twice does not create copies.

## Example

```csv
type,subject,subject_code,subject_level,subject_colour,topic_number,topic_name,topic_level,paper_code,paper_name,session,variant,question_number,subtopic,marks,score_gained,command_word,mistake_type,notes,created_at
subject,Chemistry,9701,A Level,#7c3aed,,,,,,,,,,,,,,,
topic,Chemistry,,,,1,Atomic structure,AS,,,,,,,,,,,,
paper,Chemistry,,,,,,,P1,Paper 1: Multiple Choice,,,,,,,,,,
question,Chemistry,,,,1,,,P1,,June 2023,Variant 2,12,,1,0,,KNOWLEDGE_GAP,Mixed up isotopes,
```

## Errors

The result lists each skipped row as `line: problem`, where line 1 is the header. For example:

- `Topic 7 does not exist in Chemistry`
- `scoreGained: Score cannot be higher than marks`
- `Unknown subject "Chem". Add a subject row first.`

Files over 5 MB are refused.

## Full backup

**Files → Full backup** (or `GET /api/backup`) downloads a ZIP with `questions.csv` (this format, ready to import again), `sessions.csv`, `tests.csv` and every uploaded file. Import only reads question-log CSVs.
