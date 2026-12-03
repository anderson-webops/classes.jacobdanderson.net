import type { RawCourse } from "./types";
import { buildImplementationLabGuidance } from "./implementationLabGuidance";
import { applyLinuxProjectReading } from "./linuxProjectReading";
import { buildProjectGuidance } from "./projectGuidance";

const deploymentStudioContext = {
	focus: "current-release pointers, actual readiness identity, payload digests, concurrent publishers and reversible activation inside one selected optional studio",
	artifact:
		"release transition record with actual HTTP responses, symlink targets and a verified rollback",
	invariant:
		"the current pointer advances only when the selected candidate satisfies the recorded readiness and integrity conditions; a rejected candidate restores the previous target",
	exampleCase:
		"activate release B from A, retain the served page and readiness bytes, then submit a candidate whose health response is 200 but identifies a different release",
	boundaryCase:
		"reject missing health content, retain the prior pointer after failure, reverse the initial release and repeat; investigate manifest tampering and file-lock contention in the separate transfer and extension projects",
	reviewEvidence:
		"actual account and tools, candidate/current symlink targets, status and body bytes, before/after payload hashes, rollback and recovery, independent lock probes where applicable, owned PID/listener cleanup and the limits of a locally supplied manifest"
};

const observabilityStudioContext = {
	focus: "actual timer-triggered work, fresh output identity, invocation-scoped journal evidence and progress budgets inside one selected optional integration studio",
	artifact:
		"an observability record with actual manager state, kernel PID/UID, timer trigger, journal invocation, output bytes and timed policy decisions",
	invariant:
		"a scheduling request or successful exit is insufficient without the selected work evidence; journal selection uses the requested invocation and overdue decisions use a declared monotonic budget",
	exampleCase:
		"compare two actual successful scheduled jobs when one writes the expected fresh artifact and the other leaves earlier output; record the named artifact_is_current repair",
	boundaryCase:
		"change the output value and run order; use separate optional projects to reject historical/unrelated journal completions and distinguish a stalled worker from an explicit exit-7 failure",
	reviewEvidence:
		"ordinary account and tools, predictions, timer trigger, actual invocation/PID/UID and journal, artifact digests or selected rows, monotonic sample times and budget, interruption/recovery, unchanged source, removed owned units/workers and independent worksheet reasoning"
};

const backupStudioContext = {
	focus: "one coherent multi-file capture under a cooperating writer, independently recorded restore attributes and guarded retirement with preserved recovery anchors inside optional backup integration practice",
	artifact:
		"a backup investigation record with actual kernel locks, archive and restored bytes, modes and modification times, retention plans, deletion effects and two verified anchor restores",
	invariant:
		"valid payload digests do not alone establish a coherent application generation or preserved operating attributes; retention removes only verified eligible private archives and protects the declared recovery anchors",
	exampleCase:
		"observe a real writer after its first JSON-file update, hold a shared lock through capture and compare a complete coherent restore with the unfinished policy's internally valid mixed-generation archive",
	boundaryCase:
		"reverse writer order and change generation, interrupt with a real held lock and recover; use the separate transfer and extension projects to restore metadata and reject unsafe retention plans or an empty-eligibility cutoff",
	reviewEvidence:
		"account and tools, prediction and named policy, actual process/lock timing, manifest and payload digests, separate restore and application result, actual stat/execute observations or guarded deletions, reversed/changed cases, interruption/recovery, exact cleanup and independent worksheet reasoning"
};

const operationsCapstoneContext = {
	focus: "one loopback service, a dedicated dynamic identity, read-only code, actual systemd state and journals, timer-triggered backups, separate restores and controlled incident recovery",
	artifact:
		"a versioned operations runbook with service and timer invocation identities, actual HTTP observations, verified backup manifests, two distinct restore drills and exact cleanup",
	invariant:
		"only the owned units and service tree change; successful activation requires actual health identity, backups publish only after validation and restoration never overwrites an existing destination",
	exampleCase:
		"correct the four named starter defects, render the units, verify a direct and proxied health response and inspect the first completed timer-triggered archive",
	boundaryCase:
		"restart with a missing working directory, retain the manager failure and proxy 502, restore the correct directory and observe a new invocation; reject tampered archives and preserve the last trusted backup",
	reviewEvidence:
		"environment and snapshot, exact unit and account, manager PID/UID/invocation, denied code writes, direct/proxied status and bytes, timer trigger and backup journal, digests and restored bytes, failure and corrected retest, changed fictional data, retained backups, removed units and closed listeners"
};

