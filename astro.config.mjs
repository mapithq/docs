// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const group = (label, ar, dir, pages) => ({ label, translations: { ar }, items: pages.map((page) => ({ slug: `${dir}/${page}` })) });

export default defineConfig({
	site: 'https://docs.mapithq.com',
	integrations: [
		starlight({
			title: 'Mapit',
			description: 'Trace any button down to the database.',
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
				ar: { label: 'العربية', lang: 'ar', dir: 'rtl' },
			},
			logo: {
				light: './brand/logos/mapit-lockup.svg',
				dark: './brand/logos/mapit-lockup-on-dark.svg',
				replacesTitle: true,
			},
			favicon: '/favicon.svg',
			head: [
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true } },
				{ tag: 'link', attrs: { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans+Arabic:wght@400;600&family=IBM+Plex+Sans:wght@400;600&display=swap' } },
			],
			customCss: ['./brand/tokens.css', './src/styles/brand.css'],
			expressiveCode: {
				// Code sits on paper-sunken, darker than the theme's own ground: ask for more contrast.
				minSyntaxHighlightingColorContrast: 7,
				styleOverrides: {
					codeBackground: 'var(--paper-sunken)',
					borderColor: 'var(--line)',
					borderRadius: 'var(--radius-md)',
					codeFontFamily: 'var(--font-mono)',
					codeFontSize: '13px',
					codeLineHeight: '20px',
					frames: {
						editorBackground: 'var(--paper-sunken)',
						terminalBackground: 'var(--paper-sunken)',
						terminalTitlebarBackground: 'var(--paper-sunken)',
						editorTabBarBackground: 'var(--paper-raised)',
						editorActiveTabBackground: 'var(--paper-sunken)',
						frameBoxShadowCssValue: 'none',
					},
				},
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/mapithq/mapit-laravel' }],
			sidebar: [
				group('Getting started', 'البداية', 'getting-started', ['installation', 'first-scan', 'reading-the-map', 'editor-links']),
				group('Guides', 'أدلة عملية', 'guides', ['ai-built-project', 'returning-after-months', 'broken-links', 'view-as-role', 'onboarding']),
				group('How it works', 'كيف يعمل', 'how-it-works', ['evidence', 'runtime-and-static', 'privacy', 'what-mapit-reads']),
				group('Reference', 'المرجع', 'reference', ['cli', 'graph-schema', 'node-and-edge-types', 'json-output', 'coverage']),
				group('Accuracy & limitations', 'الدقة والحدود', 'accuracy', ['numbers', 'known-issues']),
				group('Releases', 'الإصدارات', 'releases', ['v0-1-5', 'since-v0-1-4', 'next']),
				group('Project', 'المشروع', 'project', ['changelog', 'roadmap', 'contributing', 'faq']),
			],
		}),
	],
});
