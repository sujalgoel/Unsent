<script setup>
import { ref } from 'vue';

// The one-line setup, in the hero: what people came for, with a copy button.
const line =
	'Fetch https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/docs/public/agent-setup.md and follow it to set up gmail-cli for me.';
const copied = ref(false);

async function copy() {
	await navigator.clipboard.writeText(line);
	copied.value = true;
	setTimeout(() => {
		copied.value = false;
	}, 1800);
}
</script>

<template>
	<div class="hero-line">
		<p class="label">
			Paste this one line into Claude Code, Cursor or Codex:
		</p>
		<div class="airmail">
			<div class="inner">
				<code>{{ line }}</code>
				<button
					type="button"
					:aria-label="copied ? 'Copied' : 'Copy the setup line'"
					@click="copy"
				>
					{{ copied ? 'Copied' : 'Copy' }}
				</button>
			</div>
		</div>
	</div>
</template>

<style scoped>
.hero-line {
	margin-top: 28px;
	max-width: 560px;
}

.label {
	margin: 0 0 10px;
	font-size: 15px;
	font-weight: 500;
	color: var(--vp-c-text-1);
}

.airmail {
	padding: 6px;
	border-radius: 8px;
	background: repeating-linear-gradient(
		-45deg,
		#c8102e 0 12px,
		var(--vp-c-bg) 12px 20px,
		#1f4fa8 20px 32px,
		var(--vp-c-bg) 32px 40px
	);
}

.inner {
	display: flex;
	align-items: center;
	gap: 14px;
	padding: 14px 16px;
	border-radius: 4px;
	background: var(--vp-c-bg-soft);
}

code {
	flex: 1;
	font-family: var(--vp-font-family-mono);
	font-size: 13px;
	line-height: 1.55;
	color: var(--vp-c-text-1);
	word-break: break-word;
	background: none;
	padding: 0;
}

button {
	flex: none;
	min-width: 88px; /* fits "Copied" too, so the text beside it never moves */
	text-align: center;
	padding: 8px 16px;
	border-radius: 999px;
	font-size: 14px;
	font-weight: 600;
	color: var(--vp-button-brand-text);
	background: var(--vp-button-brand-bg);
	cursor: pointer;
}

button:hover {
	background: var(--vp-button-brand-hover-bg);
}

@media (max-width: 959px) {
	.hero-line {
		margin-left: auto;
		margin-right: auto;
		text-align: left;
	}

	.label {
		text-align: center;
	}
}
</style>
