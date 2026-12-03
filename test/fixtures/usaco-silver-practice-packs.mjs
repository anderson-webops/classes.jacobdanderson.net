// Hashes are from the immutable published Git blobs for each Java role.
const revision = "ec45d3f9fff2496ba6322b9dd71888cdcc5daee2";
const repository = "instruction-material/USACO-Silver";
const anchor = "usaco-silver-optional-historical-and-applied-silver-studios";

const packs = [
	{
		"folder": "US6-DFS",
		"slug": "dfs",
		"legacy": "dfs",
		"expected": "0 1 3 4 2\n",
		"common": {
			"sample.in": "b7991e9025e284d8e67c993b0293c42ed7b3c69fbfe8f094b48cbfaedbd2cbdb",
			"sample.expected": "62ba8f866c26e1a7c3b9a72c952a2aa1c3ed1b63078ef7dc8014fb88607ba985"
		},
		"roles": {
			"starter": {
				"Main.java": "2b726a6db86775a56ee2bba7c30ee3540239f746d33891584ea0a29598acdd87",
				"README.md": "59385301c58775bc63ce5b5234d811eba184fc889b9afc896687e29beb2c1b03"
			},
			"solution": {
				"Main.java": "2a4bf146b24494b96929aeb23b0f1f0f77c7524af592d8612d741a4afc8716fc",
				"README.md": "d638ff88322b2bf76a05e1c9da6e00327b770e8c8ad9f85012674a25db70ee2c"
			}
		}
	},
	{
		"folder": "US7-BFS",
		"slug": "bfs",
		"legacy": "bfs",
		"expected": "0 1 1 2 2 -1\n",
		"common": {
			"sample.in": "b7991e9025e284d8e67c993b0293c42ed7b3c69fbfe8f094b48cbfaedbd2cbdb",
			"sample.expected": "c7f34e47488146d4809d6e6d00d22139f752aed6a88919ae4559702550df665f"
		},
		"roles": {
			"starter": {
				"Main.java": "678b4d71afc025e6b17f5cb6341edb635666ed67969c18027897aa24584b02d6",
				"README.md": "cb59cfde9c13bc6b963ee042248f527aeaf2791c769a433e265963e006507f97"
			},
			"solution": {
				"Main.java": "6989844739b5c9e544fa062d0eee3865b5a300ff7da861e37e85ea3f174ce07b",
				"README.md": "a70893aed6cecbb17f44d30e3f5f58b48df1102434c294c4a48292322a1c8857"
			}
		}
	},
	{
		"folder": "US6-Stacks",
		"slug": "stacks",
		"legacy": "usaco-silver-stacks",
		"expected": "2\n2\n1\n2\n1\nEMPTY\n",
		"common": {
			"sample.in": "241ffaccec092bb88bbd90a524bb9b479d0aaa72ff337d84c723a8cd25b01ce8",
			"sample.expected": "4f4119bc6453b98e120a1fd9be1eabecda0c79789cbe6d3c5f531f7464a2efb3"
		},
		"roles": {
			"starter": {
				"Main.java": "e6694ecfc5494875d5e56ae9dc42072c3151a61196b197e696591353f7fc67a9",
				"README.md": "c1270cd5e3bb7dab78b131113c5adf95888b6cb45e1cb4166fea8fbf4793576a"
			},
			"solution": {
				"Main.java": "28746107f24dd41f02caca9a58b3d7935080381e4dc66b0e893a26de669f2cfe",
				"README.md": "0ae48c123fc1682d487fe3e1debc3654ecc1ce20355f7fb62bc3f9c90d73c26a"
			}
		}
	},
	{
		"folder": "US7-Queues",
		"slug": "queues",
		"legacy": "queues",
		"expected": "1\n1\n1\n2\n2\nEMPTY\n",
		"common": {
			"sample.in": "0c56178a9f3b263a724cc631762e613551842ec4c12577ddae60c0aaf0afef78",
			"sample.expected": "ee90a94ca11704e41d41f47e8503271426632397b7f4649191816126515adff1"
		},
		"roles": {
			"starter": {
				"Main.java": "7fd80409f8fe01c265496646b38bdd3e102a218830ab63744370aecdf6243a69",
				"README.md": "b7eff39e06a23e2b2af9a3d1835cc6d3137e030d0a81fcf29fc944fe2a242168"
			},
			"solution": {
				"Main.java": "736b23945fc045fc746b691cc035f22ff8e479984c138131d2eeaf834e9fc36a",
				"README.md": "17d1ed04cba29de20adb0452ee80a8c6e2adf08b6f39c02dd4974678e819cc76"
			}
		}
	}
];

