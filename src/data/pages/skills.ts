import {
	type Skill,
	SkillType,
	skillTypeAliases,
	skillTypeLabels,
	skillTypeOrder,
} from '@/data/pages/skills.type';
import { color, getWrapWidth, heading, isNarrowTerminal, muted, wrapStyled } from '@/lib/ansi';
import { commandLink, hintLine, wrapLinked } from '@/lib/command-link';

const MAX_LEVEL = 5;
/** Below this width, skill tables collapse into compact rows without a header. */
const COMPACT_TABLE_WIDTH = 48;
/** Column where category labels start, per list style. */
const CATEGORY_LABEL_COLUMN = { command: 36, token: 24 } as const;

type CategoryListStyle = keyof typeof CATEGORY_LABEL_COLUMN;

export const skills: Skill[] = [
	{
		title: 'JavaScript',
		years: 9,
		level: 5,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: true,
	},
	{
		title: 'Python',
		years: 6,
		level: 5,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: true,
	},
	{
		title: 'TypeScript',
		years: 5,
		level: 5,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: true,
	},
	{
		title: 'CSS',
		years: 9,
		level: 5,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'HTML',
		years: 9,
		level: 5,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'SQL',
		years: 9,
		level: 4,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'Bash',
		years: 5,
		level: 4,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'PHP',
		years: 5,
		level: 4,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'C',
		years: 3,
		level: 3,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'Go',
		years: 2,
		level: 3,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'Matlab',
		years: 2,
		level: 3,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'C++',
		years: 1,
		level: 3,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'Java',
		years: 2,
		level: 2,
		type: SkillType.PROGRAMMING_LANGUAGE,
		featured: false,
	},
	{
		title: 'Vue.js',
		years: 7,
		level: 5,
		type: SkillType.FRAMEWORK,
		featured: true,
	},
	{
		title: 'Express.js',
		years: 6,
		level: 5,
		type: SkillType.FRAMEWORK,
		featured: true,
	},
	{
		title: 'React',
		years: 6,
		level: 5,
		type: SkillType.FRAMEWORK,
		featured: true,
	},
	{
		title: 'Solid.js',
		years: 4,
		level: 5,
		type: SkillType.FRAMEWORK,
		featured: true,
	},
	{
		title: 'Lit',
		years: 2,
		level: 5,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Ionic',
		years: 3,
		level: 4,
		type: SkillType.FRAMEWORK,
		featured: true,
	},
	{
		title: 'Angular',
		years: 4,
		level: 4,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Flask',
		years: 3,
		level: 4,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Tailwind CSS',
		years: 2,
		level: 4,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Capacitor',
		years: 1,
		level: 4,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'NiceGUI',
		years: 1,
		level: 4,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Laravel',
		years: 2,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: true,
	},
	{
		title: 'Django',
		years: 3,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'React Native',
		years: 3,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Astro',
		years: 2,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Nuxt.js',
		years: 2,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Svelte',
		years: 2,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Electron',
		years: 1,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Fastify',
		years: 1,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Nest.js',
		years: 1,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Next.js',
		years: 1,
		level: 3,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'Strapi',
		years: 1,
		level: 2,
		type: SkillType.FRAMEWORK,
		featured: false,
	},
	{
		title: 'MongoDB',
		years: 5,
		level: 5,
		type: SkillType.DATABASE,
		featured: true,
	},
	{
		title: 'SQLite',
		years: 3,
		level: 5,
		type: SkillType.DATABASE,
		featured: false,
	},
	{
		title: 'MySQL',
		years: 5,
		level: 4,
		type: SkillType.DATABASE,
		featured: false,
	},
	{
		title: 'Redis',
		years: 2,
		level: 4,
		type: SkillType.DATABASE,
		featured: false,
	},
	{
		title: 'PostgreSQL',
		years: 2,
		level: 3,
		type: SkillType.DATABASE,
		featured: false,
	},
	{
		title: 'Docker',
		years: 6,
		level: 5,
		type: SkillType.INFRASTRUCTURE,
		featured: true,
	},
	{
		title: 'GitHub',
		years: 7,
		level: 5,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'Nginx',
		years: 3,
		level: 5,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'AWS',
		years: 3,
		level: 4,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'GitHub Actions',
		years: 2,
		level: 4,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'Azure DevOps',
		years: 4,
		level: 3,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'Apache',
		years: 3,
		level: 3,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'Traefik',
		years: 1,
		level: 3,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'Ansible',
		years: 1,
		level: 2,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'Jenkins',
		years: 1,
		level: 2,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'OpenTelemetry',
		years: 1,
		level: 2,
		type: SkillType.INFRASTRUCTURE,
		featured: false,
	},
	{
		title: 'Git',
		years: 7,
		level: 5,
		type: SkillType.TOOL,
		featured: true,
	},
	{
		title: 'npm',
		years: 5,
		level: 5,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Jest',
		years: 4,
		level: 5,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Gemini',
		years: 3,
		level: 5,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Pandas',
		years: 3,
		level: 5,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'ESLint',
		years: 2,
		level: 5,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Klaviyo',
		years: 2,
		level: 5,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Sass',
		years: 2,
		level: 5,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'GraphQL',
		years: 2,
		level: 4,
		type: SkillType.TOOL,
		featured: true,
	},
	{
		title: 'Chart.js',
		years: 6,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Puppeteer',
		years: 4,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Cypress',
		years: 3,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Vite',
		years: 3,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Claude Code',
		years: 2,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Playwright',
		years: 2,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'PyTest',
		years: 2,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Stripe',
		years: 2,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'MCP',
		years: 1,
		level: 4,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Redux',
		years: 3,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Bun',
		years: 2,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'i18next',
		years: 2,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Neovim',
		years: 2,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Payload',
		years: 2,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Prisma',
		years: 2,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Apollo',
		years: 1,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Biome',
		years: 1,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Langchain',
		years: 1,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'PySpark',
		years: 1,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'PyTorch',
		years: 1,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Storybook',
		years: 1,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Vitest',
		years: 1,
		level: 3,
		type: SkillType.TOOL,
		featured: false,
	},
	{
		title: 'Lightspeed',
		years: 2,
		level: 4,
		type: SkillType.ECOMMERCE,
		featured: false,
	},
	{
		title: 'WordPress',
		years: 2,
		level: 3,
		type: SkillType.ECOMMERCE,
		featured: false,
	},
	{
		title: 'CCVShop',
		years: 1,
		level: 2,
		type: SkillType.ECOMMERCE,
		featured: false,
	},
	{
		title: 'Magento',
		years: 1,
		level: 2,
		type: SkillType.ECOMMERCE,
		featured: false,
	},
	{
		title: 'Shopify',
		years: 1,
		level: 2,
		type: SkillType.ECOMMERCE,
		featured: false,
	},
	{
		title: 'WooCommerce',
		years: 1,
		level: 2,
		type: SkillType.ECOMMERCE,
		featured: false,
	},
	{
		title: 'Node.js',
		years: 5,
		level: 5,
		type: SkillType.OTHER,
		featured: true,
	},
	{
		title: 'Windows',
		years: 12,
		level: 4,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'Debian',
		years: 4,
		level: 4,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'Linux',
		years: 4,
		level: 4,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'Ubuntu',
		years: 4,
		level: 4,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'macOS',
		years: 3,
		level: 4,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'Arduino',
		years: 3,
		level: 3,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'Raspberry Pi',
		years: 3,
		level: 3,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'Mikrotik RouterOS',
		years: 1,
		level: 3,
		type: SkillType.OTHER,
		featured: false,
	},
	{
		title: 'Dutch',
		years: 27,
		level: 5,
		type: SkillType.LANGUAGE,
		featured: false,
	},
	{
		title: 'English',
		years: 21,
		level: 5,
		type: SkillType.LANGUAGE,
		featured: false,
	},
	{
		title: 'Polish',
		years: 3,
		level: 2,
		type: SkillType.LANGUAGE,
		featured: false,
	},
];

