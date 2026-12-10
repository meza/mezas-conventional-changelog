import type { ConventionalCommitsPresetConfig } from 'conventional-changelog-conventionalcommits';
import type { Context, PresetConfig } from 'conventional-changelog-conventionalcommits-renderer';
import type { Options, TemplateFunction } from 'conventional-changelog-writer';

const renderPartials = ['headerPartial', 'preamblePartial', 'commitPartial', 'footerPartial'] as const;

export async function createReleaseTemplate(config: ConventionalCommitsPresetConfig): Promise<TemplateFunction> {
  const { default: createRendererPreset } = await import('conventional-changelog-conventionalcommits-renderer');
  const { writer } = createRendererPreset({ ...legacyUrlFormatters(config), ...config }) as {
    writer: Required<Pick<Options, 'template' | (typeof renderPartials)[number]>>;
  };

  return (context) => {
    // Writer v8 still reads the Handlebars partials on the preset. Supply functions to writer v9 at render time.
    const renderContext = { ...context };
    for (const partial of renderPartials) {
      if (typeof context[partial] !== 'function') {
        Object.assign(renderContext, { [partial]: writer[partial] });
      }
    }

    return writer.template(renderContext);
  };
}

function legacyUrlFormatters(config: ConventionalCommitsPresetConfig): PresetConfig {
  const { compareUrlFormat, commitUrlFormat, issueUrlFormat } = config;
  const formatters: PresetConfig = {};

  if (compareUrlFormat !== undefined) {
    formatters.formatCompareUrl = ({ host, owner, repository, previousTag, currentTag }) =>
      expandUrl(compareUrlFormat, { host, owner, repository, previousTag, currentTag });
  }

  if (commitUrlFormat !== undefined) {
    formatters.formatCommitUrl = (context, { hash, ...commit }) =>
      expandUrl(commitUrlFormat, { ...repositoryFields(context, commit), hash });
  }

  if (issueUrlFormat !== undefined) {
    formatters.formatIssueUrl = (context, { issue, prefix, ...reference }) =>
      expandUrl(issueUrlFormat, { ...repositoryFields(context, reference), id: issue, prefix });
  }

  return formatters;
}

function repositoryFields(
  { host, owner, repository }: Context,
  { owner: entryOwner, repository: entryRepository }: Context
) {
  return {
    host,
    owner: entryOwner || owner,
    repository: entryRepository || repository
  };
}

function expandUrl(format: string, fields: Record<string, unknown>) {
  return format.replace(/\{\{(\w+)\}\}/g, (_, field: string) => String(fields[field] ?? ''));
}
