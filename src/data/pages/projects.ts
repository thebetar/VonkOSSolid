import { collectionListPage, findEntry, listItemId } from '@/data/pages/list-page';
import {
	accent,
	collapseWhitespace,
	color,
	firstSentence,
	heading,
	label,
	link,
	strong,
	wrapIndented,
	wrapStyled,
} from '@/lib/ansi';
import type { ListPage } from '@/lib/paginate';

export interface ProjectEntry {
	id: string;
	title: string;
	description?: string;
	githubUrl?: string;
	liveUrl?: string;
	language?: string;
	/** Sort key YYYY-MM — newest first */
	sortDate: string;
}

function slugify(title: string): string {
	return title
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export const projects: ProjectEntry[] = [
	{
		id: 'decision-tagger',
		title: 'decision-tagger',
		description: collapseWhitespace(
			'decision-tagger tags text, such as a note, summary or transcript, with tags from your own list, using a local decision model in Ollama. The model writes no text: it answers one yes or no question per tag with a probability, and the most likely tags that pass a threshold are applied, which makes tagging fast and repeatable. It works as a command line tool and as a TypeScript library, and includes an evaluation script that I used to compare models on my own blog posts.',
		),
		githubUrl: 'https://github.com/thebetar/decision-tagger',
		language: 'typescript',
		sortDate: '2026-12',
	},
	{
		id: 'hive-mcp-demo',
		title: 'Hive MCP Demo',
		description: collapseWhitespace(
			'Hive MCP Demo shows how an AI agent can use a federated GraphQL API through the Model Context Protocol (MCP). It is a small web shop with products, reviews and orders subgraphs behind Hive Gateway, where every tool the agent can call is just a GraphQL operation with an @mcpTool directive. The agent logs in as you with OAuth, and the gateway checks the token and only passes your user id on to the subgraphs. I wrote it in TypeScript on Bun, and it runs with Docker Compose.',
		),
		githubUrl: 'https://github.com/thebetar/hive-mcp-demo',
		language: 'typescript',
		sortDate: '2026-12',
	},
	{
		id: 'steno-bot',
		title: 'steno-bot',
		description: collapseWhitespace(
			'steno-bot is a Telegram bot that transcribes and summarises voice messages. It runs in Docker, so anywhere from a Raspberry Pi to a laptop or server. Send it a voice message, audio file or video note in English, Dutch or Polish, and it transcribes the audio locally with whisper.cpp, writes a summary with Claude and replies with both, and can also email them. Only Telegram users on an allow list can use it, and recordings wait in a queue so it handles one at a time. I wrote it in TypeScript for Node.js.',
		),
		githubUrl: 'https://github.com/thebetar/steno-bot',
		language: 'typescript',
		sortDate: '2026-12',
	},
	{
		id: 'arduino-christmas-show-2026',
		title: 'Arduino Christmas Show 2026',
		description: collapseWhitespace(
			'Arduino Christmas Show 2026 is a Christmas show on an Arduino Uno. Three beepers play four Christmas songs in three voices, six LEDs blink along with the notes of the tune, and a small OLED screen shows Christmas wishes in English, Polish and Dutch. Pressing the button starts the next song.',
		),
		githubUrl: 'https://github.com/thebetar/ArduinoChristmas2026',
		liveUrl: '/blogs/christmas-show-2026',
		language: 'C++',
		sortDate: '2026-11',
	},
	{
		id: 'turms-word-transcoder',
		title: 'Turms Word Transcoder',
		description: collapseWhitespace(
			"Turms Word Transcoder is a small word encoder and decoder that I wrote in Go to understand how word embeddings like Word2Vec work. A tiny neural network learns to predict the next word, and in doing so learns a set of numbers for every word, so that words used in the same way get similar numbers. It is trained on Homer's Iliad and Odyssey, where Achilles ends up closest to Priam, Agamemnon and Patroclus.",
		),
		githubUrl: 'https://github.com/thebetar/turms-word-transcoder',
		language: 'go',
		sortDate: '2026-11',
	},
	{
		id: 'nabu',
		title: 'Nabu',
		description: collapseWhitespace(
			'Nabu is a small CLI for sending messages to other devices on your local network. It scans the networks you choose for other peers every minute and lets you chat with them directly, without a central server or internet connection. It is written in TypeScript and runs on Bun without any runtime dependencies.',
		),
		githubUrl: 'https://github.com/thebetar/nabu-local-messaging',
		language: 'typescript',
		sortDate: '2026-09',
	},
	{
		id: 'vonk-utils',
		title: 'vonk-utils',
		description: collapseWhitespace(
			'vonk-utils is a collection of small projects for exploring how specific concepts work, like compression, hashing, messaging and databases. Each project has its own repository and is included as a git submodule, from Turms Word Transcoder and Janus Zip to VonkHash and VonkDB. Most of them are written in Go, C or C++, and I wrote about the idea behind it in my blog Opening the Black Box.',
		),
		githubUrl: 'https://github.com/thebetar/vonk-utils',
		liveUrl: '/blogs/opening-the-black-box',
		language: 'go',
		sortDate: '2026-08',
	},
	{
		id: 'mimir-cache',
		title: 'Mimir Cache',
		description: collapseWhitespace(
			'Mimir Cache is an in-memory HTTP caching service written in Go. It sits in front of another service and returns cached responses until their time to live expires, only calling the service behind it when needed.',
		),
		githubUrl: 'https://github.com/thebetar/mimir-cache',
		language: 'go',
		sortDate: '2026-08',
	},
	{
		id: 'vonk-os',
		title: 'VonkOS',
		description: collapseWhitespace(
			'VonkOS is my portfolio website as a terminal in the browser. Instead of clicking through pages, you type commands like blog get latest, experience list or resume to read my blogs, experience, projects, skills and resume, and links like /blogs run the matching command. It also has a small JavaScript scratchpad. I built it with SolidJS, TypeScript and xterm.js.',
		),
		githubUrl: 'https://github.com/thebetar/VonkOSSolid',
		language: 'typescript',
		sortDate: '2026-08',
	},
	{
		id: 'abeona-proxy',
		title: 'Abeona Proxy',
		description: collapseWhitespace(
			'Abeona Proxy is a reverse proxy with load balancing that I wrote in TypeScript to understand how tools like Nginx route traffic. Routes are configured in JSON and can spread requests over multiple services using round robin, weighted round robin or IP hash strategies.',
		),
		githubUrl: 'https://github.com/thebetar/abeona-proxy',
		language: 'typescript',
		sortDate: '2026-07',
	},
	{
		id: 'chronos-cron',
		title: 'Chronos Cron',
		description: collapseWhitespace(
			'Chronos Cron is a simple cron job runner written in TypeScript. Instead of the classic cron syntax, jobs are described in a JSON file and can run every minute, hour, day, week, month or year.',
		),
		githubUrl: 'https://github.com/thebetar/chronos-cron',
		language: 'typescript',
		sortDate: '2026-07',
	},
	{
		id: 'janus-zip',
		title: 'Janus Zip',
		description: collapseWhitespace(
			'Janus Zip is a compression library I built in Go to explore how compression algorithms work. It uses Huffman coding to shrink the number of bits used for characters that occur more often.',
		),
		githubUrl: 'https://github.com/thebetar/janus-zip',
		language: 'go',
		sortDate: '2026-05',
	},
	{
		id: 'pheme-protocol',
		title: 'Pheme Protocol',
		description: collapseWhitespace(
			'Pheme Protocol is a TCP-like protocol written in Go on top of UDP. It uses a three-way handshake and ensures delivery by waiting for an acknowledgement for every packet and resending it when none arrives.',
		),
		githubUrl: 'https://github.com/thebetar/pheme-protocol',
		language: 'go',
		sortDate: '2026-05',
	},
	{
		id: 'kwik-mq',
		title: 'Kwik MQ',
		description: collapseWhitespace(
			'Kwik MQ is a lightweight message queue service written in Go. It aims to be fast and flexible without requiring a lot of system resources, and can run as a single binary or with Docker.',
		),
		githubUrl: 'https://github.com/thebetar/kwik-mq',
		language: 'go',
		sortDate: '2026-05',
	},
	{
		id: 'spark-tracker',
		title: 'SparkTracker',
		description: collapseWhitespace(
			'SparkTracker is a lightweight and anonymous event tracking library for the web. With a single script tag it tracks page loads, button clicks, form submits and scroll depth, using a random anonymous ID instead of personal data. It also powers the analytics of this website.',
		),
		githubUrl: 'https://github.com/thebetar/SparkTracker',
		language: 'javascript',
		sortDate: '2025-11',
	},
	{
		id: 'vonk-wifi-scan',
		title: 'Vonk Wifi Scan',
		description: collapseWhitespace(
			'Scan each WiFi channel using promiscuous mode to find the channel where the least packets are being sent. This can be used to find the best channel for your WiFi network.',
		),
		githubUrl: 'https://github.com/thebetar/VonkWifiScan',
		language: 'C++',
		sortDate: '2025-11',
	},
	{
		id: 'vonkserver',
		title: 'VonkServer (home automation)',
		description: collapseWhitespace(
			'With the VonkServer project I attempted to write my own simple web server using only C. I succeeded in this fairly quickly so I decided to find a good use case for it which became running it as the central hub for my home automation system. The web server runs on my raspberry pi while the sensors are read by an ESP32 which sends the data every 20 minutes to the web server.',
		),
		liveUrl: '/blogs/iot-hobby',
		language: 'C',
		sortDate: '2025-08',
	},
	{
		id: 'git-backup',
		title: 'GitBackup',
		description: collapseWhitespace(
			'GitBackup is a minimal Docker Compose setup that mirrors all your GitHub repositories to a self-hosted Gitea instance. I run it on a Raspberry Pi 5 so I always have a copy of my code, even if I lose access to my GitHub account.',
		),
		githubUrl: 'https://github.com/thebetar/GitBackup',
		language: 'docker',
		sortDate: '2025-07',
	},
	{
		id: 'assistai',
		title: 'AssistAI',
		description: collapseWhitespace(
			"AssistAI is a tool that I created that uses RAG to take context from the notes that exist in one's application. This will be the base of a note-taking app that I am working on that will integrate AI to quickly search your notes or create new notes based on quick scribbles from the user.",
		),
		githubUrl: 'https://github.com/thebetar/AssistAI',
		language: 'python',
		sortDate: '2025-06',
	},
	{
		id: 'portfolio-solid',
		title: 'Portfolio website (Solid)',
		description: collapseWhitespace(
			'This is my portfolio website that I created using SolidJS. It is a simple website that showcases my skills and projects. It is a simple website but it was a good exercise to practice my SolidJS skills and learn more about web development.',
		),
		githubUrl: 'https://github.com/thebetar/VonkProgrammingSolid',
		language: 'javascript',
		sortDate: '2025-05',
	},
	{
		id: 'spectrum-x86',
		title: 'x86 assembly',
		description: collapseWhitespace(
			"During my master's studies at Politechnika Warszawska, I had multiple exercises, a project and a test about x86 assembly. For this purpose I have grouped the exercises I made, the project and multiple exercises I made to practise my x86 assembly skills for the final test.",
		),
		githubUrl: 'https://github.com/thebetar/x86-assembly',
		language: 'assembly',
		sortDate: '2025-03',
	},
	{
		id: 'risc-v-assembly',
		title: 'Risc-V assembly',
		description: collapseWhitespace(
			"During my master's studies at Politechnika Warszawska, I had multiple exercises, a project and a test about Risc-V assembly. For this purpose I have grouped the exercises I made, the project and multiple exercises I made to practise my Risc-V assembly skills for the final test.",
		),
		githubUrl: 'https://github.com/thebetar/RISC-V-assembly',
		language: 'assembly',
		sortDate: '2025-02',
	},
	{
		id: 'resilient-hosting',
		title: 'Resilient hosting',
		description: collapseWhitespace(
			'A simple docker compose setup which show cases the methodology to setup docker compose with replication and fail-safes for when a single container crashes.',
		),
		githubUrl: 'https://github.com/thebetar/ResillientHosting',
		language: 'docker',
		sortDate: '2024-12',
	},
	{
		id: 'encrypted-messaging',
		title: 'Encrypted replicated messaging',
		description: collapseWhitespace(
			'Encrypted replicated messaging is a project I created to practise my skills in distributed systems and cryptography. The project is a simple command line tool that can send and receive messages between multiple nodes in a distributed system. The messages are encrypted using a simple key and can be decrypted by the recipient.',
		),
		githubUrl: 'https://github.com/thebetar/EncryptedMessageExchange',
		language: 'javascript',
		sortDate: '2024-10',
	},
	{
		id: 'spectrum-sensing',
		title: 'Spectrum Sensing',
		description: collapseWhitespace(
			"For my master's thesis I trained an AI model that predicts the occupancy of radio frequencies, making it easier to find a frequency with little interference, for instance for Wi-Fi in a crowded apartment block.",
		),
		githubUrl: 'https://github.com/thebetar/SpectrumSensing',
		liveUrl: '/blogs/spectrum-sensing-cognitive-radio',
		language: 'python',
		sortDate: '2024-09',
	},
	{
		id: 'zenunet',
		title: 'ZenuNet',
		description: collapseWhitespace(
			'ZenuNet is a project I started to create an easy way to create and configure neural networks making it accessible to everyone. It is a web application that was written using React.js and PHP.',
		),
		liveUrl: 'https://zenunet.nl/',
		language: 'javascript',
		sortDate: '2024-06',
	},
	{
		id: 'vonk-count-game',
		title: 'VonkCountGame',
		description: collapseWhitespace(
			'VonkCountGame is a simple game I made to practice my C++ skills. The game is a simple counting game where you have to count the number of objects on the screen. It is a simple game but it was a good exercise to practice my C++ skills.',
		),
		githubUrl: 'https://github.com/thebetar/VonkCountGame',
		language: 'C++',
		sortDate: '2024-04',
	},
	{
		id: 'vonk-maze',
		title: 'VonkMaze',
		description: collapseWhitespace(
			'VonkMaze is a simple game I made to practice my C++ skills. The game is a simple maze game where you have to find your way through the maze. It is a simple game but it was a good exercise to practice my C++ skills.',
		),
		githubUrl: 'https://github.com/thebetar/VonkMaze',
		language: 'C++',
		sortDate: '2024-03',
	},
	{
		id: 'vonk-encrypt',
		title: 'VonkEcrypt',
		description: collapseWhitespace(
			'VonkEncrypt is a simple tool I created to practise both my skills in C++ and cryptography. The tool is a simple command line tool that can encrypt and decrypt files using a simple key. It is a simple tool but it was a good exercise to practice my C++ skills and learn more about cryptography.',
		),
		githubUrl: 'https://github.com/thebetar/VonkEncrypt',
		language: 'C++',
		sortDate: '2024-02',
	},
	{
		id: 'vonk-list-tree',
		title: 'VonkListTree',
		description: collapseWhitespace(
			"VonkListTree is a simple tool I created to practise both my skills in C++ and data structures. The tool is a simple command line tool that can create a tree structure from the current directory, it's subdirectories and files. It is a simple tool but it was a good exercise to practice my C++ skills and learn more about data structures.",
		),
		githubUrl: 'https://github.com/thebetar/VonkListTree',
		language: 'C++',
		sortDate: '2024-01',
	},
	{
		id: 'arduino-christmas',
		title: 'ArduinoChristmas',
		description: collapseWhitespace(
			'ArduinoChristmas was a project I created to practise my electrical engineering skills. I ordered a simple christmas tree that I had to solder myself and I added some extra addons like a small speaker and extra lights that would turn on based on a timer or button input.',
		),
		githubUrl: 'https://github.com/thebetar/ArduinoChristmas',
		language: 'C',
		sortDate: '2023-12',
	},
	{
		id: 'advent-of-code',
		title: 'Advent of code',
		description: collapseWhitespace(
			'Advent of code is a yearly coding challenge that I participate in. I have created a repository where I store my solutions to the challenges. The challenges are in Go and Python, but I also have some solutions in JavaScript.',
		),
		githubUrl: 'https://github.com/thebetar/AdventOfCode',
		liveUrl: 'https://adventofcode.com/',
		language: 'go',
		sortDate: '2023-12',
	},
	{
		id: 'vonk-db',
		title: 'VonkDB',
		description: collapseWhitespace(
			'VonkDB is a simple database I created to practise both my skills in C++ and databases. The database contains a simple table structure using CSV to store every table.',
		),
		githubUrl: 'https://github.com/thebetar/VonkDB',
		language: 'C++',
		sortDate: '2023-11',
	},
	{
		id: 'vonk-hash',
		title: 'VonkHash',
		description: collapseWhitespace(
			"VonkHash is a simple hash function I created to practise both my skills in C and cryptography. The hash function is a simple command line tool that can hash it's input and be used for checksums. It does not support a way to decrypt the hash.",
		),
		githubUrl: 'https://github.com/thebetar/VonkHash',
		language: 'C',
		sortDate: '2023-09',
	},
	{
		id: 'webserver-testing',
		title: 'Webserver Testing',
		description: collapseWhitespace(
			'Webserver Testing compares the same basic web server in Go (Gin), JavaScript (Express) and Python (Flask). Every server reads a JSON file of Pokémon on each request, converts the legendary flag and returns the list as JSON. I made it when I picked up Go, to see how the languages compare under load with the oha load-testing tool.',
		),
		githubUrl: 'https://github.com/thebetar/WebserverTesting',
		language: 'go',
		sortDate: '2023-07',
	},
	{
		id: 'portfolio-astro',
		title: 'Portfolio website (Astro)',
		description: collapseWhitespace(
			'This is my previous portfolio website that I created using Astro. It is a simple website that showcases my skills and projects. It is a simple website but it was a good exercise to practice my Astro skills and learn more about web development.',
		),
		githubUrl: 'https://github.com/thebetar/VonkProgrammingAstro',
		language: 'javascript',
		sortDate: '2023-06',
	},
	{
		id: 'voice-calculator',
		title: 'Voice calculator',
		githubUrl: 'https://github.com/thebetar/IASRProject',
		language: 'python',
		sortDate: '2023-04',
	},
	{
		id: 'eslint-custom-rules',
		title: 'ESlint custom rules',
		githubUrl: 'https://github.com/thebetar/EslintCustomRules',
		language: 'javascript',
		sortDate: '2023-02',
	},
	{
		id: 'bun-vs-node',
		title: 'Bun vs Node',
		githubUrl: 'https://github.com/thebetar/BunVsNode',
		language: 'javascript',
		sortDate: '2023-01',
	},
	{
		id: 'fietstracker',
		title: 'FietsTracker',
		githubUrl: 'https://github.com/thebetar/fietsTracker',
		language: 'javascript',
		sortDate: '2022-08',
	},
	{
		id: 'klets',
		title: 'Klets',
		liveUrl: 'https://vonkprogramming.nl',
		language: 'javascript',
		sortDate: '2022-04',
	},
	{
		id: 'deet',
		title: 'Deet',
		liveUrl: 'https://play.google.com/store/apps/details?id=nl.vonkprogramming.deetcalendar',
		language: 'javascript',
		sortDate: '2021-10',
	},
	{
		id: 'fyndyr',
		title: 'Fyndyr',
		description: collapseWhitespace(
			'Fyndyr is an Android app that helps you find your friends in any crowd, even without signal. Hold up a giant flashing sign, chat with your group over Bluetooth without internet or an account, and follow a compass that points straight at your friend. It is built with Ionic, React and Capacitor and is available on the Google Play Store.',
		),
		liveUrl: 'https://play.google.com/store/apps/details?id=nl.vonkprogramming.fyndyr',
		language: 'typescript',
		sortDate: '2021-06',
	},
].sort((a, b) => b.sortDate.localeCompare(a.sortDate));

function projectKeys(project: ProjectEntry): string[] {
	return [project.id, project.title, slugify(project.title)];
}

/** Find a project by id or title; `vonk utils` also finds `vonk-utils`. */
function findProject(query: string): ProjectEntry | undefined {
	return (
		findEntry(projects, query, projectKeys) ?? findEntry(projects, slugify(query), projectKeys)
	);
}

function renderListItem(project: ProjectEntry, idWidth: number): string[] {
	const language = project.language ? color.magenta(` [${project.language}]`) : '';
	const lines = [
		`${listItemId('projects', project.id, idWidth)}  ${strong(project.title)}${language}`,
	];

	if (project.description) {
		lines.push(...wrapIndented(firstSentence(project.description), color.white));
	}

	if (project.githubUrl) {
		lines.push(`  ${label('GitHub:')} ${link(project.githubUrl, project.githubUrl)}`);
	}

	if (project.liveUrl) {
		lines.push(`  ${label('Live:')}   ${link(project.liveUrl, project.liveUrl)}`);
	}

	return lines;
}

export function listProjects(page: number): ListPage {
	return collectionListPage({
		title: 'Projects',
		command: 'projects',
		items: projects,
		page,
		renderItem: renderListItem,
	});
}

function renderProject(project: ProjectEntry): string[] {
	const lines = [
		heading(`Project · ${project.title}`),
		'',
		`${label('ID:')} ${accent(project.id)}`,
	];

	if (project.language) {
		lines.push(`${label('Lang:')} ${accent(project.language)}`);
	}

	if (project.githubUrl) {
		lines.push(`${label('GitHub:')} ${link(project.githubUrl, project.githubUrl)}`);
	}

	if (project.liveUrl) {
		lines.push(`${label('Live:')} ${link(project.liveUrl, project.liveUrl)}`);
	}

	if (project.description) {
		lines.push('', ...wrapStyled(project.description, color.white));
	}

	return lines;
}

export function showProject(id: string): string[] | null {
	const project = findProject(id);
	return project ? renderProject(project) : null;
}
