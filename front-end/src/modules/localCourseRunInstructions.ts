export function localCourseRunInstructions(
	courseProjectKey: string | undefined,
	files: readonly { name: string }[] | undefined
) {
	const course = courseProjectKey?.split(":")[0];
	if (course === "python-networking") {
		const program = files?.some(file => file.name === "peer_lab.py")
			? "peer_lab.py"
			: "packet_lab.py";
		return [
			"Save and extract the ZIP. Open a terminal in the extracted folder with Python 3.",
			"python -m unittest -v",
			`python ${program}`
		];
	}
	if (course === "java-databases-and-http") {
		return [
			"Save and extract the ZIP. Follow README.md to obtain the SQLite JDBC driver and add it to the local classpath.",
			"javac --release 21 -Xlint:all -Werror -d out *.java",
			'java -cp "out:sqlite-jdbc-3.54.1.0.jar" ContractTests'
		];
	}
	return null;
}
