<script setup>
import { withBase } from 'vitepress';
import AgentLine from './AgentLine.vue';
import CopyButton from './CopyButton.vue';
import HeroDemo from './HeroDemo.vue';
import { SETUP_LINE } from './setup-line.js';

// The home page, top to bottom. Two colours carry meaning all the way down:
// red is you, blue is your agent. The slot holds the install commands.

const asks = [
	{
		say: 'What needs a reply from me today, across all my accounts?',
		run: 'gmail search',
		get: 'One list from every inbox, newest first.',
	},
	{
		say: 'Archive newsletters older than a month. Show me the list first.',
		run: 'gmail archive --dry-run',
		get: 'What would move. Nothing has moved yet.',
	},
	{
		say: 'Draft replies to the three clients waiting on me.',
		run: 'gmail draft --reply',
		get: 'Three drafts in Gmail, each inside its own thread.',
	},
	{
		say: 'Label everything from the bank, and show me what that would catch.',
		run: 'gmail filter-test',
		get: 'How much of your existing mail the filter would catch.',
	},
	{
		say: 'Tell me the moment Alex replies.',
		run: 'gmail watch',
		get: 'The message, when it lands. It can wait up to 24 hours.',
	},
	{
		say: 'Back up my work mail before I clean it up.',
		run: 'gmail backup',
		get: 'Every message as an .eml file on your disk, plus its labels.',
	},
];

const steps = [
	{
		who: 'agent',
		title: 'Installs gmail-cli',
		text: 'From npm, Homebrew, or as one file with no Node needed.',
	},
	{
		who: 'you',
		title: 'Make a Google Cloud app',
		text: 'Create a project, turn on the Gmail API, publish the app and download one file. Your agent hands you each link.',
	},
	{
		who: 'you',
		title: 'Press Allow for each account',
		text: "Google will say the app isn't verified. That's expected: the app is yours.",
	},
	{
		who: 'agent',
		title: 'Proves it works',
		text: 'It runs a search and shows you your three latest senders and subjects.',
	},
];
</script>