const linuxSystemsSourceCourse: RawCourse = {
	name: "Linux Systems",
	modules: [
		{
			title: "LS0 Setup and Tooling",
			curriculum: [
				{
					title: "Why the Linux Environment Is the Real Classroom",
					content:
						"Position the course as an operating-systems and administration class, not just a list of shell commands. Treat the Linux environment as the place where files live, services run, logs accumulate, and debugging happens, with VS Code or another editor acting only as a careful companion to terminal work."
				},
				{
					title: "Recommended Tooling on macOS",
					content:
						"On macOS, install VS Code, enable the `code` command, and prepare to work against a Linux VM, a hosted Linux box, or a remote machine over SSH. The goal is not to make macOS pretend to be Linux, but to make it easy to reach a real Linux environment and edit configuration files safely."
				},
				{
					title: "Recommended Tooling on Windows with WSL2",
					content:
						"On Windows, install WSL2 with Ubuntu, connect through the `Remote - WSL` extension, and confirm that new terminals are actually opening inside Linux rather than PowerShell. This early verification matters because the rest of the course assumes that package management, paths, permissions, and process tools are being exercised in Linux itself."
				},
				{
					title: "Course Outcomes and Daily Operating Habits",
					content:
						"By the end of the course, the expected outcome is confident filesystem navigation, config inspection and editing, service and log management, routine automation, and deployment of a small web service. Each lesson begins with a command-of-the-day drill and ends with a short note about what changed on the system, what was verified, and how to undo the change safely."
				},
				{
					title: "Project: Provision a Personal Linux Lab VM",
					content:
						"Use the personal lab starter to verify the active user, shell, kernel, package manager, and core commands needed for the course. Build a known-good Linux workspace before later units depend on paths, service management, or package installation working correctly.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS1-Personal-Lab-VM/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS1-Personal-Lab-VM/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Setup and Tooling",
					content:
						"Keep a running notebook for setup and tooling that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on environment identity, path problems, remote access, and shell confusion to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS1-Personal-Lab-VM/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS1-Personal-Lab-VM/solution"
				},
				{
					title: "Setup and Tooling Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "LS0 Setup and Tooling",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-01-ls0-setup-and-tooling-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-01-ls0-setup-and-tooling-supplemental-2/solution"
				},
				{
					title: "Setup and Tooling Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "LS0 Setup and Tooling",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-02-ls0-setup-and-tooling-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-02-ls0-setup-and-tooling-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 1: Shell Foundations",
			curriculum: [
				{
					title: "Terminal Basics, History, Pipes, Redirection, and Exit Codes",
					preserveInstructions: true,
					content:
						'A command can produce ordinary output on stdout, diagnostics on stderr and a separate exit status. Run `bash -o pipefail -c \'printf "%s\\n" boot ready | grep ERROR | wc -l\'` in the lab, then immediately run `echo "$?"`. The count is zero and the status is 1 because `grep` found no match. Without Bash\'s `pipefail`, the successful `wc` hides that status. In a Bash session, the `history` command can help recover the exact prior command.\n\nA search with no matches and a search with an unreadable input require different handling. Redirect ordinary output with `> summary.txt` and diagnostics with `2> diagnostics.txt` inside a new workspace. Check both channels and the status.'
				},
				{
					title: "Core Navigation and File Management Commands",
					preserveInstructions: true,
					content:
						"Start with `pwd` and `ls -la` to identify the working directory and its entries. Inside the lab workspace, make a `scratch` directory, copy `reports/app 1.log` to `scratch/app copy.log` using quoted paths, and compare both files with `cmp`. Use `head -n 3` or `tail -n 3` to inspect the copy without changing either file.\n\nPredict whether a relative path still resolves after `cd scratch`; use `pwd` to explain the result. Before moving or removing a lab-created file, identify its full path and verify its parent directory."
				},
				{
					title: "Filtering and Searching in the Shell",
					preserveInstructions: true,
					content:
						"Use an exact file filter and keep filename boundaries intact. In the supplied fixture, `find reports -type f -name '*.log' -exec grep -H -E 'ERROR|WARNING' {} +` searches the logs, including `app 1.log`, without reading `notes.txt`. The quotes prevent the shell expanding the pattern before `find` sees it. If installed, `rg -g '*.log' 'ERROR|WARNING' reports` also filters to the supplied log fixtures.\n\n`sort | uniq -c` groups equal adjacent lines after sorting, while `wc -l` counts lines. If a pipeline passes filenames into `xargs`, use a null-delimited producer and `xargs -0` where supported, or keep the `find -exec` form. Verify a path containing spaces."
				},
				{
					title: "Build Small Pipelines Before Writing Scripts",
					preserveInstructions: true,
					content:
						"Write a predicted result for each stage before joining the commands. Start with the log-file filter, show the matches, then count the severity column or count individual severity matches. In the supplied sample, expect two ERROR lines and one WARNING line. Keep diagnostics separate so the summary contains only the requested counts.\n\nTry a known absent severity and an unreadable or missing fixture path as separate cases. **Completion evidence:** Record the status and diagnostics for both cases. A search with no matches can report zero; an unreadable input fails the job and keeps the earlier summary intact."
				},
				{
					title: "Unit 1: Shell Foundations: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 1: Shell Foundations",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-05-unit-1-shell-foundations/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-05-unit-1-shell-foundations/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Shell Foundations",
					content:
						"Keep a running notebook for shell foundations that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on working-directory mistakes, quoting issues, and broken pipelines to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-05-unit-1-shell-foundations/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-05-unit-1-shell-foundations/solution"
				},
				{
					title: "Shell Pipeline Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 1: Shell Foundations",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-03-unit-1-shell-foundations-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-03-unit-1-shell-foundations-supplemental-2/solution"
				},
				{
					title: "Shell Pipeline Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 1: Shell Foundations",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-04-unit-1-shell-foundations-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-04-unit-1-shell-foundations-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 2: Filesystem Hierarchy and Directory Purpose",
			curriculum: [
				{
					title: "Read the Linux Filesystem as a Map of Intent",
					preserveInstructions: true,
					content:
						"Read a small service layout by purpose. Its configuration can live under `/etc`, executable distribution files under `/usr`, durable application state under `/var/lib`, temporary runtime sockets under `/run`, and served content under `/srv`. User home directories normally live under `/home`, `/root` is the root account's home, and `/dev` exposes device interfaces.\n\nIn the supplied case, put the Nginx server block under `/etc/nginx` and the page it serves under `/srv/signal-garden`. Name the file owner, who reads it, and which changes require a configuration reload or a backup."
				},
				{
					title: "Pseudo-Filesystems: /proc and /sys",
					preserveInstructions: true,
					content:
						"Linux makes live kernel information available through pseudo-filesystems. In a Bash session on the lab host, `cat \"/proc/$$/status\"` shows the shell process's identity and current state. `ls /sys/class/net` lists the kernel's network interfaces. Use these examples as read-only observations.\n\nFind the PID and user IDs in the first output and compare them with the shell PID and `id`. Explain why a snapshot of the output can be evidence even though rereading the same path can yield different values."
				},
				{
					title: "Choosing Between /var, /srv, and /opt",
					preserveInstructions: true,
					content:
						"The Signal Garden site has three different kinds of data. Its published files fit under `/srv/signal-garden`, a database that changes fits under `/var/lib/signal-garden`, and an optional self-contained application could live under `/opt/signal-garden`. A writable database needs an explicit service owner and backup plan. Read-only releases and configuration have different owners and change schedules.\n\nFor each path, identify what changes during deployment, what must survive a restart, and what must be restored after a failure."
				},
				{
					title: "Project: Deploy a Static Site from /srv",
					content:
						"Use the static-site lab to make the directory-purpose lesson concrete by placing a document root under `/srv/linux-systems-site`, copying in content, and pairing that path with an Nginx server block. Explain why `/srv` is appropriate for served content and why `/tmp` or a random home-directory path would be a weaker production choice.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS2-Static-Site-from-srv/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS2-Static-Site-from-srv/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Filesystem Hierarchy and Directory Purpose",
					content:
						"Keep a running notebook for filesystem hierarchy and directory purpose that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on missing paths, wrong ownership, and confusing service file layout to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS2-Static-Site-from-srv/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS2-Static-Site-from-srv/solution"
				},
				{
					title: "Filesystem Layout Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 2: Filesystem Hierarchy and Directory Purpose",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-05-unit-2-filesystem-hierarchy-and-directory-purpose-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-05-unit-2-filesystem-hierarchy-and-directory-purpose-supplemental-2/solution"
				},
				{
					title: "Filesystem Layout Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 2: Filesystem Hierarchy and Directory Purpose",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-06-unit-2-filesystem-hierarchy-and-directory-purpose-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-06-unit-2-filesystem-hierarchy-and-directory-purpose-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 3: Users, Groups, and Permissions",
			curriculum: [
				{
					title: "Read, Write, Execute, and Directory Permission Semantics",
					preserveInstructions: true,
					content:
						"On a regular file, read permits reading bytes, write permits modifying them and execute permits running it when the file is executable in the environment. On a directory, read lists names, execute searches or traverses the directory, and creating or removing entries normally needs write and execute on the containing directory. All ancestors must be traversable to reach an existing file.\n\nIn the supplied case, mode `0640` permits a shared-group member to read `index.html` only if the process can search the entire directory path. Predict the result for the `www-data` and `observer` identities, then compare each path component."
				},
				{
					title: "Ownership Changes with chmod, chown, chgrp, and umask",
					preserveInstructions: true,
					content:
						"`chmod` changes permissions, `chown` changes owner and optionally group, and `chgrp` changes group. The umask clears requested permission bits when a new entry is created. Under ordinary defaults without a directory default ACL, umask `027` turns file creation mode `0666` into `0640` and directory mode `0777` into `0750`.\n\nPredict both results, then try `(umask 027; touch private.txt; mkdir private-dir)` inside a fresh lab directory. On GNU/Linux, use `stat -c '%a %n' private.txt private-dir` to check the result. Changing umask does not alter either existing entry."
				},
				{
					title: "sudo, Service Accounts, and Least Privilege",
					preserveInstructions: true,
					content:
						"Use `id` to confirm the active identity and `id www-data` to inspect the lab service account's expected groups. A service serving static data needs search permission on the directories and read access to the files. The build or deploy owner can retain write access while the service writes only to its designated state directory.\n\nTrace a page read and a state-file write separately. For each, identify which account runs the process and which permission is required. Administrative changes remain in the owned lab."
				},
				{
					title: "Permission Debugging as a Systems Skill",
					preserveInstructions: true,
					content:
						"Start with the path and the identity that actually failed. `namei -l /srv/signal-garden/releases/index.html` shows each component when the tool is available in the lab. Compare owner, group and mode with the running worker's identity and groups. The first directory that the worker cannot search explains why changing the final file alone has no effect.\n\nRecord a before/after prediction and repeat the same read as the service identity using the supplied lab procedure. Verify that the corrected identity can read the page and an unrelated identity still cannot."
				},
				{
					title: "Unit 3: Users, Groups, and Permissions: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 3: Users, Groups, and Permissions",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-06-unit-3-users-groups-and-permissions/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-06-unit-3-users-groups-and-permissions/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Users, Groups, and Permissions",
					content:
						"Keep a running notebook for users, groups, and permissions that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on permission denied errors, incorrect owners, and over-broad chmod use to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-06-unit-3-users-groups-and-permissions/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-06-unit-3-users-groups-and-permissions/solution"
				},
				{
					title: "Permissions Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 3: Users, Groups, and Permissions",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-07-unit-3-users-groups-and-permissions-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-07-unit-3-users-groups-and-permissions-supplemental-2/solution"
				},
				{
					title: "Permissions Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 3: Users, Groups, and Permissions",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-08-unit-3-users-groups-and-permissions-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-08-unit-3-users-groups-and-permissions-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 4: Editing and Configuration",
			curriculum: [
				{
					title: "Terminal Editing with nano, vim, sed, and tee",
					preserveInstructions: true,
					content:
						"Use `nano` or `vim` to edit a private candidate. Use `sed` to preview a predictable replacement and `tee` to write data while also printing it. For example, from a private lab directory, run `sed 's/^Restart=always$/Restart=on-failure/' baseline.service > candidate.service`, then inspect `diff -u baseline.service candidate.service`. An exit status of 1 from `diff` indicates differences.\n\nExplain why redirecting output to `baseline.service` in that same command would truncate the input. Compare and validate the separate candidate before changing the owned active configuration."
				},
				{
					title: "Safe Configuration Editing Patterns",
					preserveInstructions: true,
					content:
						"In the supplied configuration case, the new `WorkingDirectory` points to a directory that does not exist. First keep a baseline and inspect which unit and drop-ins the manager reads. Change one setting at a time in an owned lab, compare the diff, verify the unit, and check the directory and service identity separately. Syntax validation alone cannot prove runtime access.\n\nAfter a unit-definition edit, reload the manager definitions, perform the service action the change requires, then use the same status, journal and health checks as the baseline. If those checks fail, restore the baseline and repeat the verification."
				},
				{
					title: "Environment Files and Service-Specific Configuration",
					preserveInstructions: true,
					content:
						"An environment file supplies named settings to the service manager or program. Example: `APP_PORT=8080` belongs in the lab configuration, while executable code stays in its read-only location. systemd's `EnvironmentFile=` has its own syntax; the file is not a general-purpose shell script. Use synthetic values in course work.\n\nCompare the configuration used by the service with the variables available in an interactive terminal. Record names, paths and the result of the loopback check. For the lab's service, a configuration change is observed by a new service invocation."
				},
				{
					title: "Readable Configs Beat Clever Configs",
					preserveInstructions: true,
					content:
						"Keep `User=`, `WorkingDirectory=` and `ExecStart=` visible in a lab unit so the process identity, current directory and command can be read separately. A short comment can explain why a non-default setting is required. Consistent naming and an explicit path let a reviewer compare the unit with the actual release tree.\n\nGiven the worksheet's two-line diff, identify the effect of each change independently. Validate and test the smallest correction first so a later failure still has a clear cause."
				},
				{
					title: "Unit 4: Editing and Configuration: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 4: Editing and Configuration",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-07-unit-4-editing-and-configuration/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-07-unit-4-editing-and-configuration/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Editing and Configuration",
					content:
						"Keep a running notebook for editing and configuration that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on syntax mistakes, partial edits, missing backups, and forgotten validation steps to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-07-unit-4-editing-and-configuration/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-07-unit-4-editing-and-configuration/solution"
				},
				{
					title: "Configuration Editing Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 4: Editing and Configuration",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-09-unit-4-editing-and-configuration-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-09-unit-4-editing-and-configuration-supplemental-2/solution"
				},
				{
					title: "Configuration Editing Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 4: Editing and Configuration",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-10-unit-4-editing-and-configuration-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-10-unit-4-editing-and-configuration-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 5: Processes and Job Control",
			curriculum: [
				{
					title: "Inspecting Processes with ps, top, and htop",
					preserveInstructions: true,
					content:
						'In the disposable lab, start `sleep 30 &` and immediately save the PID with `lab_pid=$!`. Read it with `ps -o pid,ppid,user,stat,tty,args -p "$lab_pid"`. Predict its owner and parent before reading the output; a sleeping process normally has an `S` status, possibly followed by more flags. Use `top` or `htop` for changes over time.\n\nCompare the PID and TTY with the supplied worksheet. Use the exact owned PID for any later action and let the lab process complete or follow the project\'s cleanup.'
				},
				{
					title: "Signals, kill, pkill, and Process Shutdown",
					preserveInstructions: true,
					content:
						'`kill -TERM "$lab_pid"` requests termination of a confirmed owned process. A process may handle TERM to clean up. Compare the process table before and after, then have the controlling shell `wait` for the child to collect its exit status. A forceful KILL cannot be handled by the process.\n\nIn the worksheet, explain why a name-wide `pkill` can affect unrelated workers and why only the recorded toy process is in scope. Use the process ID, owner and command together as evidence.'
				},
				{
					title: "Foreground Jobs, Background Jobs, nohup, and Shell Sessions",
					preserveInstructions: true,
					content:
						"Use an interactive Bash lab session. Run `sleep 30`, press Ctrl-Z to stop it, and inspect `jobs -l`. Use `bg` for that lab job to resume it in the background, then `fg` to bring it forward. Record which entries are shell job numbers and which are process IDs.\n\n`nohup` changes how a command handles hangup and can redirect output. It does not itself put the command in the background or supervise it. Compare a temporary shell job with a managed service before choosing how to run a long-lived lab task."
				},
				{
					title: "Zombies, Orphans, and Process Ownership",
					preserveInstructions: true,
					content:
						"A zombie is an exited child whose parent has not collected its status. In the process table it is shown with `Z`. An orphan is a child whose original parent exited; Linux reparents it to an appropriate reaper, such as a subreaper or PID 1 in its namespace. It may still be running.\n\nGiven a supplied `ps` snapshot, identify whether the child has exited, who currently owns the parent relationship, and what evidence would establish missing reaping. An exited child cannot perform cleanup in response to a signal."
				},
				{
					title: "Unit 5: Processes and Job Control: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 5: Processes and Job Control",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-08-unit-5-processes-and-job-control/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-08-unit-5-processes-and-job-control/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Processes and Job Control",
					content:
						"Keep a running notebook for processes and job control that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on stuck jobs, wrong PIDs, signal misuse, and shell-session surprises to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-08-unit-5-processes-and-job-control/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-08-unit-5-processes-and-job-control/solution"
				},
				{
					title: "Process Control Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 5: Processes and Job Control",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-11-unit-5-processes-and-job-control-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-11-unit-5-processes-and-job-control-supplemental-2/solution"
				},
				{
					title: "Process Control Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 5: Processes and Job Control",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-12-unit-5-processes-and-job-control-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-12-unit-5-processes-and-job-control-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 6: Services and systemd",
			curriculum: [
				{
					title: "What a Service Is and Why systemd Matters",
					preserveInstructions: true,
					content:
						"A systemd service defines how the manager starts and tracks a program. In the toy lab, the manager launches the process as `signal` and records its PID, result and logs. Compare a managed process with a command started in a terminal by checking the unit, process identity and journal together.\n\nUse `systemctl status signal-garden.service` inside the lab or read the supplied output. Find the load state, active state and last exit result. Which observation would establish that the application itself is ready to respond?"
				},
				{
					title: "Reading Unit Files",
					preserveInstructions: true,
					content:
						"Read a service unit from identity to behavior. `[Unit]` describes it and relates it to other units. `[Service]` specifies command, account, working directory and restart policy. `[Install]` supplies rules used for enablement. For the toy unit, trace `User=signal`, `WorkingDirectory=`, and `ExecStart=` to predict the account and paths the process will use.\n\nThe supplied status shows `200/CHDIR`. Check the configured directory and the service account's ability to traverse it before debugging Python. After the directory is fixed, test the configured command and the local HTTP response independently."
				},
				{
					title: "Daily Commands: status, start, stop, restart, reload, enable, disable",
					preserveInstructions: true,
					content:
						"`start` and `stop` change runtime state. `restart` stops and starts again. `reload` asks a supported service to reread its application configuration. `daemon-reload` makes the systemd manager reread unit definitions. `enable` and `disable` change how a unit is linked into startup or activation and can be combined with `--now` when also changing runtime state.\n\nPredict the result of stopping an enabled lab service and of enabling an inactive one without `--now`. Check runtime and enablement separately with `systemctl is-active` and `systemctl is-enabled`."
				},
				{
					title: "Dependencies, Startup Ordering, and Environment Overrides",
					preserveInstructions: true,
					content:
						"`After=` expresses ordering if both units are activated. `Wants=` or `Requires=` can pull a second unit into the transaction, with different failure behavior. An ordering rule alone is not an application health check. Use the toy application's loopback response to check readiness after the manager state changes.\n\nRead the active unit and drop-ins with `systemctl cat signal-garden.service`. Identify where an environment setting comes from and separate unit loading, service start and endpoint verification in the recorded sequence."
				},
				{
					title: "Project: Create a systemd Service for a Toy App",
					content:
						"Use the toy-service lab to package a simple long-running process under `systemd` and then operate it with start, stop, restart, enable, and log inspection commands. The finished service record includes justification for each path, user, restart policy, and environment choice in the unit file rather than treating service files as boilerplate.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS5-Systemd-Toy-Service/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS5-Systemd-Toy-Service/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Services and systemd",
					content:
						"Keep a running notebook for services and systemd that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on bad ExecStart paths, missing working directories, failed boots, and restart loops to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS5-Systemd-Toy-Service/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS5-Systemd-Toy-Service/solution"
				},
				{
					title: "systemd Service Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 6: Services and systemd",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-13-unit-6-services-and-systemd-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-13-unit-6-services-and-systemd-supplemental-2/solution"
				},
				{
					title: "systemd Service Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 6: Services and systemd",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-14-unit-6-services-and-systemd-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-14-unit-6-services-and-systemd-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 7: Logging and Observability",
			curriculum: [
				{
					title: "journalctl as the First Stop for Service Debugging",
					preserveInstructions: true,
					content:
						"Start with the service and current boot instead of reading an unbounded machine log. For an owned lab, `journalctl -u signal-garden.service -b -n 25 --no-pager` shows up to 25 recent entries. Use `--since` and `--until` with the incident's actual timestamps when reconstructing a specific window.\n\nIn the supplied timeline, separate PID 2410's first `cannot read` message from the manager's exit record and PID 2414's retry. The earliest relevant application observation usually narrows the investigation better than the last restart notice."
				},
				{
					title: "Application Logs vs System Logs",
					preserveInstructions: true,
					content:
						"An application can report what request or file it was handling. The service manager records start, stop, exit and retry decisions. Kernel messages cover operating system behavior. The journal can collect messages from several layers, so identify the producer and invocation before interpreting an entry.\n\nIn the supplied incident, the file-access error belongs to the application and exit status to the manager. Compare timestamps and PIDs, then check the file owner and mode as a separate observation. Record only the fictional lines that establish the timeline."
				},
				{
					title: "Log Rotation and Retention",
					preserveInstructions: true,
					content:
						"Rotation starts a new active log and moves or compresses older material according to policy. Retention controls how long or how much history is kept. A plain-file writer may need to reopen its log after rotation, while journald has its own storage policy. Read the existing settings before designing a change.\n\nFor a supplied weekly rotation that keeps four rotated files, count the active file separately. Explain how file size or time-based rules affect what history is available, then identify one verification that checks the writer continues logging."
				},
				{
					title: "Diagnosing Boot Failures and Service Crashes",
					preserveInstructions: true,
					content:
						"Use `systemctl status` to distinguish a unit that failed from one that was never started. Inspect the matching boot and invocation; an earlier boot is visible only if its journal was retained. Trace the first service error before interpreting retry counts or worrying about the scheduler.\n\nIn the exercise, the file is `root:root` with mode `0600` and the service is `signal`. Predict whether `signal` can read it, verify the full file path, make the scoped lab correction, then compare the new invocation and successful health response with the original."
				},
				{
					title: "Unit 7: Logging and Observability: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 7: Logging and Observability",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-09-unit-7-logging-and-observability/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-09-unit-7-logging-and-observability/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Logging and Observability",
					content:
						"Keep a running notebook for logging and observability that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on log scoping, noisy output, missing files, and crash-timeline reconstruction to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-09-unit-7-logging-and-observability/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-09-unit-7-logging-and-observability/solution"
				},
				{
					title: "Log Investigation Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 7: Logging and Observability",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-15-unit-7-logging-and-observability-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-15-unit-7-logging-and-observability-supplemental-2/solution"
				},
				{
					title: "Log Investigation Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 7: Logging and Observability",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-16-unit-7-logging-and-observability-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-16-unit-7-logging-and-observability-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 8: Scheduling and Automation",
			curriculum: [
				{
					title: "cron and Crontab Syntax",
					preserveInstructions: true,
					content:
						"A per-user crontab entry starts with minute, hour, day of month, month and day of week, followed by the command. In the supplied example, `*/2 * * * *` matches minutes 0, 2, 4 and so on in each hour. Read the schedule first, then inspect how the command resolves its files and sends output to a log.\n\nRun the command manually with the expected identity and scheduled environment before observing the temporary lab schedule. Record the scheduled start and the observed result, then remove only the exercise's schedule."
				},
				{
					title: "Cron Environment Gotchas",
					preserveInstructions: true,
					content:
						"The manual worksheet command finds `backup_home.sh` through `/home/learner/bin` and has `BACKUP_SOURCE` set. The scheduled example lacks both. Use the script's absolute path, the interpreter the script expects, an intentionally supplied input path and an absolute log path. Fix these assumptions explicitly instead of importing the whole interactive environment.\n\nReproduce the missing variable and reduced PATH in a private shell test, then supply both expected inputs and compare exit status and output."
				},
				{
					title: "systemd Timers vs cron",
					preserveInstructions: true,
					content:
						"Cron interprets an entry and runs a command under the configured account. A systemd timer activates a corresponding unit, usually a same-named service. On a systemd lab, use `systemctl list-timers` to inspect timing and read the service's journal or result to verify actual work.\n\nThe supplied timer uses `OnCalendar=` and `Persistent=true`, which can trigger a missed calendar activation when the timer starts again. Predict what to check after a lab shutdown and identify the separate artifact that demonstrates a completed backup."
				},
				{
					title: "Automating Cleanup and Backup Tasks",
					preserveInstructions: true,
					content:
						"Begin with a no-change preview against course fixtures and an explicit destination. A backup job can write a temporary archive, verify it, then publish it. Schedule only after the manual run is repeatable. An overlap lock can prevent two cooperating runs from publishing at the same time.\n\nRecord a successful run, an unchanged repeat, and a deliberately rejected lab run. Compare both status and archive bytes. A failed run must preserve the last trusted archive and remain visible to the operator."
				},
				{
					title: "Project: Write a Backup Script and Schedule It with cron and a Timer",
					content:
						"Use the backup lab to build a small archive script, schedule it first with `cron` and then with a `systemd` timer, and compare the operational experience. Explain what changed in observability, environment handling, and reliability when moving between the two schedulers.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS6-Backup-Cron-and-Timer/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS6-Backup-Cron-and-Timer/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Scheduling and Automation",
					content:
						"Keep a running notebook for scheduling and automation that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on missing PATH entries, silent cron failures, and timer verification to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS6-Backup-Cron-and-Timer/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS6-Backup-Cron-and-Timer/solution"
				},
				{
					title: "Automation Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 8: Scheduling and Automation",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-17-unit-8-scheduling-and-automation-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-17-unit-8-scheduling-and-automation-supplemental-2/solution"
				},
				{
					title: "Automation Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 8: Scheduling and Automation",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-18-unit-8-scheduling-and-automation-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-18-unit-8-scheduling-and-automation-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 9: Package Management and Software Layout",
			curriculum: [
				{
					title: "Package Managers: apt, dnf, yum, and Related Tools",
					preserveInstructions: true,
					content:
						"Identify the distribution with `/etc/os-release` first. Ubuntu's `apt-cache policy nginx` can show the installed version, candidate and known sources. DNF-based distributions offer their own equivalent query tools. Read information for the current distribution instead of mixing package-manager syntax.\n\nIn the supplied apt output, the installed version ends in `2` and the candidate in `2.1`. Read the displayed repository and use `apt-get -s install nginx` as a simulation. Which other package would change in that case?"
				},
				{
					title: "Package Install vs Source Build vs Tarball Drop",
					contentKind: "reading",
					preserveInstructions: true,
					content:
						"A distribution package has a recorded version, file ownership and update route. A source build needs a documented revision, dependencies and install prefix. A standalone vendor archive needs verified provenance, an install location and its own maintenance procedure. Name who removes and updates the files before choosing an approach.\n\nCompare a distribution Nginx package with a fictional read-only release placed under `/opt/signal-garden`. Point to the records that would identify the current version and show how to retire each installation."
				},
				{
					title: "Understand Where Installed Software Lives",
					preserveInstructions: true,
					content:
						"Read the package file list and identify executables, configuration, service units and documentation. In an Ubuntu lab with an installed package, `dpkg -L nginx-common` lists recorded file paths. `command -v nginx` answers a different question: which command the current shell can resolve.\n\nGiven an executable in `/usr/local/bin` and a package-owned executable elsewhere, determine which command is invoked in the lab and what evidence would establish package ownership."
				},
				{
					title: "Keeping Systems Patched without Losing Control",
					preserveInstructions: true,
					content:
						"Before changing the lab, record the installed version, candidate, affected dependencies, available space, expected service impact and rollback method. A simulation forecasts the proposed transaction. Record the same version and health checks after an authorized lab change.\n\nThe supplied apt simulation proposes upgrades to `nginx` and `nginx-common`. Decide what to capture before applying an owned-lab update and how to verify serving behavior after it."
				},
				{
					title: "Unit 9: Package Management and Software Layout: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 9: Package Management and Software Layout",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-10-unit-9-package-management-and-software-layout/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-10-unit-9-package-management-and-software-layout/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Package Management and Software Layout",
					content:
						"Keep a running notebook for package management and software layout that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on missing commands, package-version confusion, and untracked manual installs to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-10-unit-9-package-management-and-software-layout/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-10-unit-9-package-management-and-software-layout/solution"
				},
				{
					title: "Package Layout Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 9: Package Management and Software Layout",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-19-unit-9-package-management-and-software-layout-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-19-unit-9-package-management-and-software-layout-supplemental-2/solution"
				},
				{
					title: "Package Layout Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 9: Package Management and Software Layout",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-20-unit-9-package-management-and-software-layout-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-20-unit-9-package-management-and-software-layout-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 10: Networking from a Systems View",
			curriculum: [
				{
					title: "Inspect Interfaces and Routes with ip",
					preserveInstructions: true,
					content:
						"Use `ip -brief address` to read interfaces and assigned addresses, and `ip route` to see where Linux sends traffic. In the supplied case, `ens3` has `192.0.2.10/24`, its connected route covers `192.0.2.0/24`, and the default route uses `192.0.2.1`. `lo` carries the local address used in the HTTP check.\n\nPredict whether a loopback health request needs the default gateway and explain which observation tells you. Use the documentation-range addresses as supplied evidence."
				},
				{
					title: "Listening Services and Sockets with ss",
					preserveInstructions: true,
					content:
						"`ss -ltn` lists listening TCP sockets with numeric addresses and ports. `ss -ltnp` can add process details where the account is allowed to see them. Read the local-address column to tell which interface scope the socket serves.\n\nIn the case, Python PID 2410 listens on `127.0.0.1:8080`. Predict whether that socket answers a request to the VM's `ens3` address, then use the loopback result to keep the diagnosis within the lab."
				},
				{
					title: "Testing Connectivity with ping, curl, and dig",
					preserveInstructions: true,
					content:
						"`ping` exercises ICMP reachability, `dig` queries DNS, and `curl -i` shows HTTP response headers and status when the HTTP conversation succeeds. Each answers a different question. A successful DNS query does not prove the application is ready.\n\nIn the supplied case, loopback `curl` receives HTTP 503. That response confirms an HTTP component answered the local request. Check its application readiness and logs before changing listeners or routes."
				},
				{
					title: "Bridge to a Networking Course without Losing the Systems Lens",
					preserveInstructions: true,
					content:
						"Start with the nearest dependency. Read the socket, send one loopback request to the owned service, compare its status and body, then verify the intended name and interface where relevant. Use each observation to eliminate or confirm a specific cause.\n\nIn the worksheet, pair the 503 response with one journal observation and state what those two results establish. Use the smallest repeatable local request after the correction."
				},
				{
					title: "Unit 10: Networking from a Systems View: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 10: Networking from a Systems View",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-11-unit-10-networking-from-a-systems-view/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-11-unit-10-networking-from-a-systems-view/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Networking from a Systems View",
					content:
						"Keep a running notebook for networking from a systems view that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on wrong bind addresses, DNS mismatches, missing routes, and dead ports to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-11-unit-10-networking-from-a-systems-view/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-11-unit-10-networking-from-a-systems-view/solution"
				},
				{
					title: "Network Diagnostics Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 10: Networking from a Systems View",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-21-unit-10-networking-from-a-systems-view-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-21-unit-10-networking-from-a-systems-view-supplemental-2/solution"
				},
				{
					title: "Network Diagnostics Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 10: Networking from a Systems View",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-22-unit-10-networking-from-a-systems-view-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-22-unit-10-networking-from-a-systems-view-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 11: Web Servers",
			curriculum: [
				{
					title: "Nginx Fundamentals",
					preserveInstructions: true,
					content:
						"For a local Nginx request, the listener chooses the address and port, the server block selects the site, and a location handles the path. A `root` directive lets the server read a matching file; a `proxy_pass` directive forwards the request to an upstream. Read the actual loaded lab configuration and validate it with `nginx -t` before applying a change.\n\nTrace `Host: app.lab.example` and path `/health` through the supplied server block. Predict the upstream address and compare the observed status and error log."
				},
				{
					title: "Apache Fundamentals",
					preserveInstructions: true,
					content:
						"Apache's `<VirtualHost>` groups site settings for a listener. `ServerName` identifies the expected host, and `DocumentRoot` supplies static content. Use `apachectl -S` or the distribution's equivalent to see which virtual hosts Apache parsed and which site is the default for a listener.\n\nFor the supplied comparison, use the same fictional host and a private lab listener. Check hostname selection and the returned page independently of the server process's active state."
				},
				{
					title: "Reverse Proxy vs Static File Serving",
					preserveInstructions: true,
					content:
						"Static serving reads a file from a document root. Reverse proxying opens a connection to another service and sends it a request. Both can use the same client-facing port, but a proxied route also depends on its upstream listener and application response.\n\nIn the worksheet, Nginx receives `/health` on port 8088 and forwards it to port 8080. The 502 and absent 8080 listener identify the upstream connection as the first failing layer. Check the upstream directly, then repeat the original proxied request."
				},
				{
					title: "TLS, Virtual Hosts, Server Blocks, Reload vs Restart",
					preserveInstructions: true,
					content:
						"A listener accepts a connection, the TLS handshake can select a certificate using the server name, and the HTTP request's host selects a site. Keep those layers separate when comparing plaintext and TLS. The core lab uses its own loopback HTTP endpoint. A certificate exercise can use the supplied trace without public issuance.\n\nValidate the lab configuration and choose the service's supported reload for application configuration, or restart when a new process is required. Repeat the same host, port and path after applying the change."
				},
				{
					title: "Project: Run a Small App Behind Nginx",
					content:
						"Use the reverse-proxy lab to place a toy application on an internal port and then serve it through Nginx. This project requires independent app verification, listening-socket confirmation, proxy-header inspection, and evidence about whether a bug lives in the app, the proxy, or the network path between them.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS3-Nginx-Reverse-Proxy-App/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS3-Nginx-Reverse-Proxy-App/solution"
				},
				{
					title: "Project: Configure an Apache Virtual Host and Compare It to Nginx",
					content:
						"Use the Apache lab to serve a parallel site and write a short compare-and-contrast note between Apache `<VirtualHost>` configuration and Nginx `server` blocks. The point is to make more than one web server family understandable without losing the underlying mental model.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS4-Apache-Virtual-Host-Compare/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS4-Apache-Virtual-Host-Compare/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Web Servers",
					content:
						"Keep a running notebook for web servers that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on syntax errors, bad roots, proxy loops, wrong ports, and reload-vs-restart mistakes to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS3-Nginx-Reverse-Proxy-App/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS3-Nginx-Reverse-Proxy-App/solution"
				},
				{
					title: "Web Server Deployment Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 11: Web Servers",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-23-unit-11-web-servers-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-23-unit-11-web-servers-supplemental-2/solution"
				},
				{
					title: "Web Server Deployment Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle: "Unit 11: Web Servers",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-24-unit-11-web-servers-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-24-unit-11-web-servers-supplemental-3/solution"
				}
			]
		},
		{
			title: "Unit 12: Storage, Backups, and Reliability",
			curriculum: [
				{
					title: "Disks, Mounts, and Capacity with df, du, mount, and fstab",
					preserveInstructions: true,
					content:
						"`df -h /mnt/backup` reports free space on the filesystem containing that path. `du -sh lab-data` summarizes usage in a directory tree. `findmnt --target /mnt/backup` identifies the actual mount backing the destination. `/etc/fstab` describes intended mounts and is read-only in this exercise.\n\nIn the example, the intended backup filesystem has 45 MB available and the run needs 80 MB. Explain why a different filesystem's free space or the size of one source file cannot decide whether the job can start."
				},
				{
					title: "Backup Patterns for Small Linux Systems",
					preserveInstructions: true,
					content:
						"Declare included files, exclusions, destination and retention first. Capture a manifest or checksums and restore into a new lab directory. Compare restored bytes and the required file attributes before accepting the backup. For live application data, establish how the capture obtains a coherent snapshot across files.\n\nUse the supplied three-file manifest and exclude the lock and active log. Describe evidence for a successful restore and explain why retaining an earlier verified archive matters during an interrupted run."
				},
				{
					title: "log and tmp Cleanup as Operational Hygiene",
					preserveInstructions: true,
					content:
						"Identify the producer and owner before applying a cleanup policy. An active log may be open after it is renamed, and a temporary file may belong to a live process. Preview a policy in the course workspace and mark which entries are owned, inactive and eligible.\n\nCompare a closed rotated log, an active log and an incomplete archive from a failed lab run. Record the evidence that makes each eligible or ineligible, and preserve the last verified backup."
				},
				{
					title: "Recovery Workflow after a Bad Config Change",
					preserveInstructions: true,
					content:
						"Write down the last known-good configuration, release path and verified backup. Stop further changes in the owned lab, trace the failing dependency, restore the smallest validated baseline, and repeat the same service and HTTP checks. Preserve the first failure output so the correction can be explained.\n\nIn the supplied incident, an absent working directory prevents the service from starting, Nginx reports 502 and the newest archive is partial. Trace these observations separately and restore from the intact archive only if the data needs recovery."
				},
				{
					title: "Unit 12: Storage, Backups, and Reliability: Core Project",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 12: Storage, Backups, and Reliability",
						projectKind: "core",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-12-unit-12-storage-backups-and-reliability/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-12-unit-12-storage-backups-and-reliability/solution"
				}
			],
			supplementalProjects: [
				{
					title: "Troubleshooting Notebook: Storage, Backups, and Reliability",
					content:
						"Keep a running notebook for storage, backups, and reliability that records the command you ran, what output you expected, what actually happened, and how you corrected the issue. Focus this notebook on full disks, bad mounts, failed backups, and rollback after broken config changes to build the habit of turning one-off mistakes into reusable operating knowledge.",
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-12-unit-12-storage-backups-and-reliability/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-12-unit-12-storage-backups-and-reliability/solution"
				},
				{
					title: "Backup Reliability Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 12: Storage, Backups, and Reliability",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-25-unit-12-storage-backups-and-reliability-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-25-unit-12-storage-backups-and-reliability-supplemental-2/solution"
				},
				{
					title: "Backup Reliability Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Unit 12: Storage, Backups, and Reliability",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-26-unit-12-storage-backups-and-reliability-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-26-unit-12-storage-backups-and-reliability-supplemental-3/solution"
				}
			]
		},
		{
			title: "Linux Systems Lab 14: Service Deployment Studio",
			curriculum: [
				{
					title: "Service Deployment Studio: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 14: Service Deployment Studio",
						section: "concepts",
						context: deploymentStudioContext
					})
				},
				{
					title: "Service Deployment Studio: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 14: Service Deployment Studio",
						section: "example",
						context: deploymentStudioContext
					})
				},
				{
					title: "Service Deployment Studio: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 14: Service Deployment Studio",
						section: "coreProject",
						context: deploymentStudioContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-01-linux-systems-lab-14/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-01-linux-systems-lab-14/solution"
				},
				{
					title: "Service Deployment Studio: Review",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 14: Service Deployment Studio",
						section: "review",
						context: deploymentStudioContext
					})
				}
			],
			supplementalProjects: [
				{
					title: "Service Deployment Studio: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 14: Service Deployment Studio",
						section: "extension",
						context: deploymentStudioContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-01-linux-systems-lab-14/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-01-linux-systems-lab-14/solution"
				},
				{
					title: "Service Deployment Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 14: Service Deployment Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-27-applied-studio-14-linux-systems-lab-14-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-27-applied-studio-14-linux-systems-lab-14-supplemental-2/solution"
				},
				{
					title: "Service Deployment Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 14: Service Deployment Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-28-applied-studio-14-linux-systems-lab-14-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-28-applied-studio-14-linux-systems-lab-14-supplemental-3/solution"
				}
			]
		},
		{
			title: "Linux Systems Lab 15: Automation and Observability Studio",
			curriculum: [
				{
					title: "Automation and Observability Studio: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 15: Automation and Observability Studio",
						section: "concepts",
						...observabilityStudioContext
					})
				},
				{
					title: "Automation and Observability Studio: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 15: Automation and Observability Studio",
						section: "example",
						...observabilityStudioContext
					})
				},
				{
					title: "Automation and Observability Studio: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 15: Automation and Observability Studio",
						section: "coreProject",
						...observabilityStudioContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-02-linux-systems-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-02-linux-systems-lab-15/solution"
				},
				{
					title: "Automation and Observability Studio: Review",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 15: Automation and Observability Studio",
						section: "review",
						...observabilityStudioContext
					})
				}
			],
			supplementalProjects: [
				{
					title: "Automation and Observability Studio: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 15: Automation and Observability Studio",
						section: "extension",
						...observabilityStudioContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-02-linux-systems-lab-15/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-02-linux-systems-lab-15/solution"
				},
				{
					title: "Automation Observability Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 15: Automation and Observability Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-29-applied-studio-15-linux-systems-lab-15-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-29-applied-studio-15-linux-systems-lab-15-supplemental-2/solution"
				},
				{
					title: "Automation Observability Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 15: Automation and Observability Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-30-applied-studio-15-linux-systems-lab-15-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-30-applied-studio-15-linux-systems-lab-15-supplemental-3/solution"
				}
			]
		},
		{
			title: "Linux Systems Lab 16: Backup Recovery Studio",
			curriculum: [
				{
					title: "Backup Recovery Studio: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 16: Backup Recovery Studio",
						section: "concepts",
						...backupStudioContext
					})
				},
				{
					title: "Backup Recovery Studio: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 16: Backup Recovery Studio",
						section: "example",
						...backupStudioContext
					})
				},
				{
					title: "Backup Recovery Studio: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 16: Backup Recovery Studio",
						section: "coreProject",
						...backupStudioContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-03-linux-systems-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-03-linux-systems-lab-16/solution"
				},
				{
					title: "Backup Recovery Studio: Review",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 16: Backup Recovery Studio",
						section: "review",
						...backupStudioContext
					})
				}
			],
			supplementalProjects: [
				{
					title: "Backup Recovery Studio: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 16: Backup Recovery Studio",
						section: "extension",
						...backupStudioContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-03-linux-systems-lab-16/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-03-linux-systems-lab-16/solution"
				},
				{
					title: "Backup Recovery Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 16: Backup Recovery Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-31-applied-studio-16-linux-systems-lab-16-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-31-applied-studio-16-linux-systems-lab-16-supplemental-2/solution"
				},
				{
					title: "Backup Recovery Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 16: Backup Recovery Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-32-applied-studio-16-linux-systems-lab-16-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-32-applied-studio-16-linux-systems-lab-16-supplemental-3/solution"
				}
			]
		},
		{
			title: "Linux Systems Lab 17: Operations Capstone Studio",
			curriculum: [
				{
					title: "Operations Capstone Studio: Core Concepts",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 17: Operations Capstone Studio",
						section: "concepts",
						context: operationsCapstoneContext
					})
				},
				{
					title: "Operations Capstone Studio: Guided Example",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 17: Operations Capstone Studio",
						section: "example",
						context: operationsCapstoneContext
					})
				},
				{
					title: "Operations Capstone Studio: Core Project",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 17: Operations Capstone Studio",
						section: "coreProject",
						context: operationsCapstoneContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-04-linux-systems-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-04-linux-systems-lab-17/solution"
				},
				{
					title: "Operations Capstone Studio: Review",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 17: Operations Capstone Studio",
						section: "review",
						context: operationsCapstoneContext
					})
				}
			],
			supplementalProjects: [
				{
					title: "Operations Capstone Studio: Extension Challenge",
					content: buildImplementationLabGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 17: Operations Capstone Studio",
						section: "extension",
						context: operationsCapstoneContext
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-04-linux-systems-lab-17/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-04-linux-systems-lab-17/solution"
				},
				{
					title: "Operations Capstone Transfer Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 17: Operations Capstone Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-33-applied-studio-17-linux-systems-lab-17-supplemental-2/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-33-applied-studio-17-linux-systems-lab-17-supplemental-2/solution"
				},
				{
					title: "Operations Capstone Extension Practice",
					content: buildProjectGuidance({
						courseFamily: "Linux systems",
						moduleTitle:
							"Linux Systems Lab 17: Operations Capstone Studio",
						projectKind: "extension",
						hasReference: true
					}),
					projectLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-34-applied-studio-17-linux-systems-lab-17-supplemental-3/starter",
					solutionLink:
						"https://github.com/instruction-material/Linux-Systems/tree/main/LS-34-applied-studio-17-linux-systems-lab-17-supplemental-3/solution"
				}
			]
		}
	]
};

