import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Field, FieldLabel } from '@/components/ui/field';
import { Slider } from '@/components/ui/slider';

function ControlledSlider({
  disabled,
  showValueTooltip,
}: {
  disabled?: boolean;
  showValueTooltip?: boolean;
}) {
  const [value, setValue] = useState<readonly number[]>([30, 70]);

  return (
    <Field className="w-80 gap-3">
      <div className="flex items-center justify-between gap-4">
        <FieldLabel>Temperature</FieldLabel>
        <output className="font-medium text-muted-foreground text-sm">
          {value[0] / 100}, {value[1] / 100}
        </output>
      </div>
      <Slider
        disabled={disabled}
        getThumbAriaLabel={(index) =>
          index === 0 ? 'Minimum temperature' : 'Maximum temperature'
        }
        max={100}
        min={0}
        onValueChange={(nextValue) => {
          setValue(Array.isArray(nextValue) ? nextValue : [nextValue]);
        }}
        showValueTooltip={showValueTooltip}
        step={1}
        value={value}
      />
    </Field>
  );
}

const meta = {
  title: 'Components/Slider',
  component: Slider,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Slider is a bounded numeric input built on Base UI. It supports single-value and range values, keyboard navigation, Field composition, disabled state, and horizontal or vertical orientation.',
      },
    },
  },
  args: {
    defaultValue: 33,
    disabled: false,
    max: 100,
    min: 0,
    orientation: 'horizontal',
    showValueTooltip: true,
    step: 1,
  },
  argTypes: {
    defaultValue: {
      control: 'number',
      description:
        'Initial value when the slider is uncontrolled. Pass an array for a range or multi-thumb slider.',
      table: { defaultValue: { summary: '0' } },
    },
    min: {
      control: 'number',
      description: 'Lower bound of the range.',
      table: { defaultValue: { summary: '0' } },
    },
    max: {
      control: 'number',
      description: 'Upper bound of the range.',
      table: { defaultValue: { summary: '100' } },
    },
    step: {
      control: 'number',
      description:
        'Granularity the value must adhere to. Arrow keys move by one step.',
      table: { defaultValue: { summary: '1' } },
    },
    minStepsBetweenValues: {
      description:
        'Minimum number of steps that must separate two thumbs. Only applies to a range or multi-thumb slider, so it is a docs-only row here — the playground is single-thumb. See the `Range` and `Multiple Thumbs` stories.',
      control: false,
      table: { defaultValue: { summary: '0' } },
    },
    orientation: {
      control: 'select',
      description:
        'Track direction. `vertical` fills from the bottom up and needs a fixed-height wrapper.',
      options: ['horizontal', 'vertical'],
      table: { defaultValue: { summary: 'horizontal' } },
    },
    showValueTooltip: {
      control: 'boolean',
      description:
        'Shows the current value in a tooltip above the thumb while dragging or focused.',
      table: { defaultValue: { summary: 'true' } },
    },
    disabled: {
      control: 'boolean',
      description:
        'Mutes the track and thumb and blocks pointer and keyboard interaction — the value stays readable.',
      table: { defaultValue: { summary: 'false' } },
    },
    getThumbAriaLabel: { table: { disable: true } },
    getThumbAriaValueText: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
    onValueCommitted: { table: { disable: true } },
    value: {
      description:
        'Controlled value. Pair it with `onValueChange`; left as a docs-only row here so the playground stays interactive.',
      control: false,
    },
    className: { table: { disable: true } },
    style: { table: { disable: true } },
    render: {
      description:
        "Allows you to replace the component's HTML element with a different tag, or compose it with another component. Accepts a `ReactElement` or a function that returns the element to render.",
      control: false,
    },
    format: {
      description: 'Options to format the value.',
      control: false,
    },
    locale: {
      description:
        "The locale used by `Intl.NumberFormat` when formatting the value. Defaults to the user's runtime locale.",
      control: false,
    },
    name: {
      description: 'Identifies the field when a form is submitted.',
      control: false,
    },
    form: {
      description:
        'Identifies the form that owns the slider inputs. Useful when the slider is rendered outside the form.',
      control: false,
    },
    largeStep: {
      description:
        'The granularity with which the slider can step through values when using Page Up/Page Down or Shift + Arrow Up/Arrow Down.',
      control: false,
    },
    thumbCollisionBehavior: {
      description:
        "Controls how thumbs behave when they collide during pointer interactions. - `'push'` (default): Thumbs push each other without restoring their previous positions when dragged back. - `'swap'`: Thumbs swap places when dragged past each other. - `'none'`: Thumbs cannot move past each other; excess movement is ignored.",
      control: false,
    },
    thumbAlignment: {
      description:
        'How the thumb(s) are aligned relative to `Slider.Control` when the value is at `min` or `max`:\n- `center`: The center of the thumb is aligned with the control edge\n- `edge`: The thumb is inset within the control such that its edge is aligned with the control edge\n- `edge-client-only`: Same as `edge` but renders after React hydration on the client, reducing bundle size in return',
      control: false,
    },
  },
  decorators: [
    // `defaultValue` is mount-only, so the key forces a remount when it changes.
    (Story, { args }) => <Story key={String(args.defaultValue)} />,
  ],
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The default slider selects a single value from a bounded range. */
export const Default: Story = {
  render: (args) => (
    <div className={args.orientation === 'vertical' ? 'h-52' : 'w-80'}>
      <Slider {...args} getThumbAriaLabel={() => 'Resource limit'} />
    </div>
  ),
};

