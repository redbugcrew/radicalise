import { useForm } from "@mantine/form"
import { Button, Stack, TextInput } from "@mantine/core"
import { PeerRoleDistributionType, type Circle, type PeerRole } from "../../../api/Api"
import { CircleInput } from "../../circles"

export interface RoleFormData {
  id: number
  name: string
  summary: string
  circle_id: number | null
}

interface PeerRolesFormProps {
  defaultCircle: Circle
  value?: PeerRole | null
  submitText?: string
  onSubmit: (data: PeerRole) => Promise<void>
}

const defaultRole: RoleFormData = {
  id: -1,
  name: "",
  summary: "",
  circle_id: null,
}

function formDataToPeerRole(data: RoleFormData, defaultCircleId: number): PeerRole {
  return {
    ...data,
    circle_id: data.circle_id ?? defaultCircleId,
    distribution_type: PeerRoleDistributionType.RandomPairs,
  }
}

export default function NewRoleForm({ submitText, onSubmit, defaultCircle }: PeerRolesFormProps) {
  const form = useForm<RoleFormData>({
    mode: "controlled",
    initialValues: {
      ...defaultRole,
    },
    validate: {
      name: (value) => (value && value.trim().length > 0 ? null : "Name is required"),
      circle_id: (value) => (value ? null : "Circle is required"),
    },
  })

  const submitConverted = (data: RoleFormData) => onSubmit(formDataToPeerRole(data, defaultCircle.id))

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
            withAsterisk
            {...form.getInputProps("circle_id")}
          />
        </Stack>
        <Button type="submit" loading={form.submitting}>
          {submitText || "Create role"}
        </Button>
      </Stack>
    </form>
  )
}
