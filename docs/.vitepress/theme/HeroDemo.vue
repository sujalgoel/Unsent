<script setup>
// The hero's right side: what using it with an agent looks like.
</script>

<template>
	<figure
		class="demo"
		aria-label="Example: asking an agent what needs a reply"
	>
		<div class="bar"><span></span><span></span><span></span>Your agent</div>
		<div class="chat">
			<p class="you">What needs a reply from me today?</p>
			<p class="run">
				<span>gmail</span> search "is:unread newer_than:1d
				-category:promotions"
			</p>
			<p class="agent">
				Three threads, across work and personal. I drafted a reply to
				each, inside its thread.
			</p>
			<p class="run">
				<span>gmail</span> draft work --reply 19f1f… --body-file
				reply.txt
			</p>
			<p class="agent">
				They're in Gmail Drafts. Read them and press Send when you're
				happy.
			</p>
		</div>
		<figcaption>Emails sent by the agent: <strong>0</strong></figcaption>
	</figure>
</template>

<style scoped>
.demo {
	margin: 0;
	width: min(100%, 440px);
	border-radius: 12px;
	background: var(--vp-c-bg-soft);
	border: 1px solid var(--vp-c-divider);
	box-shadow: 0 24px 60px -30px rgb(0 0 0 / 0.55);
	overflow: hidden;
	text-align: left;
}

.bar {
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 10px 14px;
	font-size: 12px;
	color: var(--vp-c-text-2);
	border-bottom: 1px solid var(--vp-c-divider);
}

.bar span {
	width: 10px;
	height: 10px;
	border-radius: 50%;
	background: var(--vp-c-divider);
}

.bar span:last-of-type {
	margin-right: 6px;
}

.chat {
	display: grid;
	gap: 10px;
	padding: 16px;
	font-size: 14px;
	line-height: 1.5;
}

.chat p {
	margin: 0;
}

.you {
	justify-self: end;
	max-width: 85%;
	padding: 8px 12px;
	border-radius: 12px 12px 2px 12px;
	background: var(--vp-c-brand-soft);
	color: var(--vp-c-text-1);
}

.agent {
	max-width: 92%;
	color: var(--vp-c-text-1);
}

.run {
	font-family: var(--vp-font-family-mono);
	font-size: 12px;
	color: var(--vp-c-text-2);
	padding: 6px 10px;
	border-radius: 6px;
	background: var(--vp-c-bg);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.run span {
	color: var(--vp-c-brand-1);
}

figcaption {
	padding: 10px 16px;
	font-size: 12px;
	color: var(--vp-c-text-2);
	border-top: 1px dashed var(--vp-c-divider);
}

figcaption strong {
	color: var(--airmail-red-text);
}
</style>