function stars(level: number): string {
	// ASCII keeps column width stable across fonts/terminals (esp. mobile).
	return color.yellow('*'.repeat(level)) + color.dim('.'.repeat(MAX_LEVEL - level));
}

/** Highest level first, then most years. */
function compareSkills(a: Skill, b: Skill): number {
	return b.level - a.level || b.years - a.years;
}

function skillsOfType(type: SkillType): Skill[] {
	return skills.filter((skill) => skill.type === type);
}

function skillRow(skill: Skill, title: string, yearsWidth: number): string {
	const years = `${skill.years}y`.padStart(yearsWidth);
	return `  ${color.brightWhite(title)}  ${color.dim(years)}  ${stars(skill.level)}`;
}

/** Narrow terminals: compact "Name  9y  *****" rows, truncating long names. */
function renderCompactSkillRows(group: Skill[], yearsWidth: number): string[] {
	const titleWidth = Math.min(
		Math.max(...group.map((skill) => skill.title.length)),
		Math.max(10, getWrapWidth() - yearsWidth - 11),
	);

	return group.map((skill) => {
		const title =
			skill.title.length > titleWidth
				? `${skill.title.slice(0, Math.max(1, titleWidth - 1))}.`
				: skill.title.padEnd(titleWidth);
		return skillRow(skill, title, yearsWidth);
	});
}

