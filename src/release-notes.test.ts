import { type CommitKnownProps, writeChangelogString } from 'conventional-changelog-writer';
import { describe, expect, it } from 'vitest';
import createPreset from './index';

const context = {
  version: '1.2.4',
  date: '2026-06-26',
  host: 'https://github.com',
  owner: 'acme',
  repository: 'project',
  commit: 'commit',
  previousTag: 'v1.2.3',
  currentTag: 'v1.2.4',
  linkCompare: true
};

const dependencyCommit = {
  type: 'deps',
  subject: 'update the example dependency',
  hash: 'abcdef012345',
  notes: [],
  references: []
};

describe('release notes with changelog writer v9', () => {
  it('renders dependency updates with the conventional comparison heading and commit link', async () => {
    const { writer } = await createPreset();

    const notes = await writeChangelogString<CommitKnownProps>([dependencyCommit], context, writer);

    expect(notes).toContain('## [1.2.4](https://github.com/acme/project/compare/v1.2.3...v1.2.4)');
    expect(notes).toContain('### Dependency updates');
    expect(notes).toContain(
      'update the example dependency ([abcdef0](https://github.com/acme/project/commit/abcdef012345))'
    );
  });

  it('uses configured URL formats for comparisons, commits and issue references', async () => {
    const { writer } = await createPreset({
      compareUrlFormat: '{{host}}/changes/{{previousTag}}/{{currentTag}}',
      commitUrlFormat: '{{host}}/commits/{{owner}}/{{repository}}/{{hash}}',
      issueUrlFormat: 'https://tracker.example/{{owner}}/{{repository}}/{{prefix}}{{id}}'
    });
    const commit = {
      ...dependencyCommit,
      references: [
        { raw: 'other/project#42', action: 'closes', owner: 'other', repository: 'project', prefix: '#', issue: '42' }
      ]
    };

    const notes = await writeChangelogString<CommitKnownProps>([commit], context, writer);

    expect(notes).toContain('[1.2.4](https://github.com/changes/v1.2.3/v1.2.4)');
    expect(notes).toContain('[abcdef0](https://github.com/commits/acme/project/abcdef012345)');
    expect(notes).toContain('closes [other/project#42](https://tracker.example/other/project/#42)');

    const { owner: _owner, ...contextWithoutOwner } = context;
    const notesWithoutOwner = await writeChangelogString<CommitKnownProps>([commit], contextWithoutOwner, writer);
    expect(notesWithoutOwner).toContain('[abcdef0](https://github.com/commits//project/abcdef012345)');
  });

  it('preserves custom sections, hidden types and breaking changes', async () => {
    const preset = await createPreset({
      bumpStrict: true,
      types: [
        { type: 'docs', section: 'Documentation', hidden: true },
        { type: 'build', section: 'Build changes' }
      ]
    });
    const build = { ...dependencyCommit, type: 'build', subject: 'switch bundlers' };
    const docs = { ...dependencyCommit, type: 'docs', subject: 'correct a typo' };
    const breaking = {
      ...docs,
      subject: 'remove a public option',
      notes: [{ title: 'BREAKING CHANGE', text: 'Use the new option.' }]
    };

    const notes = await writeChangelogString<CommitKnownProps>(
      [build, docs, breaking, dependencyCommit],
      context,
      preset.writer
    );

    expect(notes).toContain('### Build changes');
    expect(notes).toContain('switch bundlers');
    expect(notes).toContain('BREAKING CHANGES');
    expect(notes).toContain('Use the new option.');
    expect(notes).toContain('remove a public option');
    expect(notes.includes('correct a typo')).toBe(false);
    expect(notes.includes('Dependency updates')).toBe(false);
    expect(preset.whatBump?.([docs])).toBeNull();
    expect(preset.whatBump?.([build])).toMatchObject({ level: 2 });
    expect(preset.whatBump?.([breaking])).toMatchObject({ level: 0 });
    expect(preset.whatBump?.([dependencyCommit])).toMatchObject({ level: 2 });
  });
});
