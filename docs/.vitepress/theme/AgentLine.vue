<script setup>
import CopyButton from './CopyButton.vue';
import { SETUP_LINE } from './setup-line.js';

// The setup line in the hero: what people came for, with its one red button.
// Every other part, split at the backticks, is a command.
const parts = SETUP_LINE.split('`');
</script>

<template>
	<div class="agent-setup">
		<p class="label">Paste this into Claude Code, Cursor or Codex</p>
		<div class="row">
			<p class="line">
				<component
					:is="i % 2 ? 'code' : 'span'"
					v-for="(part, i) in parts"
					:key="i"
					>{{ part }}</component
				>
			</p>
			<CopyButton :text="SETUP_LINE" />
		</div>
	</div>
</template>

<style scoped>
.agent-setup {
	max-width: 600px;
	margin-top: 30px;
	padding: 20px 22px 22px;
	border-radius: 10px;
	color: var(--card-ink);
	background: var(--card);
	box-shadow: 0 16px 0 -7px var(--drop);
}

.label {
	font-weight: 600;
}

.row {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	gap: 16px 20px;
	margin-top: 10px;
}

.line {
	flex: 1 1 280px;
	min-width: 0;
	font-family: var(--vp-font-family-mono);
	font-size: 15px;
	line-height: 1.6;
	overflow-wrap: anywhere;
}

code {
	font-family: inherit;
	font-weight: 600;
	color: var(--command);
}
</style>