export const silverPracticeFixtures = packs.flatMap(pack =>
	["starter", "solution"].map(role => ({
		repository,
		revision,
		catalogRevision: revision,
		courseId: "usaco-silver",
		folder: `${pack.folder}/${role}`,
		anchor,
		itemId: `${anchor}-supplemental-${pack.legacy}`,
		mode: "java",
		input: "sample.in",
		output: "stdout",
		expected: pack.expected,
		hashes: { ...pack.common, ...pack.roles[role] },
		reference: role === "solution",
		silverJavaPack: pack.slug,
		coreVariant: "practice",
		mainFile: "Main.java",
		stdio: true,
		directoryRequests: 1,
		projectKeySuffix: "native-java",
		lessonView: 2,
		previousMode: "java",
		previousSourceUrl: `https://github.com/${repository}/tree/main/${pack.folder}/${role}`
	}))
);

const trainingPacks = [
	{
		"slug": "hamming",
		"folder": "US17-Hamming-Codes",
		"save": "hamming-codes",
		"revision": "477295bc00487f88e1cccb70d6e51861367eb945",
		"expected": "0 3 5 6\n",
		"hashes": {
			"starter": {
				"Main.java": "413331d8ef532563eabfd3e9d8b9c750a9eb8bf5e7521c814c387c77be374e34",
				"README.md": "85c85857d80f486e98512e9a95fc50b22b4005238f444d716c49ae9bb3003415",
				"hamming.in": "c92516fcc58f00750fc45e43d4a99452b0628c1811cf5251cb986fdd511afcb9",
				"sample.expected": "8c72dbcf83e44210d0ff3fbb52e4ec4423e90f71f6a27e3b77f725bf56815300"
			},
			"solution": {
				"Main.java": "2b654d931f5e71e595880dc5ff67318100ab88500cefacca7917ad8e1c76f043",
				"README.md": "4e8ff7cf6f56b77ac47fa37955d43395761bc20cf0d4dc5c7cf807f9aa574390",
				"hamming.in": "c92516fcc58f00750fc45e43d4a99452b0628c1811cf5251cb986fdd511afcb9",
				"sample.expected": "8c72dbcf83e44210d0ff3fbb52e4ec4423e90f71f6a27e3b77f725bf56815300"
			}
		}
	},
	{
		"slug": "dance",
		"folder": "US34-Dance-Mooves",
		"save": "dance-mooves",
		"mainFile": "src/main/java/Main.java",
		"placement": {
			"moduleId": "usaco-silver-unit-2-dfs-bfs-flood-fill-trees-and-functional-graphs",
			"moduleTitle": "Unit 2: DFS, BFS, Flood Fill, Trees, and Functional Graphs",
			"itemId": "usaco-silver-unit-2-dfs-bfs-flood-fill-trees-and-functional-graphs-supplemental-problem-dance-mooves"
		},
		"retryPlacement": {
			"moduleId": "usaco-silver-unit-4-prefix-and-difference-sums-ranges-and-sliding-windows",
			"moduleTitle": "Unit 4: Prefix and Difference Sums, Ranges, and Sliding Windows",
			"itemId": "usaco-silver-unit-4-prefix-and-difference-sums-ranges-and-sliding-windows-supplemental-dance-mooves",
			"previousTitle": "Dance Mooves"
		},
		"revision": "477295bc00487f88e1cccb70d6e51861367eb945",
		"input": "sample.in",
		"output": "stdout",
		"expected": "3\n3\n3\n1\n",
		"hashes": {
			"starter": {
				"src/main/java/Main.java": "0a4181be94402d1d981665a5ff5402b882dfef16a40ebb8f06e06add9d156748",
				"README.md": "18e102328e4089e2ec6d99df63b2518e672cf9eab6957f7db0317733ea55e39f",
				"sample.in": "aa7d1460e256879b48ea55c264257624ddedccbaef42ae30236bb215ad42af08",
				"sample.expected": "b8d1c637070f902fd6e2fd6dbc62122c94a488efd7f9b2a0ca80bc8a1fca6c61"
			},
			"solution": {
				"src/main/java/Main.java": "7a2ee664407dc1007acb47b10190e66880e54621a03e712070c22bec917f727b",
				"README.md": "abbcaa1298a94e4cc5232f4569a56c13b0b8cf9dea8af42797dafc433ce8c8f4",
				"sample.in": "aa7d1460e256879b48ea55c264257624ddedccbaef42ae30236bb215ad42af08",
				"sample.expected": "b8d1c637070f902fd6e2fd6dbc62122c94a488efd7f9b2a0ca80bc8a1fca6c61",
				"pom.xml": "151ec1245109a1377f957695f2177a18c6c7f1e68ea1aa57c0486c31c9272600"
			}
		}
	},
	{
		"slug": "rut",
		"folder": "US35-Stuck-in-a-Rut-Silver",
		"save": "stuck-in-a-rut-silver",
		"mainFile": "src/main/java/Main.java",
		"placement": {
			"moduleId": "usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness",
			"moduleTitle": "Unit 6: Protected Silver Sets, Postmortems, and Gold Readiness",
			"itemId": "usaco-silver-unit-6-protected-silver-sets-postmortems-and-gold-readiness-supplemental-stuck-in-a-rut-silver",
			"learningPath": "challenge"
		},
		"revision": "477295bc00487f88e1cccb70d6e51861367eb945",
		"input": "sample.in",
		"output": "stdout",
		"expected": "2\n1\n0\n",
		"hashes": {
			"starter": {
				"src/main/java/Main.java": "5d25ab81f3faaa5ce9a8686952c7ebafcc0a0a858371955dbfc121ed3a4e9ecd",
				"README.md": "540585deda2871901cfc461e0f13f37aba0fabd8029de44f4de2adcbe1b3a904",
				"sample.in": "19f133e27104222aad5fbf536a4517fbea1bd2506cbcfc1adf566898490b20a5",
				"sample.expected": "8a414018b18c37616efc7f7fb9f7104875d82331397f2389eec13cf4913e0210"
			},
			"solution": {
				"src/main/java/Main.java": "c4fa9d4145521a6d49224574f82d1df999dbbcee979ad7e5f68f06c54725fa5f",
				"README.md": "f593e1e674a2b470d4c4255bcddcc6d9914f82095d0973ea3f1febac79f07b18",
				"sample.in": "19f133e27104222aad5fbf536a4517fbea1bd2506cbcfc1adf566898490b20a5",
				"sample.expected": "8a414018b18c37616efc7f7fb9f7104875d82331397f2389eec13cf4913e0210",
				"pom.xml": "151ec1245109a1377f957695f2177a18c6c7f1e68ea1aa57c0486c31c9272600"
			}
		}
	},
	{
		"slug": "closest",
		"folder": "US39-Closest-Cow-Wins",
		"save": "closest-cow-wins",
		"mainFile": "src/main/java/Main.java",
		"placement": {
			"moduleId": "usaco-silver-optional-historical-and-applied-silver-studios",
			"moduleTitle": "Optional Historical and Applied Silver Studios",
			"itemId": "usaco-silver-optional-historical-and-applied-silver-studios-supplemental-closest-cow-wins"
		},
		"revision": "477295bc00487f88e1cccb70d6e51861367eb945",
		"input": "sample.in",
		"output": "stdout",
		"expected": "13\n",
		"hashes": {
			"starter": {
				"src/main/java/Main.java": "0d9bcdc6b8302949ef8f39a14d762f2005272ae86b3b4ab2825d4069dd4c78ac",
				"README.md": "bee399e11e31579caf47c80cde3e070702840817d72e6b7a0d56f2ea3fee212c",
				"sample.in": "42954960ece129640df8fd21d59be9958175776e0c38711dadcece2601b56fd0",
				"sample.expected": "1a252402972f6057fa53cc172b52b9ffca698e18311facd0f3b06ecaaef79e17"
			},
			"solution": {
				"src/main/java/Main.java": "66f61526e226d78970a02006dc903e6f98e6fed941f49b6cefc2fdb5dbf4143b",
				"README.md": "1608020de6e5663373d4c941a4a0eb4ba89e62954d22e4fcb44b8fbc1b636977",
				"sample.in": "42954960ece129640df8fd21d59be9958175776e0c38711dadcece2601b56fd0",
				"sample.expected": "1a252402972f6057fa53cc172b52b9ffca698e18311facd0f3b06ecaaef79e17",
				"pom.xml": "151ec1245109a1377f957695f2177a18c6c7f1e68ea1aa57c0486c31c9272600"
			}
		}
	},
	{
		"slug": "custom-keys",
		"folder": "US5-Custom-Classes-with-Hash-Sets-and-Hash-Maps",
		"save": "custom-classes-with-hashsets-and-hashmaps",
		"placement": {
			"moduleId": "usaco-silver-optional-historical-and-applied-silver-studios",
			"moduleTitle": "Optional Historical and Applied Silver Studios",
			"itemId": "usaco-silver-optional-historical-and-applied-silver-studios-supplemental-custom-classes-with-hashsets-and-hashmaps"
		},
		"revision": "477295bc00487f88e1cccb70d6e51861367eb945",
		"input": "sample.in",
		"output": "stdout",
		"expected": "NEW\nUPDATED\n1\nVale\nUNKNOWN\nNEW\n2\n",
		"hashes": {
			"starter": {
				"Main.java": "cc3caab81b226ab123e95f3585e060c60e8a26ea66911508e0a74abc736aa909",
				"README.md": "388b401971bc74012784eb7c7b3d006f3f8d1712cdbaf98102a28758048f7770",
				"sample.in": "349784dca27edd058a4ff9783e0e93ee5a8ca2bad23460e37ff911f2f679d780",
				"sample.expected": "98ec37f30de8f8808c093fc820c974708b64fe105f16b63627046f9041d18379"
			},
			"solution": {
				"Main.java": "06180852305a2595a8294cdb50752a736a24a5c101de56ee8db6d865068b063d",
				"README.md": "de19c4a42428b0357de7d7742bf41b2473603b76b522cff026b0493ff63592f6",
				"sample.in": "349784dca27edd058a4ff9783e0e93ee5a8ca2bad23460e37ff911f2f679d780",
				"sample.expected": "98ec37f30de8f8808c093fc820c974708b64fe105f16b63627046f9041d18379"
			}
		}
	},
	{
		"slug": "berries",
		"folder": "US-Berry-Picking",
		"save": "us-berry-picking",
		"revision": "45c3bcc1150b145811365ca124065bca9f6be5cf",
		"expected": "4\n",
		"hashes": {
			"starter": {
				"Main.java": "c4e36481741c6616b63d4a7e4fc3e5a576c95eb184669cebcaf94ab053c70a79",
				"README.md": "9c0d50021ebbc80b17d0b78ca50e3ae37f95577e231af4b6394955df5f344232",
				"berries.in": "1659a549094dd4cf7fcec4fc884580eafbfa2f24719d75c07ca12104675d1f97",
				"sample.expected": "7de1555df0c2700329e815b93b32c571c3ea54dc967b89e81ab73b9972b72d1d"
			},
			"solution": {
				"Main.java": "e6854cfee697e8484ca31e7a113558c7ef21d830ccc0c26a914de47487243e60",
				"README.md": "4d366e2789a9c21268bb693c0a62a671afe156a093df28c65b6bc41b8ea73722",
				"berries.in": "1659a549094dd4cf7fcec4fc884580eafbfa2f24719d75c07ca12104675d1f97",
				"sample.expected": "7de1555df0c2700329e815b93b32c571c3ea54dc967b89e81ab73b9972b72d1d"
			}
		}
	},
	{
		"slug": "castle",
		"folder": "US13-The-Castle",
		"save": "the-castle",
		"revision": "45c3bcc1150b145811365ca124065bca9f6be5cf",
		"expected": "4\n1\n2\n2 1 N\n",
		"hashes": {
			"starter": {
				"Main.java": "e4b90ca5f33c644bd020db1a2f6ca8fc4611beb4cb0738a81796b3be6a38a60f",
				"README.md": "48fed379abf414babd82d22d8694d7c029435c612172e6b7b8795aad564a92f5",
				"castle.in": "9d113ae5fb87f7d8806fcd6f81f39eee258b12d59c3b27e730b8ff9d481dd5cf",
				"sample.expected": "eb29ee9def60bb6186d0d4361c335faace63efb234f34a806462f1ad1be8f8ac"
			},
			"solution": {
				"Main.java": "d251daa37cbeba739bbfcd26e4ba56471202a05867eb36b167f18aa49e87af00",
				"README.md": "f1b3c0c60a1d374ca7c5cba2eeef193212a4de2821b7b9e45a9c3500dbda9052",
				"castle.in": "9d113ae5fb87f7d8806fcd6f81f39eee258b12d59c3b27e730b8ff9d481dd5cf",
				"sample.expected": "eb29ee9def60bb6186d0d4361c335faace63efb234f34a806462f1ad1be8f8ac"
			}
		}
	},
	{
		"slug": "subsets",
		"folder": "US37-Subset-Equality",
		"save": "subset-equality",
		"revision": "45c3bcc1150b145811365ca124065bca9f6be5cf",
		"input": "sample.in",
		"output": "stdout",
		"mainFile": "src/main/java/Main.java",
		"placement": {
			"moduleId": "usaco-silver-optional-historical-and-applied-silver-studios",
			"itemId": "usaco-silver-optional-historical-and-applied-silver-studios-supplemental-subset-equality"
		},
		"expected": "YNNY\n",
		"hashes": {
			"starter": {
				"src/main/java/Main.java": "2fcc0f639847be68a06b0c3d4de44c3469e56c6f0ea323c4f195a1dd4a46c164",
				"README.md": "5b81911490a4c4d0600485ca3ac7a74e12d0b612aa0abf2f8b8a6434989e0715",
				"sample.in": "d79587c8d634a596266bd379d96bcc0236bf2348aa32815c585129f7162f3cdc",
				"sample.expected": "b952214ffa60479835cb856abea878ce38a8c57b2be1d0f8a62558892280e9c5"
			},
			"solution": {
				"src/main/java/Main.java": "e870cc2560095adc36a05a34d0eef15b54dc0125a1dcff5664cf263b3d6cc188",
				"README.md": "594a0c7f94d899c0e9adf7e1cc9945e94131c85c24f162b81671e4c261e1d7df",
				"sample.in": "d79587c8d634a596266bd379d96bcc0236bf2348aa32815c585129f7162f3cdc",
				"sample.expected": "b952214ffa60479835cb856abea878ce38a8c57b2be1d0f8a62558892280e9c5",
				"pom.xml": "151ec1245109a1377f957695f2177a18c6c7f1e68ea1aa57c0486c31c9272600"
			}
		}
	},
	{
		"slug": "ariprog",
		"folder": "US8-Arithmetic-Progressions",
		"save": "arithmetic-progressions",
		"revision": "5bec834cfce7c7be1cfd4ec9e2bde5e521debcc7",
		"placement": {
			"moduleId": "usaco-silver-optional-historical-and-applied-silver-studios",
			"itemId": "usaco-silver-optional-historical-and-applied-silver-studios-supplemental-arithmetic-progressions"
		},
		"expected": "0 1\n0 2\n2 3\n0 4\n",
		"hashes": {
			"starter": {
				"Main.java": "6d769edd125bed31f5c3deec8ac63a8e951758899e766a7b784e0c6876a95559",
				"README.md": "1f7bd00ee837cf453e71c1de13c7142d34582f750bbe896117d12924803807f1",
				"ariprog.in": "751f43ef30ddf4d6c674a46de13ceb7c92008fe3a8b8f71cf49b291112dc120b",
				"sample.expected": "95faee09069512bc51747bbc833d807e60f332d42b94dfaf520416cfab4cb0fd"
			},
			"solution": {
				"Main.java": "8798355fb290ff82945b27ef1eb4b31f4fa2102458e9d6196cd4fc23a3e29e8d",
				"README.md": "c106cb8a949ec2097217bea08f7a1633bdca424b43fc22073f7d374c66a989c5",
				"ariprog.in": "751f43ef30ddf4d6c674a46de13ceb7c92008fe3a8b8f71cf49b291112dc120b",
				"sample.expected": "95faee09069512bc51747bbc833d807e60f332d42b94dfaf520416cfab4cb0fd"
			}
		}
	},
	{
		"slug": "hps",
		"folder": "US22-Hoof-Paper-Scissors",
		"save": "hoof-paper-scissors",
		"revision": "e8fb88d40a53811bb19841ed4ec0941785430887",
		"expected": "4\n",
		"hashes": {
			"starter": {
				"Main.java": "8ec736946943efd4f84d588a9c78d8545b312327e3e3df6ed4c53952b18dfd75",
				"README.md": "e52e03f92c41fae4b8e987c8a6be011c863c60fbb710722836b8f604ff1cbde2",
				"hps.in": "c8a220d464f0f80069ce3745565edbe6e498d4d55b8a455d50704dd615e23b1b",
				"sample.expected": "7de1555df0c2700329e815b93b32c571c3ea54dc967b89e81ab73b9972b72d1d"
			},
			"solution": {
				"Main.java": "832c46152811549b91e95a876cd15021e79cdbca55cc058dd1cc3d4102db8692",
				"README.md": "73c3e7af208f097cecdea0570f217d22d954f2d81e25c6013c9b7e3c020e7d45",
				"hps.in": "c8a220d464f0f80069ce3745565edbe6e498d4d55b8a455d50704dd615e23b1b",
				"sample.expected": "7de1555df0c2700329e815b93b32c571c3ea54dc967b89e81ab73b9972b72d1d"
			}
		}
	},
	{
		"slug": "sprime",
		"folder": "US11-Superprime-Rib",
		"save": "superprime-rib",
		"expected": "23\n29\n31\n37\n53\n59\n71\n73\n79\n",
		"hashes": {
			"starter": {
				"Main.java": "c0c4ac9204fc7d18cdf01cb7234c9bbc7e2fa1168a31a00c604eeedee9f79a2d",
				"README.md": "1a481b8c77989c51c18ddf8734243c7aee2e035fa40ea53ad64b3c9f2ba2767d",
				"sprime.in": "53c234e5e8472b6ac51c1ae1cab3fe06fad053beb8ebfd8977b010655bfdd3c3",
				"sample.expected": "0db4480019524ede3665f5b8ee93a77b2f7320e2e3871080bd436c6ab4e0da9f"
			},
			"solution": {
				"Main.java": "6bfa113ab81557688ff4dd925cb27575a9b307a763ae928b4d42b21264fd0987",
				"README.md": "f39b20add1694aca1e8b67a13e716976ac496bbbf563bc35f3519feb421f0ee7",
				"sprime.in": "53c234e5e8472b6ac51c1ae1cab3fe06fad053beb8ebfd8977b010655bfdd3c3",
				"sample.expected": "0db4480019524ede3665f5b8ee93a77b2f7320e2e3871080bd436c6ab4e0da9f"
			}
		}
	},
	{
		"slug": "sort3",
		"folder": "US15-Sorting-a-Three-Valued-Sequence",
		"save": "sorting-a-three-valued-sequence",
		"expected": "2\n",
		"hashes": {
			"starter": {
				"Main.java": "9b0a750db45ede0116e57bad0ac3d12afc2f5d1732d5cb5b107b06c6cb7303da",
				"README.md": "e76861d3d588843958352d7b40a8a2d7db6a6eb38c8484e95ccb549cf8839011",
				"sort3.in": "deafcd6cde75595bfdfb254f940b30d412468072fc1aa702125319446647b80d",
				"sample.expected": "53c234e5e8472b6ac51c1ae1cab3fe06fad053beb8ebfd8977b010655bfdd3c3"
			},
			"solution": {
				"Main.java": "40449c19bd9210c35f34e4c8dea325e9c4a287e44925a5ad827fb653800074ba",
				"README.md": "f276ca178a660622ad7b9e6fce307a08bb4237ae1213acf7514b720b6b7d7bee",
				"sort3.in": "deafcd6cde75595bfdfb254f940b30d412468072fc1aa702125319446647b80d",
				"sample.expected": "53c234e5e8472b6ac51c1ae1cab3fe06fad053beb8ebfd8977b010655bfdd3c3"
			}
		}
	},
	{
		"slug": "holstein",
		"folder": "US16-Healthy-Holsteins",
		"save": "healthy-holsteins",
		"expected": "2 1 2\n",
		"hashes": {
			"starter": {
				"Main.java": "a93abed175523f391721ac9ed5121547a40399fef7c42fe30fc15caa92b023d6",
				"README.md": "2ab02c246af06460e63360aaf1f41e3c68d2e8365cb29c2af0151895940bd87c",
				"holstein.in": "d9aa45f9df3b219ba347a80a91b249cb522768eba951c96080e1f9654368beba",
				"sample.expected": "5eb6d903bb68d63aeabbc0dadca8c807b25fee3343298d8f22d634c375701391"
			},
			"solution": {
				"Main.java": "6f247d42866f1875f51300d9ce1b4d7d683ca47575c5d635771af1e20070d19a",
				"README.md": "ce0d4eb70f1d3612bbcb3d0c67c1bffc3f82d2d83ecefbc9c500e8739b9d8bc6",
				"holstein.in": "d9aa45f9df3b219ba347a80a91b249cb522768eba951c96080e1f9654368beba",
				"sample.expected": "5eb6d903bb68d63aeabbc0dadca8c807b25fee3343298d8f22d634c375701391"
			}
		}
	}
];