<template>
	<div class="home">
		<div class="hero">
			<svg
				class="waves"
				aria-hidden="true"
				viewBox="0 0 1440 900"
				preserveAspectRatio="xMaxYMid slice"
			>
				<path
					v-for="row in 12"
					:key="row"
					:d="`M800 ${50 + row * 70}q60-46 120 0t120 0t120 0t120 0t120 0t120 0`"
				/>
			</svg>
			<div class="hero-row">
				<div class="hero-words">
					<h1>
						<span class="line-one"
							>Give your AI agent your Gmail.</span
						>
						<span>Keep the Send button.</span>
					</h1>
					<p class="tagline">
						It searches every account, clears the inbox and writes
						your replies as drafts. There is no send command, so a
						reply waits in Gmail until you press Send.
					</p>
					<AgentLine />
					<p class="time">
						About 10 minutes, once. Most of that is making your own
						Google Cloud app, which is why there's no gmail-cli
						server in the middle.
						<a href="#setup">See the steps</a> or
						<a href="#limits">read what it can't do</a>.
					</p>
				</div>
				<HeroDemo class="hero-demo" />
			</div>
		</div>

		<section id="ask" class="wide">
			<h2>Then just ask</h2>
			<p class="intro">
				Your words become one command, and you see what comes back.
			</p>
			<table class="asks">
				<thead>
					<tr>
						<th scope="col">You say</th>
						<th scope="col">It runs</th>
						<th scope="col">You get</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="ask in asks" :key="ask.run">
						<th scope="row">{{ ask.say }}</th>
						<td>
							<code>{{ ask.run }}</code>
						</td>
						<td>{{ ask.get }}</td>
					</tr>
				</tbody>
			</table>
		</section>

		<section id="route" class="wide">
			<h2>There is no gmail-cli server</h2>
			<p class="intro">
				Mail goes from Google to your computer, then to the agent you
				picked. This is the whole route.
			</p>
			<div class="route">
				<div class="stop">
					<div class="rail" aria-hidden="true"></div>
					<div class="disc gmail">
						<svg aria-hidden="true" viewBox="0 0 44 32">
							<rect x="4" y="3" width="36" height="26" rx="4" />
							<path d="M6 7l16 11L38 7" />
						</svg>
					</div>
					<div class="words">
						<h3>Gmail</h3>
						<p>
							gmail-cli asks Google directly, through the official
							Gmail API and an app only you own.
						</p>
					</div>
				</div>
				<div class="stop">
					<div class="rail" aria-hidden="true"></div>
					<div class="disc computer">
						<svg aria-hidden="true" viewBox="0 0 44 32">
							<rect x="7" y="2" width="30" height="20" rx="3" />
							<path d="M2 29h40" />
						</svg>
					</div>
					<div class="words">
						<h3>Your computer</h3>
						<p>
							Logins stay in a file only you can read, or in your
							Keychain. Every change is written to a log you can
							open.
						</p>
					</div>
				</div>
				<div class="stop">
					<div class="disc agent">
						<svg aria-hidden="true" viewBox="0 0 44 32">
							<path d="M7 5l11 11L7 27M23 27h14" />
						</svg>
					</div>
					<div class="words">
						<h3>The agent you picked</h3>
						<p>
							It gets the mail it asks for, marked as untrusted
							text. Its model provider sees that mail too.
						</p>
					</div>
				</div>
			</div>
		</section>

		<section id="limits" class="limits">
			<div class="wide">
				<h2>What it can touch, and what it can't</h2>
				<div class="cards">
					<div class="card">
						<h3>It reads</h3>
						<ul>
							<li>
								Search results, threads and attachments, in
								every account you link
							</li>
							<li>New mail, while it watches for a reply</li>
							<li>A whole mailbox, when you ask for a backup</li>
						</ul>
					</div>
					<div class="card">
						<h3>It changes</h3>
						<ul>
							<li>Archive, labels, stars, read and unread</li>
							<li>
								Trash and spam. Gmail empties Trash after 30
								days
							</li>
							<li>Filters, signatures and drafts</li>
						</ul>
						<p>
							All of these have a dry run, and your agent is told
							to show you first.
						</p>
					</div>
					<div class="card never">
						<h3>It has no command for</h3>
						<ul>
							<li>Sending mail</li>
							<li>Filters that forward, or auto-forwarding</li>
							<li>Turning on the vacation reply</li>
							<li>Calendar invitations</li>
						</ul>
					</div>
				</div>
				<div class="promise">
					<div>
						<h3>Where that promise stops</h3>
						<p>
							Google has no permission for drafts that doesn't
							also allow sending. The no-send rule lives in
							gmail-cli's code, so any program that can read
							<code>~/.config/gmail</code> could send as you.
							Treat those files like passwords.
							<a :href="withBase('/guide/never-sends')"
								>How the rule works</a
							>
						</p>
					</div>
					<div class="locks">
						<p>
							Have Google enforce it: link the account read-only
						</p>
						<pre><code>gmail link --read-only</code></pre>
						<p>
							Or make just your agent
							<a :href="withBase('/guide/mcp#lock-it-down')"
								>read-only</a
							>
						</p>
						<pre><code>claude mcp add gmail -e GMAIL_READ_ONLY=1 -- gmail mcp</code></pre>
					</div>
				</div>
			</div>
		</section>

		<section id="setup" class="wide">
			<div class="setup-head">
				<div>
					<h2>Set up once, in about 10 minutes</h2>
					<p class="intro">
						Your agent does the typing. Two steps need you, because
						they happen in your Google account.
					</p>
				</div>
				<CopyButton :text="SETUP_LINE" label="Copy the setup line" />
			</div>
			<ol class="steps">
				<li v-for="(step, i) in steps" :key="i" :class="step.who">
					<p class="who">
						{{ i + 1 }}.
						{{ step.who === 'you' ? 'You' : 'Your agent' }}
					</p>
					<h3>{{ step.title }}</h3>
					<p>{{ step.text }}</p>
				</li>
			</ol>
			<div class="install">
				<h3>Prefer the terminal?</h3>
				<div class="vp-doc"><slot /></div>
			</div>
		</section>

		<footer>
			<div class="stripe" aria-hidden="true"></div>
			<div class="footer-row">
				<span>MIT licensed. No send command.</span>
				<nav aria-label="Project">
					<a href="https://github.com/sujalgoel/gmail-cli"
						>Read the source</a
					>
					<a
						href="https://github.com/sujalgoel/gmail-cli/blob/main/CHANGELOG.md"
						>Changelog</a
					>
					<a href="https://github.com/sujalgoel/gmail-cli/issues"
						>Report a bug</a
					>
				</nav>
			</div>
		</footer>
	</div>
