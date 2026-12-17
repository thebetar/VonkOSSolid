import { collectionListPage, findEntry, listItemId } from '@/data/pages/list-page';
import {
	accent,
	collapseWhitespace,
	color,
	heading,
	label,
	link,
	muted,
	strong,
	wrapIndented,
	wrapStyled,
} from '@/lib/ansi';
import type { ListPage } from '@/lib/paginate';

export interface ExperienceEntry {
	id: string;
	name: string;
	title: string;
	skills: string[];
	location: string;
	startDate: string;
	endDate: string;
	/** Sort key YYYY-MM */
	sortDate: string;
	summary: string;
	description: string;
	link: string;
}

export const experience: ExperienceEntry[] = [
	{
		id: 'lab-digital',
		name: 'Lab Digital',
		title: 'Senior Full Stack Engineer',
		skills: ['Next.js', 'GraphQL', 'Fastify', 'TypeScript', 'Node.js', 'AWS'],
		location: 'Utrecht, Utrecht, Nederland',
		startDate: 'Oct 2026',
		endDate: 'Now',
		sortDate: '2026-10',
		summary:
			"At Lab Digital, I work as a senior full stack engineer on various projects for Lab Digital's customers.",
		description: collapseWhitespace(`
			At Lab Digital, I work as a senior full stack engineer on various projects for Lab Digital's customers.
			I use Next.js, GraphQL, Fastify, TypeScript, Node.js and AWS to build these projects.
			Within this role I am responsible for the technical development of these customer projects and how they are implemented.
		`),
		link: 'https://www.labdigital.nl/',
	},
	{
		id: 'mikrocloud',
		name: 'Mikrocloud',
		title: 'Lead Full Stack Developer',
		skills: ['Laravel', 'Nuxt.js', 'AWS', 'MySQL', 'Mikrotik RouterOS', 'PHP', 'Stripe', 'Docker'],
		location: 'Remote - Naas, Kildare, Ireland',
		startDate: 'July 2025',
		endDate: 'Oct 2026',
		sortDate: '2025-07',
		summary:
			'Lead developer on an SD-WAN platform for Mikrotik RouterOS devices (Laravel/Vapor, Nuxt.js, AWS).',
		description: collapseWhitespace(`
			At Mikrocloud, I worked as the lead developer responsible for the technical decisions and infrastructure of an SD-WAN platform that helps users manage Mikrotik RouterOS devices.
			The backend was built with Laravel on AWS Lambda via Laravel Vapor, using a microservices architecture with SQS for inter-service communication, and the frontend with Nuxt.js. I also wrote scripts in the RouterOS scripting language to configure routers remotely.
			Within this role I was responsible for the technical development of the platform, its architecture and infrastructure.
		`),
		link: 'https://www.mikrocloud.com/',
	},
	{
		id: 'wisepim',
		name: 'WISEPIM',
		title: 'Full Stack Developer',
		skills: ['Next.js', 'Django'],
		location: 'Enschede, Overijssel, Nederland',
		startDate: 'Oct 2024',
		endDate: 'Oct 2026',
		sortDate: '2024-10',
		summary:
			'At WISEPIM, I worked as a full stack developer on both the frontend and the backend of their PIM.',
		description: collapseWhitespace(`
			At WISEPIM, I worked as a full stack developer on both the frontend and the backend of their PIM.
			WISEPIM is an AI company that improves product data. The PIM enriches catalogs so products are easier to find, search, and sell, and publishes that content to shops and marketplaces.
			The platform was built with Next.js and Django. Within this role I was responsible for the technical development of the frontend and the backend and how they were implemented.
		`),
		link: 'https://wisepim.com/',
	},
	{
		id: 'webshopimporter',
		name: 'Webshopimporter',
		title: 'Lead Full Stack Developer',
		skills: ['PHP', 'Laravel', 'MySQL', 'Docker', 'Linux'],
		location: 'Remote - Enschede, Overijssel, Nederland',
		startDate: 'Sep 2024',
		endDate: 'Oct 2026',
		sortDate: '2024-09',
		summary:
			'At Webshopimporter, I was the lead developer managing the entire application that synchronises supplier data to different e-commerce platforms.',
		description: collapseWhitespace(`
			At Webshopimporter, I was the lead developer managing the entire application that synchronises supplier data to different e-commerce platforms. The platform uses CodeIgniter and Laravel. I also managed the hosting on a Linux server with Docker.
			A large part of the work was complex data mapping. Supplier data arrived in many different structures, and I had to map those large datasets onto the product models of the e-commerce platforms so the catalogues stayed in sync.
			Within this role I made the architectural decisions for the application and was responsible for how those mappings and the rest of the platform were implemented.
		`),
		link: 'https://www.webshopimporter.com/',
	},
	{
		id: 'swiftsync',
		name: 'Swiftsync',
		title: 'Full Stack Developer',
		skills: ['Django', 'NiceGUI', 'Playwright', 'Pandas', 'CCVShop', 'WordPress'],
		location: 'Remote - Enschede, Overijssel, Nederland',
		startDate: 'Sep 2024',
		endDate: 'Oct 2026',
		sortDate: '2024-09',
		summary:
			'Custom client solutions with Django, NiceGUI and Playwright — dashboards, scraping and product sync.',
		description: collapseWhitespace(`
			At Swiftsync, I worked as a full-stack developer on various software solutions based on client requirements.
			I used frameworks including Django, NiceGUI, Playwright and Pandas, and built a data management dashboard in NiceGUI for CCVShop product data, a web scraping dashboard using Django and Playwright, and a product synchronisation tool between Wintree and various e-commerce platforms handling product data, stock levels, customer groups and tier pricing.
			Within this role I was responsible for the technical development of these tools and how they were implemented.
		`),
		link: 'https://www.swiftsync.ai/',
	},
	{
		id: 'chary-solutions',
		name: 'Chary Solutions',
		title: 'Senior Developer',
		skills: ['JavaScript', 'Klaviyo', 'Gemini', 'Lightspeed', 'Shopify', 'WooCommerce', 'CCVShop'],
		location: 'Amsterdam, Noord-Holland, Nederland',
		startDate: 'Jul 2024',
		endDate: 'Oct 2026',
		sortDate: '2024-07',
		summary:
			'Marketing integrations for Klaviyo, custom GTM tracking, and internal Gemini-powered automations.',
		description: collapseWhitespace(`
			At Chary Solutions, I worked as a senior developer handling the technical development of marketing integrations between platforms that are not supported by Klaviyo out of the box.
			I used Google Tag Manager for custom tracking cookies for actions on websites and used the APIs of various companies to collect the required data and integrate it into Klaviyo. I also built internal automations, scripts and tools that streamline business processes and reduce manual work for the marketing team, including integrating Gemini's API to automatically categorise data.
			Within this role I was responsible for the technical development of these integrations and internal automations and how they were implemented.
		`),
		link: 'https://chary.nl/',
	},
	{
		id: 'spar',
		name: 'SPAR',
		title: 'Data Engineer',
		skills: ['Python', 'Pandas', 'SQL', 'Azure DevOps', 'PySpark'],
		location: 'Remote - Waalwijk, Noord-Brabant, Nederland',
		startDate: 'Jun 2024',
		endDate: 'Dec 2024',
		sortDate: '2024-06',
		summary:
			'Big-data parsing and mapping for a major Dutch retailer using Azure, Pandas and PySpark.',
		description: collapseWhitespace(`
			At SPAR Nederland, I worked as a data engineer on data challenges for one of the Netherlands' largest retail chains, with a focus on parsing and mapping big data as efficiently as possible.
			I used Azure Data Factory, Azure Databricks and Azure SQL Database to manage and process large datasets. I used Pandas to efficiently shape data into the right form, and PySpark to split workloads into batches across multiple instances.
			Within this role I was responsible for the technical development of these data challenges and how they were implemented as a team member. For this I had to use my skills for working with big data and my knowledge of Azure's data services to solve the complex problems SPAR faced.
		`),
		link: 'https://www.spar.nl/',
	},
	{
		id: 'ing',
		name: 'ING',
		title: 'Full Stack Developer / Product Owner',
		skills: ['Lit', 'JavaScript', 'TypeScript', 'Jest', 'Azure DevOps', 'ESLint'],
		location: 'Amsterdam, Noord-Holland, Nederland',
		startDate: 'Apr 2022',
		endDate: 'Sep 2023',
		sortDate: '2022-04',
		summary:
			'Banking interfaces with Lit web components; also product owner keeping delivery realistic.',
		description: collapseWhitespace(`
			At ING, I worked as a full-stack developer and product owner on banking interfaces built with Lit web components, focusing on code quality by writing custom ESLint rules enforced across the team and driving unit testing standards with Jest.
			I managed Azure DevOps CI/CD pipelines for reliable deployments, using frameworks such as Lit, Node.js, ESLint and Azure DevOps to build the banking interfaces. As product owner I focused on setting realistic expectations and preventing stakeholder misalignment — what the team said they could handle was what got planned, not more.
			Within this role I was responsible for the technical development of these banking interfaces and how they were implemented as a team member, as well as keeping both the team and stakeholders aligned so we made every deadline.
		`),
		link: 'https://www.ing.nl/',
	},
	{
		id: 'quintor',
		name: 'Quintor',
		title: 'IT Consultant',
		skills: ['JavaScript', 'Azure DevOps', 'Node.js', 'Angular', 'React', 'Vue.js'],
		location: 'Amersfoort, Utrecht, Nederland',
		startDate: 'Oct 2020',
		endDate: 'Oct 2023',
		sortDate: '2020-10',
		summary:
			'IT consultancy traineeship → consultant; assignments at SVB and ING; knowledge sessions.',
		description: collapseWhitespace(`
			At Quintor, an IT consultancy, I started with a traineeship and later became an IT Consultant. Over my three years here, I completed assignments at SVB and ING.
			During my traineeship and time at the company, I learned a lot from more experienced consultants about high code quality, development pipelines, and deep testing strategies. I also shared my own knowledge by giving knowledge sessions.
			The role focused on working in a framework-agnostic manner, teaching me to quickly adapt to different technologies and understand the entire application stack, from frontend to backend and infrastructure.
		`),
		link: 'https://www.quintor.nl/',
	},
	{
		id: 'svb',
		name: 'SVB',
		title: 'Frontend Developer',
		skills: ['Angular', 'JavaScript', 'Jenkins', 'Cypress'],
		location: 'Amstelveen, Noord-Holland, Nederland',
		startDate: 'Apr 2021',
		endDate: 'Apr 2022',
		sortDate: '2021-04',
		summary:
			'Frontend dashboard as a translation layer between legacy AngularJS and modern Angular.',
		description: collapseWhitespace(`
			At SVB, I worked as a frontend developer on a platform that translated raw data into an advanced frontend dashboard, as a translation layer between the legacy application and the new frontend.
			I used AngularJS for the legacy application and Angular for the new frontend, Jasmine for testing the code, and Jenkins for CI/CD pipelines.
			Within this role I was responsible for the technical development of this frontend and how it was implemented as a team member.
		`),
		link: 'https://www.svb.nl/',
	},
	{
		id: 'j-tax',
		name: 'J-Tax Automotive',
		title: 'Full Stack Developer',
		skills: ['Vue.js', 'Express.js', 'MongoDB'],
		location: 'Almere, Flevoland, Nederland',
		startDate: 'Jun 2021',
		endDate: 'Present',
		sortDate: '2021-06',
		summary: 'MEVN valuation-report tool integrating multiple external calculation sources.',
		description: collapseWhitespace(`
			At J-Tax Automotive, I worked as a full stack developer building a customized tool designed to generate valuation reports. The application connected to different external sources that handled the actual calculations, combining this data into a nicely structured report. This allowed the client to create reports far more efficiently, significantly increasing the number of reports they could produce.
			The platform was built using the MEVN stack, consisting of Vue.js for the frontend, Express.js and Node.js for the backend, and MongoDB for the database.
			Within this role I had to use my skills to develop a complete full stack application from scratch, as well as my problem solving abilities to integrate various calculation sources into a single streamlined workflow.
		`),
		link: 'https://www.j-taxautomotive.nl/',
	},
	{
		id: 'medweb',
		name: 'MedWeb',
		title: 'Intern / Software Developer',
		skills: ['HCL Notes', 'LotusScript', 'Vue.js', 'Chart.js'],
		location: 'Hilversum, Noord-Holland, Nederland',
		startDate: 'Sep 2019',
		endDate: 'Aug 2020',
		sortDate: '2019-09',
		summary: 'Hospital scheduling software with HCL Notes, LotusScript, Vue.js and Chart.js.',
		description: collapseWhitespace(`
			At MedWeb, my first full-time role, I started as an intern and later became a Software Developer. I worked on advanced scheduling software focused on the medical field, primarily used by hospitals.
			Within this role I worked with HCL Notes, which is a document-oriented database, using LotusScript as the backend language and Vue.js as the frontend language, along with Chart.js to create various data dashboards for scheduling insights.
			I was responsible for the technical development of this platform and how it was implemented, transforming large datasets from HCL Notes into clear, readable graphs.
		`),
		link: 'https://www.medweb.nl/',
	},
	{
		id: 'floriade',
		name: 'Floriade',
		title: 'Software Developer / Intern',
		skills: ['PHP', 'CSS', 'MySQL', 'HTML'],
		location: 'Almere, Flevoland, Nederland',
		startDate: 'Sep 2018',
		endDate: 'Jun 2019',
		sortDate: '2018-09',
		summary: 'Digital platform features for the international horticultural exhibition.',
		description: collapseWhitespace(`
			At Floriade, I worked as a software development intern contributing to a specific segment of their digital platform. The Floriade exposition is a renowned international horticultural exhibition that showcases innovative landscaping and sustainable gardening practices. My responsibility was to build features that enhanced their digital presence leading up to the event.
			The project was built using a traditional web stack consisting of PHP for the backend mechanics, MySQL for database management, and HTML and CSS for the frontend interface.
			Within this role I had to use my web development skills to build reliable digital tools, as well as my ability to collaborate on a large scale international project focused on urban development and sustainability.
		`),
		link: 'https://www.floriade.com/',
	},
	{
		id: 'sanoma',
		name: 'Sanoma',
		title: 'Software Developer / Intern',
		skills: ['PHP', 'CSS', 'MySQL', 'HTML', 'Chart.js'],
		location: 'Hoofddorp, Noord-Holland, Nederland',
		startDate: 'Sep 2017',
		endDate: 'Jun 2018',
		sortDate: '2017-09',
		summary: 'Advertising-platform charts and visualizations with Chart.js.',
		description: collapseWhitespace(`
			At Sanoma, I worked as a software development intern focusing on building software for their advertising platform. My primary task revolved around visualizing and presenting advertising data in a variety of advanced chart formats. These charts added a dynamic dimension to the platform and allowed users to easily understand complex datasets.
			The platform was built using PHP, HTML, and CSS, backed by a MySQL database. For the data visualization components, I utilized the Chart.js library to render the interactive graphs.
			Within this role I had to use my skills in frontend development and data visualization to translate raw data into clear and effective visual representations for the end user.
		`),
		link: 'https://www.sanoma.com/',
	},
	{
		id: 'student-aan-huis',
		name: 'Student Aan Huis',
		title: 'Technical Support',
		skills: ['Windows'],
		location: 'Bussum, Noord-Holland, Nederland',
		startDate: 'Jun 2017',
		endDate: 'Mar 2018',
		sortDate: '2017-06',
		summary: 'On-site technical support: printers, networks and Windows restores.',
		description: collapseWhitespace(`
			At Student Aan Huis, I worked as a technical support representative assisting customers with a wide range of computer issues. My tasks varied daily, ranging from simple printer setups and network troubleshooting to restoring entire Windows operating systems for clients who experienced critical failures.
			The work primarily involved diagnosing and fixing issues on Windows machines, configuring local hardware, and explaining technical solutions to non technical users in a clear and understandable way.
			Within this role I had to use my practical knowledge of computer hardware and operating systems to solve technical problems, as well as my communication skills to provide excellent customer service.
		`),
		link: 'https://www.studentaanhuis.nl/',
	},
].sort((a, b) => b.sortDate.localeCompare(a.sortDate));