const contestPacks = [
	{
		"slug": "helpcross",
		"folder": "US24-Why-Did-the-Cow-Cross-the-Road",
		"save": "why-did-the-cow-cross-the-road",
		"expected": "3\n",
		"hashes": {
			"starter": {
				"Main.java": "0ab2cecfd34dfad580450d1bf3978f0163e09958f770c5ba049740e515a0a577",
				"README.md": "155ddf448de368e5cd8487f70fc33e1579fd1c041e68b014870fb5dd27fca0d8",
				"helpcross.in": "716cfc6ac140e55637c4c243cd5d6f28523778538ac8b07ad033af7365af81f0",
				"sample.expected": "1121cfccd5913f0a63fec40a6ffd44ea64f9dc135c66634ba001d10bcf4302a2"
			},
			"solution": {
				"Main.java": "e173c96830fc56f51f07cb32581df00f0827128340b7515d0dc17e729b64f89b",
				"README.md": "f4b6a166422f38251f36eb3bb5f6fa65f6dbcb7ae5eed8076feda29ce849733b",
				"helpcross.in": "716cfc6ac140e55637c4c243cd5d6f28523778538ac8b07ad033af7365af81f0",
				"sample.expected": "1121cfccd5913f0a63fec40a6ffd44ea64f9dc135c66634ba001d10bcf4302a2"
			}
		}
	},
	{
		"slug": "countcross",
		"folder": "US26-Why-Did-the-Cow-Cross-the-Road-III",
		"save": "why-did-the-cow-cross-the-road-iii",
		"placement": {
			"moduleId": "usaco-silver-unit-2-dfs-bfs-flood-fill-trees-and-functional-graphs",
			"itemId": "usaco-silver-uss0-setup-and-silver-transition-supplemental-why-did-the-cow-cross-the-road-iii",
			"legacyAnchor": "usaco-silver-uss0-setup-and-silver-transition-usaco-silver-uss0-setup-and-silver-transition-supplemental-why-did-the-cow-cross-the-road-iii"
		},
		"expected": "2\n",
		"hashes": {
			"starter": {
				"Main.java": "64b8a0cdef829178e94f26d710cb56a0c917a0de923018e38befddc05d72cfc5",
				"README.md": "5395b74d3854d545bc9ba725d8f1e1cc599ba4a764d06fec854b381b3068ee15",
				"countcross.in": "84f7bbebda18082293893d8e686f355c112ad91c2fb33a3c5e4ba28bc07c6307",
				"sample.expected": "53c234e5e8472b6ac51c1ae1cab3fe06fad053beb8ebfd8977b010655bfdd3c3"
			},
			"solution": {
				"Main.java": "753042e39df7c7696d41f817a432917af17f129a8af4b4e2707ea7c8b5026f9f",
				"README.md": "b8a1b9dfbb358ae3658a44ed36238853f43ab865cc2821cc7b5314f5acaaccc3",
				"countcross.in": "84f7bbebda18082293893d8e686f355c112ad91c2fb33a3c5e4ba28bc07c6307",
				"sample.expected": "53c234e5e8472b6ac51c1ae1cab3fe06fad053beb8ebfd8977b010655bfdd3c3"
			}
		}
	},
	{
		"slug": "pairup",
		"folder": "US27-Paired-Up",
		"save": "paired-up",
		"placement": {
			"moduleId": "usaco-silver-unit-3-sorting-two-pointers-compression-and-binary-search",
			"itemId": "usaco-silver-uss0-setup-and-silver-transition-supplemental-paired-up",
			"legacyAnchor": "usaco-silver-uss0-setup-and-silver-transition-usaco-silver-uss0-setup-and-silver-transition-supplemental-paired-up"
		},
		"expected": "11\n",
		"hashes": {
			"starter": {
				"Main.java": "b1eb8f604ff60c6f22486afe7b9cd34c12a3126218956f5cc25bf1a3494ad436",
				"README.md": "90e9c564cec847f08054f7f0342e1b6699deb61a7b62bf892cd1df1d1a797f6c",
				"pairup.in": "84ccf34113e35e3ba8417b180259353e56479e9c09fb3c5d7e13eff3dbf242b8",
				"sample.expected": "25d4f2a86deb5e2574bb3210b67bb24fcc4afb19f93a7b65a057daa874a9d18e"
			},
			"solution": {
				"Main.java": "3723043ecda44eae984e8458972ccde1af0d598f8dfdbef93f9461cfdc20d3d2",
				"README.md": "05d9566cc97baea8d7668beeeafefb763897dd59f4daac3dda06492bfec76cae",
				"pairup.in": "84ccf34113e35e3ba8417b180259353e56479e9c09fb3c5d7e13eff3dbf242b8",
				"sample.expected": "25d4f2a86deb5e2574bb3210b67bb24fcc4afb19f93a7b65a057daa874a9d18e"
			}
		}
	},
	{
		"slug": "cownomics",
		"folder": "US28-Bovine-Genomics",
		"save": "bovine-genomics",
		"placement": {
			"moduleId": "usaco-silver-unit-1-maps-sets-and-problem-modeling",
			"itemId": "usaco-silver-unit-1-maps-sets-and-problem-modeling-supplemental-bovine-genomics"
		},
		"expected": "3\n",
		"hashes": {
			"starter": {
				"Main.java": "912b2f837fb5ae954d494c79fe6e37d28d35bdd06e260b174a186cce7d6f582e",
				"README.md": "46548f47118d7be87396bed2f4057adb216273228cfdf7c0c3ef63441d212bc1",
				"cownomics.in": "12654d6d9a0932287d313113739b29c3c9b65d16371a8fb9417c9c3dce5d0159",
				"sample.expected": "1121cfccd5913f0a63fec40a6ffd44ea64f9dc135c66634ba001d10bcf4302a2"
			},
			"solution": {
				"Main.java": "bc4bf13a2db3702769a141709f9353575c7d874ac0bf28e9c16b7d68800a39dc",
				"README.md": "6333a21c459e1055e6300a9bf18e87bbfd3a6190a045841c31a600017390f2ec",
				"cownomics.in": "12654d6d9a0932287d313113739b29c3c9b65d16371a8fb9417c9c3dce5d0159",
				"sample.expected": "1121cfccd5913f0a63fec40a6ffd44ea64f9dc135c66634ba001d10bcf4302a2"
			}
		}
	}
];

