import { accent, color, heading, hyperlink, label, link, muted, wrapStyled } from '@/lib/ansi';

export const contact = {
	email: 'info@vonkprogramming.nl',
	github: 'https://github.com/thebetar',
	linkedin: 'https://www.linkedin.com/in/lars-v-82455612a/',
	stackoverflow: 'https://stackoverflow.com/users/10104786/lars-vonk',
	website: 'https://vonkprogramming.nl',
};

export function showContact(): string[] {
	return [
		heading('Contact'),
		'',
		...wrapStyled(
			'Open to freelance work in web development, AI, data science, and IoT. Reach out via any of the channels below.',
			color.white,
		),
		'',
		`${label('Email:')}          ${hyperlink(`mailto:${contact.email}`, accent(contact.email))}`,
		`${label('GitHub:')}         ${link(contact.github, contact.github)}`,
		`${label('LinkedIn:')}       ${link(contact.linkedin, contact.linkedin)}`,
		`${label('Stack Overflow:')} ${link(contact.stackoverflow, contact.stackoverflow)}`,
		`${label('Website:')}        ${link(contact.website, contact.website)}`,
		'',
		muted('Prefer email for project inquiries.'),
	];
}
