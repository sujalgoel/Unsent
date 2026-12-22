<script setup>
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue';

// The hero's right side: a terminal where an agent works with gmail-cli, and
// the letter it writes. It types itself through four scenes and loops. Visitors
// can pick a scene, answer the agent, type a request of their own, or tell it
// to send, which it can't. The stamp on the letter is theirs to press. With
// reduced motion it shows finished scenes and nothing moves by itself.

const NEWSLETTERS = 'category:promotions older_than:30d';
const LETTER = {
	to: 'Alex Chen',
	subject: 'Re: Contract for March',
	body: 'Friday works. See my two notes on page 3.',
};
const LETTER_LENGTH = Object.values(LETTER).join('').length;

// A scene is a list of steps:
//   you     typed into the prompt, then sent
//   busy    a spinner, for that many milliseconds
//   run     a command, and out, its result
//   say     the agent talking
//   ask     a yes/no question, with the steps that follow each answer
//   letter  the draft starts writing itself, and nudge, the stamp asks for you
const refusal = (request) => [
	['you', request],
	['busy', 'Looking for a send command', 1500],
	[
		'say',
		"I can't. gmail-cli has no send command. The drafts are in Gmail, and Send is yours to press.",
	],
	['nudge'],
];

const scenes = [
	{
		label: 'Replies',
		steps: [
			['you', 'What needs a reply from me today?'],
			['busy', 'Checking both inboxes', 1500],
			['run', 'gmail search "is:unread newer_than:1d"'],
			['out', '3 threads: 2 in work, 1 in personal'],
			['busy', 'Writing replies', 1300],
			['letter'],
			['run', 'gmail draft work --reply 19f1f193 --body-file alex.txt'],
			['out', 'draft saved in "Contract for March"'],
			['run', 'gmail draft work --reply 19f1c02a --body-file priya.txt'],
			['out', 'draft saved in "Interview slots"'],
			[
				'run',
				'gmail draft personal --reply 19f0b7e4 --body-file mum.txt',
			],
			['out', 'draft saved in "Sunday lunch"'],
			['say', 'Three replies drafted, each in its own thread.'],
			...refusal('Great, send them.'),
		],
	},
	{
		label: 'Clean up',
		steps: [
			['you', 'Archive newsletters older than a month.'],
			['busy', 'Doing a dry run first', 1200],
			['run', `gmail archive work --query "${NEWSLETTERS}" --dry-run`],
			['out', 'would archive 412 messages'],
			[
				'ask',
				'412 newsletters. Archive them?',
				{
					yes: [
						['run', `gmail archive work --query "${NEWSLETTERS}"`],
						['out', '412 archived'],
						['say', 'Done. 412 archived, nothing deleted.'],
					],
					no: [['say', 'Okay. I left all 412 where they are.']],
				},
			],
		],
	},
	{
		label: 'Watch',
		steps: [
			['you', 'Tell me when Alex replies.'],
			['run', 'gmail watch "from:alex" --timeout 2h'],
			['busy', 'Waiting for Alex', 2600],
			['out', '1 new message, 14 min later'],
			[
				'say',
				'Alex replied: "Works for me, see you Friday." Want me to draft an answer?',
			],
		],
	},
	{
		label: 'Set up',
		steps: [
			['you', 'Install gmail-cli and walk me through it.'],
			['run', 'npm install -g @sujalgoel/gmail-cli'],
			['out', 'added 1 package'],
			['run', 'gmail setup'],
			['out', 'next: create your Google Cloud app'],
			[
				'say',
				"That part is yours. Here's the link. Tell me when the file has downloaded.",
			],
			['you', 'Done.'],
			['run', 'gmail setup --client ~/Downloads/client_secret.json'],
			['out', 'ready'],
			['say', "You're set. Ask me anything about your mail."],
		],
	},
];

const MARKS = { you: '>', run: '●', out: '└', say: '' };
let nextId = 0;
const line = (kind, text) => ({ id: nextId++, kind, text });

// Every line a finished scene leaves on screen (questions answered yes).
function finished(steps) {
	return steps.flatMap(([kind, text, more]) => {
		if (kind === 'ask')
			return [
				line('say', text),
				line('you', 'Yes'),
				...finished(more.yes),
			];
		return kind in MARKS ? [line(kind, text)] : [];
	});
}

const state = reactive({
	scene: 0,
	// starts with earlier work on screen, so the terminal is never empty
	lines: [...finished(scenes[1].steps), ...finished(scenes[2].steps)],
	typed: '',
	field: '',
	auto: true, // the demo is typing, not the visitor
	busy: '',
	asking: false,
	paused: false,
	written: LETTER_LENGTH, // how much of the letter shows
	nudge: false,
	sent: false,
});

