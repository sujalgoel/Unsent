<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

// The hero's right side: a terminal where you ask your agent for something and
// watch it run gmail-cli. It types itself out and loops through three scenes;
// the chips pick one. With reduced motion it just shows the finished scene.
const scenes = [
	{
		label: 'Replies',
		lines: [
			{ kind: 'you', text: 'What needs a reply from me today?' },
			{
				kind: 'run',
				text: 'gmail search "is:unread newer_than:1d -category:promotions"',
			},
			{ kind: 'out', text: '3 threads · work 2 · personal 1' },
			{
				kind: 'run',
				text: 'gmail draft work --reply 19f1f193 --body-file reply.txt',
			},
			{ kind: 'out', text: 'draft saved in thread 19f1f193' },
			{
				kind: 'agent',
				text: 'Three replies drafted, each inside its thread. Read them in Gmail and press Send.',
			},
		],
	},
	{
		label: 'Clean up',
		lines: [
			{ kind: 'you', text: 'Archive newsletters older than a month.' },
			{
				kind: 'run',
				text: 'gmail archive work --query "category:promotions older_than:30d" --dry-run',
			},
			{ kind: 'out', text: 'would archive 412 messages' },
			{ kind: 'agent', text: '412 newsletters. Archive them?' },
			{ kind: 'you', text: 'Yes.' },
			{
				kind: 'run',
				text: 'gmail archive work --query "category:promotions older_than:30d"',
			},
			{ kind: 'agent', text: 'Done. 412 archived, nothing deleted.' },
		],
	},
	{
		label: 'Watch',
		lines: [
			{ kind: 'you', text: 'Tell me when Alex replies.' },
			{ kind: 'run', text: 'gmail watch "from:alex" --timeout 2h' },
			{ kind: 'out', text: '1 new message, 14 min later' },
			{
				kind: 'agent',
				text: 'Alex replied: "Works for me, see you Friday." Want me to draft an answer?',
			},
		],
	},
];

const current = ref(0);
const shown = ref([]); // lines on screen, the last one possibly half typed
let timer;
let stopped = false;

const wait = (ms) => new Promise((r) => (timer = setTimeout(r, ms)));

async function play(index) {
	const token = Symbol('run');
	play.token = token;
	current.value = index;
	shown.value = [];
	for (const line of scenes[index].lines) {
		if (play.token !== token || stopped) return;
		const typed = line.kind === 'you' || line.kind === 'run';
		shown.value.push({ ...line, text: typed ? '' : line.text });
		const target = shown.value[shown.value.length - 1];
		if (typed)
			for (const ch of line.text) {
				if (play.token !== token || stopped) return;
				target.text += ch;
				shown.value = [...shown.value];
				await wait(line.kind === 'you' ? 38 : 16);
			}
		await wait(line.kind === 'agent' ? 900 : 450);
	}
	await wait(3500);
	if (play.token === token && !stopped)
		void play((index + 1) % scenes.length);
}

function pick(index) {
	clearTimeout(timer);
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		current.value = index;
		shown.value = scenes[index].lines.map((l) => ({ ...l }));
		return;
	}
	void play(index);
}

onMounted(() => pick(0));
onBeforeUnmount(() => {
	stopped = true;
	clearTimeout(timer);
});

// Before the page's script runs (and for search engines): the first scene, complete.
shown.value = scenes[0].lines.map((l) => ({ ...l }));
</script>