</template>

<style scoped>
.home {
	--page: #fff;
	--ink: #14213d;
	--soft: #33415f;
	--line: #d3dbed;
	--blue-text: #1f4fa8;
	--red-text: #c8102e;
	--blue: #1f4fa8;
	--red: #c8102e;
	--hero: #1f4fa8;
	--wave: #2a5bbb;
	--lede: #e4ecff;
	--drop: #173c82;
	--card: #fff;
	--card-ink: #14213d;
	--command: #1f4fa8;
	--paper: #fff;
	--flap: #c4d3f2;
	--band: #14213d;
	--panel: #1f3158;
	--code: #0b1429;

	font-size: 17px;
	line-height: 1.55;
	color: var(--ink);
	background: var(--page);
	overflow-x: clip;
}

/* the same page at night */
.dark .home {
	--page: #0c1322;
	--ink: #e9eefb;
	--soft: #b3bfd9;
	--line: #2a3654;
	--blue-text: #8fb0f5;
	--red-text: #ff8798;
	--blue: #4c7de0;
	--red: #e2384f;
	--hero: #142c63;
	--wave: #1b397b;
	--lede: #d2ddf7;
	--drop: #0c1b40;
	--card: #0c1322;
	--card-ink: #e9eefb;
	--command: #9cbcff;
	--paper: #e6ecf9;
	--flap: #8ea6d8;
	--band: #151f39;
	--panel: #202d50;
	--code: #0a101d;
}

.home :deep(:focus-visible) {
	outline: 3px solid currentcolor;
	outline-offset: 3px;
}

.wide {
	max-width: 1360px;
	margin: 0 auto;
	padding: clamp(56px, 6.4vw, 96px) clamp(20px, 4.5vw, 64px);
}

h2 {
	font-size: clamp(30px, 3vw, 42px);
	line-height: 1.1;
	font-weight: 700;
	letter-spacing: -0.015em;
}

h3 {
	font-size: 22px;
	line-height: 1.3;
	font-weight: 700;
}

.intro {
	max-width: 50em;
	margin-top: 12px;
	font-size: 19px;
	color: var(--soft);
	text-wrap: pretty;
}

/* the hero reaches up under the navbar, which is clear on this page */
.hero {
	position: relative;
	overflow: hidden;
	margin-top: calc(var(--vp-nav-height) * -1);
	padding-top: var(--vp-nav-height);
	color: #fff;
	background: var(--hero);
}

/* the wavy lines of a postmark */
.waves {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	fill: none;
	stroke: var(--wave);
	stroke-width: 13;
}

.hero-row {
	position: relative;
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 48px 56px;
	max-width: 1360px;
	margin: 0 auto;
	padding: clamp(24px, 3vw, 44px) clamp(20px, 4.5vw, 64px)
		clamp(56px, 5.4vw, 80px);
}

.hero-words {
	flex: 1 1 460px;
	min-width: 0;
}

.hero-demo {
	flex: 1 1 440px;
	min-width: 0;
}

h1 {
	font-size: clamp(35px, 4.15vw, 60px);
	line-height: 1.05;
	font-weight: 700;
	letter-spacing: -0.02em;
}

h1 span {
	display: block;
}

.line-one {
	text-wrap: balance;
}

.tagline {
	max-width: 32em;
	margin-top: 22px;
	font-size: 20px;
	line-height: 1.5;
	color: var(--lede);
	text-wrap: pretty;
}

