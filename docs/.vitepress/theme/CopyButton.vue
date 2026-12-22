<script setup>
import { onBeforeUnmount, ref } from 'vue';

// A red button that copies its text and says so.
const props = defineProps({
	text: { type: String, required: true },
	label: { type: String, default: 'Copy' },
});
const shown = ref(props.label);
let timer;

async function copy() {
	try {
		await navigator.clipboard.writeText(props.text);
		shown.value = 'Copied';
	} catch {
		// no clipboard access (plain http, or the browser said no)
		shown.value = 'Select it to copy';
	}
	clearTimeout(timer);
	timer = setTimeout(() => {
		shown.value = props.label;
	}, 2000);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
	<button type="button" class="copy" @click="copy">
		<span aria-live="polite">{{ shown }}</span>
	</button>
</template>

<style scoped>
.copy {
	min-width: 112px;
	min-height: 48px;
	padding: 0 24px;
	border-radius: 8px;
	font-size: 17px;
	font-weight: 600;
	color: #fff;
	background: #c8102e;
	transition: background-color 0.2s;
}

.copy:hover {
	background: #a90d26;
}
</style>
