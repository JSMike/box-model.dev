import type { StoryObj } from '@storybook/react';
import type { Docs } from '@box-model/storybook-utils';
import { Button } from './button';

const meta: Docs = {
  title: 'Components/Button',
  component: Button,
  argTypes: {
    label: {
      control: 'text',
      description: 'Button text',
    },
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'navigation'],
      description: 'Visual style',
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
      description: 'Button size',
    },
    disabled: {
      control: 'boolean',
      description: 'Disable interactions',
    },
    onClick: { action: 'clicked' },
  },
  args: {
    label: 'Button',
    variant: 'primary',
    size: 'medium',
    disabled: false,
  },
  docs: {
    className: 'Button',
    slots: {
      '': { description: 'Button label/content.' },
    },
    attributes: {
      variant: {
        type: 'ButtonVariant',
        description: 'Visual style.',
        defaultValue: 'primary',
        options: ['primary', 'secondary', 'ghost', 'navigation'],
      },
      size: {
        type: 'ButtonSize',
        description: 'Button size.',
        defaultValue: 'medium',
        options: ['small', 'medium', 'large'],
      },
      disabled: {
        type: 'boolean',
        description: 'Disable interactions.',
        defaultValue: false,
        options: [true, false],
      },
      buttonRef: {
        type: 'Ref<HTMLButtonElement>',
        description: 'Forwarded to the button, for example to return focus. Ignored for web links.',
      },
      'aria-label': {
        type: 'string',
        description: 'Accessible name when the content is not descriptive text.',
      },
      'aria-describedby': {
        type: 'string',
        description: 'ID of text that describes the button.',
      },
      'aria-haspopup': {
        type: "boolean | 'menu' | 'dialog' | 'listbox' | 'tree' | 'grid'",
        description: 'Kind of popup the button opens.',
      },
      'aria-expanded': {
        type: 'boolean',
        description: 'Whether the controlled element is open.',
      },
      'aria-controls': {
        type: 'string',
        description: 'ID of the element the button controls.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Canvas: Story = {
  render: ({ label, ...args }) => <Button {...args}>{label}</Button>,
};

export const Navigation: Story = {
  args: { variant: 'navigation', label: 'Room menu' },
  render: ({ label, ...args }) => <Button {...args}>{label}</Button>,
};
