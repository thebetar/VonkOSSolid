import { collectionListPage, findEntry, listItemId } from '@/data/pages/list-page';
import { accent, color, heading, label, muted, strong, wrapIndented, wrapStyled } from '@/lib/ansi';
import type { ListPage } from '@/lib/paginate';

export interface EducationEntry {
	id: string;
	name: string;
	location: string;
	startDate: string;
	endDate: string;
	summary: string;
	description: string[];
	sortDate: string;
}

export const education: EducationEntry[] = [
	{
		id: 'masters-csn',
		name: "Master's degree, Computer systems and networks",
		location: 'Warsaw, Mazowieckie, Poland',
		startDate: '2023',
		endDate: '2025',
		sortDate: '2023-01',
		summary:
			'Warsaw University of Technology — thesis on Spectrum Sensing using Cognitive Radio (GPA 4.55/5).',
		description: [
			'After working for 3 years, I decided to return to university to gain international experience and deeper insight into Computer Science.',
			"My thesis focused on 'Spectrum Sensing using Cognitive Radio,' which allowed me to combine Radio Signal Processing with Machine Learning.",
			'I received a 5/5 for my thesis and finished my studies with a 4.55/5 GPA.',
		],
	},
	{
		id: 'hbo-ict',
		name: 'HBO-ICT, Windesheim Flevoland',
		location: 'Almere, Flevoland, Nederland',
		startDate: '2016',
		endDate: '2020',
		sortDate: '2016-01',
		summary: "Bachelor's in Software Engineering, plus a minor in entrepreneurship.",
		description: [
			"Bachelor's degree, Software Engineering",
			'After my highschool I decided to study software engineering at Windesheim Flevoland. I have learned a lot about software engineering and have worked on various projects. I have also done a minor in entrepreneurship.',
		],
	},
	{
		id: 'cambridge-c1',
		name: 'Cambridge English: C1',
		location: 'Online',
		startDate: 'Aug 2016',
		endDate: 'Aug 2016',
		sortDate: '2016-08',
		summary: 'Cambridge English C1 proficiency certificate.',
		description: [
			'A certificate proving my English proficiency at the highest level. I have taken the test to prove my English proficiency and to be able to study in English.',
			'Issued by Cambridge English Language Assessment.',
		],
	},
	{
		id: 'aws-developer',
		name: 'AWS Certified Developer - Associate',
		location: 'Online',
		startDate: 'Sep 2026',
		endDate: 'Sep 2026',
		sortDate: '2026-09',
		summary: 'AWS Certified Developer - Associate certification.',
		description: [
			'AWS Certified Developer - Associate certification',
			'Issued by Amazon Web Services.',
		],
	},
	{
		id: 'aws-cloud',
		name: 'AWS cloud practitioner',
		location: 'Online',
		startDate: 'Feb 2021',
		endDate: 'Feb 2021',
		sortDate: '2021-02',
		summary: 'AWS Cloud Practitioner certification.',
		description: ['AWS cloud practitioner certification', 'Issued by Amazon Web Services.'],
	},
	{
		id: 'scrum-master',
		name: 'Certified scrum master',
		location: 'Online',
		startDate: 'Dec 2022',
		endDate: 'Dec 2022',
		sortDate: '2022-12',
		summary: 'ScrumFoundation Certified Scrum Master.',
		description: [
			'Basic understanding of the scrum framework and how to work and/or lead in a scrum team.',
			'Issued by ScrumFoundation.',
		],
	},
	{
		id: 'graph-developer',
		name: 'Graph Developer - Associate',
		location: 'Online',
		startDate: 'Apr 2022',
		endDate: 'Apr 2022',
		sortDate: '2022-04',
		summary: 'Apollo Graph Developer Associate course.',
		description: [
			'Basic online course learning GraphQL from the Apollo team.',
			'Issued by Apollo.',
		],
	},
	{
		id: 'udemy',
		name: 'Various Udemy courses',
		location: 'Online',
		startDate: 'Jul 2020',
		endDate: 'Present',
		sortDate: '2020-07',
		summary: 'Ongoing courses across Vue, React, Node, MongoDB, Express and more.',
		description: [
			'I like to keep my skills up to date by taking various courses on Udemy. I have completed courses on Vue.js, React, Node.js, MongoDB, Express.js, and many more.',
			'Issued by Udemy.',
		],
	},
].sort((a, b) => b.sortDate.localeCompare(a.sortDate));

function findEducation(query: string): EducationEntry | undefined {
	return findEntry(education, query, (entry) => [entry.id, entry.name], { partialMatch: true });
}

function period(entry: EducationEntry): string {
	return `${entry.startDate} — ${entry.endDate}`;
}

export function listEducation(page: number): ListPage {
	return collectionListPage({
		title: 'Education',
		command: 'education',
		items: education,
		page,
		renderItem: (entry, idWidth) => [
			`${listItemId('education', entry.id, idWidth)}  ${strong(entry.name)}`,
			`  ${color.dim(period(entry))}  ${muted(entry.location)}`,
			...wrapIndented(entry.summary, color.white),
		],
	});
}

function renderEducation(entry: EducationEntry): string[] {
	return [
		heading(`Education · ${entry.name}`),
		'',
		`${label('ID:')}    ${accent(entry.id)}`,
		`${label('When:')}  ${color.yellow(period(entry))}`,
		`${label('Where:')} ${muted(entry.location)}`,
		'',
		...entry.description.flatMap((paragraph) => [...wrapStyled(paragraph, color.white), '']),
	];
}

export function showEducation(id: string): string[] | null {
	const entry = findEducation(id);
	return entry ? renderEducation(entry) : null;
}