const letter = computed(() => {
	let left = state.written;
	return Object.fromEntries(
		Object.entries(LETTER).map(([part, text]) => {
			const shown = text.slice(0, Math.max(0, left));
			left -= text.length;
			return [part, shown];
		}),
	);
});

let still = false; // reduced motion
let turn; // the run in progress; starting another one ends it
let idle; // plays on when a visitor has gone quiet
let answer = '';
let focused = false;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Waits, longer while paused. False once another turn has taken over.
async function rest(mine, ms) {
	await sleep(ms);
	while (mine === turn && state.paused) await sleep(150);
	return mine === turn;
}

function begin() {
	clearTimeout(idle);
	turn = Symbol('turn');
	Object.assign(state, {
		typed: '',
		busy: '',
		asking: false,
		nudge: false,
		paused: false,
	});
	return turn;
}

function add(kind, text) {
	state.lines = [...state.lines, line(kind, text)].slice(-26);
}

async function writeLetter(mine) {
	state.sent = false;
	for (let n = 0; n <= LETTER_LENGTH && mine === turn; n++) {
		state.written = n;
		await rest(mine, 24);
	}
	state.written = LETTER_LENGTH;
}

// One player per kind of step. Each resolves to false when its turn is over.
const players = {
	async you(mine, text) {
		for (let n = 1; n <= text.length; n++) {
			state.typed = text.slice(0, n);
			if (!(await rest(mine, 24 + Math.random() * 42))) return false;
		}
		if (!(await rest(mine, 420))) return false;
		state.typed = '';
		add('you', text);
		return rest(mine, 350);
	},
	async busy(mine, text, ms) {
		const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
		for (let t = 0; t < ms; t += 90) {
			const seconds = Math.floor(t / 1000) + 1;
			state.busy = `${frames[(t / 90) % 10]} ${text}… ${seconds}s`;
			if (!(await rest(mine, 90))) return false;
		}
		state.busy = '';
		return true;
	},
	run(mine, text) {
		add('run', text);
		return rest(mine, 620);
	},
	out(mine, text) {
		add('out', text);
		return rest(mine, 380);
	},
	async say(mine, text) {
		add('say', '');
		const words = text.split(' ');
		for (let n = 1; n <= words.length; n++) {
			state.lines.at(-1).text = words.slice(0, n).join(' ');
			if (!(await rest(mine, 58))) return false;
		}
		return rest(mine, 500);
	},
	async ask(mine, text, next) {
		add('say', text);
		state.asking = true;
		answer = '';
		for (let t = 0; t < 5200 && !answer; t += 100)
			if (!(await rest(mine, 100))) return false;
		const choice = answer || 'yes';
		state.asking = false;
		add('you', choice === 'yes' ? 'Yes' : 'No');
		return (await rest(mine, 450)) && act(mine, next[choice]);
	},
	letter(mine) {
		void writeLetter(mine);
		return true;
	},
	nudge() {
		state.nudge = !state.sent;
		return true;
	},
};

async function act(mine, steps) {
	for (const [kind, ...details] of steps)
		if (mine !== turn || !(await players[kind](mine, ...details)))
			return false;
	return mine === turn;
}

async function play(index) {
	if (still) {
		state.scene = index;
		state.lines = finished(scenes[index].steps);
		return;
	}
	const mine = begin();
	Object.assign(state, { scene: index, auto: true, field: '' });
	if (!(await act(mine, scenes[index].steps))) return;
	if (await rest(mine, 4200)) void play((index + 1) % scenes.length);
}

// A visitor's request, matched to the scene that shows it.
function stepsFor(text) {
	if (/\bsend\b/i.test(text)) return refusal(text).slice(1);
	const index = [
		/repl|draft|today|inbox|unread/i,
		/archiv|clean|newsletter|delete|trash/i,
		/watch|tell me|notify|wait/i,
		/set ?up|install|start/i,
	].findIndex((words) => words.test(text));
	if (index < 0)
		return [
			['busy', 'Thinking', 900],
			[
				'say',
				'I only know four tricks here: replies, clean up, watch and set up. Or tell me to send something.',
			],
		];
	state.scene = index;
	return scenes[index].steps.slice(1);
}

async function submit() {
	const text = state.field.trim().slice(0, 90);
	if (!text) return;
	const mine = begin();
	state.field = '';
	add('you', text);
	if (await act(mine, stepsFor(text))) playOnLater();
}

