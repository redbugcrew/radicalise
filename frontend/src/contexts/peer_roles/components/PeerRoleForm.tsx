import { useForm } from "@mantine/form"
import { Button, Fieldset, NumberInput, Select, Stack, TextInput } from "@mantine/core"
import { PeerRoleDistributionType, type Circle, type PeerRole } from "../../../api/Api"
import { CircleInput } from "../../circles"

export interface RoleFormData {
  id: number
  name: string
  summary?: string | null
  circle_id: number
  distribution_type: PeerRoleDistributionType
  max_intervals?: number | null
  constrained_by_id?: number | null
}

interface PeerRolesFormProps {
  defaultCircle: Circle
  value?: PeerRole | null
  submitText?: string
  onSubmit: (data: PeerRole) => Promise<void>
}

function formDataToPeerRole(data: RoleFormData, defaultCircleId: number): PeerRole {
  return {
    ...data,
    circle_id: data.circle_id ?? defaultCircleId,
  }
}

function peerRoleToFormData(peerRole: PeerRole): RoleFormData {
  return {
    ...peerRole,
  }
}

export default function PeerRoleForm({ submitText, onSubmit, defaultCircle, value }: PeerRolesFormProps) {
  const defaultValues = {
    id: -1,
    name: "",
    summary: "",
    circle_id: defaultCircle.id,
    distribution_type: PeerRoleDistributionType.RandomPairs,
  }

  const form = useForm<RoleFormData>({
    mode: "controlled",
    initialValues: value ? peerRoleToFormData(value) : defaultValues,
    validate: {
      name: (value) => (value && value.trim().length > 0 ? null : "Name is required"),
    },
  })

  const submitConverted = (data: RoleFormData) => onSubmit(formDataToPeerRole(data, defaultCircle.id))

  const supportsMaxIntervals = form.values.distribution_type == PeerRoleDistributionType.StickyUnidirectional
  const supportsConstrainedBy = form.values.distribution_type == PeerRoleDistributionType.StickyUnidirectional
  const showAdvanced = supportsMaxIntervals || supportsConstrainedBy

  return (
    <form onSubmit={form.onSubmit(submitConverted, (errors) => console.log("Form submission errors:", errors))}>
      <Stack gap="lg">
        <Stack gap="md">
          <TextInput
            label="Name"
            description="The name of this role."
            placeholder="Care Supporter, Participation Buddy, etc"
            withAsterisk
            {...form.getInputProps("name")}
          />

          <TextInput
            label="Summary"
            description="A short summary of the role to provide more context."
            placeholder="A brief summary of the responsibilities associated with the role"
            {...form.getInputProps("summary")}
          />

          <CircleInput
            label="Circle"
            description="The circle that this role is used within"
            key="circle_id"
            onlyIfMultiple
            {...form.getInputProps("circle_id")}
          />

          <Select
            label="Distribution type"
            description="How do we assign these roles?"
            placeholder="I guess pick one of these?"
            data={Object.values(PeerRoleDistributionType)}
            key="distribution_type"
            {...form.getInputProps("distribution_type")}
          />

          {showAdvanced && (
            <Fieldset legend="Advanced">
              <Stack gap="md">
                {supportsMaxIntervals && (
                  <NumberInput
                    label="Max Intervals (optional)"
                    description="The maximum number of intervals in a row that peers can stay matched for"
                    key="max_intervals"
                    {...form.getInputProps("max_intervals")}
                  />
                )}

                {supportsConstrainedBy && (
                  <Select
                    label="Constrained By (optional)"
                    description="Don't match people who are already matched by this other peer role"
                    key="constrained_by_id"
                    {...form.getInputProps("constrained_by_id")}
                  />
                )}
              </Stack>
            </Fieldset>
          )}
        </Stack>
        <Button type="submit" loading={form.submitting}>
          {submitText || "Create role"}
        </Button>
      </Stack>
    </form>
  )
}
