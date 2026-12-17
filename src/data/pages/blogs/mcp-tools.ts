import type { BlogEntry } from './types';

const blog: BlogEntry = {
	id: '38',
	numericId: 38,
	slug: 'mcp-tools',
	title: 'Supercharging your AI using MCP tools 🔌',
	description:
		'Most of us already use AI every day, but we are often still the ones copying messages, user stories and notes into a chat window and writing long prompts to explain the situation. The Model Context Protocol (MCP) changes this by connecting your AI agent directly to the tools where your work lives. In this blog I explain what MCP is, how it connects your e-mail, task board and meetings to your agent, what work is left for us and what to be careful with.',
	date: '2026-11-11',
	tags: ['development', 'innovation', 'productivity'],
	link: 'https://vonkprogramming.nl/blogs/mcp-tools',
	images: [
		'/assets/images/blogs/mcp-tools/mcp-hub.webp',
		'/assets/images/blogs/mcp-tools/before-after.webp',
		'/assets/images/blogs/mcp-tools/tool-menu.webp',
		'/assets/images/blogs/mcp-tools/meeting-flow.webp',
		'/assets/images/blogs/mcp-tools/permissions.webp',
	],
	content: `
[Image: You talk to your AI agent, which connects to your e-mail, chat, task board, code, files and meetings using MCP]

I think most people reading this are already using AI in some way in their workflow. It helps to improve e-mails, summarise long texts, write code and do all kinds of other things. But until recently I was still the one providing most of the context to the model myself, and writing a good prompt that described exactly what was necessary was the part that took the most work. If I forgot a detail the result would miss that detail as well, so I spent a lot of time describing the situation, the goal and how I wanted the output to look.

The annoying part is that most of this context already existed somewhere else. I would copy the message I had received into the AI chat window, find the user story on the task board that it was about and copy that in as well, add some explanation of my own on top and describe how I wanted my message to sound. Then I took the output, pasted it back into the conversation and sent it. It worked, but I was basically the copy and paste layer between my AI and my own tools. This is not needed anymore.

[Image: Before MCP you copy the message and user story yourself, with MCP your agent reads them for you]

Before MCP you collect the context yourself, with MCP your agent does it for you

## What is MCP?

The thing that changes this is the Model Context Protocol (https://modelcontextprotocol.io/), or MCP for short. MCP is a protocol that gives your AI assistant access to tools, so it can look up the information it needs by itself and do something with the result. For instance it can read an e-mail that asks about the status of your work, check the files in your OneDrive to find out how far along you are and write a good draft reply based on that. I think most of us send this kind of e-mail all the time.

The way this works is quite simple. An MCP server offers a list of tools, and for every tool it describes in plain text what the tool can do, together with the input it expects and the output it returns. Your AI reads these descriptions and decides by itself when a tool is useful to complete your request. See it as a menu of actions that you hand to your assistant, where you decide what is on the menu.

[Image: An e-mail MCP server offering the tools read_email, search_emails, create_draft and send_email]

A simplified example of the tools an e-mail MCP server could offer to your agent

Tools like Claude Code (https://claude.com/product/claude-code), Codex (https://openai.com/codex/) and Cursor (https://cursor.com/) all support this out of the box. Adding a server is usually a single command or a few lines of configuration, in Claude Code for instance you can use claude mcp add and then check your connections with /mcp (see the documentation (https://code.claude.com/docs/en/mcp)). Often you do not even have to build anything yourself, since a lot of services like GitHub and Jira offer their own MCP server by now.

## Connecting your work

Think about how much of your work is spread over different places. The discussions are in Slack (https://slack.com/) and in your e-mail, the tasks are on a board in Jira (https://www.atlassian.com/software/jira), Azure DevOps (https://azure.microsoft.com/en-us/products/devops) or whatever you use, and your code and its issues live on GitHub (https://github.com/). All of these can be connected to your agent.

I wrote a blog a while back about why context is important when working in a team. A developer who does not know who the users are or which systems their product talks to will make worse decisions. AI works exactly the same way. The more context it has the better the result, and MCP takes away the part where you have to deliver all of that context by hand.

This also changes what a prompt looks like. Where I used to paste in the message and the user story and explain the whole situation around them, I can now ask something like "write a message that answers the last question from my colleague and include the current status of the user story it is about". My agent has access to the chat with my colleagues, the task board and the codebase, so it reads the conversation, looks up the story, checks the code and writes the message. I still read it before it is sent of course, but most of the work of writing a good prompt was collecting everything around the question, and that part is now done for me.

The same goes for code. An agent can read a GitHub issue, look through the codebase and come back with a proposed solution, without me having to explain the problem in a chat window first. This fits well with the way of working I described in my blog about agentic coding.

## Meetings that create work

A meeting usually leaves you with two things, a bunch of decisions and a list of things that someone still has to do. I think the second part is where it often goes wrong. Someone has to write the notes, someone has to turn them into tasks and in the busy days after a meeting this easily gets pushed back until half of what was agreed on is forgotten.

AI meeting note apps can take care of a big part of this. While you are in the meeting they listen along and write everything down, which gives you a full transcript of what was said and a short summary with the most important points. This already saves a lot of time, but it gets really interesting once you connect it to your agent. You can hand it the transcript and the summary and ask it to create the tasks, put them on your board or prepare the next step, like drafting the follow up e-mail to the customer. You end a meeting and the tickets for everything that was agreed on are already waiting for you, with the context of the meeting attached to them.

[Image: A meeting becomes a transcript and a summary, which your agent turns into tickets and a draft follow up e-mail]

Meeting notes that turn into work, ready for you to check

I have written before that taking notes is a real superpower. This takes it a step further, since your notes do not just sit in a folder anymore but can actually start the work that follows. One thing to keep in mind is that everyone in the meeting should be okay with being recorded and transcribed, especially when customers are involved.

## Letting AI do the discovery

An agent can also help with finding out what to work on next. Give it access to the internet and it can follow the developments within your field for you. It can read the blog posts, articles and release notes that you never get around to and turn the things that are relevant for your product into a list of ideas, basically the first version of a new backlog.

Not every idea on this list will be a good one, so it still has to be refined by you and your team. But instead of new ideas depending on who happened to read an interesting article that week, you get a steady stream of suggestions that you can discuss and prioritise.

## What is left for us?

If you follow this line of thinking a lot of the work in between disappears, like the copying, the summarising and the administration. The tasks that remain are:

- Having the meeting, so actually talking to your colleagues and customers

- Prioritising the tasks

- Finding out what is important to the business and the customer, so what actually creates value

- Checking the final work that the AI delivered

I think this is a good place to end up. The first three are about understanding people and what they need, which is something your agent can only guess at. The last one is the same lesson as in my blog about vibe coding. The more work is done by AI the easier it is to miss a mistake in a lazy moment, so reviewing becomes one of the most important parts of the job.

## Be careful what you connect

Giving an AI access to your e-mail, your chats and your code is powerful, but it also means that mistakes can have real consequences. These are the things I keep in mind:

- Only add MCP servers that you trust, you are giving them access to your data

- Set the right permissions for your agent. If writing is not necessary give it read-only access, and use fine-grained access where you can, for instance so your agent is able to create a draft of an e-mail but not able to send it. That way you can read the draft and press send yourself

- For the actions that do change something, let the agent ask for your approval first, at least until you trust the setup

- Keep tokens and API keys out of the config files that you commit to git

- Remember that your agent reads everything you connect, including e-mails from other people. A message can contain text that tries to give instructions to your AI (this is called prompt injection (https://genai.owasp.org/llmrisk/llm01-prompt-injection/)), which is one more reason to check what goes out under your name

- Start small, connect one or two tools first and expand from there

Fine-grained access deserves a bit more explanation. Every MCP server has its own methods, like read_email, search_emails, create_draft and send_email in the example from earlier. For each of these methods you can define whether your agent can just run it, has to ask for your permission first or is not allowed to use it at all. On top of that many services let you set the connection itself to read access, read and write access or blocked. This gives you an extra layer, because even if your agent wants to do something it should not do the connection simply does not allow it.

[Image: Permissions for an e-mail connection that can create drafts but not send, and a read-only task board connection]

Example of fine-grained and read-only permissions for your agent

## How common is this already?

To see how common this way of working already is I looked up some numbers:

- In a Stack Overflow survey (https://stackoverflow.blog/2026/05/27/agents-on-a-leash-agentic-ai-remains-mostly-monitored-at-work) from April 2026 among 1,100 developers and other professionals, 59% said they use AI agents at work, compared to 31% a year earlier. Daily use went from 14% to 37%

- The same survey shows that people stay careful, 63% rarely or never let agents run entirely on autopilot and 60% block agents from making changes that were not approved

- According to Stacklok (https://stacklok.com/resources/state-of-mcp-in-software-2026/) nearly half of the software companies they surveyed use MCP in production, with 19% already using it broadly

- The rules are still catching up. In a OneTrust survey (https://fleetdm.com/industry-news/onetrust-ai-governance-report-unapproved-agents) among 1,200 decision-makers, 87% of the organisations encourage their employees to use AI agents while only 47% say they have clear governance in place

So for developers agents and MCP are becoming normal quickly, but giving an agent access to your messages and your task board is still new for most companies. Check what the rules are at your work before you connect everything.

## Conclusion

MCP is the next step in making AI tools more useful. AI becomes a lot more helpful once it stops being a chat window that you have to feed and becomes part of the places where your work already lives.

I also think this shows where we are heading, towards using computers in a completely different way. Nowadays we open an application, click through its interface and do the work ourselves. I expect that user interfaces will more and more become something that is used by AI agents, while you as a user only interact with your own agent and connect the tools to it that you need for the job at hand. About a year ago I wrote in my blog about my views on AI and the future that you might one day only be the manager of your own personal AI, and with MCP that future feels a lot closer.

We are not there yet, but you can already start today. Pick one tool, for example your task board or GitHub, and ask your agent to do something that you would normally do by hand. I think you will be surprised by how quickly it becomes part of your routine.

I am curious which tools you would connect first, so let me know in the comments or send me a message!
`,
};

export default blog;
