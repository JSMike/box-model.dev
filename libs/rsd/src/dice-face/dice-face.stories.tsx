import type { Meta, StoryObj } from '@storybook/react';
import { DiceFace } from '@box-model/rsd';

const meta: Meta<typeof DiceFace> = {
  title: 'Components/Dice Face',
  component: DiceFace,
  args: { value: 5, size: 'large' },
  argTypes: {
    value: { control: { type: 'number', min: 1, max: 6, step: 1 } },
    size: { control: 'select', options: ['small', 'medium', 'large'] },
  },
};
export default meta;
type Story = StoryObj<typeof DiceFace>;
export const Canvas: Story = {};
export const Unrolled: Story = { args: { value: undefined } };
export const Small: Story = { args: { value: 6, size: 'small' } };
