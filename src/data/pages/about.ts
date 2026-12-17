import { accent, color, heading, label, link, muted, wrapStyled } from '@/lib/ansi';

const aboutParagraphs = [
	'With nearly a decade of professional experience, I am a developer specializing in PHP, JavaScript, and Python, with a passion for C++ and Go. As a freelancer, I am dedicated to delivering high-quality software and continuously expanding my skills.',
	"Currently, I am deepening my expertise with a Master's degree in Computer Systems and Networks at the Warsaw University of Technology. In my free time, I enjoy building C++ tools to understand how software is made and developing IoT solutions to automate my home.",
	'I keep a lot of personal projects online — open projects list to browse them. This site is mainly a place to show my skills and writing; I am actively publishing blogs, so check blog list or blog get latest for new posts.',
];

export function showAbout(): string[] {
	const links = [
		link('/projects', 'projects list'),
		link('/blogs', 'blog list'),
		link('/blogs/latest', 'blog get latest'),
	];

	return [
		heading('About'),
		'',
		`${label('Name:')}  ${color.brightWhite('Lars Vonk')}`,
		`${label('Role:')}  ${accent('Full-Stack Engineer')} | ${accent('Custom Software Solutions')}`,
		'',
		...aboutParagraphs.flatMap((paragraph) => [...wrapStyled(paragraph, color.white), '']),
		muted('See also: ') +
			links.join(muted(' | ')) +
			muted(' | experience list | skills list | contact'),
	];
}
