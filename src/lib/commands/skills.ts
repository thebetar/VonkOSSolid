import { listSkillCategories, listTopSkills, showSkillCategory } from '@/data/pages/skills';
import { fail, ok } from '@/lib/commands/helpers';
import { runSubcommands } from '@/lib/commands/subcommands';
import type { CommandResult } from '@/lib/commands/types';

const CATEGORY_LIST_QUERIES = new Set(['categories', 'category']);
const CATEGORY_HINT = 'Try: skills get categories';

export function skillsCommand(args: string[]): Promise<CommandResult> {
	return runSubcommands('skills', args, {
		list: (rest) =>
			rest.length > 0
				? fail(`Unexpected arguments: ${rest.join(' ')}`, 'Usage: skills list')
				: ok(listTopSkills()),

		get: (rest) => {
			const query = rest.join(' ').trim();

			if (!query) {
				return fail('Usage: skills get <category>', CATEGORY_HINT);
			}

			if (CATEGORY_LIST_QUERIES.has(query.toLowerCase())) {
				return ok(listSkillCategories());
			}

			const lines = showSkillCategory(query);
			return lines ? ok(lines) : fail(`Unknown skill category: ${query}`, CATEGORY_HINT);
		},
	});
}
