import { Select } from "@mantine/core"
import { useAppSelector } from "../../../store"

interface CircleInputProps {
  label: string
  placeholder?: string
  description?: string
  withAsterisk?: boolean
  onlyIfMultiple?: boolean
}

export default function CircleInput({ label, description, placeholder, onlyIfMultiple, ...rest }: CircleInputProps) {
  const circles = useAppSelector((state) => state.circles.rootCircles)
  const data = circles.map((circle) => ({ value: circle.id, label: circle.name }))

  if (circles.length <= 1 && onlyIfMultiple) return null

  return <Select label={label} description={description} placeholder={placeholder ?? "Pick a circle"} data={data} {...rest} />
}
