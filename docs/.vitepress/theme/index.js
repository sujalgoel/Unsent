import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import AgentLine from './AgentLine.vue';
import HeroDemo from './HeroDemo.vue';
import './custom.css';

// The default theme, with the one-line setup under the home headline and a
// demo of an agent at work beside it.
export default {
	extends: DefaultTheme,
	Layout() {
		return h(DefaultTheme.Layout, null, {
			'home-hero-info-after': () => h(AgentLine),
			'home-hero-image': () => h(HeroDemo),
		});
	},
};
