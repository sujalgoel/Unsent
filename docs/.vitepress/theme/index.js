import DefaultTheme from 'vitepress/theme';
import { h } from 'vue';
import HeroDemo from './HeroDemo.vue';
import './custom.css';

// The default theme, with a demo of an agent at work beside the home hero.
export default {
	extends: DefaultTheme,
	Layout() {
		return h(DefaultTheme.Layout, null, {
			'home-hero-image': () => h(HeroDemo),
		});
	},
};