<template>
	<figure
		class="term"
		aria-label="Example: an AI agent using gmail-cli in a terminal"
	>
		<div class="bar">
			<span class="dot red"></span><span class="dot yellow"></span
			><span class="dot green"></span>
			<span class="title">~ agent</span>
		</div>
		<div class="screen" aria-live="off">
			<p
				v-for="(line, i) in shown"
				:key="current + '-' + i"
				:class="line.kind"
			>
				<span v-if="line.kind === 'you'" class="prompt">&gt; </span>
				<span v-else-if="line.kind === 'run'" class="prompt">● </span>
				<span v-else-if="line.kind === 'out'" class="prompt">⎿ </span>
				<span v-else class="prompt">◆ </span>{{ line.text
				}}<span
					v-if="
						i === shown.length - 1 &&
						(line.kind === 'you' || line.kind === 'run')
					"
					class="caret"
				></span>
			</p>
		</div>
		<div class="foot">
			<div class="scenes" role="tablist" aria-label="Pick an example">
				<button
					v-for="(s, i) in scenes"
					:key="s.label"
					type="button"
					role="tab"
					:aria-selected="i === current"
					:class="{ on: i === current }"
					@click="pick(i)"
				>
					{{ s.label }}
				</button>
			</div>
			<span class="sent">emails sent: <strong>0</strong></span>
		</div>
	</figure>
</template>

<style scoped>
/* a terminal: dark in both site themes */
.term {
	--t-bg: #0f1117;
	--t-bar: #171a22;
	--t-line: #262a35;
	--t-text: #d7dae0;
	--t-dim: #7d8494;
	--t-you: #ffffff;
	--t-run: #8fb3ff;
	--t-agent: #c7f0d0;
	margin: 0;
	width: min(100%, 500px);
	border-radius: 12px;
	background: var(--t-bg);
	border: 1px solid var(--t-line);
	box-shadow: 0 30px 70px -30px rgb(0 0 0 / 0.7);
	overflow: hidden;
	text-align: left;
	font-family: var(--vp-font-family-mono);
}

.bar {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 11px 14px;
	background: var(--t-bar);
	border-bottom: 1px solid var(--t-line);
}

.dot {
	width: 12px;
	height: 12px;
	border-radius: 50%;
}

.red {
	background: #ff5f57;
}

.yellow {
	background: #febc2e;
}

.green {
	background: #28c840;
}

.title {
	margin-left: 10px;
	font-size: 12px;
	color: var(--t-dim);
}

/* fixed height: lines appearing never move the page */
.screen {
	height: 300px;
	overflow: hidden;
	padding: 16px 18px;
	font-size: 13px;
	line-height: 1.6;
	color: var(--t-text);
}

.screen p {
	margin: 0 0 8px;
	white-space: pre-wrap;
	word-break: break-word;
}

.prompt {
	color: var(--t-dim);
}

.you {
	color: var(--t-you);
	font-weight: 500;
}

.you .prompt {
	color: #ff6b7f;
}

.run {
	color: var(--t-run);
}

.run .prompt {
	color: #28c840;
}

.out {
	color: var(--t-dim);
	padding-left: 18px;
}

.agent {
	color: var(--t-agent);
}

.caret {
	display: inline-block;
	width: 7px;
	height: 1.1em;
	margin-left: 1px;
	vertical-align: text-bottom;
	background: var(--t-text);
	animation: blink 1s steps(1) infinite;
}

@keyframes blink {
	50% {
		opacity: 0;
	}
}

.foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
	padding: 10px 14px;
	border-top: 1px solid var(--t-line);
	background: var(--t-bar);
}

.scenes {
	display: flex;
	gap: 6px;
}

.scenes button {
	padding: 4px 10px;
	border-radius: 999px;
	font: 12px var(--vp-font-family-mono);
	color: var(--t-dim);
	border: 1px solid var(--t-line);
	cursor: pointer;
}

.scenes button:hover {
	color: var(--t-text);
}

.scenes button.on {
	color: var(--t-bg);
	background: #8fb3ff;
	border-color: #8fb3ff;
}

.scenes button:focus-visible {
	outline: 2px solid #8fb3ff;
	outline-offset: 2px;
}

.sent {
	font-size: 12px;
	color: var(--t-dim);
}

.sent strong {
	color: #ff6b7f;
}

@media (prefers-reduced-motion: reduce) {
	.caret {
		animation: none;
	}
}
</style>