export const silverTrainingFixtures = [...trainingPacks, ...contestPacks].flatMap(pack =>
	(pack.placement && !pack.retryPlacement ? ["core-project"] : ["core-project", "extension-challenge"]).flatMap((type, index) =>
		["starter", "solution"].map(role => ({
			repository,
			revision: pack.revision ?? (contestPacks.includes(pack) ? "bc1146a91d69bf024b833c79c74e1b0be1cede77" : "9a92565bf93b16c1294a001767bd7a89cd3f63ea"),
			catalogRevision: pack.revision ?? (contestPacks.includes(pack) ? "bc1146a91d69bf024b833c79c74e1b0be1cede77" : "9a92565bf93b16c1294a001767bd7a89cd3f63ea"),
			courseId: "usaco-silver",
			folder: `${pack.folder}/${role}`,
			anchor: (index === 0 ? pack.placement : pack.retryPlacement)?.moduleId ?? anchor,
			legacyAnchor: pack.placement?.legacyAnchor,
			itemId: (index === 0 ? pack.placement : pack.retryPlacement)?.itemId ?? `${anchor}-supplemental-${type}-${pack.save}`,
			mode: "java",
			input: pack.input ?? `${pack.slug}.in`,
			output: pack.output ?? `${pack.slug}.out`,
			expected: pack.expected,
			hashes: pack.hashes[role],
			reference: role === "solution",
			silverJavaPack: pack.slug,
			coreVariant: index === 0 ? "practice" : "retry",
			identityLabel: index === 0 ? "first" : "retry",
			mainFile: pack.mainFile ?? "Main.java",
			directoryRequests: pack.mainFile?.split("/").length ?? 1,
			projectKeySuffix: "native-java",
			lessonView: 2,
			previousMode: "java",
			previousSourceUrl: `https://github.com/${repository}/tree/main/${pack.folder}/${role}`
		}))
	)
);
