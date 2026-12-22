import DefaultTheme from 'vitepress/theme';
import HomePage from './HomePage.vue';
import './custom.css';

// The default theme, plus the home page that docs/index.md uses.
export default {
	extends: DefaultTheme,
	enhanceApp({ app }) {
		app.component('HomePage', HomePage);
	},
};
