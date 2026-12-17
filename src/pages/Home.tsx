import { DeskJournal } from '../components/DeskJournal'
import { Hero } from '../components/Hero'
import { SelectedWork } from '../components/SelectedWork'

export function Home() {
  return (
    <>
      <Hero />
      <SelectedWork />
      <DeskJournal />
    </>
  )
}
