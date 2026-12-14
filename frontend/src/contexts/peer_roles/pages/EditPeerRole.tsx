import { Stack, Title } from "@mantine/core"
import { useNavigate, useParams } from "react-router-dom"
import PeerRoleForm from "../components/PeerRoleForm"
import { handleAppEvents, useAppSelector } from "../../../store"
import { getApi } from "../../../api"
import type { PeerRole } from "../../../api/Api"

export default function EditPeerRole() {
  const { peerRoleId } = useParams<"peerRoleId">()
  const peerRoleIdNum = peerRoleId ? parseInt(peerRoleId, 10) : undefined

  const navigate = useNavigate()
  const projectId = useAppSelector((state) => state.project?.id)
  const defaultCircle = useAppSelector((state) => state.circles.rootCircles[0])
  const peerRole = useAppSelector((state) => state.peerRoles[peerRoleIdNum || 0])

  if (!projectId || peerRoleIdNum === undefined) return null

  const handleSubmit = async (data: PeerRole): Promise<void> => {
    console.log("handling form result", data)
    return getApi()
      .api.updatePeerRole(projectId, peerRoleIdNum, data)
      .then((response) => {
        handleAppEvents(response.data)
        navigate("..")
      })
      .catch((error) => {
        console.error("Error creating role:", error)
      })
  }

  return (
    <Stack>
      <Title order={1}>Edit Peer Role</Title>

      <PeerRoleForm onSubmit={handleSubmit} defaultCircle={defaultCircle} value={peerRole} />
    </Stack>
  )
}