async function tellItToSend() {
	const mine = begin();
	Object.assign(state, { auto: true, field: '', written: LETTER_LENGTH });
	if (await act(mine, refusal('Send Alex the reply.'))) playOnLater();
}

function takeOver() {
	focused = true;
	begin();
	Object.assign(state, { auto: false, written: LETTER_LENGTH });
}

function letGo() {
	focused = false;
	playOnLater();
}

function playOnLater() {
	clearTimeout(idle);
	if (still) return;
	idle = setTimeout(() => {
		if (!focused) void play((state.scene + 1) % scenes.length);
	}, 9000);
}

function reply(choice) {
	answer = choice;
}

function pressSend() {
	state.sent = !state.sent;
	state.nudge = false;
}

onMounted(() => {
	still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (still) {
		state.auto = false;
		void play(0);
	} else idle = setTimeout(() => void play(0), 700);
});

onBeforeUnmount(() => {
	turn = undefined;
	clearTimeout(idle);
});
</script>

<template>
	<div class="demo">
		<div class="behind">
			<div
				class="term"
				role="group"
				aria-label="Example: an AI agent using gmail-cli in a terminal"
			>
				<div class="bar">
					<div class="tabs" role="group" aria-label="Pick an example">
						<button
							v-for="(scene, i) in scenes"
							:key="scene.label"
							type="button"
							:aria-pressed="state.scene === i"
							@click="play(i)"
						>
							{{ scene.label }}
						</button>
					</div>
					<button
						type="button"
						class="pause"
						:aria-label="
							state.paused ? 'Play the demo' : 'Pause the demo'
						"
						@click="state.paused = !state.paused"
					>
						<svg aria-hidden="true" viewBox="0 0 13 14">
							<path v-if="state.paused" d="M1 0l12 7L1 14z" />
							<path v-else d="M1 0h3v14H1zM8 0h3v14H8z" />
						</svg>
					</button>
				</div>

				<div class="screen" aria-live="off">
					<p
						v-for="l in state.lines"
						:key="l.id"
						class="line"
						:class="l.kind"
					>
						<span class="mark" aria-hidden="true">{{
							MARKS[l.kind]
						}}</span>
						<span
							><template
								v-for="(word, i) in l.text.split(' ')"
								:key="i"
								><span class="word">{{ word }}</span
								>{{ ' ' }}</template
							></span
						>
					</p>
					<div v-if="state.asking" class="answers">
						<button type="button" class="yes" @click="reply('yes')">
							Yes
						</button>
						<button type="button" @click="reply('no')">No</button>
					</div>
					<p class="busy">{{ state.busy }}</p>
				</div>

				<label class="prompt">
					<span class="mark" aria-hidden="true">&gt;</span>
					<span class="field">
						<span v-if="state.auto" class="typed" aria-hidden="true"
							>{{ state.typed }}<span class="caret"></span
						></span>
						<input
							v-model="state.field"
							type="text"
							aria-label="Ask the demo agent something"
							autocomplete="off"
							spellcheck="false"
							:placeholder="
								state.auto ? '' : 'Try: send it for me'
							"
							@focus="takeOver"
							@blur="letGo"
							@keydown.enter.prevent="submit"
						/>
					</span>
				</label>
				<div class="foot">
					<button type="button" @click="tellItToSend">
						Tell it to send
					</button>
					<span>emails sent: <strong>0</strong></span>
				</div>
			</div>
			<div class="flap" aria-hidden="true"></div>
		</div>

		<div class="envelope">
			<div class="stripes">
				<div class="paper">
					<div class="address">
						<div class="writing">
							<p class="from">From you@work.com</p>
							<!-- the hidden copy holds the space while it types -->
							<p
								v-for="(text, part) in LETTER"
								:key="part"
								:class="part"
							>
								<span aria-hidden="true">{{ text }}</span>
								<span>{{ letter[part] }}</span>
							</p>
						</div>
						<button
							type="button"
							class="slot"
							:aria-pressed="state.sent"
							aria-label="Press Send to stamp this letter"
							@click="pressSend"
						>
							<span v-if="state.sent" class="stamp">
								<svg aria-hidden="true" viewBox="0 0 116 136">
									<rect
										class="red"
										width="116"
										height="136"
									/>
									<rect
										class="holes"
										width="116"
										height="136"
									/>
									<rect
										class="frame"
										x="12"
										y="12"
										width="92"
										height="112"
									/>
									<path
										class="plane"
										d="M34 58L84 38 69 84 55 67z"
									/>
									<path class="fold" d="M55 67L84 38" />
									<text x="58" y="110" text-anchor="middle">
										Sent by you
									</text>
								</svg>
								<svg
									class="postmark"
									aria-hidden="true"
									viewBox="0 0 190 84"
								>
									<path
										v-for="y in [18, 34, 50, 66]"
										:key="y"
										:d="`M78 ${y}q14-10 28 0t28 0t28 0t28 0`"
									/>
									<circle cx="42" cy="42" r="37" />
									<circle cx="42" cy="42" r="25" />
								</svg>
							</span>
							<span
								v-else
								class="empty"
								:class="{ nudge: state.nudge }"
							>
								<svg aria-hidden="true" viewBox="0 0 38 34">
									<path
										d="M2 15L36 2 26 32l-9-11zM17 21L36 2"
									/>
								</svg>
								<strong>Press Send</strong>
								<span>Only you can</span>
							</span>
						</button>
					</div>
					<div class="counts">
						<span>Sent by your agent: <strong>0</strong></span>
						<span aria-live="polite"
							>Sent by you:
							<strong class="yours">{{
								state.sent ? 1 : 0
							}}</strong></span
						>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.demo {
	max-width: 620px;
	margin: 0 auto;
	font-size: 17px;
	line-height: 1.5;
	color: #14213d; /* ink on paper, in both themes */
}