/** Use an array with two values for a range slider. */
export const Range: Story = {
  parameters: {
    controls: {
      include: [],
    },
  },
  render: ({
    defaultValue: _defaultValue,
    orientation: _orientation,
    ...args
  }) => (
    <div className="w-80">
      <Slider
        {...args}
        defaultValue={[20, 80]}
        getThumbAriaLabel={(index) =>
          index === 0 ? 'Minimum resource window' : 'Maximum resource window'
        }
        minStepsBetweenValues={5}
      />
    </div>
  ),
};

/** Use an array with more values for multiple thumbs. */
export const MultipleThumbs: Story = {
  parameters: {
    controls: {
      include: [],
    },
  },
  render: ({
    defaultValue: _defaultValue,
    orientation: _orientation,
    ...args
  }) => (
    <div className="w-80">
      <Slider
        {...args}
        defaultValue={[20, 50, 80]}
        getThumbAriaLabel={(index) => `Resource checkpoint ${index + 1}`}
        minStepsBetweenValues={5}
      />
    </div>
  ),
};

/** Use `orientation="vertical"` for a vertical slider. */
export const Vertical: Story = {
  args: { defaultValue: 60, orientation: 'vertical' },
  parameters: {
    controls: {
      include: [],
    },
  },
  render: (args) => (
    <Field className="items-center gap-3">
      <FieldLabel>Resource limit</FieldLabel>
      <div className={args.orientation === 'vertical' ? 'h-52' : 'w-80'}>
        <Slider {...args} getThumbAriaLabel={() => 'Resource limit'} />
      </div>
    </Field>
  ),
};

/** Control the slider value when another part of the UI depends on it. */
export const Controlled: Story = {
  parameters: { controls: { include: [] } },
  render: ({ disabled, showValueTooltip }) => (
    <ControlledSlider disabled={disabled} showValueTooltip={showValueTooltip} />
  ),
};

/** Disabled sliders communicate the value without accepting interaction. */
export const Disabled: Story = {
  args: { defaultValue: 50, disabled: true },
  parameters: {
    controls: { include: [] },
  },
  render: ({ orientation: _orientation, ...args }) => (
    <div className="w-80">
      <Slider {...args} getThumbAriaLabel={() => 'Storage quota'} />
    </div>
  ),
};
