# learn.dattatraydagale.com

Free courses. Run `npm install` once, then `npm run dev`.

## Change or add a SQL lesson
Lessons are in `src/content/sql`. The number at the start of the file name sets the order, and the rest is the address, so don't change it after publishing.

Use these blocks inside a lesson:
- ```` ```sql run ```` runs the SQL and shows the result under it.
- ```` ```sql ```` runs the SQL but shows only the code.
- ```` ```sql show ```` shows the code without running it, for patterns and unsafe examples.
- ```` ```try ```` is a task. Write the task, then a line with `---`, then the SQL answer.
- ```` ```quiz ```` is a question. Wrong answers start with `- `, the right one with `* `, and the reason with `= `.

The blocks in a lesson run from top to bottom on a fresh copy of the shop in `src/lib/shop.sql`. If any SQL has a mistake, the build stops and names the lesson.
