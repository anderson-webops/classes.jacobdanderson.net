export const javascriptSqlProject = "sql-and-schemas";
export const javascriptSqlSources = {
	starter:
		"/course-assets/javascript-level-2/sql-and-schemas-v1/starter/lab.sql.txt",
	reference:
		"/course-assets/javascript-level-2/sql-and-schemas-v1/reference/lab.sql.txt"
};

const workspaceItemId =
	"javascript-level-2-javascript-master-jsm11-sql-and-schemas-curriculum-jsm11-project-1-sql-select-practice";

export const javascriptSqlResources = [
	{
		courseId: "javascript-level-2-javascript-master",
		project: javascriptSqlProject,
		title: "SQL and Schemas",
		workspaceItemId,
		version: 1,
		role: "starter",
		urls: [javascriptSqlSources.starter],
		files: [
			{
				name: "lab.sql",
				path: "sql-and-schemas-v1/starter/lab.sql.txt",
				byteLength: 1397,
				sha256: "adde5d03b1f7386ca35dfc36d46f368cdc8d4db96ecfd1eca916f1e1061e9e12"
			},
			{
				name: "README.md",
				path: "sql-and-schemas-v1/README.md.txt",
				byteLength: 2371,
				sha256: "00c9212008ecf3f2ee88ffab4ad7f62c33dc158d6ecfdc96c32b7d5daec0996b"
			}
		]
	},
	{
		courseId: "javascript-level-2-javascript-master",
		project: javascriptSqlProject,
		title: "SQL and Schemas",
		workspaceItemId,
		version: 1,
		role: "reference",
		urls: [javascriptSqlSources.reference],
		files: [
			{
				name: "lab.sql",
				path: "sql-and-schemas-v1/reference/lab.sql.txt",
				byteLength: 4043,
				sha256: "09cb5cdc2bb8f94387efa530b7884b0e28dbac0dbdfef0ef38d7cbf222d074bc"
			},
			{
				name: "README.md",
				path: "sql-and-schemas-v1/README.md.txt",
				byteLength: 2371,
				sha256: "00c9212008ecf3f2ee88ffab4ad7f62c33dc158d6ecfdc96c32b7d5daec0996b"
			}
		]
	}
] as const;
