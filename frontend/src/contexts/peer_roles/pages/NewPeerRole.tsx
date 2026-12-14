import { Container, Title, Stack } from "@mantine/core"
import PeerRoleForm from "../components/PeerRoleForm"
import { getApi } from "../../../api"
import { handleAppEvents, useAppSelector } from "../../../store"
import type { PeerRole } from "../../../api/Api"
import { useNavigate } from "react-router-dom"

export default function NewPeerRole() {
  const navigate = useNavigate()
  const projectId = useAppSelector((state) => state.project?.id)
  const defaultCircle = useAppSelector((state) => state.circles.rootCircles[0])

  if (!projectId) return null

  const handleSubmit = async (data: PeerRole): Promise<void> => {
    console.log("handling form result", data)
    return getApi()
      .api.createPeerRole(projectId, data)
      .then((response) => {
        handleAppEvents(response.data)
        navigate("..")
      })
      .catch((error) => {
        console.error("Error creating role:", error)
      })
  }

  return (
    <Container>
      <Stack mb="md">
        <Title order={1}>New Role</Title>
        <PeerRoleForm onSubmit={handleSubmit} defaultCircle={defaultCircle} />
      </Stack>
    </Container>
  )
}
