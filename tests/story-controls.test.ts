import { describe, expect, it } from 'vitest';

/**
 * Guards the Storybook controls convention documented in
 * `.claude/skills/nebari-component/SKILL.md` Step 3. Without this test a
 * missing `controls.include` or a typo in an `include` list fails silently.
 *
 * Review-time concerns, not statically derivable: an omitted prop (`cva()` does
 * not expose its config at runtime, so there is no full prop surface to diff
 * against), inherited props that Storybook 11's server-side docgen adds to the
 * props table (it runs in the Storybook server, not here), whether a render
 * *uses* the args it takes, and rule 8's remount keying.
 */

type Annotations = {
  title?: string;
  args?: Record<string, unknown>;
  argTypes?: Record<string, unknown>;
  render?: (...args: unknown[]) => unknown;
  parameters?: { controls?: { include?: unknown } };
};

/** The runtime shape of a CSF 4 story made by `meta.story()`. */
type CsfStory = {
  _tag: 'Story';
  input: Annotations;
  meta: { input: Annotations };
};

const modules = import.meta.glob<Record<string, unknown>>(
  '../stories/*.stories.tsx',
  { eager: true },
);

function isCsfStory(value: unknown): value is CsfStory {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { _tag?: unknown })._tag === 'Story'
  );
}

