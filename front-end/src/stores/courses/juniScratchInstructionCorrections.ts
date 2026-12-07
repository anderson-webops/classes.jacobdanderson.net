// Explicit corrections to the archived catalog, verified against the linked
// JuniLearningScratch programs and published instructions. Unlisted projects
// retain their archived instructions.
export const juniScratchInstructionCorrections = [
	{
		courseId: "scratch-level-1",
		title: "Project 1 – Bug Eater",
		projectId: "297831461",
		solutionId: "297828061",
		baselineContentSha256:
			"14f12acb5f2d1ea3fb1dc17438a4b5b5661642197b6a9832e3bbcd0a0419ea77",
		publishedInstructionsSha256:
			"1f492a7c3aea4e1acfe0b9c87eaa2073473474b52f3e747f83096528061b025d",
		content: `Use the frog's answers to explore the stage coordinates.

1. Start with the green flag and ask the user for an X coordinate.
2. Use that answer as the frog's x position.
3. Ask for a Y coordinate next, then use the new answer as the frog's y position.
4. Repeat both questions so the user can keep moving the frog.
5. Add a collectible sprite, such as a bug or fruit.
6. When the frog touches the collectible, move that sprite to a random position and play the chomp sound.`
	},
	{
		courseId: "scratch-level-1",
		title: "Project 2 – Cake Chaser",
		projectId: "299085513",
		solutionId: "297843021",
		baselineContentSha256:
			"e6de897b8d56f1e865f1ca5d84d8cac129c4e630cb921a0cf9cfb984bfc7a666",
		publishedInstructionsSha256:
			"cff2db4a123dfc400bd7d25adab031c693a8e0e26cf933595ad00ed29e8849fe",
		content: `Keep the cake away from the beetle by controlling its coordinates.

1. Move the cake horizontally with the left and right arrow keys, changing x by 10 in the appropriate direction.
2. Move it vertically with the up and down arrow keys, changing y by 10 in the appropriate direction.
3. On the green flag, return the cake to the center of the stage.
4. Start the beetle in a corner. Keep making it point toward the cake and move forward.
5. Stop the game when the beetle catches the cake.`
	},
	{
		courseId: "scratch-level-1",
		title: "Project 3 – Talent Show",
		projectId: "295339505",
		solutionId: "295340057",
		baselineContentSha256:
			"4a87b79804527c28a1cb77aecaaa3233ebfe5e4815cd79e82724406c78329de7",
		publishedInstructionsSha256:
			"d705245be4d08be21e5a411e8958308896e015af70c68c0420be34c79957977d",
		content: `Let the user choose which talent the cat performs.

1. Ask the user which talent the cat will perform.
2. For the answer "speak", have the cat say something.
3. For "song", have the cat play music.
4. For "spin", have the cat turn in place.
5. For "draw", have the cat draw a design with the pen.
6. For "corners", have the cat glide to all four corners of the stage.
7. For an unrecognized answer, have the cat explain that it does not know that talent yet.
8. Keep asking and performing talents until the user answers "stop".`
	},
	{
		courseId: "scratch-level-1",
		title: "Project 3 – Beetle Artist",
		projectId: "288003770",
		solutionId: "287999903",
		baselineContentSha256:
			"5952f23021f9ca5688244e1ae0a4eb8be21d8326408d908221ebecd0da65a05f",
		publishedInstructionsSha256:
			"24a5325bdda5bff958468e4a9d713372330b285544ca800b8aa6fc140ce603e2",
		content: `Use keyboard events to move the beetle and draw shapes.

1. Make each arrow key move the beetle 10 steps in that key's direction.
2. On the green flag, clear the drawing, return the beetle to the center facing right, and reset the pen size and color.
3. Use "1" to draw a square with movement and turns.
4. Use "2" to draw a triangle.
5. Use "3" to draw an arrow shape.
6. Try tracing the shapes shown on the other backdrops.`
	},
	{
		courseId: "scratch-level-1",
		title: "Project 1 – Speed Click",
		projectId: "299327014",
		solutionId: "299311602",
		baselineContentSha256:
			"21e9364efeae175d8f919fe3a58c6d53aea6baad6f499f02b4aedc3a430cc213",
		publishedInstructionsSha256:
			"0f070b71e18f7509ec1259c1b3dc8d5a78f9d10e8c77249a503d5b5ffcad0549",
		content: `Count how many times the user can click the button in 10 seconds.

1. Keep the click count in a variable. Each button click adds one.
2. A click also changes the button to its pressed costume and plays a sound.
3. Keep the remaining time in a separate variable.
4. Before the countdown, say "Ready...", "Set...", and "Go!" for one second each.
5. Count down from 10 to 0, reducing the timer once each second.
6. Hide the button when time runs out so the user cannot keep clicking it.
7. Show the button again and reset the click count when a new game starts.`
	},
	{
		courseId: "scratch-level-1",
		title: "Project 2 – Spider Smash",
		projectId: "299272518",
		solutionId: "299094220",
		baselineContentSha256:
			"0bca820a9af1d0b23d0cfeee15ecd5ee031895d5d28b32cd5c592bbcd4091d47",
		publishedInstructionsSha256:
			"93edbeba03e0e59872e8b84d08a0aaa231fcedd308135a0a1662307f225888d4",
		content: `Build a timed hammer-and-spider game and earn as many points as possible in one minute.

1. On the green flag, make the hammer follow the mouse pointer continuously.
2. While the mouse button is pressed, switch the hammer to its smash costume and play the whoosh sound.
3. Make the spider move to a random position every two seconds.
4. Award a point only when both conditions are true: the mouse button is pressed and the spider is touching the hammer.
5. After a successful smash, move the spider to a new random position and play the crunch sound.
6. Add a one-minute timer and end the game when time runs out.`
	},
	{
		courseId: "scratch-level-1",
		title: "GS9 Supplemental Project 1 – Counting Steps",
		projectId: "327635693",
		solutionId: "327634746",
		baselineContentSha256:
			"1c993af3a6ee59b54095fc1b164322e4fb41ee8df2c3f10727db16014181323f",
		publishedInstructionsSha256:
			"700002f6be108f6db6355944adda0531d05afaa268e0883b7f2e3a1cd4324023",
		content: `Use the zebra's movement to count steps.

1. Create a variable named "Zebra Steps" and set it to 0 on the green flag.
2. Make the right arrow point the zebra right and move it 10 steps. Make the left arrow point it left and move it 10 steps.
3. Switch to the next costume on each movement so the zebra appears to take a step.
4. Increase Zebra Steps by 1 for each movement and display the count on the stage.

Optional: add obstacles and a goal to reach.`
	},
	{
		courseId: "scratch-level-1",
		title: "GS9 Supplemental Project 2 – Hungry Crab",
		projectId: "327610777",
		solutionId: "327610727",
		baselineContentSha256:
			"cf78095187f06ad43333dc943585b3094053328a9a14dd9da87100cf7d3ebacb",
		publishedInstructionsSha256:
			"32a8b5250308ab426c1614e15589d179c62c99644eeb6ee02cfe74dc129598ec",
		content: `Help the crab catch falling cheesy puffs and count how many it eats.

1. Use the left and right arrow keys to move the crab across the stage.
2. On the green flag, place the cheesy puffs at a random x position near the top of the stage. Choose x with pick random and keep y at the chosen top position.
3. Make the puffs fall continuously by decreasing y. A larger downward change makes them fall faster.
4. When the puffs reach the lower part of the stage, return them to a random x at the top.
5. Create a variable named "Puffs Eaten" and set it to 0 on the green flag. Increase it by 1 when the crab touches the puffs.
6. Change the crab's costume and play its Chomp sound to show it eating, then restore the resting costume.

Optional: add a timed round that ends and reports the total.`
	},
	{
		courseId: "scratch-level-1",
		title: "GS9 Supplemental Project 3 – Lunch Money",
		projectId: "327607937",
		solutionId: "327607840",
		baselineContentSha256:
			"e4cc1d276ffe06436686b280553dcee393c324aaeed1f6d81377730f07a46bd3",
		publishedInstructionsSha256:
			"85c2141cacf25ff5133406eb5ddfddf5941ed7332659070abde13cce7a32d5e0",
		content: `Track a lunch budget while choosing items from this menu: donut $2, pizza $4, taco $3 and apple $1.

1. Ask how much lunch money is available and store the answer in a variable named "Lunch Money".
2. Repeatedly ask for one menu item or the word "done".
3. Before each purchase, compare the balance with that item's price. If the balance is too small, show a message and leave the balance unchanged. Otherwise, subtract the price.
4. After a purchase, report how much money remains.
5. Stop when the answer is "done". If the balance reaches 0, say that the money has run out and stop.

Optional: use join to show the message and remaining amount in one speech bubble.`
	},
	{
		courseId: "scratch-level-1",
		title: "Project 2 – Fortune Teller",
		projectId: "297744913",
		solutionId: "297735619",
		baselineContentSha256:
			"1d22348d99a8202af2ecaf57d50814b23bee55b1464089a60cb4748dee263c51",
		publishedInstructionsSha256:
			"a7bc68ec9ada8b383503e4219dad5690def817a74ffc1b742a951b176b68beaf",
		content: `Make the wizard hat tell a different fortune for each number.

1. When the hat is clicked, use ask and wait to request a number between 1 and 5.
2. After the answer arrives, start the Magic Spell sound and make the hat spin twice. A full turn is 360 degrees.
3. Compare answer with each number from 1 to 5 and show a different fortune for each match. Use the answer before asking another question.
4. Show a message when the number is outside that range.

Optional: add more fortunes or a second question.`
	},
	{
		courseId: "scratch-level-1",
		title: "Project 3 – Number Guesser",
		projectId: "295334181",
		solutionId: "294561252",
		baselineContentSha256:
			"2383a99d5196abfe41c08ffbb98e7efa655579785292c808e8c04cbdf2e99de1",
		publishedInstructionsSha256:
			"8004f5d279fa95ad406e7a30694cb9ea5e80212b6f7228a15ca95e8e5aae324a",
		content: `Help Giga give hints until the correct number is guessed.

1. Choose a target between 1 and 100. The supplied reference uses 51.
2. On the green flag, ask for a guess using ask and wait.
3. Compare answer with the target. If it is smaller, say "Too low!"; if it is larger, say "Too high!".
4. After an incorrect guess, ask again. Keep the target unchanged during these retries.
5. When the answer matches, celebrate with a costume, message and sound, then stop the game.

Optional: store a randomly chosen target in a variable before the first question, or count guesses.`
	},
	{
		courseId: "scratch-level-1",
		title: "GS7 Supplemental Project 1 – Animal Crossing",
		projectId: "328309551",
		solutionId: "328310531",
		baselineContentSha256:
			"5fe7ed1f01bc2ceced3939d80a29e017e6b14f449624dc68cf7ca9a235dd1b24",
		publishedInstructionsSha256:
			"319ca450cc1b4d0fc676f99dda3fa04bf3b7be5d460ac1f697df0f4c51541b92",
		content: `Choose an animal costume for a changing environment.

1. The starter provides backdrops named "1", "2" and "3". Pick a random number from 1 to 3 and use it to switch the backdrop.
2. Reset the sprite to its Abby-a costume, then ask which animal belongs there.
3. Compare answer with "dinosaur", "jellyfish" and "giraffe". Switch to the corresponding supplied costume when a name matches.
4. Explain when an answer is not one of the available animals.
5. Wait two seconds, choose another random backdrop and repeat the question.

Optional: also check whether the chosen animal matches the environment, using the backdrop name as a second condition.`
	},
	{
		courseId: "scratch-level-1",
		title: "GS7 Supplemental Project 2 – Space Cadets",
		projectId: "328310783",
		solutionId: "328308418",
		baselineContentSha256:
			"e7051efdaba34e980e33fe3655ec5a007756a5dfb63f092b2d6da90d00f92122",
		publishedInstructionsSha256:
			"b6f42f3e8603c98f6a0cc71d9425990422a067e06f30fa9d1519008f976071a2",
		content: `Move Dot to the place named in an answer and look for Spot.

1. On the green flag, send Spot randomly to one of the three destination sprites. They are named "1" for Star, "2" for Saturn and "3" for Earth. Put pick random 1 to 3 into the Motion go to input.
2. Start Dot at (0, 0) and ask "Where is Spot?".
3. Compare answer with "Earth", "Saturn" and "Star". Move Dot to sprite "3", "2" or "1", respectively.
4. For another answer, explain that the place is unknown and stop that question script.
5. In a separate green-flag forever loop on Spot, check whether it is touching Dot. When it is, have Spot say "Hi Dot!".`
	},
	{
		courseId: "scratch-level-1",
		title: "GS8 Supplemental Project 1 – Quadrant Practice",
		projectId: "329289426",
		solutionId: "329283944",
		baselineContentSha256:
			"b0e98ac2156c5b09bae179671f2d297e03612cc0f881392d140d4bdc4a42360b",
		publishedInstructionsSha256:
			"05597c7688fb56809a9a8c764258156c66fe9d5b084a35bc916f75ae4c4b5723",
		content: `Use the grid and the signs of x and y to describe the cat's position.

1. On the green flag, make Scratch the Cat follow the mouse pointer forever.
2. In that loop, use if and operator blocks to say "I'm in the top right!" when x is greater than 0 and y is greater than 0.
3. Add the other three cases: x less than 0 and y greater than 0 for top left; x greater than 0 and y less than 0 for bottom right; x less than 0 and y less than 0 for bottom left.

Optional: try arrow-key controls or add obstacles.`
	},
	{
		courseId: "scratch-level-1",
		title: "GS8 Supplemental Project 2 – Coordinate Drawings",
		projectId: "329294838",
		solutionId: "329290359",
		baselineContentSha256:
			"61080d36adf0d0b3049e4e0e425f719fdf7eac92ba021043ff325e937bac063c",
		publishedInstructionsSha256:
			"9ca33d08ea39528dd6f90fad3ab77b1d641f941f05afd2fd1e3b4828304bea84",
		content: `Recreate the drawings on the supplied grid backdrops with the Pen extension and x/y coordinates.

1. Look through the backdrops and choose a drawing to reproduce.
2. Lift the pen before placing the pencil at a starting coordinate, then lower it to begin the outline.
3. Use go to x/y and change x/y blocks to trace the drawing's corners and lines.
4. Try another supplied drawing and compare the result with its backdrop.

Optional: ask for coordinates so the user can choose points, or draw initials.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM2 Supplemental Project 3: Rainbow Flower",
		projectId: "335808333",
		referenceSourceSha256:
			"2203067efcdda7093a077273cc6a5863421711248f09f402919d760a2d855dff",
		reason: "The reference repeats six petals; a seventh retraces the first orientation.",
		solutionId: "335807180",
		baselineContentSha256:
			"45ecf208549022fa7d54b5bea8f4a9489b6353cfcacbf7accfb5eb36904cc0e4",
		publishedInstructionsSha256:
			"b0e10aad197fc295730ac79c0cfd66825c9ac1b7a9fed7d4542eb85f2f2da0fc",
		content: `Draw a rainbow flower.

1. When the green flag is clicked, make the pencil sprite go to the center of the screen and put the pen down.
2. Start by programming a circle. Experiment with changing the turn amount and increasing it on each step. Use a variable to track the angle and increase it by 1 each time through the loop.
3. After experimenting, set the angle to 0 degrees and repeat 40 times to draw one spiral-shaped petal.
4. Draw the other five (six petals total), starting each petal at the center and moving outwards.
5. Change the pen color after each petal to make a rainbow-colored flower.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM3 Project 2: Strength Tester",
		projectId: "307992404",
		solutionId: "307934264",
		referenceSourceSha256:
			"540793f2b9016dd14fbeb341be3ed7d87902c354fa9f4252e7a54d7bd1f937ba",
		reason: "The reference waits for the arrow to finish before reading the shared score.",
		baselineContentSha256:
			"45edc2fd5b1152e36b1bfd65b97b0f709c9a00eadf438daf75787a616b86d0c5",
		publishedInstructionsSha256:
			"7307f57d0b4039ab0149dbf14871fca47709b4b7cc2066a0129953c3695470a6",
		content: `Build a strength meter. Each click picks one score, moves the arrow, and shows a message for the score's range.

1. On the green flag, have the Button invite the player to click. Create a score variable **for all sprites** so the Arrow can set it and the Button can read it.
2. When the Button is clicked, use **broadcast How strong and wait**. Put the Button's score checks after that block so they use the new score.
3. When the Arrow receives the message, return it to (-130, -160). Pick a random integer from 0 through 300 and store it in the shared variable. Glide to x = -130 and y = -160 plus the score.
4. Use a nested if/else chain on the Button. Check smaller cutoffs first and show exactly one message. The reference uses cutoffs of 20, 50, 100, 160, 220, and 280, with the final else handling scores of 280 and above.

**Check the meter:** Temporarily replace the random block with fixed scores of 19 and 20. The message should change at 20. Try 0 and 300 to verify that the arrow returns to the bottom before each new climb. Restore the random block after testing.

Share the finished project.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM3 Supplemental Project 1: Baby Chick",
		projectId: "335794156",
		solutionId: "335790153",
		referenceSourceSha256:
			"e2ac152a6318af3b2d439ea2cca91ec2814e19ad226db5197a17c37152422b3d",
		reason: "The reference distinguishes all four combinations of contact and keeps that check running alongside movement.",
		baselineContentSha256:
			"e314feb5e91d61c4226984a5b5f4bb6e842e556f49346725a6e7fb0a58debf20",
		publishedInstructionsSha256:
			"797e579b2a0656ab3c0584624d09f3132b1f71b7c50ca5bf99ab50cc9f1316d9",
		content: `Use the arrow keys to help the baby chick find its parents!

1. On the Chick, put four key checks inside a forever loop. Right and left change x by 10 and -10. Up and down change y by 10 and -10.
2. On the Hen and Rooster, start by pointing right. Use left-right rotation, move and bounce at the edge, and occasionally turn around at random. Change costumes as they walk.
3. In a separate Chick loop, use one if/else chain. Check for contact with both parents first and say “I love my parents!” Otherwise, if it's just touching its mom, make it say “Hi, Mom!” If it is touching only the Rooster, say “Hi, Dad!” Use “Where are my parents?” as the final else.

**Check the project:** Try all four arrow keys. Then test all four contact cases: neither parent, each parent alone, and both together. The message should change as contact changes while the Chick keeps moving.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM3 Supplemental Project 2: Save the Butterfly",
		projectId: "335798048",
		solutionId: "335794365",
		referenceSourceSha256:
			"db909a6403e6d9127ff71b5d4246e47fde124ab363432d93678876246a564533",
		reason: "The working reference waits for exactly one key at a time and separates movement from collision checks.",
		baselineContentSha256:
			"0ec5d3a3941afd879ac06a2ad1cab76f929d76bb28a785c11b953a7f61f0c5f6",
		publishedInstructionsSha256:
			"7bef63219a3508257758605a903ce82cd0143f5cafdcee6d849d62b9fd40de5c",
		content: `Alternate the arrow keys to help the Butterfly reach the dark purple tree before the Frog catches it.

1. On the green flag, show the Butterfly and send it to (-60, 0). Send the Frog to (-170, 0). The Frog says three lines for two seconds each, then broadcasts **Start Game** and repeatedly moves a random number of steps from 0 through 3.
2. When the Butterfly receives **Start Game**, wait until the right arrow is down **and** the left arrow is up. Change costume and move five steps. Then wait until the left arrow is down **and** the right arrow is up, change costume and move five more steps. Repeat the two waits in that order.
3. In a separate **Start Game** script, check for the dark purple tree with a touching-color block. Stop the Butterfly's other scripts, broadcast **Win**, glide off the stage, and hide. If the Frog reaches the Butterfly, stop the movement, broadcast **Lose**, and hide.
4. Give the Frog a script for each outcome. Stop its chase and show the message for the outcome. Play a chomp on a loss.

**Check the game:** Hold both keys, then press right and left in turn. Watch for no movement with both held and five steps for each valid press. Test a catch and an escape. Start again after an outcome and confirm that the Butterfly reappears at the starting point.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM5 Project 1: Security Bot",
		projectId: "308722400",
		solutionId: "308717171",
		referenceSourceSha256:
			"1c6ac2e1f0e0ee047f883c7294d89a8e1b30e8afc4ee218401e357a6f64ee6cc",
		reason: "The reference checks character positions and string length directly after each answer.",
		baselineContentSha256:
			"cdd0ca0bce5d682df4d7bc91644e6272a7c8d65e37dae3275a1f3f31f2bbcd16",
		publishedInstructionsSha256:
			"96a1bf66ff28db753b6205b4d4ad68b840d66e25234b6aa9630a77d0f9e4da96",
		content: `Build a robot quiz that greets the player and checks three text answers.

1. Ask for the player's name. Use **join** to say “Nice to meet you, ” followed by **answer**.
2. Ask for a word that starts with q. Compare **letter 1 of answer** with q and give feedback in an if/else block.
3. Ask for a seven-letter word. Compare **length of answer** with 7. Scratch counts spaces and punctuation as characters, so this check measures length.
4. Ask for a word ending in y. Use **length of answer** as the position in **letter __ of answer**. An empty answer has no last letter and should receive the incorrect response.

**Check the quiz:** Try queen, orchard, and cherry. Then try a word starting with another letter, a short word, and a blank reply. Each question should evaluate its own answer.

**Challenge:** Ask for a six-letter word that starts with a. Use **and** to require both checks.

Share the finished project.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM5 Supplemental Project 1: Crazy Country",
		projectId: "338824789",
		solutionId: "338828947",
		referenceSourceSha256:
			"9213e72e321623e6ef4abd855b35cf1ccc632ffa74e57edd444a83c76cfb379a",
		reason: "The reference stores each answer before asking the next question and leaves the one-sentence variation detached.",
		baselineContentSha256:
			"bdd2ba98963fb90d767b9df03734e876fa8c5a6ada2c1de614ac4c52a920b69e",
		publishedInstructionsSha256:
			"154508a8f6e9228b3d41729568cd97e23fa2633cb8f4b890c431f0d53df110bd",
		content: `Invent a fictional country, its leader, and an activity its people are known for.

1. Create three variables for the country, leader, and activity. Use **ask and wait** for each question. Copy **answer** into the matching variable before asking the next question, because each reply replaces the previous answer.
2. Use **say** and **join** to report each detail. Include a space where words meet, such as between “Welcome to ” and the country name.
3. Test with “Cedar Vale,” “Avery Park,” and “paper folding.” Check that all three replies appear with their internal spaces intact.

**Challenge:** Nest several **join** blocks inside one **say** block to report everything in one sentence. In the reference, the one-sentence stack is shown separately. Attach it in place of the three original **say** blocks to try that version.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM5 Supplemental Project 2: Beary Spelly",
		projectId: "338829500",
		solutionId: "338832976",
		referenceSourceSha256:
			"6ae8f43d783a42ebbedc4bfe9903cabf5378070cf47936de76b0c2201791d76c",
		reason: "The supplied word bank includes a phrase with a space, and the reference checks that space as one character.",
		baselineContentSha256:
			"484482199ba5e281acf0c0781e5f51d1fb178d49af5445daeae9fd24d06b2319",
		publishedInstructionsSha256:
			"9a2efb0755763423735bd08ffdaa997dc8d8cd3d740971127c32efbc9d2d94cf",
		content: `Build a spelling quiz that checks one character at a time.

1. The starter chooses a Secret Word from the Word Bank on the green flag. Add Text to Speech and use **speak and wait** to announce the chosen word before asking for input.
2. Set Letter Number to 1 and clear Guess. Repeat **length of Secret Word** times. Ask for one character and compare **answer** with **letter (Letter Number) of (Secret Word)**.
3. For a correct answer, speak “Correct!”, join the character to Guess, and move to the next position. For an incorrect answer, give feedback and stop the round. After the loop finishes, announce that the word was spelled correctly.
4. The list includes “computer science.” At the space, press Space once, then Enter. A blank reply and a space are different answers.

**Check the quiz:** Temporarily choose “coding” and try a correct run and a wrong second character. Verify that only the correct run reaches the success message. Then try “computer science” and restore random selection.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM6 Project 1: Calculator",
		projectId: "357453092",
		solutionId: "357453067",
		referenceSourceSha256:
			"5082b9286dbca0faaf980eed9e45237da27faa51298c7c44a38b8f97bec01fd5",
		reason: "The division operation needs a zero check before the arithmetic reporter runs.",
		baselineContentSha256:
			"7386402efd0b71d9c355a0c0de35ef1179999d1aeafb7a4fbfde7dcae655fc63",
		publishedInstructionsSha256:
			"c3274e9064bc358211f9e751f4c804a7bf639b8ca55086f221e0cb5fc7bf7a0c",
		content: `Build a calculator for two numbers.

1. Use **ask and wait** for the first number, the second number, and the operation (+, -, *, or /). Store each reply in its own variable before asking the next question.
2. Use an if/else chain to match the operation. Place the matching arithmetic reporter inside a **say** block. Use a final else to give feedback if the operation is unknown.
3. In the division branch, check whether the second number is 0 before using the division reporter. If it is, say “Cannot divide by zero.” Otherwise, say the quotient.

**Check the calculator:** With 8 and 2, check all four operations. The results should be 10, 6, 16, and 4. Test 8 divided by 0 and an unknown operation. Both should show feedback.

**Challenges:** Add a remainder operation with **mod**, and add whole-number powers using repeated multiplication.

Share the finished project.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM6 Project 2: FizzBuzz",
		projectId: "357453182",
		solutionId: "357453140",
		referenceSourceSha256:
			"d7a3a7453796b7e41a2fc901bcf8fb18b4a9805b6289441987bddee14a6345ff",
		reason: "The archived prompt lists outputs without explaining the counter, the combined divisibility test, or the branch order used by the reference.",
		baselineContentSha256:
			"d16f545b43640d1d5d0289d719cc87c5fc525a46c1bb901d0b4bbc00cd6e5da0",
		publishedInstructionsSha256:
			"ed8dc624726d00e63ba3dad1443e2ead0ddd897265617a2255e2fee780be7bc4",
		content: `Program the butterfly to say one result for each number from 1 through 50.

1. On the green flag, set a counter to 0. Inside a **repeat 50** loop, change the counter by 1 before checking it. The first value is 1 and the last is 50.
2. Use **mod** to find a remainder. A number is divisible by 3 if its remainder after division by 3 is 0. At 15, both the remainder after division by 3 and the remainder after division by 5 are 0.
3. Put one **if/else** chain inside the loop. First use **and** to test whether both remainders are 0 and say “Fizzbuzz” for that case. In the **else** branch, test for divisibility by 3 and say “Fizz,” then test for divisibility by 5 and say “Buzz.” If neither condition matches, say the counter. Nest the checks so the butterfly says exactly one result per number.

**Verify the sequence:** Predict the results at 1, 3, 5, 15, 16, 30, and 50 before running. Compare them with 1, Fizz, Buzz, Fizzbuzz, 16, Fizzbuzz, and Buzz. A result of Fizz at 15 points to the branch order. Restart with the green flag and verify that the sequence begins at 1 again.

Save the project and show the combined branch alongside the test results.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM4 Project 1: Jackson Pollock Clones",
		projectId: "307580100",
		solutionId: "307575111",
		baselineContentSha256:
			"69761e0d472f0dc4bcc60097c1baf7b58b95d6731adc103c6b1431beb038464b",
		publishedInstructionsSha256:
			"41e1daa2336911b701f9220ad9577a6828cc77a2c30286a68054e87cbc218d80",
		content: `Use the Scratch Pen extension to paint with overlapping pencil clones.

1. On the green flag, hide the original Pencil, clear the stage, and lift the pen. Create a clone about every tenth of a second.
2. When a clone starts, move to a random position before lowering the pen. Show the clone, set its numeric pen color and size to random values, and glide to another random position in half a second.
3. Delete the clone after the glide. The stroke stays on the stage after the clone disappears.

Check that two or more pencils can draw at once, and their strokes vary in color and width. A new green flag clears the previous painting.

For a challenge, replace the straight glide with short moves and small changes in direction, color, and width. The reference has a loose stack for this variation. To try it, attach that stack beneath the clone-start block in place of the basic stroke stack. Keep clone deletion at the end.

Share the finished project.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM4 Project 2: Rainy Day",
		projectId: "307634451",
		solutionId: "307629921",
		baselineContentSha256:
			"4700335b2172289a036f21dc516414c99145d4a21824f2f33ab784bc00d6d92f",
		publishedInstructionsSha256:
			"ca29909beac7b7ab8374db0b8fd6fdd1c1a62e4bc4be417c0a03720ff046b952",
		content: `Move an umbrella to keep a walking chick dry for 60 seconds. Use the Missed counter to track the raindrops that reach the chick.

1. On the green flag, return the umbrella and chick to their starting positions, set Missed to 0, and set Time to 60. Move the umbrella left or right when the matching arrow key is held. Make the chick walk, bounce at the edge, and sometimes turn around.
2. Hide the original Rain drop sprite and have it create clones continuously. Each clone starts at a random horizontal position at the top, shows itself, and falls.
3. In the falling loop, check whether the clone reached the umbrella or ground. Delete it without changing Missed. If it instead touches the chick, add 1 to Missed, play the chirp, and delete that clone.
4. Decrease Time by 1 after each one-second wait. Stop the game when Time reaches 0.

**Check the game:** Test one drop that hits the umbrella, one that reaches the chick, and one that reaches the ground. Only the drop that reaches the chick increases Missed. Start a new game and check that the counters return to 0 and 60.

Share the finished project.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM4 Supplemental Project 1: Fruity Fest",
		projectId: "336915372",
		solutionId: "336928836",
		baselineContentSha256:
			"d45d244154b27ea7ec8614f5b8f429de550a1f460ab4a0e8f87e1bcfb562337a",
		publishedInstructionsSha256:
			"d45d244154b27ea7ec8614f5b8f429de550a1f460ab4a0e8f87e1bcfb562337a",
		content: `Collect ten pieces of fruit to fill the platter.

1. Make Patty Parrot move left, right, up, and down with the matching arrow keys. On the green flag, set the Fruit Collected variable to 0 and hide the platter.
2. Hide the original Fruit sprite and create one clone per second. On clone start, pick a fruit costume, move to a random position, and show the clone.
3. Check whether the clone touches Patty Parrot **and** Fruit Collected is less than 10. If both are true, add 1 to Fruit Collected and delete that clone.
4. When Fruit Collected reaches 10, broadcast a message. Have the platter show itself in the center when it receives the message, then stop all scripts.

Check that collecting one fruit removes that clone and adds one point. At 9 points, let the parrot touch two fruit together. The score should stop at 10 and the platter should appear. Use the green flag to check that the score returns to 0 and the platter hides.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM7 Project 2: List Practice",
		projectId: "315090026",
		solutionId: "315051160",
		baselineContentSha256:
			"952319acd98ef7201af1763f2ab4477a428dbd86008cb03546f0b9974b56709e",
		publishedInstructionsSha256:
			"57da55bf936de1cb2b769b4da8f15a20dc1aa527011bbc7ad5d63d18ee9a5b72",
		content: `1. When the spacebar is pressed, make the cat ask, “What number do you want to add to the list?” Add the number the user enters to the list.
2. When the green flag is clicked, delete everything in the list.
3. When the 1 key is pressed, program the cat to read the list normally, saying each number in the list for 1 second.
4. When the 2 key is pressed, program the cat to read each number in the list doubled.
5. When the 3 key is pressed, program the cat to read the list backwards.
6. When the 4 key is pressed, program the cat to read each number and then whether the number is odd or even (e.g.: “1, Odd, 14, Even,...”).

Optional:
- Say every other number in the list.
- Say every number in the list, multiplied by 10.
- Say each number and then turn that many degrees to the right.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM7 Project 3: Music Memory",
		projectId: "309658040",
		solutionId: "309653930",
		baselineContentSha256:
			"35f2352e7a53d62c7f531a157a7a02135f66f6deef4d564022d3b41dcbed6523",
		publishedInstructionsSha256:
			"2f7b638efed12ac1ea81801e0cdc952c7ad34524158705b60f88ec517ad36b7c",
		content: `Build a memory game that plays a sequence of notes and asks the player to repeat it. Use the Scratch Music extension. Label the notes **1 for C (60)**, **2 for D (62)**, and **3 for E (64)**. The player types the labels one at a time.

1. On the green flag, set the round length to 3. At the start of each round, clear the Solution and Guess lists and count down “Ready... Set... Go!”
2. Repeat once for each note in the round. Pick a random label from 1 to 3, say the label, play its matching note for half a beat, and add the label to Solution.
3. Start the list position at 1. Ask for one label, add it to Guess, and compare that entry with Solution at the same position. Stop the game on the first mismatch. Advance the position after each match.
4. After a complete match, play a success sound, increase the round length by 1, and start the next round.

**Check the game:** Temporarily use the sequence 1, 3, 2. Entering 1, 3, 2 should start a four-note round with both lists reset. Entering 1, 2 should stop at the second guess. Restore the random note choice and use the green flag to check that a new game starts at three notes.

Share the finished project.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM7 Supplemental Project 1: Multiple Magic",
		projectId: "337820507",
		solutionId: "337817856",
		referenceSourceSha256:
			"5c6b8a3958ebe541dac8b104c23016582e58aec4cd424b467a742194f4d6eea2",
		reason: "Scratch arithmetic turns blank and nonnumeric guesses into zero before checking divisibility.",
		baselineContentSha256:
			"f2daadb8c7479a4903d48ef6bde2e2303703d27cebf8d0e0fe949f62ceaa6e17",
		publishedInstructionsSha256:
			"ca4c9a471688e038afb17720423abd907a7256cef778c90b33dc3e4cdf95b801",
		content: `Build a timed game about finding multiples of a number.

1. When the green flag is clicked, choose an integer from 1 through 10 as the target.
2. Create a list of accepted guesses and a score variable. Clear the list and set the score to zero at the start of each game.
3. Make the wizard introduce the game and repeatedly ask for a multiple of the target.
4. Accept only a numeric answer that is divisible by the target and is absent from the list. In Scratch, compare the answer with the answer plus zero before checking the remainder. This rejects blank and nonnumeric input. Play a sound for each guess. Add the guess to the list and increase the score only when the answer is valid.
5. Allow 30 seconds for each game. Check one valid multiple, a repeated answer, a nonmultiple, a blank answer, and a word. Only the first answer should increase the score.`
	},
	{
		courseId: "scratch-level-2",
		title: "GM7 Supplemental Project 2: Wheel of Fortune",
		projectId: "340691786",
		solutionId: "342643080",
		baselineContentSha256:
			"c37431d6a9a45435c537027a7bd30b100b0dc04353f287f88c46f3126f2b4575",
		publishedInstructionsSha256:
			"95fdc4295c5583e4bda6cbedf6a484c8140d0da96d2489f027c9e5302fbb736c",
		content: `Welcome to the Wheel of Fortune! In this game, the user has a certain number of guesses to guess every letter of the secret word.
1. Construct a word bank using a list, from which the computer will choose a random word of at the beginning of each game.
2. Once the secret word is decided, add all the letters of the word to a new list and count the total number of unique letters in the word. Use this variable to keep track of the total number of letters the user needs to guess correctly. As you are adding the letters, make sure you don't add the same letter twice.
3. Ask the user to guess a letter. If they guess a letter that is in the secret word (and they have not already guessed this letter), add this letter to the guess list and update the variable you are using to keep track of how many correct guesses the user has made.
4. Allow the user a certain number of guesses to win the game (for example, the length of the word, plus 5).
5. The user wins the game if they have correctly guessed all of the letters in the word, and they lose if they run out of guesses!`
	},
	{
		courseId: "scratch-level-2",
		title: "GM8 Supplemental Project 1: Extra Functions",
		projectId: "339918479",
		solutionId: "339602908",
		baselineContentSha256:
			"bf976ca2a8e1f048f12c1ed014a0cffe6afdf3b5dba042ce930fbcdbc2d22c5e",
		publishedInstructionsSha256:
			"8f8919c6e9d0eff8965031ca63375996f6cc921975aa79723ddc7471d9637082",
		content: `1. Write a function that draws a shape! It should take in as input the number of sides and the size of each side. To calculate how many degrees to turn after drawing each side, use 360 divided by the number of sides.
2. Write a function that takes in a starting number and an ending number, and make the function count from a starting number up to (and including) an ending number. (Challenge: If the ending number is smaller than the starting number, make it count down from the starting number.)
3. Write a function that takes in two numbers and reports the result of addition, subtraction, multiplication, and division with the two numbers. (Challenge: calculate the average of the two numbers as well.)
4. Write a function that takes in a number and says the first 10 multiples of that number. (Challenge: take in a number of multiples as another input, and say that many multiples of the number.)
5. Call each of these functions with inputs of your choice when the 1, 2, 3, or 4 key is pressed!`
	}
] as const;

export const juniScratchInstructionsVerifiedOn = "2026-11-05";

export function findJuniScratchInstructionCorrection(
	courseId: string,
	title: string
) {
	return juniScratchInstructionCorrections.find(
		correction =>
			correction.courseId === courseId && correction.title === title
	);
}

export function correctedJuniScratchInstructions(
	title: string,
	courseId = "scratch-level-1"
) {
	const correction = findJuniScratchInstructionCorrection(courseId, title);
	if (!correction)
		throw new Error(`Missing verified Scratch instructions: ${title}`);
	return correction.content;
}