interface LinuxSystemsModuleFlow {
	stage: string;
	estimatedTime: string;
	keyBlocks: string[];
	practiceSection: string;
	answerSection: string;
	route: string;
	safeRoute: string;
	evidence: string;
	reference: string;
}

const LINUX_PRACTICE_PACK =
	"/course-assets/linux/linux-systems-practice-pack.md";
const LINUX_VERIFICATION_GUIDE =
	"/course-assets/linux/linux-systems-verification-guide.md";
const LINUX_PRIMARY_MODULE_COUNT = 13;

const LINUX_MODULE_FLOW: Record<string, LinuxSystemsModuleFlow> = {
	"LS0 Setup and Tooling": {
		stage: "Lab readiness",
		estimatedTime: "2–3 sessions · 45–60 minutes each",
		keyBlocks: [
			"owned environment",
			"distribution identity",
			"unprivileged user",
			"snapshot",
			"command inventory",
			"rollback note"
		],
		practiceSection: "lab-readiness-and-scope-case",
		answerSection: "lab-readiness-and-scope-key",
		route: "Start with an owned Ubuntu Server 26.04 LTS VM or WSL2 instance, with Debian 13 as a supported comparison route. Record `/etc/os-release`, kernel, architecture, init system, package manager, active user, group membership, network mode, snapshot identifier, and course workspace before changing state.",
		safeRoute:
			"Use an unprivileged account for ordinary work, inspect sudo availability without changing policy, and keep service or package labs off the host operating system. The supplied environment transcript completes the same reasoning when a compatible VM is unavailable.",
		evidence:
			"A readiness record identifies the actual Linux context, proves the workspace can be reopened, distinguishes host from guest paths, names missing tools without blindly installing them, and includes a tested snapshot or file-level reset route.",
		reference: "https://documentation.ubuntu.com/release-notes/26.04/"
	},
	"Unit 1: Shell Foundations": {
		stage: "Inspect and compose",
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"quoting",
			"pipeline",
			"redirection",
			"exit status",
			"safe filename",
			"repeatable command"
		],
		practiceSection: "shell-pipeline-and-exit-status-case",
		answerSection: "shell-pipeline-and-exit-status-key",
		route: "Build command lines from one observable question at a time: identify inputs, quote variables and paths, transform output with small tools, preserve diagnostics deliberately, and inspect the final exit status before turning the pipeline into a script.",
		safeRoute:
			"Run against the supplied read-only directory and log fixture. Preview path sets before `xargs` or file changes, use null-delimited routes where filenames demand them, and keep deletion out of the foundational pipeline.",
		evidence:
			"The same pipeline handles zero, one, and multiple matches; filenames with spaces remain intact; output and diagnostics go to the intended destinations; and the reported exit status matches the command whose success matters.",
		reference: "https://www.gnu.org/software/bash/manual/bash.html"
	},
	"Unit 2: Filesystem Hierarchy and Directory Purpose": {
		stage: "Inspect and compose",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"FHS purpose",
			"persistent state",
			"transient state",
			"pseudo-filesystem",
			"service content",
			"path ownership"
		],
		practiceSection: "filesystem-purpose-and-path-case",
		answerSection: "filesystem-purpose-and-path-key",
		route: "Classify configuration, served content, mutable application state, logs, optional software, temporary files, devices, and kernel views before choosing a path. Treat `/proc` and `/sys` as live interfaces and inspect them without presenting every entry as an ordinary persisted file.",
		safeRoute:
			"Plan layouts in a supplied directory tree first. Create the `/srv` static-site path only inside the owned lab, record the service account and traversal permissions, and avoid writing to pseudo-filesystems or replacing host directories.",
		evidence:
			"Every path choice states purpose, owner, mutability, persistence, backup need, and consumer. The static-site layout passes a directory traversal check and distinguishes source content, configuration, logs, and generated state.",
		reference: "https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html"
	},
	"Unit 3: Users, Groups, and Permissions": {
		stage: "Control access",
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"user identity",
			"group membership",
			"file permission",
			"directory traversal",
			"umask",
			"least privilege"
		],
		practiceSection: "users-groups-and-permissions-case",
		answerSection: "users-groups-and-permissions-key",
		route: "Predict effective access from user, primary and supplementary groups, file owner, group, mode bits, directory traversal, umask, and service identity before changing any permission. Diagnose from the complete path instead of reacting with broad modes.",
		safeRoute:
			"Use fictional accounts and a supplied directory tree inside the owned lab. Avoid recursive ownership changes on broad paths, never use `chmod 777` as a diagnostic shortcut, and record the original owner and mode before a change.",
		evidence:
			"The permission matrix predicts read, write, create, delete, and traverse outcomes for each identity; the observed result matches; and the least-privilege correction fixes the failure without granting unrelated access.",
		reference:
			"https://www.gnu.org/software/coreutils/manual/html_node/Mode-Structure.html"
	},
	"Unit 4: Editing and Configuration": {
		stage: "Change safely",
		estimatedTime: "3 sessions · 45–60 minutes each",
		keyBlocks: [
			"configuration baseline",
			"targeted edit",
			"diff",
			"syntax check",
			"reload",
			"rollback"
		],
		practiceSection: "configuration-change-and-rollback-case",
		answerSection: "configuration-change-and-rollback-key",
		route: "Treat configuration as a controlled change: identify the active file and precedence, save a dated or versioned baseline, make one targeted edit, inspect the diff, run the program's syntax or verification command, reload only after validation, and retest the intended behavior.",
		safeRoute:
			"Practice on supplied copies before an active unit or server configuration. Keep secrets out of course files, avoid editor-generated ownership surprises, and restore the last validated file when the syntax check or behavior gate fails.",
		evidence:
			"The change record includes active path, precedence, original checksum or commit, focused diff, validation command, reload versus restart decision, observed result, and exact rollback.",
		reference:
			"https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html"
	},
	"Unit 5: Processes and Job Control": {
		stage: "Operate runtime state",
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"PID and PPID",
			"process state",
			"foreground job",
			"signal",
			"graceful stop",
			"ownership"
		],
		practiceSection: "process-state-and-signal-case",
		answerSection: "process-state-and-signal-key",
		route: "Trace a process through parent, owner, state, command, open terminal relationship, resource evidence, and expected shutdown behavior. Separate shell job control from long-lived service supervision and distinguish a deliberate graceful signal from an indiscriminate kill.",
		safeRoute:
			"Signal only course-owned toy processes after confirming PID, owner, and command. Start with an ordinary termination path, reserve forceful termination for the supplied stuck-process case, and never target names or PIDs that were not created by the lab.",
		evidence:
			"The process table identifies parent and owner, foreground/background state is explained, the selected signal matches the intended transition, shutdown is confirmed, and no unrelated process is affected.",
		reference: "https://man7.org/linux/man-pages/man7/signal.7.html"
	},
	"Unit 6: Services and systemd": {
		stage: "Operate runtime state",
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"unit state",
			"ExecStart",
			"service account",
			"dependency",
			"restart policy",
			"enablement"
		],
		practiceSection: "systemd-service-and-failure-case",
		answerSection: "systemd-service-and-failure-key",
		route: "Read the complete service contract before activation: unit dependencies, executable and arguments, working directory, user and group, environment source, restart policy, install target, and expected logs. Distinguish daemon reload, service reload, restart, and enablement.",
		safeRoute:
			"Install only the course toy service in the owned systemd-capable environment. Validate the unit, use a dedicated unprivileged identity, bind locally, and preserve a disable-stop-remove-reset route before enabling startup.",
		evidence:
			"`systemd-analyze verify` or the closest supported check passes, status identifies the expected main process, the service survives the declared restart case, enablement is confirmed separately from runtime state, and one broken path is diagnosed from status plus journal evidence.",
		reference:
			"https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html"
	},
	"Unit 7: Logging and Observability": {
		stage: "Diagnose and explain",
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"journal field",
			"unit filter",
			"time window",
			"application log",
			"rotation",
			"cause timeline"
		],
		practiceSection: "journal-and-observability-case",
		answerSection: "journal-and-observability-key",
		route: "Begin with a symptom and bounded time window, then filter by boot, unit, priority, process, or structured field. Correlate service state, journal entries, application logs, configuration change, and resource evidence into a timeline rather than copying a wall of output.",
		safeRoute:
			"Use supplied redacted logs or the toy service journal. Keep access within the active user's authorized journal view, remove hostnames or identifiers before sharing, and test retention on disposable records rather than deleting broad system history.",
		evidence:
			"The incident note states expected and observed behavior, first relevant event, causal evidence, rejected hypotheses, correction, and clean retest; excerpts are minimal, timestamped, and free of credentials or personal data.",
		reference:
			"https://www.freedesktop.org/software/systemd/man/latest/journalctl.html"
	},
	"Unit 8: Scheduling and Automation": {
		stage: "Automate and verify",
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"schedule",
			"minimal environment",
			"absolute path",
			"overlap lock",
			"timer state",
			"run evidence"
		],
		practiceSection: "scheduler-and-automation-case",
		answerSection: "scheduler-and-automation-key",
		route: "Make the task reliable before scheduling it: explicit interpreter, paths, environment, input and output locations, exit handling, overlap policy, retention, and idempotent or recovery behavior. Compare cron's compact schedule with systemd timer activation and journal evidence.",
		safeRoute:
			"Write only to the supplied workspace and backup destination. Test the script manually under a reduced environment, use a short temporary schedule for observation, prevent overlapping runs, and remove or disable the schedule after the lab.",
		evidence:
			"The manual and scheduled runs produce the same validated artifact, a missing environment variable fails visibly, overlap is controlled, timer or cron state is inspectable, logs identify success or failure, and cleanup removes the schedule.",
		reference:
			"https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html"
	},
	"Unit 9: Package Management and Software Layout": {
		stage: "Maintain software",
		estimatedTime: "3–4 sessions · 45–60 minutes each",
		keyBlocks: [
			"repository source",
			"package metadata",
			"dependency",
			"installed files",
			"update plan",
			"rollback"
		],
		practiceSection: "package-source-and-update-case",
		answerSection: "package-source-and-update-key",
		route: "Identify the distribution, configured repositories, package candidate, installed version, dependencies, file list, service impact, and security support before installation or update. Compare distribution package, source build, and tarball placement without mixing their ownership models.",
		safeRoute:
			"Use repository metadata and supplied transaction output before a real package change. Update only the owned lab after a snapshot, avoid unverified third-party repositories and curl-to-shell installers, and record the package-manager recovery path.",
		evidence:
			"The package record names source, version, architecture, files, dependencies, expected service effect, disk change, validation, and rollback; the selected installation model has one clear owner and update route.",
		reference:
			"https://documentation.ubuntu.com/server/how-to/software/package-management/"
	},
	"Unit 10: Networking from a Systems View": {
		stage: "Diagnose and explain",
		estimatedTime: "4 sessions · 45–60 minutes each",
		keyBlocks: [
			"interface",
			"address",
			"route",
			"listener",
			"name resolution",
			"layered test"
		],
		practiceSection: "network-state-and-diagnostics-case",
		answerSection: "network-state-and-diagnostics-key",
		route: "Read local interface, address, route, resolver, listener, process ownership, and application response as separate layers. Test from nearest dependency outward so an HTTP failure is not guessed to be DNS, routing, firewall, socket, or application logic without evidence.",
		safeRoute:
			"Use loopback, user-mode NAT, and course-owned VM addresses only. Do not scan address ranges, capture third-party traffic, bridge into school or employer networks, or open a public listener; supplied `ip`, `ss`, `dig`, and `curl` output completes the diagnostic route.",
		evidence:
			"The diagnosis identifies the first failing layer, cites the exact route, resolver, listening socket, process, and application result that support it, and demonstrates a corrected local request without broad probing.",
		reference: "https://man7.org/linux/man-pages/man8/ip.8.html"
	},
	"Unit 11: Web Servers": {
		stage: "Deploy locally",
		estimatedTime: "5–6 sessions · 45–60 minutes each",
		keyBlocks: [
			"document root",
			"server block",
			"reverse proxy",
			"local listener",
			"configuration test",
			"least privilege"
		],
		practiceSection: "web-server-and-reverse-proxy-case",
		answerSection: "web-server-and-reverse-proxy-key",
		route: "Separate static files, server configuration, upstream application, logs, socket, and process identity. Build the Nginx route first, compare the Apache virtual-host model, and distinguish configuration validation, reload, restart, local TLS concepts, and reverse proxy behavior.",
		safeRoute:
			"Bind the course service to loopback or a private lab interface, use fictional hostnames, keep firewall and router changes out of core work, and validate Nginx or Apache configuration before a reload. Public DNS, certificates, and internet exposure are not required.",
		evidence:
			"The document root and ownership are deliberate, syntax validation passes, `ss` identifies the expected local listener and process, static and proxied requests return the intended status and body, failure logs identify a broken upstream, and rollback restores the previous configuration.",
		reference: "https://nginx.org/en/docs/beginners_guide.html"
	},
	"Unit 12: Storage, Backups, and Reliability": {
		stage: "Recover reliably",
		estimatedTime: "4–5 sessions · 45–60 minutes each",
		keyBlocks: [
			"capacity",
			"mount identity",
			"backup manifest",
			"integrity check",
			"separate restore",
			"failure preservation"
		],
		practiceSection: "backup-restore-and-capacity-case",
		answerSection: "backup-restore-and-capacity-key",
		route: "Treat a backup as a recoverable, attributable artifact: identify source and exclusions, destination filesystem, free-space requirement, timestamp, manifest, integrity check, retention, permissions, logs, and a restore into a separate path before trusting it.",
		safeRoute:
			"Use the supplied workspace and archive destination rather than real home or production data. Do not edit host `fstab`, format devices, overwrite the source during restore, or delete the last trusted archive; use provided mount and capacity output when storage changes are unavailable.",
		evidence:
			"The backup contains the declared files, excludes transient data, matches the manifest or checksum evidence, restores to a separate path with expected ownership, handles insufficient space or interrupted output safely, and preserves the last trusted backup.",
		reference: "https://www.gnu.org/software/tar/manual/tar.html"
	},
	"Linux Systems Lab 17: Operations Capstone Studio": {
		stage: "Operations capstone",
		estimatedTime: "8–12 sessions · 45–60 minutes each",
		keyBlocks: [
			"scoped service",
			"least privilege",
			"health check",
			"failure injection",
			"restore drill",
			"runbook"
		],
		practiceSection: "operations-capstone-incident-case",
		answerSection: "operations-capstone-incident-key",
		route: "Deploy one small local service through vertical slices: environment record, filesystem layout, dedicated identity, validated configuration, systemd unit, loopback health route, journal evidence, scheduled backup, restore drill, injected failure, correction, and clean-start demonstration.",
		safeRoute:
			"Keep every endpoint and dependency local to the owned VM or WSL2 instance, take a snapshot before integration, use fictional content, and avoid public DNS, public TLS, cloud credentials, external databases, host firewall changes, or production logs.",
		evidence:
			"The capstone passes clean start, local health, least-privilege ownership, configuration verification, controlled failure, journal diagnosis, corrected retest, scheduled backup, separate-path restore, disable/remove rollback, and a versioned runbook with known limitations.",
		reference: "https://documentation.ubuntu.com/server/"
	}
};

