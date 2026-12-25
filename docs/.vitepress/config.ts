import { defineConfig } from 'vitepress'
import {
  APP_REPO_URL,
  DOCS_REPO_URL,
  LICENSE,
  SITE_NAME,
  SPONSOR_LINKS
} from './siteConfig'

export default defineConfig({
  title: SITE_NAME,
  description:
    'Lightweight, self-hosted, NOC-ready Network Monitoring System — ICMP, SNMP, Synthetic Checks, Auto-MTR, Topology, and 14-Module RBAC in a single Docker container.',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo/icon-nodium-logo-for-light.svg', media: '(prefers-color-scheme: light)' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo/icon-nodium-logo-for-dark.svg', media: '(prefers-color-scheme: dark)' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo/icon-nodium-logo-for-light.svg' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    [
      'link',
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossorigin: ''
      }
    ],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Inter:wght@400;500;600;700;800&display=swap'
      }
    ],
    ['meta', { name: 'theme-color', content: '#635BFF' }]
  ],

  themeConfig: {
    logo: {
      light: '/logo/nodium-for-light-40x220px.svg',
      dark: '/logo/nodium-for-dark-40x220px.svg',
      alt: 'nodium',
    },
    siteTitle: false,

    search: {
      provider: 'local',
      options: {
        detailedView: true
      }
    },

    outline: {
      level: [2, 3],
      label: 'On This Page'
    },

    nav: [
      { text: 'Guide', link: '/guide/introduction', activeMatch: '/guide/' },
      {
        text: 'Monitoring',
        link: '/guide/devices-icmp',
        activeMatch: '/guide/(devices-icmp|snmp-sensors|synthetic-monitoring|mtr-diagnostics)'
      },
      {
        text: 'API & Reference',
        link: '/reference/rest-api',
        activeMatch: '/reference/'
      },
      {
        text: 'Contributing',
        link: '/community/contributing',
        activeMatch: '/community/'
      },
      {
        text: 'Sponsor',
        items: [
          { text: 'Buy Me a Coffee', link: SPONSOR_LINKS.buyMeACoffee },
          { text: 'Saweria', link: SPONSOR_LINKS.saweria }
        ]
      }
    ],

    sidebar: [
      {
        text: 'Getting Started',
        items: [
          { text: 'Introduction', link: '/guide/introduction' },
          { text: 'Quick Start', link: '/guide/quick-start' },
          { text: 'Architecture', link: '/guide/architecture' },
          { text: 'Production Installation', link: '/guide/installation' },
          { text: 'Backup & Upgrade', link: '/guide/backup-upgrade' }
        ]
      },
      {
        text: 'Core Monitoring',
        items: [
          { text: 'Devices & ICMP Ping', link: '/guide/devices-icmp' },
          { text: 'SNMP & Custom Tables', link: '/guide/snmp-sensors' },
          { text: 'Synthetic Service Checks', link: '/guide/synthetic-monitoring' },
          { text: 'Auto-MTR Diagnostics', link: '/guide/mtr-diagnostics' }
        ]
      },
      {
        text: 'NOC Visualization & Operations',
        items: [
          { text: 'Topology, Maps & Racks', link: '/guide/topology-maps-racks' },
          { text: 'Widgets & Status Pages', link: '/guide/widgets-status-pages' }
        ]
      },
      {
        text: 'Alerting & Notifications',
        items: [
          { text: 'Webhooks, SMTP & Inbox', link: '/guide/notifications' },
          { text: 'Webhook Security (HMAC)', link: '/guide/webhook-security' }
        ]
      },
      {
        text: 'Administration & Security',
        items: [
          { text: 'Users, 2FA & 14-Module RBAC', link: '/guide/rbac-users' },
          { text: 'Branding & Settings', link: '/guide/branding-settings' }
        ]
      },
      {
        text: 'Reference & Community',
        items: [
          { text: 'REST API Reference', link: '/reference/rest-api' },
          { text: 'Troubleshooting FAQ', link: '/reference/troubleshooting' },
          { text: 'Contributing', link: '/community/contributing' }
        ]
      }
    ],

    editLink: {
      pattern: `${DOCS_REPO_URL}/edit/main/docs/:path`,
      text: 'Edit this page on GitHub'
    },

    socialLinks: [{ icon: 'github', link: APP_REPO_URL }],

    footer: {
      message: `Released under the ${LICENSE} License.`,
      copyright: 'Copyright © 2026 nodium Contributors.'
    }
  }
})