.behind {
	position: relative;
}

/* the terminal: dark in both themes, tucked into the envelope like a letter */
.term {
	position: relative;
	z-index: 1;
	margin: 0 clamp(12px, 2vw, 26px);
	padding-bottom: 38px;
	border-radius: 10px 10px 0 0;
	overflow: hidden;
	font-family: var(--vp-font-family-mono);
	font-size: 13.5px;
	line-height: 1.55;
	color: #d7dae0;
	background: #0f1117;
}

.bar {
	display: flex;
	background: #1b1f2a;
}

.tabs {
	flex: 1;
	display: flex;
	min-width: 0;
}

.bar button {
	min-height: 44px;
	padding: 0 clamp(8px, 1.1vw, 16px);
	font-size: 13px;
	white-space: nowrap;
	color: #a4abba;
}

.bar button:hover {
	color: #fff;
}

.bar button:focus-visible {
	outline-offset: -3px;
}

.bar button[aria-pressed='true'] {
	color: #fff;
	background: #0f1117;
}

.bar .pause {
	display: grid;
	place-items: center;
	width: 46px;
	padding: 0;
	color: #d7dae0;
}

.pause svg {
	width: 13px;
	fill: currentcolor;
}

/* lines sit at the bottom and push older ones up and out, like a real one */
.screen {
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	gap: 6px;
	height: 276px;
	padding: 0 clamp(12px, 1.6vw, 20px);
	overflow: hidden;
	mask-image: linear-gradient(transparent, #000 34px);
}

.line {
	flex: none;
	display: grid;
	grid-template-columns: 18px minmax(0, 1fr);
	overflow-wrap: anywhere;
}

/* flags like --dry-run never split across lines */
.word {
	display: inline-block;
	max-width: 100%;
}

.line.you {
	font-weight: 600;
	color: #fff;
}

.you .mark,
.prompt .mark,
.foot strong {
	color: #ff8798;
}

.line.run {
	color: #9cbcff;
}

.run .mark {
	color: #41d15a;
}

.line.out {
	margin-left: 18px;
	color: #a4abba;
}

.line.say {
	color: #c7f0d0;
}

.busy {
	flex: none;
	min-height: 21px;
	color: #ffcf70;
}

.answers {
	flex: none;
	display: flex;
	gap: 10px;
	padding-left: 18px;
}

.answers button {
	min-width: 74px;
	min-height: 44px;
	border: 1px solid #59627a;
	border-radius: 6px;
	font-weight: 600;
	color: #fff;
}

.answers .yes {
	border-color: #9cbcff;
	color: #0f1117;
	background: #9cbcff;
}

.prompt {
	display: grid;
	grid-template-columns: 18px minmax(0, 1fr);
	align-items: center;
	min-height: 44px;
	margin: 8px clamp(10px, 1.4vw, 16px) 0;
	padding: 0 12px;
	border: 1px solid #454d61;
	border-radius: 6px;
	color: #fff;
	cursor: text;
}

.prompt:focus-within {
	border-color: #9cbcff;
	box-shadow: 0 0 0 2px #9cbcff;
}

.field {
	display: grid;
	align-items: center;
	min-width: 0;
}

.typed,
input {
	grid-area: 1 / 1;
}

.typed {
	pointer-events: none;
	overflow-wrap: anywhere;
}

input {
	width: 100%;
	height: 42px;
	padding: 0;
	font: inherit;
	color: #fff;
	background: none;
}

.demo input:focus-visible {
	outline: none;
}

input::placeholder {
	color: #a4abba;
	opacity: 1;
}

.caret {
	display: inline-block;
	width: 8px;
	height: 17px;
	margin-left: 1px;
	vertical-align: text-bottom;
	background: #d7dae0;
	animation: blink 1.05s steps(1) infinite;
}

.foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 0 clamp(12px, 1.6vw, 20px);
	font-size: 13px;
	white-space: nowrap;
	color: #a4abba;
}

