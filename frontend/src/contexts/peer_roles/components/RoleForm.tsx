import { useForm } from "@mantine/form"
import { Button, Stack, TextInput } from "@mantine/core"
import { PeerRoleDistributionType, type PeerRole } from "../../../api/Api"

export interface RoleFormData {
  id: number
  name: string
  summary: string
}

interface PeerRolesFormProps {
  value?: PeerRole | null
  submitText?: string
  onSubmit: (data: PeerRole) => Promise<void>
}

const defaultRole: RoleFormData = {
  id: -1,
  name: "",
  summary: "",
}

function formDataToPeerRole(data: RoleFormData): PeerRole {
  return {
    ...data,
    circle_id: -1,
    project_id: -1,
    distribution_type: PeerRoleDistributionType.RandomPairs,
  }
}

export default function NewRoleForm({ submitText, onSubmit }: PeerRolesFormProps) {
  const form = useForm<RoleFormData>({
    mode: "controlled",
    initialValues: {
      ...defaultRole,
    },
    validate: {
      name: (value) => (value && value.trim().length > 0 ? null : "Name is required"),
    },
  })

  const submitConverted = (data: RoleFormData) => onSubmit(formDataToPeerRole(data))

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
        </Stack>
        <Button type="submit" loading={form.submitting}>
          {submitText || "Create role"}
        </Button>
      </Stack>
    </form>
  )
}
