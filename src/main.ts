import './styles/main.css'
import { mountThemeToggle } from './components/ThemeToggle'
import { mountWizard } from './components/Wizard'
import { mountDatabaseGuide } from './components/DatabaseGuide'
import { mountFooter } from './components/Footer'
import { decide } from './engine/decide'
import { DATABASES } from './data/databases'
import { QUESTIONS } from './data/questions'

document.addEventListener('DOMContentLoaded', () => {
  mountThemeToggle(document.getElementById('nav-right')!)
  mountWizard(document.getElementById('wizard-panel')!, { QUESTIONS, decide })
  mountDatabaseGuide(document.getElementById('db-panel')!, { DATABASES })
  mountFooter(document.getElementById('footer')!)

  // Mode tab switching
  const tabs = document.querySelectorAll<HTMLButtonElement>('.mode-tab')
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('active')
        t.setAttribute('aria-selected', 'false')
      })
      tab.classList.add('active')
      tab.setAttribute('aria-selected', 'true')

      const targetId = tab.dataset.panel!
      document.querySelectorAll<HTMLElement>('.panel').forEach(p => {
        p.hidden = p.id !== targetId
        p.classList.toggle('active', p.id === targetId)
      })
    })
  })
})
