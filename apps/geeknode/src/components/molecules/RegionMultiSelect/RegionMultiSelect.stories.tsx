import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { RegionMultiSelect } from "./RegionMultiSelect";
import { REGION_PRESETS } from "@/stores/wizard";

const meta: Meta<typeof RegionMultiSelect> = {
  title: "Molecules/RegionMultiSelect",
  component: RegionMultiSelect,
};
export default meta;

type Story = StoryObj<typeof RegionMultiSelect>;

export const Default: Story = {
  render: function Render() {
    const [regions, setRegions] = useState<string[]>([]);
    const [global, setGlobal] = useState(true);
    return (
      <div className="max-w-[520px]">
        <RegionMultiSelect
          options={REGION_PRESETS}
          value={regions}
          onChange={setRegions}
          global={global}
          onGlobalChange={setGlobal}
          legend="Regions"
          hint="Turn off Global to pick specific regions."
        />
      </div>
    );
  },
};
