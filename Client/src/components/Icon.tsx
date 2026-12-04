const PATHS = {
  quests: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  food: 'M6 3v7a2 2 0 004 0V3M8 12v9M17 3c-3 2-3 8 0 10v8',
  workout: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
  profile: 'M16 8a4 4 0 11-8 0 4 4 0 018 0zM4 21c1-5 4-7 8-7s7 2 8 7',
  plus: 'M12 5v14M5 12h14',
}

export type IconName = keyof typeof PATHS

function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}

export default Icon
