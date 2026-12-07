# SQL and Schemas

Save and download the workspace ZIP, then extract it. The site IDE edits and exports the files. With the SQLite command-line tool installed, run this from the extracted folder:

```sh
sqlite3 -bail -header -column -nullvalue NULL ":memory:" ".read lab.sql"
```

Each run starts with an empty in-memory database. The starter loads fictional rows and leaves the numbered SQL tasks as comments. Complete one section at a time, predict each result, and compare the displayed rows and columns. The worked reference completes all six sections in one file. Without SQLite, trace the queries from the rows in the file and record the predicted results.

1. **SELECT.** List the first two titles alphabetically (Loose, Moss). Then return only Orbit by selecting the book on shelf 1. Add another query for the unassigned book, Loose.
2. **JOIN.** Match books to shelves on their IDs. An inner join from books produces Orbit/Blue and Moss/Green. A left join starting from shelves also produces Empty/NULL. Loose has no matching shelf. To show Loose as well, start a different left join from books.
3. **Apartment schema.** Keep units, residents, and occupancy intervals in separate tables. Give units and residents at least five meaningful attributes each. At the end of January, R1 and R2 share U1. At the start of February, R1 moves to U2 and R2 stays in U1. Use an inclusive start and exclusive end. Query the January occupants and R1's moves.
4. **Optional aggregate.** Count matching book IDs per shelf. Blue and Green each have one, Empty has zero. Counting rows with COUNT(*) instead returns one for Empty because the left join supplies a row with a NULL book.
5. **Optional music schema.** Give one song two credited artists and one album. Query the credits in order. Use a junction key to reject a repeated song/artist pair without copying artist or album facts.
6. **Optional mutations.** Begin a transaction. Preview Loose by ID, assign it to shelf 2, verify the affected row, then delete that same row. Insert Sky and add a nullable year column. Roll back, then verify that all original IDs and columns are back.

For a walkthrough, predict the rows together before running each section. For an independent submission, include the SQL and a short note explaining one difference between the expected and actual result or one boundary case that matched.