.time {
	max-width: 35em;
	margin-top: 26px;
	color: var(--lede);
	text-wrap: pretty;
}

.time a {
	font-weight: 600;
	color: #fff;
	text-decoration: underline;
}

.time a:hover {
	text-decoration-thickness: 3px;
}

/* what you say, what it runs, what you get */
.asks {
	width: 100%;
	margin-top: 28px;
	text-align: left;
	line-height: 1.4;
}

.asks th,
.asks td {
	padding: 18px 24px 18px 0;
	border-bottom: 1px solid var(--line);
	vertical-align: middle;
}

.asks tr > :last-child {
	padding-right: 0;
}

.asks thead th {
	padding-top: 0;
	padding-bottom: 12px;
	border-bottom: 3px solid var(--ink);
	font-weight: 600;
}

.asks thead th:nth-child(1) {
	width: 44%;
	color: var(--red-text);
	border-color: var(--red-text);
}

.asks thead th:nth-child(2) {
	width: 24%;
	color: var(--blue-text);
	border-color: var(--blue-text);
}

.asks tbody th {
	font-size: 20px;
	font-weight: 600;
}

.asks td {
	color: var(--soft);
}

.asks code {
	font-family: var(--vp-font-family-mono);
	font-size: 15px;
	color: var(--blue-text);
}

/* Gmail, your computer, your agent: three stops on an airmail rail */
#route {
	padding-top: 0;
}

.route {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	margin-top: 36px;
}

.stop {
	position: relative;
}

.rail {
	position: absolute;
	top: 34px;
	left: 40px;
	right: -40px;
	height: 12px;
	/* the offsets start a whole stripe just clear of the first disc */
	background: repeating-linear-gradient(
		135deg,
		var(--blue) 0 6.1px,
		var(--page) 6.1px 18.1px,
		var(--red) 18.1px 31.1px,
		var(--page) 31.1px 43.1px,
		var(--blue) 43.1px 50px
	);
}

.disc {
	position: relative;
	display: grid;
	place-items: center;
	width: 80px;
	height: 80px;
	border-radius: 50%;
	color: #fff;
	box-shadow: 0 0 0 7px var(--page);
}

.disc svg {
	width: 55%;
	fill: none;
	stroke: currentcolor;
	stroke-width: 3.8;
	stroke-linecap: round;
	stroke-linejoin: round;
}

.disc.gmail {
	color: var(--page);
	background: var(--ink);
}

.disc.computer {
	background: var(--red);
}

.disc.agent {
	background: var(--blue);
}

.words {
	padding: 18px 40px 0 0;
}

.words p {
	margin-top: 4px;
	color: var(--soft);
	text-wrap: pretty;
}

/* what it reads, changes and can't do */
.limits {
	color: #fff;
	background: var(--band);
}

.cards {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
	gap: 24px;
	margin-top: 32px;
}

.card {
	padding: 24px 26px 28px;
	border-radius: 10px;
	background: var(--panel);
}

.card.never {
	background: #c8102e;
}

.card h3,
.promise h3 {
	font-size: 24px;
}

.card ul {
	margin: 14px 0 0;
	padding: 0;
	list-style: none;
}

.card li + li,
.card p {
	margin-top: 10px;
}

.card p {
	font-weight: 600;
}

.promise {
	display: flex;
	flex-wrap: wrap;
	gap: 28px 56px;
	margin-top: 44px;
}

.promise > div {
	flex: 1 1 440px;
	min-width: 0;
}

.promise h3 + p {
	max-width: 36em;
	margin-top: 10px;
	font-size: 18px;
	color: #dfe6f7;
	text-wrap: pretty;
}

.promise code {
	font-family: var(--vp-font-family-mono);
	font-size: 0.89em;
}

.promise a {
	color: #fff;
	text-decoration: underline;
}

.promise a:hover {
	text-decoration-thickness: 3px;
}

.locks p {
	font-weight: 600;
}

.locks pre {
	margin: 6px 0 14px;
	padding: 13px 16px;
	border-radius: 8px;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
	background: var(--code);
}

