import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Icon } from 'n8n-workflow';

import { PolyDocApi } from '../credentials/PolyDocApi.credentials';
import { PolyDoc } from '../nodes/PolyDoc/PolyDoc.node';

const root = join(__dirname, '..');

// n8n resolves a `file:` icon next to the compiled class, and scripts/copy-icons.mjs copies
// every SVG from the source folder there, so a referenced file missing here is missing in dist.
function iconFiles(icon: Icon | undefined): string[] {
	if (typeof icon === 'string') return [icon];
	if (icon && typeof icon === 'object' && 'light' in icon) return [icon.light, icon.dark];
	return [];
}

describe('package description', () => {
	it.each([
		['node', new PolyDoc().description.icon, 'nodes/PolyDoc'],
		['credential', new PolyDocApi().icon, 'credentials'],
	])('every %s icon variant exists as a file', (_kind, icon, dir) => {
		const files = iconFiles(icon as Icon | undefined);
		expect(files).toHaveLength(2);
		for (const ref of files) {
			expect(ref).toMatch(/^file:/);
			expect(existsSync(join(root, dir, ref.slice('file:'.length)))).toBe(true);
		}
	});

	it('the codex file names the node by package and node name', () => {
		const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { name: string };
		const codex = JSON.parse(
			readFileSync(join(root, 'nodes/PolyDoc/PolyDoc.node.json'), 'utf8'),
		) as { node: string };
		expect(codex.node).toBe(`${pkg.name}.${new PolyDoc().description.name}`);
	});
});