function findExperience(query: string): ExperienceEntry | undefined {
	return findEntry(experience, query, (entry) => [
		entry.id,
		entry.name,
		entry.name.replace(/\s+/g, '-'),
	]);
}

function period(entry: ExperienceEntry): string {
	return `${entry.startDate} — ${entry.endDate}`;
}

export function listExperience(page: number): ListPage {
	return collectionListPage({
		title: 'Experience',
		command: 'experience',
		items: experience,
		page,
		renderItem: (entry, idWidth) => [
			`${listItemId('experience', entry.id, idWidth)}  ${strong(entry.name)}  ${color.dim(period(entry))}`,
			`  ${accent(entry.title)}`,
			...wrapIndented(entry.summary, color.white),
		],
	});
}

function renderExperience(entry: ExperienceEntry): string[] {
	return [
		heading(`Experience · ${entry.name}`),
		'',
		`${label('ID:')}     ${accent(entry.id)}`,
		`${label('Title:')}  ${color.brightWhite(entry.title)}`,
		`${label('When:')}   ${color.yellow(period(entry))}`,
		`${label('Where:')}  ${muted(entry.location)}`,
		`${label('Skills:')} ${entry.skills.map((skill) => color.magenta(skill)).join(muted(', '))}`,
		`${label('Link:')}   ${link(entry.link, entry.link)}`,
		'',
		...wrapStyled(entry.description, color.white),
	];
}

export function showExperience(id: string): string[] | null {
	const entry = findExperience(id);
	return entry ? renderExperience(entry) : null;
}
