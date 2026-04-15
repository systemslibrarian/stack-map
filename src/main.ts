import './styles/main.css'
import { mountThemeToggle } from './components/ThemeToggle'
import { mountWizard } from './components/Wizard'
import { mountDatabaseGuide } from './components/DatabaseGuide'
import { mountComparison } from './components/Comparison'
import { mountFooter } from './components/Footer'
import { decide } from './engine/decide'
import { DATABASES } from './data/databases'
import { QUESTIONS } from './data/questions'

document.addEventListener('DOMContentLoaded', () => {
  const navRight = document.getElementById('nav-right')
  const wizardPanel = document.getElementById('wizard-panel')
  const comparePanel = document.getElementById('compare-panel')
  const dbPanel = document.getElementById('db-panel')
  const footer = document.getElementById('footer')

  if (!navRight || !wizardPanel || !comparePanel || !dbPanel || !footer) {
    throw new Error('App shell mount points are missing from index.html')
  }

  mountThemeToggle(navRight)
  mountWizard(wizardPanel, { QUESTIONS, decide })
  mountComparison(comparePanel)
  mountDatabaseGuide(dbPanel, { DATABASES })
  mountFooter(footer)

  // Mode tab switching
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.mode-tab'))

  function activateTab(tab: HTMLButtonElement): void {
    tabs.forEach(t => {
      const isActive = t === tab
      t.setAttribute('aria-selected', String(isActive))
      t.tabIndex = isActive ? 0 : -1
      t.classList.toggle('active', isActive)
    })

    const targetId = tab.dataset.panel
    if (!targetId) return

    document.querySelectorAll<HTMLElement>('.panel').forEach(panel => {
      const isActive = panel.id === targetId
      panel.hidden = !isActive
      panel.classList.toggle('active', isActive)
    })
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activateTab(tab)
    })

    tab.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') {
        return
      }

      event.preventDefault()

      let nextIndex = index
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length
      if (event.key === 'Home') nextIndex = 0
      if (event.key === 'End') nextIndex = tabs.length - 1

      const nextTab = tabs[nextIndex]
      nextTab.focus()
      activateTab(nextTab)
    })
  })
})
