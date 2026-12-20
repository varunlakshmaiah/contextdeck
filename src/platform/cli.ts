/**
 * Which command-line tool is running in the front terminal: the sub-context for terminals, like a browser's tab.
 * Pure functions over `ps` output, so every OS adapter only has to find the tab's tty or the terminal's pid.
 */

/** Terminal app ids (macOS bundle ids, Windows exe names, Linux WM_CLASS / app ids). */
export const TERMINALS = [
	"com.apple.Terminal", "com.googlecode.iterm2", "com.mitchellh.ghostty", "dev.warp.Warp-Stable", "net.kovidgoyal.kitty",
	"org.alacritty", "com.github.wez.wezterm", "co.zeit.hyper",
	"windowsterminal.exe", "wezterm-gui.exe", "alacritty.exe",
	"gnome-terminal-server", "org.gnome.terminal", "org.gnome.ptyxis", "konsole", "org.kde.konsole", "kitty", "alacritty",
	"org.wezfurlong.wezterm", "tilix", "xterm", "foot", "terminator",
];

export interface PsRow { pid: number; ppid: number; tty: string; stat: string; args: string }

/** Parses `ps -A -o pid=,ppid=,tty=,stat=,args=`. */
export function parsePs(out: string): PsRow[] {
	const rows: PsRow[] = [];
	for (const line of out.split("\n")) {
		const m = /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(\S+)\s+(.+)$/.exec(line);
		if (m) rows.push({ pid: Number(m[1]), ppid: Number(m[2]), tty: m[3], stat: m[4], args: m[5].trim() });
	}
	return rows;
}

const SHELLS = new Set(["sh", "bash", "zsh", "fish", "dash", "ksh", "tcsh", "csh", "nu", "pwsh", "login", "xonsh", "elvish"]);
const RUNTIMES = /^(node|bun|deno|ruby|perl|java|python[\d.]*)$/;
const WRAPPERS = new Set(["npx", "bunx", "pnpx", "uvx", "sudo", "env", "nohup", "time", "exec"]);

/**
 * The tool a command line runs: "/opt/homebrew/bin/claude" → claude, "node …/codex/bin/codex.js" → codex,
 * "npx -y @scope/tool" → tool. Undefined for a shell.
 */
export function cliName(args: string): string | undefined {
	// shortcut: splits on spaces, so a path containing spaces mis-parses; fine for installed CLIs.
	const parts = args.split(/\s+/).filter(Boolean);
	const base = (s: string) => (s.replace(/^-/, "").split("/").pop() ?? "").replace(/\.(m?js|cjs|ts|py|rb)$/, "").toLowerCase();
	let i = 0;
	while (i < parts.length) {
		const b = base(parts[i]);
		const next = i + 1 < parts.length;
		if ((WRAPPERS.has(b) || RUNTIMES.test(b)) && next) {
			i++;
			while (i < parts.length && parts[i].startsWith("-")) i++;
			continue;
		}
		return b && !SHELLS.has(b) && /^[\w.-]+$/.test(b) ? b : undefined;
	}
	return undefined;
}

/**
 * The CLI in front: foreground processes (`+` in stat) of the tab's tty, or else under the terminal's pid.
 * Takes the outermost non-shell one, so Claude Code running `npm test` is still "claude".
 * Several tabs running different tools (only known by pid): the window title picks one, or undefined.
 */
export function foregroundCli(rows: PsRow[], at: { tty?: string; pid?: number; title?: string }): string | undefined {
	const byPid = new Map(rows.map((r) => [r.pid, r]));
	let inTab: (r: PsRow) => boolean;
	if (at.tty) {
		const tty = at.tty.replace(/^\/dev\//, "");
		inTab = (r) => r.tty === tty;
	} else if (at.pid) {
		const under = (r: PsRow) => { for (let p = r.ppid, n = 0; p > 1 && n < 64; p = byPid.get(p)?.ppid ?? 0, n++) if (p === at.pid) return true; return false; };
		inTab = under;
	} else return undefined;
	const named = new Map<number, string>();
	for (const r of rows) {
		if (!r.stat.includes("+") || !inTab(r)) continue;
		const name = cliName(r.args);
		if (name) named.set(r.pid, name);
	}
	const hasNamedAncestor = (r: PsRow) => { for (let p = r.ppid, n = 0; p > 1 && n < 64; p = byPid.get(p)?.ppid ?? 0, n++) if (named.has(p)) return true; return false; };
	const outer = [...new Set([...named].filter(([pid]) => !hasNamedAncestor(byPid.get(pid)!)).map(([, name]) => name))];
	if (outer.length <= 1) return outer[0];
	const title = (at.title ?? "").toLowerCase();
	const hit = outer.filter((n) => title.includes(n));
	return hit.length === 1 ? hit[0] : undefined;
}
