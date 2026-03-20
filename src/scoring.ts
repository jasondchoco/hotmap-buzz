export function getBuzzClass(buzz: number): string {
  if (buzz >= 90) return 'buzz-critical'
  if (buzz >= 75) return 'buzz-high'
  if (buzz >= 60) return 'buzz-medium'
  return 'buzz-low'
}

export function getBuzzColor(buzz: number): string {
  if (buzz >= 90) return '#ff3d5a'
  if (buzz >= 75) return '#ff6b3d'
  if (buzz >= 60) return '#ffb800'
  return '#00e5a0'
}
