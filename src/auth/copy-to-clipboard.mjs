import { execFileSync } from 'node:child_process';

// Put text on the clipboard on macOS. Returns false (and says why) elsewhere,
// so the caller can still print the link.
export function copyToClipboard(text) {
	if (process.platform !== 'darwin') return false;
	try {
		execFileSync('pbcopy', { input: text });
		return true;
	} catch (e) {
		console.error(`Could not copy the link to the clipboard: ${e.message}`);
		return false;
	}
}