function linuxPracticeLink(section: string) {
	return `${LINUX_PRACTICE_PACK}#${section}`;
}

function linuxVerificationLink(section: string) {
	return `${LINUX_VERIFICATION_GUIDE}#${section}`;
}

function linuxSupplementalPath(title: string) {
	if (/extension|challenge/i.test(title)) return "challenge" as const;
	if (/troubleshooting notebook/i.test(title)) return "core" as const;
	return "choice" as const;
}

function decorateLinuxSystemsModule(
	module: RawCourse["modules"][number]
): RawCourse["modules"][number] {
	const flow = LINUX_MODULE_FLOW[module.title];
	if (!flow) throw new Error(`Missing Linux Systems flow: ${module.title}`);

	const practiceLink = linuxPracticeLink(flow.practiceSection);
	const verificationLink = linuxVerificationLink(flow.answerSection);
	const curriculum = module.curriculum.map((item, index) => ({
		...item,
		content:
			index === 0
				? `**Course flow:** ${flow.stage}. ${flow.route}

**Safe practice route:** ${flow.safeRoute}

**Evidence gate:** ${flow.evidence}

**Local continuity:** Use the [supplied practice case](${practiceLink}) when a compatible Linux environment, sudo access, systemd, network isolation, or safe state-changing permission is unavailable. Record an independent diagnosis before comparing it with the [verification guide](${verificationLink}).

**Primary reference:** [Open the current reference](${flow.reference}). Record the distribution, release, command version, and service implementation when behavior is version-sensitive.

${item.content}`
				: item.content,
		learningPath: "core" as const,
		...(item.projectLink
			? {
					datasetLink: item.datasetLink ?? practiceLink,
					mediaLink: item.mediaLink ?? flow.reference
				}
			: {})
	}));

	return {
		...module,
		kind: "module",
		estimatedTime: flow.estimatedTime,
		keyBlocks: [...flow.keyBlocks],
		curriculum,
		supplementalProjects: module.supplementalProjects.map(item => ({
			...item,
			learningPath: linuxSupplementalPath(item.title),
			datasetLink: item.datasetLink ?? practiceLink,
			mediaLink: item.mediaLink ?? flow.reference
		}))
	};
}

