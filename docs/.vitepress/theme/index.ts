import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ScreenshotShowcase from './components/ScreenshotShowcase.vue'
import SupportSection from './components/SupportSection.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-after': () => h(SupportSection, { compact: true })
    })
  },
  enhanceApp({ app }) {
    app.component('ScreenshotShowcase', ScreenshotShowcase)
    app.component('SupportSection', SupportSection)
  }
} satisfies Theme
