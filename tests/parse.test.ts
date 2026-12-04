import { describe, expect, it } from 'vitest';
import { cutText, parseDiscussionUrl } from '../src/parse';

describe('parseDiscussionUrl', () => {
	it('handles UTF-8 BOM and CRLF around a valid URL', () => {
		expect(parseDiscussionUrl('\uFEFFhttps://github.com/acme/tools/discussions/42\r\n')).toEqual({
			owner: 'acme',
			repo: 'tools',
			number: 42,
		});
	});

	it('returns null for non-string or empty inputs', () => {
		expect(parseDiscussionUrl(null as unknown as string)).toBeNull();
		expect(parseDiscussionUrl(undefined as unknown as string)).toBeNull();
		expect(parseDiscussionUrl('   \r\n  ')).toBeNull();
	});
});

describe('cutText', () => {
	it('does not split an emoji at the cut point', () => {
		const cut = cutText(`${'a'.repeat(1499)}\u{1F600}b`, 1500);
		expect(cut).toBe(`${'a'.repeat(1499)}...`);
		expect(cut).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/);
	});
	it('keeps an emoji that ends at the cut point', () => {
		expect(cutText(`${'a'.repeat(1498)}\u{1F600}b`, 1500)).toBe(`${'a'.repeat(1498)}\u{1F600}...`);
	});
	it('returns null for non-finite or non-positive max', () => {
		expect(cutText('hello', NaN)).toBeNull();
		expect(cutText('hello', 0)).toBeNull();
		expect(cutText('hello', -5)).toBeNull();
	});
	it('normalizes CRLF and strips UTF-8 BOM', () => {
		expect(cutText('\uFEFFline1\r\nline2\rline3', 50)).toBe('line1\nline2\nline3');
	});
});
