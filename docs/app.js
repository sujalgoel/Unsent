// The agent prompt has one home, agent-setup.md: show its text block here.
const prompt = document.getElementById('prompt');

fetch('agent-setup.md')
	.then((r) =>
		r.ok ? r.text() : Promise.reject(new Error(String(r.status))),
	)
	.then((md) => {
		const block = /```text\n([\s\S]*?)```/.exec(md);
		prompt.textContent = block ? block[1].trim() : md;
	})
	.catch(() => {
		prompt.innerHTML =
			'The prompt is in <a href="agent-setup.md">agent-setup.md</a>.';
	});

// Copy buttons: the big one copies the prompt, the small ones the command beside them.
for (const button of document.querySelectorAll('.copy')) {
	button.addEventListener('click', () => {
		const source =
			button.dataset.copy === 'prompt'
				? prompt
				: button.parentElement.querySelector('code');
		navigator.clipboard.writeText(source.textContent.trim()).then(
			() => {
				const label = button.textContent;
				button.textContent = 'Copied';
				button.dataset.done = '';
				setTimeout(() => {
					button.textContent = label;
					delete button.dataset.done;
				}, 1600);
			},
			() => {
				// no clipboard access: select the text so it can be copied by hand
				const range = document.createRange();
				range.selectNodeContents(source);
				getSelection().removeAllRanges();
				getSelection().addRange(range);
			},
		);
	});
}
