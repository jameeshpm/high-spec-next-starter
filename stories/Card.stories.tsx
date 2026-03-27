import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "@/components/ui/card";

const meta = {
  title: "UI/Card",
  component: Card,
  tags: ["autodocs"],
  render: (args) => (
    <Card {...args} className="w-80 p-6">
      <p className="text-sm text-muted-foreground">
        Card content for layout and documentation.
      </p>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