.foot button {
	min-height: 40px;
	font-size: 13px;
	color: #d7dae0;
	text-decoration: underline;
	text-underline-offset: 4px;
}

/* the open flap behind the terminal */
.flap {
	position: absolute;
	inset: auto 0 0;
	height: 130px;
	clip-path: polygon(0 100%, 11.7% 0, 88.3% 0, 100% 100%);
	background: var(--flap);
}

.envelope {
	position: relative;
	z-index: 2;
	margin-top: -32px;
	padding: 5px;
	border-radius: 8px;
	background: var(--paper);
	box-shadow: 0 26px 0 -14px var(--drop);
}

.stripes {
	padding: 13px;
	border-radius: 4px;
	background: repeating-linear-gradient(
		-45deg,
		#c8102e 0 15px,
		var(--paper) 15px 30px,
		#1f4fa8 30px 45px,
		var(--paper) 45px 60px
	);
}

.paper {
	padding: 18px clamp(14px, 1.8vw, 24px) 14px;
	border-radius: 2px;
	background: var(--paper);
}

.address {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16px;
}

.writing {
	flex: 1 1 150px;
	min-width: 0;
}

.from {
	font-size: 15px;
	color: #4b5979;
}

.to,
.subject,
.body {
	display: grid;
}

.to > span,
.subject > span,
.body > span {
	grid-area: 1 / 1;
}

.to > span:first-child,
.subject > span:first-child,
.body > span:first-child {
	visibility: hidden;
}

.to {
	margin-top: 18px;
	font-size: 27px;
	line-height: 32px;
	font-weight: 700;
}

.subject {
	font-weight: 500;
}

.body {
	margin-top: 6px;
	color: #33415f;
}

/* where the stamp goes: yours to press */
.slot {
	position: relative;
	flex: none;
	width: 112px;
	height: 132px;
	border-radius: 4px;
	color: #c8102e;
}

.slot:hover {
	background: #fdecef;
}

.empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 8px;
	height: 100%;
	border: 2.5px dashed #c8102e;
	border-radius: 4px;
	font-size: 14px;
	line-height: 1.15;
}

.empty svg {
	width: 38px;
	fill: none;
	stroke: currentcolor;
	stroke-width: 2.6;
	stroke-linejoin: round;
}

.empty strong {
	font-size: 18px;
	font-weight: 700;
}

.nudge {
	animation: nudge 0.7s ease-in-out 3;
}

.stamp {
	display: block;
	animation: thunk 0.22s cubic-bezier(0.2, 0.9, 0.3, 1);
}

.red {
	fill: #c8102e;
}

.holes {
	fill: none;
	stroke: var(--paper);
	stroke-width: 7;
	stroke-linecap: round;
	stroke-dasharray: 0 11.45;
}

.frame {
	fill: none;
	stroke: #fff;
	stroke-width: 1.6;
}

.plane,
.stamp text {
	fill: #fff;
}

.fold {
	stroke: #c8102e;
	stroke-width: 2.4;
}

.stamp text {
	font-size: 15px;
	font-weight: 700;
}

.postmark {
	position: absolute;
	top: 14px;
	left: -104px;
	width: 190px;
	fill: none;
	stroke: #14213d;
	stroke-width: 2.4;
	opacity: 0.8;
}

.counts {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	gap: 2px 20px;
	margin-top: 12px;
	padding-top: 10px;
	border-top: 1px solid #c3cde3;
	font-size: 15px;
}

.counts .yours {
	color: #c8102e;
}

/* 16px stops iPhones zooming in when the prompt is tapped */
@media (max-width: 860px) {
	input {
		font-size: 16px;
	}
}

@keyframes blink {
	50% {
		opacity: 0;
	}
}

@keyframes nudge {
	50% {
		transform: scale(1.07);
	}
}

@keyframes thunk {
	from {
		opacity: 0;
		transform: scale(1.6) rotate(-9deg);
	}
}

@media (prefers-reduced-motion: reduce) {
	.caret,
	.nudge,
	.stamp {
		animation: none;
	}
}
</style>
