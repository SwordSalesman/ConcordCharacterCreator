#!/usr/bin/env node
// Claude Code PreToolUse hook: stops agents pushing to or merging into `production`, which deploys the live site.
// Humans are unaffected; this only sees commands Claude runs through its Bash tool.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PROD = "production";
const input = JSON.parse(readFileSync(0, "utf8"));
const command = input.tool_input?.command ?? "";
const cwd = input.cwd ?? process.cwd();

function run(cmd, args) {
	try {
		return execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
	} catch {
		return null;
	}
}

function deny(reason) {
	console.log(JSON.stringify({
		hookSpecificOutput: {
			hookEventName: "PreToolUse",
			permissionDecision: "deny",
			permissionDecisionReason: `${reason} Agents never push or merge to production (AGENTS.md). Ask the user to do it.`,
		},
	}));
	process.exit(0);
}

// Skip env assignments and wrappers so `FOO=1 git push` and `sudo git push` are still seen.
const WRAPPERS = new Set(["sudo", "command", "env", "exec", "time", "nohup"]);
function commandStart(tokens) {
	let i = 0;
	while (i < tokens.length && (WRAPPERS.has(tokens[i]) || /^\w+=/.test(tokens[i]))) i++;
	return i;
}
const isBin = (token, name) => token === name || token?.endsWith(`/${name}`);

// Split on shell separators so a word in one command can't trip a check on another.
for (const segment of command.split(/&&|\|\||[;|\n]/)) {
	const tokens = segment.trim().split(/\s+/).filter(Boolean);
	const start = commandStart(tokens);

	if (isBin(tokens[start], "git")) {
		// Skip git's global options; -C changes which repo the current branch is read from.
		let i = start + 1;
		let repoDir = null;
		while (tokens[i]?.startsWith("-")) {
			if (tokens[i] === "-C") repoDir = tokens[++i];
			else if (tokens[i] === "-c") i++;
			i++;
		}
		const sub = tokens[i];
		const args = tokens.slice(i + 1);
		const currentBranch = () => run("git", [...(repoDir ? ["-C", repoDir] : []), "branch", "--show-current"]);

		if (sub === "push") {
			if (args.some((a) => a === "--all" || a === "--mirror")) deny("Blocked `git push --all/--mirror`.");
			const positional = args.filter((a) => !a.startsWith("-"));
			// Matches production, +production, HEAD:production, :production, refs/heads/production.
			if (positional.slice(1).some((ref) => /^\+?(?:[^:]*:)?(?:refs\/heads\/)?production$/.test(ref))) {
				deny("Blocked a push to the production branch.");
			}
			if (positional.length <= 1 && currentBranch() === PROD) deny("Blocked a push from the production branch.");
		}
		if ((sub === "merge" || sub === "pull") && currentBranch() === PROD) {
			deny(`Blocked \`git ${sub}\` while on the production branch.`);
		}
	}

	if (isBin(tokens[start], "gh") && tokens[start + 1] === "pr" && tokens[start + 2] === "merge") {
		const VALUE_FLAGS = new Set(["-R", "--repo", "-t", "--subject", "-b", "--body", "-F", "--body-file", "-A", "--author-email", "--match-head-commit"]);
		const args = tokens.slice(start + 3);
		let selector = null;
		let repo = null;
		for (let i = 0; i < args.length; i++) {
			if (args[i] === "-R" || args[i] === "--repo") repo = args[i + 1];
			if (VALUE_FLAGS.has(args[i])) i++;
			else if (!args[i].startsWith("-") && !selector) selector = args[i];
		}
		const base = run("gh", ["pr", "view", ...(selector ? [selector] : []), ...(repo ? ["-R", repo] : []), "--json", "baseRefName", "-q", ".baseRefName"]);
		// Fail closed: if the base can't be confirmed, don't risk a production merge.
		if (base === null) deny("Blocked `gh pr merge`: could not confirm the PR's base branch.");
		if (base === PROD) deny("Blocked merging a PR into production.");
	}
}