function renderSkillTable(group: Skill[], yearsWidth: number): string[] {
	const titleWidth = Math.max(...group.map((skill) => skill.title.length), 'Name'.length);
	const tableYearsWidth = Math.max(yearsWidth, 'Years'.length);

	const header = `  ${color.dim('Name'.padEnd(titleWidth))}  ${color.dim('Years'.padStart(tableYearsWidth))}  ${color.dim('Level')}`;
	const divider = `  ${color.dim('-'.repeat(titleWidth))}  ${color.dim('-'.repeat(tableYearsWidth))}  ${color.dim('-'.repeat(MAX_LEVEL))}`;

	return [
		header,
		divider,
		...group.map((skill) => skillRow(skill, skill.title.padEnd(titleWidth), tableYearsWidth)),
	];
}

function renderSkillRows(group: Skill[]): string[] {
	if (group.length === 0) {
		return [muted('  (no skills in this list)')];
	}

	const yearsWidth = Math.max(...group.map((skill) => `${skill.years}y`.length), 2);

	return getWrapWidth() < COMPACT_TABLE_WIDTH
		? renderCompactSkillRows(group, yearsWidth)
		: renderSkillTable(group, yearsWidth);
}

/** Category name as typed after `skills get`, e.g. `programming-language`. */
function categoryCommandToken(type: SkillType): string {
	return type.toLowerCase().replaceAll('_', '-');
}

/** Every category token, in display order (for completion and the file tree). */
export function skillCategoryTokens(): string[] {
	return skillTypeOrder.map(categoryCommandToken);
}

function renderCategoryEntries(style: CategoryListStyle): string[] {
	const width = getWrapWidth();

	return skillTypeOrder.flatMap((type) => {
		const token = categoryCommandToken(type);
		const count = skillsOfType(type).length;
		const categoryLabel = `${skillTypeLabels[type]} (${count})`;
		const left = style === 'command' ? `skills get ${token}` : token;
		const leftLink = commandLink(`skills get ${token}`, color.yellow, left);

		// Stack on narrow screens so long tokens don't overflow.
		if (isNarrowTerminal() || left.length + 4 + categoryLabel.length > width) {
			return [`  ${leftLink}`, muted(`    ${categoryLabel}`)];
		}

		const pad = ' '.repeat(Math.max(2, CATEGORY_LABEL_COLUMN[style] - left.length));
		return [
			`  ${leftLink}${pad}${color.brightWhite(skillTypeLabels[type])}  ${color.dim(`(${count})`)}`,
		];
	});
}

export function listTopSkills(): string[] {
	const top = skills.filter((skill) => skill.featured).sort(compareSkills);

	return [
		heading('Skills'),
		...wrapStyled('Featured skills below. Full lists are per category.', muted),
		'',
		color.brightCyan('Top skills'),
		...renderSkillRows(top),
		'',
		color.brightCyan('Categories'),
		...wrapStyled('Run: skills get <category>', muted),
		'',
		...renderCategoryEntries('command'),
		'',
		hintLine('Also: skills get categories'),
	];
}

export function listSkillCategories(): string[] {
	return [
		heading('Skill categories'),
		...wrapStyled('Use any of these with: skills get <category>', muted),
		'',
		...renderCategoryEntries('token'),
		'',
		`${muted('Example: ')}${commandLink('skills get frameworks', muted)}`,
	];
}

function listCategory(type: SkillType): string[] {
	return [
		heading(`Skills · ${skillTypeLabels[type]}`),
		'',
		...renderSkillRows(skillsOfType(type).sort(compareSkills)),
		'',
		...wrapLinked('Back: skills list  |  skills get categories', muted, [
			'skills list',
			'skills get categories',
		]),
	];
}

/** Match a category by alias/token (`frameworks`, `programming-language`) or by its label. */
function resolveCategory(query: string): SkillType | undefined {
	const q = query.trim().toLowerCase();
	const token = q.replaceAll(' ', '-');

	if (Object.hasOwn(skillTypeAliases, token)) {
		return skillTypeAliases[token];
	}

	return skillTypeOrder.find((type) => skillTypeLabels[type].toLowerCase() === q);
}

export function showSkillCategory(query: string): string[] | null {
	const type = resolveCategory(query);
	return type ? listCategory(type) : null;
}
