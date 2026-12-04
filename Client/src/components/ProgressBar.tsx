function ProgressBar({ value, max, color }: { value: number; max: number; color?: string }) {
  const percent = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className="bar">
      <i style={{ width: `${percent}%`, background: color }} />
    </div>
  )
}

export default ProgressBar
