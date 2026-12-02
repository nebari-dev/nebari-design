import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Label',
  component: Label,
  parameters: { layout: 'centered' },
  args: { children: 'Label' },
  argTypes: {
    children: {
      description: 'Label text describing the associated control.',
      control: 'text',
    },
    htmlFor: {
      description:
        'The `id` of the control this label names. Not needed inside a `Field` — Base UI wires the association through context; use it when pairing a standalone `Label` with an `Input`.',
      control: 'text',
    },
    className: { table: { disable: true } },
  },
});

export const Default = meta.story();

/** Paired with an `Input` via `htmlFor` / `id` for standalone use. */
export const WithInput = meta.story({
  args: { children: 'Username' },
  // `htmlFor` stays pinned to the input's `id` — that pairing is the story.
  parameters: { controls: { include: [] } },
  render: (args) => (
    <div className="flex w-64 flex-col gap-1.5">
      <Label {...args} htmlFor="username" />
      <Input id="username" placeholder="JaneDoe" />
    </div>
  ),
});