/** Every story file, with its meta and story annotations. */
const storyFiles = Object.entries(modules)
  .map(([path, mod]) => {
    const exported = Object.entries(mod).filter(
      ([name]) => name !== '__namedExportsOrder',
    );
    const stories = exported
      .filter(([, value]) => isCsfStory(value))
      .map(([name, value]) => [name, (value as CsfStory).input] as const);
    // Every story of a file shares one meta.
    const first = exported.map(([, value]) => value).find(isCsfStory);

    return {
      path: path.replace('../', ''),
      exported,
      meta: first?.meta.input,
      stories,
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));

/** Only `Components/*` stories follow the convention; Foundations pages don't. */
const componentStories = storyFiles.filter(({ meta }) =>
  meta?.title?.startsWith('Components/'),
);

/**
 * Storybook derives `__isArgsStory` from `render && render.length > 0`, and
 * skips `controls.include` when it is false. `undefined` means the renderer
 * supplies an args-taking default render, which is always fine.
 */
function renderArity(story: Annotations): number | undefined {
  return typeof story.render === 'function' ? story.render.length : undefined;
}

/**
 * Controls that render a click-to-reveal setter button ("Set boolean", "Set
 * number", "Set object") instead of a widget when their arg is `undefined`.
 * Meta must seed these so every panel opens with populated controls.
 */
const SETTER_BUTTON_CONTROLS = new Set(['boolean', 'number', 'object']);

/** `control` is either a shorthand string, an object with a `type`, or `false`. */
function controlType(argType: unknown): string | undefined {
  const { control } = (argType ?? {}) as { control?: unknown };

  if (typeof control === 'string') {
    return control;
  }

  if (control && typeof control === 'object') {
    const { type } = control as { type?: unknown };
    return typeof type === 'string' ? type : undefined;
  }

  return undefined;
}

const BANNED_CONTROLS = new Set(['radio', 'inline-radio']);

it('finds every component story', () => {
  // Fails loudly if the glob breaks rather than silently asserting nothing.
  expect(componentStories.length).toBeGreaterThanOrEqual(23);
});

describe.each(storyFiles)('$path', ({ exported }) => {
  it('exports only CSF 4 stories made by meta.story()', () => {
    // CSF 3 object stories and a default-exported meta would still load, so
    // nothing else catches a story written in the old format.
    const legacy = exported
      .filter(([, value]) => !isCsfStory(value))
      .map(([name]) => name);

    expect(legacy).toEqual([]);
  });
});

describe.each(componentStories)('$path', ({ meta, stories }) => {
  it('exports a Default playground', () => {
    expect(stories.map(([name]) => name)).toContain('Default');
  });

  it('leaves the Default playground controls unnarrowed', () => {
    const [, story] = stories.find(([name]) => name === 'Default') ?? [];
    expect(story?.parameters?.controls).toBeUndefined();
  });

  it('fixes no props in the Default playground args', () => {
    // Baseline meta args are fine; per-story args would pin a live knob.
    const [, story] = stories.find(([name]) => name === 'Default') ?? [];
    expect(Object.keys(story?.args ?? {})).toEqual([]);
  });

  it('keeps every render args-aware so controls.include applies', () => {
    const unfiltered = stories
      .filter(([, story]) => renderArity(story) === 0)
      .map(([name]) => name);

    expect(unfiltered).toEqual([]);
  });

  it('seeds every knob whose control would otherwise need a click', () => {
    // Where `undefined` is itself a meaningful state, the knob models it as an
    // explicit `auto` option — see `showSwipeHandle` in drawer, `role` in alert.
    const argTypes = meta?.argTypes ?? {};
    const args = (meta?.args ?? {}) as Record<string, unknown>;

    const unseeded = Object.entries(argTypes)
      .filter(([, argType]) =>
        SETTER_BUTTON_CONTROLS.has(controlType(argType) ?? ''),
      )
      .filter(([prop]) => args[prop] === undefined)
      .map(([prop]) => prop);

    expect(unseeded).toEqual([]);
  });

  it('narrows controls on every non-Default story', () => {
    const offenders = stories
      .filter(([name]) => name !== 'Default')
      .filter(
        ([, story]) => !Array.isArray(story.parameters?.controls?.include),
      )
      .map(([name]) => name);

    expect(offenders).toEqual([]);
  });

  it('shows only controls that belong to the story exclusively', () => {
    const shared = stories
      .filter(([name]) => name !== 'Default')
      .flatMap(([name, story]) => {
        const include = story.parameters?.controls?.include;

        if (!Array.isArray(include)) {
          return [];
        }

        const own = new Set(Object.keys(story.argTypes ?? {}));
        return include
          .filter((prop): prop is string => typeof prop === 'string')
          .filter((prop) => !own.has(prop))
          .map((prop) => `${name}: ${prop}`);
      });

    expect(shared).toEqual([]);
  });

  it('uses no radio controls', () => {
    const radios = [
      ...Object.entries(meta?.argTypes ?? {}).map(
        ([prop, argType]) => ['meta', prop, argType] as const,
      ),
      ...stories.flatMap(([name, story]) =>
        Object.entries(story.argTypes ?? {}).map(
          ([prop, argType]) => [name, prop, argType] as const,
        ),
      ),
    ]
      .filter(([, , argType]) =>
        BANNED_CONTROLS.has(controlType(argType) ?? ''),
      )
      .map(([owner, prop]) => `${owner}: ${prop}`);

    expect(radios).toEqual([]);
  });

  it('documents the controlled counterpart of every uncontrolled default', () => {
    // Consumers need to know the controlled prop exists.
    const argTypes = meta?.argTypes ?? {};
    const missing = Object.keys(argTypes)
      .map((key) => /^default([A-Z]\w*)$/.exec(key))
      .filter((match): match is RegExpExecArray => match !== null)
      .map(([, suffix]) => suffix[0].toLowerCase() + suffix.slice(1))
      .filter((counterpart) => !(counterpart in argTypes));

    expect(missing).toEqual([]);
  });

  it('describes every prop left visible in the props table', () => {
    const argTypes = (meta?.argTypes ?? {}) as Record<
      string,
      { description?: string; table?: { disable?: boolean } }
    >;

    const undocumented = Object.entries(argTypes)
      .filter(([, argType]) => argType?.table?.disable !== true)
      .filter(([, argType]) => !argType?.description?.trim())
      .map(([prop]) => prop);

    expect(undocumented).toEqual([]);
  });
});