function buildOptionalLinuxStudioArchive(
	modules: RawCourse["modules"]
): RawCourse["modules"][number] {
	const practiceLink = linuxPracticeLink("operations-capstone-incident-case");
	const verificationLink = linuxVerificationLink(
		"operations-capstone-incident-key"
	);
	const practiceSections: Record<string, string> = {
		"Linux Systems Lab 14: Service Deployment Studio":
			"web-server-and-reverse-proxy-case",
		"Linux Systems Lab 15: Automation and Observability Studio":
			"scheduler-and-automation-case",
		"Linux Systems Lab 16: Backup Recovery Studio":
			"backup-restore-and-capacity-case"
	};

	return {
		kind: "appendix",
		title: "Optional Linux Integration Studio Archive",
		estimatedTime:
			"Choose one 3–5-session studio when extra transfer is useful",
		keyBlocks: [
			"service deployment",
			"automation",
			"observability",
			"backup",
			"recovery",
			"transfer"
		],
		curriculum: [
			{
				title: "Linux Integration Studio Archive Guide",
				content: `**Course flow:** Linux Systems Lab 14: Service Deployment Studio, Linux Systems Lab 15: Automation and Observability Studio, and Linux Systems Lab 16: Backup Recovery Studio are optional integration practice after their matching required units. Choose the studio that fits the skill being practiced. Completing all three is not required before Linux Systems Lab 17: Operations Capstone Studio.

- Service Deployment checks the identity of the release actually served, then verifies rollback.
- Automation and Observability connects a timer trigger and journal invocation to fresh output.
- Backup Recovery checks whether a restored archive preserves a coherent application state and its file attributes.

**Safe practice route:** Keep the selected studio inside the owned VM or use the [supplied capstone incident case](${practiceLink}). Preserve the original starter, use a snapshot or file-level rollback, and compare with the [verification guide](${verificationLink}) only after recording the attempted diagnosis.

**Evidence gate:** The selected studio produces one bounded system change, one failure or edge case, one verification result, and one tested undo or recovery path.`,
				learningPath: "choice",
				datasetLink: practiceLink,
				solutionLink: verificationLink,
				mediaLink:
					"https://www.freedesktop.org/software/systemd/man/latest/systemd.html"
			}
		],
		supplementalProjects: modules.flatMap(module =>
			[...module.curriculum, ...module.supplementalProjects].map(
				item => ({
					...item,
					learningPath: linuxSupplementalPath(item.title),
					datasetLink:
						item.datasetLink ??
						linuxPracticeLink(practiceSections[module.title]),
					mediaLink:
						item.mediaLink ??
						"https://www.freedesktop.org/software/systemd/man/latest/systemd.html"
				})
			)
		)
	};
}

const linuxPrimaryModules = linuxSystemsSourceCourse.modules
	.slice(0, LINUX_PRIMARY_MODULE_COUNT)
	.map(decorateLinuxSystemsModule);
const linuxCapstoneModule = decorateLinuxSystemsModule(
	linuxSystemsSourceCourse.modules.at(-1)!
);
const linuxOptionalStudioModules = linuxSystemsSourceCourse.modules.slice(
	LINUX_PRIMARY_MODULE_COUNT,
	-1
);

export const linuxSystemsCourse: RawCourse = {
	...linuxSystemsSourceCourse,
	modules: [
		...linuxPrimaryModules,
		linuxCapstoneModule,
		buildOptionalLinuxStudioArchive(linuxOptionalStudioModules)
	].map(applyLinuxProjectReading)
};
