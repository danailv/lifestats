import { useEffect, useMemo, useState } from "react"
import { Moon, Pencil, Sun } from "lucide-react"
import { calculate } from "./calculations/engine"
import type { UserData } from "./calculations/types"
import { LifeCalendar } from "./components/calendar/LifeCalendar"
import { FunComparisons } from "./components/comparisons/FunComparisons"
import { Milestones } from "./components/milestones/Milestones"
import { WelcomeScreen } from "./components/screens/WelcomeScreen"
import { ShareCard } from "./components/share/ShareCard"
import { BodyStats } from "./components/stats/BodyStats"
import { LifeStats } from "./components/stats/LifeStats"
import { UniverseStats } from "./components/stats/UniverseStats"
import { Story } from "./components/story/Story"
import { TimelineStats } from "./components/timeline/TimelineStats"
import { useNow } from "./hooks/useNow"
import { loadTheme, loadUser, saveTheme, saveUser, type Theme } from "./lib/storage"

const NAV = [
  ["body", "Body"],
  ["universe", "Universe"],
  ["calendar", "Calendar"],
  ["timeline", "Timeline"],
  ["milestones", "Milestones"],
  ["share", "Share"],
]

export function App() {
  const [user, setUser] = useState<UserData | null>(loadUser)
  const [editing, setEditing] = useState(false)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const showResults = user !== null && !editing

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  const handleSubmit = (data: UserData) => {
    saveUser(data)
    setUser(data)
    setEditing(false)
    window.scrollTo(0, 0)
  }

  const handleForget = () => {
    saveUser(null)
    setUser(null)
    setEditing(false)
  }

  const nextTheme = theme === "dark" ? "light" : "dark"
  const iconButton =
    "inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <span className="mr-auto font-semibold tracking-tight">Life in Numbers</span>
          {showResults && (
            <>
              <nav aria-label="Sections" className="hidden lg:flex">
                {NAV.map(([id, label]) => (
                  <a key={id} href={`#${id}`} className={iconButton}>
                    {label}
                  </a>
                ))}
              </nav>
              <button type="button" className={iconButton} onClick={() => { setEditing(true); window.scrollTo(0, 0) }}>
                <Pencil className="size-4" aria-hidden />
                Edit
              </button>
            </>
          )}
          <button
            type="button"
            className={iconButton}
            onClick={() => setTheme(nextTheme)}
            aria-label={`Switch to ${nextTheme} theme`}
          >
            {theme === "dark" ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
          </button>
        </div>
      </header>

      {showResults ? (
        <Results user={user} />
      ) : (
        <WelcomeScreen
          key={user ? "edit" : "new"}
          initial={user}
          onSubmit={handleSubmit}
          onCancel={user ? () => setEditing(false) : undefined}
          onForget={user ? handleForget : undefined}
        />
      )}
    </>
  )
}

function Results({ user }: { user: UserData }) {
  // The live counter ticks on its own; everything else only needs a refresh now and then.
  const now = useNow(60_000)
  const results = useMemo(() => calculate(user, now), [user, now])
  const [storyOpen, setStoryOpen] = useState(false)

  const closeStory = (section?: string) => {
    setStoryOpen(false)
    if (section) document.getElementById(section)?.scrollIntoView()
  }

  return (
    <>
      <main className="mx-auto max-w-6xl space-y-20 px-4 py-12 sm:px-6 sm:py-16">
        <LifeStats results={results} name={user.name} onPlayStory={() => setStoryOpen(true)} />
        <BodyStats results={results} sleepHours={user.sleepHours} />
        <UniverseStats results={results} />
        <LifeCalendar results={results} now={now} />
        <FunComparisons results={results} />
        <TimelineStats results={results} />
        <Milestones results={results} />
        <ShareCard results={results} name={user.name} />
      </main>
      {storyOpen && <Story results={results} name={user.name} onClose={closeStory} />}
      <footer className="border-t border-line px-4 py-8 text-center text-sm text-muted">
        Your details stay in this browser. Body figures are estimates based on adult averages.
      </footer>
    </>
  )
}
