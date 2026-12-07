import { expect, it } from "vitest";
import { runJavaIdeProject } from "../src/modules/javaIdeRuntime";

it("matches JDK 21 for seeded Random draws and reseeding", () => {
	const source = `import java.util.Random;

public class Main {
    public static void main(String[] args) {
        Random random = new Random(-314159);
        System.out.println(random.nextInt());
        System.out.println(random.nextInt(26));
        System.out.println(random.nextInt(32));
        System.out.println(random.nextInt(1073741825));
        System.out.println(random.nextBoolean());
        System.out.println((int) (random.nextFloat() * 1000000));
        System.out.println((int) (random.nextDouble() * 1000000));
        random.setSeed(12345);
        System.out.println(random.nextInt(26));
        System.out.println(random.nextInt(26));
        System.out.println(random.nextInt(26));
    }
}`;
	const result = runJavaIdeProject({
		activeFileName: "Main.java",
		files: [{ name: "Main.java", content: source }],
		mode: "java"
	});

	expect(result.stderr).toEqual([]);
	expect(result.stdout).toEqual([
		"-6501431",
		"5",
		"7",
		"808431137",
		"false",
		"759633",
		"608315",
		"9",
		"20",
		"5"
	]);
});
