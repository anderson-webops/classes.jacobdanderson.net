import type { RawCourse } from "./types";

const studyNotes =
	"https://github.com/instruction-material/Java-Level-3/tree/d48d02767af800ac36fc7b9b97a76c30a21b1359/JD1-Study-Notes";

export const javaDatabasesAndHttpCourse: RawCourse = {
	name: "Java Databases and HTTP",
	modules: [
		{
			id: "java-databases-and-http-jdbc",
			title: "Store Records with JDBC and SQLite",
			estimatedTime: "2 sessions · 45–60 minutes each",
			keyBlocks: [
				"JDBC",
				"prepared statement",
				"result set",
				"persistence"
			],
			curriculum: [
				{
					id: "java-databases-and-http-storage-contract",
					title: "A Database Table Outlives a Java Object",
					contentKind: "reading",
					content: [
						"After learning Java classes and exceptions, use JDK 21 to build a small note service. The first project keeps records in a SQLite file instead of in an object or map. Each row has an integer ID and a required text body.",
						"A JDBC connection opens the database. A statement describes the operation. A ResultSet holds returned rows and starts before the first one. Advance with `next()` and read the column only when a row exists.",
						"Open a fresh connection and query a note written through the first one. Seeing the same note provides evidence that it was persisted. Looking up a missing ID should return `Optional.empty()`, which differs from a database operation throwing `SQLException`."
					].join("\n\n")
				},
				{
					id: "java-databases-and-http-parameter-binding",
					title: "Bind a Value to a Prepared Statement",
					contentKind: "reading",
					content: [
						"In `SELECT body FROM notes WHERE id = ?`, the question mark stands for a value. Use `setInt(1, id)` for the first parameter. For text, use `setString` so punctuation such as the apostrophe in `Rin's note` remains part of the data.",
						"Use try-with-resources for the connection, statement, and result set. Keep the resources open only while the query runs. Return the text value after reading the row and release the JDBC objects."
					].join("\n\n")
				},
				{
					id: "java-databases-and-http-store-project",
					title: "Read a Saved Study Note",
					contentKind: "assignment",
					learningPath: "core",
					preserveAssignment: true,
					ideImport: true,
					projectLink: `${studyNotes}/starter`,
					solutionLink: `${studyNotes}/solution`,
					content:
						"Export the project from the IDE and use the local JDK and SQLite driver instructions in the README. Implement `NoteStore.find` with a bound ID. Run `ContractTests` and verify normal, persisted, and missing records. The next failing HTTP check marks the start of the second module."
				}
			],
			supplementalProjects: [
				{
					id: "java-databases-and-http-duplicate-text-practice",
					title: "Store Equal Note Bodies under Different IDs",
					contentKind: "assignment",
					learningPath: "choice",
					preserveAssignment: true,
					ideImport: true,
					projectLink: `${studyNotes}/starter`,
					content:
						"Add the same text twice. Write a check that the generated IDs differ and that both IDs fetch exactly the text you inserted. Explain why the ID, rather than the note body, identifies a record."
				},
				{
					id: "java-databases-and-http-blank-note-practice",
					title: "Reject a Blank Note Before Inserting",
					contentKind: "assignment",
					learningPath: "challenge",
					preserveAssignment: true,
					ideImport: true,
					projectLink: `${studyNotes}/starter`,
					content:
						"With a fresh temporary database, try inserting a whitespace-only note and check that add raises IllegalArgumentException. Add a normal note afterward and check that its lookup still works. Explain which check proves input validation and which proves that the store can still be used."
				}
			]
		},
		{
			id: "java-databases-and-http-service",
			title: "Serve and Request Notes over HTTP",
			estimatedTime: "2 sessions · 45–60 minutes each",
			keyBlocks: ["HTTP GET", "status codes", "UTF-8", "HttpClient"],
			curriculum: [
				{
					id: "java-databases-and-http-request-journey",
					title: "Follow a Request from HttpClient to the Database",
					contentKind: "reading",
					content: [
						"A client sends `GET /notes/1` to the loopback server. The handler reads the path, checks the ID, queries the store, and sends a status code and response body. The test client examines both parts.",
						"Use 200 and the note body for an existing ID. Use 404 for a path or ID with no note. Use 405 and an `Allow: GET` header for the wrong method. A failed database query produces 500. Trace which branch handles each of the four cases.",
						"Encode the note body in UTF-8 before setting the response length. The byte length of `café` differs from the character count. The `Content-Type` header tells the client how to decode the body."
					].join("\n\n")
				},
				{
					id: "java-databases-and-http-service-project",
					title: "Return a Note through the HTTP Service",
					contentKind: "assignment",
					learningPath: "core",
					preserveAssignment: true,
					ideImport: true,
					projectLink: `${studyNotes}/starter`,
					solutionLink: `${studyNotes}/solution`,
					content:
						"Continue from the saved database project or export the starter again and complete the lookup first. Finish the handler’s 200 and 404 responses. Run the database and HTTP contract checks locally. Verify the UTF-8 body, a missing ID, an invalid path, and rejection of POST using the actual HttpClient."
				}
			],
			supplementalProjects: [
				{
					id: "java-databases-and-http-restart-practice",
					title: "Verify a Note after Restarting the Server",
					contentKind: "assignment",
					learningPath: "challenge",
					preserveAssignment: true,
					ideImport: true,
					projectLink: `${studyNotes}/starter`,
					content:
						"After the service passes its checks, add a test that closes the first server, opens a fresh NoteStore for the same temporary SQLite file, and starts a new server. Use the new port to request the original ID and verify that the note survives the restart."
				}
			]
		}
	]
};