/* setup: a stripe per step, red for yours and blue for your agent's */
.setup-head {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: 20px 40px;
}

.steps {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
	gap: 36px 28px;
	margin: 40px 0 0;
	padding: 0;
	list-style: none;
}

.steps li::before {
	content: '';
	display: block;
	height: 26px;
	margin-bottom: 14px;
	clip-path: polygon(22px 0, 100% 0, calc(100% - 22px) 100%, 0 100%);
	background: var(--blue);
}

.steps li.you::before {
	background: var(--red);
}

.who {
	font-weight: 600;
	color: var(--blue-text);
}

.you .who {
	color: var(--red-text);
}

.steps h3 {
	margin: 2px 0 6px;
	line-height: 1.2;
}

.steps h3 + p {
	color: var(--soft);
}

.install {
	margin-top: 52px;
}

/* the install commands stay a dark terminal in both themes */
.install :deep(.vp-code-group) {
	--vp-code-block-bg: #0f1117;
	--vp-code-tab-bg: #0f1117;
	--vp-code-tab-divider: #2c3140;
	--vp-code-tab-text-color: #b4bccd;
	--vp-code-tab-active-text-color: #fff;
	--vp-code-tab-hover-text-color: #fff;
	--vp-code-tab-active-bar-color: #fff;
	--vp-code-copy-code-bg: #1b1f2a;
	--vp-code-copy-code-hover-bg: #262b39;
	--vp-code-copy-code-border-color: #59627a;
	--vp-code-copy-code-hover-border-color: #59627a;
	--vp-code-copy-code-active-text: #fff;
}

.install :deep(.vp-code span) {
	color: var(--shiki-dark, #fff) !important;
}

.install :deep(p) {
	color: var(--soft);
}

.stripe {
	height: 14px;
	background: repeating-linear-gradient(
		-45deg,
		var(--red) 0 16px,
		var(--page) 16px 32px,
		var(--blue) 32px 48px,
		var(--page) 48px 64px
	);
}

.footer-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 4px 32px;
	max-width: 1360px;
	margin: 0 auto;
	padding: 22px clamp(20px, 4.5vw, 64px) 30px;
}

.footer-row nav {
	display: flex;
	flex-wrap: wrap;
	gap: 0 26px;
	font-weight: 500;
}

.footer-row a {
	display: flex;
	align-items: center;
	min-height: 44px;
	color: var(--blue-text);
	text-decoration: underline;
}

.footer-row a:hover {
	color: var(--red-text);
}

/* below three columns the route runs down the page, words beside each stop */
@media (max-width: 1000px) {
	.route {
		grid-template-columns: minmax(0, 1fr);
	}

	.stop {
		display: grid;
		grid-template-columns: 60px minmax(0, 1fr);
		column-gap: 22px;
		padding-bottom: 38px;
	}

	.stop:last-child {
		padding-bottom: 0;
	}

	.disc {
		width: 60px;
		height: 60px;
	}

	.rail {
		top: 30px;
		bottom: -30px;
		left: 25px;
		right: auto;
		width: 10px;
		height: auto;
		background: repeating-linear-gradient(
			135deg,
			var(--red) 0 6px,
			var(--page) 6px 11px,
			var(--blue) 11px 17px,
			var(--page) 17px 22px
		);
	}

	.words {
		padding: 2px 0 0;
	}
}

/* once the demo drops below the words, the postmark goes with it */
@media (max-width: 1055px) {
	.waves {
		top: auto;
		height: 46%;
	}
}

/* and each request stacks: what you say, what it runs, what you get */
@media (max-width: 700px) {
	.asks thead {
		display: none;
	}

	.asks,
	.asks tbody,
	.asks tr,
	.asks th,
	.asks td {
		display: block;
	}

	.asks tbody th {
		padding: 20px 0 6px;
		border: 0;
	}

	.asks td {
		padding: 0 0 2px;
		border: 0;
	}

	.asks td:last-child {
		padding-bottom: 20px;
		border-bottom: 1px solid var(--line);
	}
}
</style>
