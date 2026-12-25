<script setup lang="ts">
import { ref } from 'vue'

interface ShowcaseTab {
  id: string
  label: string
  title: string
  caption: string
  src: string
  alt: string
}

const tabs: ShowcaseTab[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    title: 'NOC Operations Dashboard',
    caption: 'Real-time SSE telemetry, KPI health summary, shared widgets, and live incident feed.',
    src: '/screenshot/dashboard.png',
    alt: 'nodium Monitoring Overview Dashboard'
  },
  {
    id: 'devices',
    label: 'Device Management',
    title: 'Device Management & ICMP Polling',
    caption: 'Organize devices by group, set parent-gateway dependencies, and inspect live RTT and loss.',
    src: '/screenshot/device-management.png',
    alt: 'nodium Device Management'
  },
  {
    id: 'services',
    label: 'Synthetic Services',
    title: 'Synthetic Service Monitoring',
    caption: 'End-to-end HTTP/HTTPS, TCP port, TLS/SSL expiry, and DNS resolution checks.',
    src: '/screenshot/Service.png',
    alt: 'nodium Synthetic Service Monitoring'
  },
  {
    id: 'map',
    label: 'Realtime Map',
    title: 'Realtime Map Monitoring',
    caption: 'Geographic device pins with live health status, group filters, and Street/Satellite layers.',
    src: '/screenshot/Map.png',
    alt: 'nodium Realtime Map Monitoring'
  }
]

const activeId = ref<string>(tabs[0].id)
</script>

<template>
  <section class="nd-showcase-wrap">
    <div class="nd-section-header">
      <h2>Unified NOC Interface</h2>
      <p>Explore live telemetry, device inventory, synthetic service checks, and geographic maps.</p>
    </div>

    <div class="nd-tabs" role="tablist" aria-label="nodium interface preview">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activeId === tab.id"
        :class="['nd-tab-btn', { 'is-active': activeId === tab.id }]"
        @click="activeId = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <div
      v-for="tab in tabs"
      v-show="activeId === tab.id"
      :key="tab.id"
      class="nd-browser-frame"
      role="tabpanel"
    >
      <div class="nd-browser-chrome">
        <div class="nd-browser-dots">
          <span></span><span></span><span></span>
        </div>
        <div class="nd-browser-title">{{ tab.title }}</div>
      </div>
      <div class="nd-browser-body">
        <img :src="tab.src" :alt="tab.alt" />
      </div>
      <div class="nd-browser-caption">
        {{ tab.caption }}
      </div>
    </div>
  </section>
</template>

<style scoped>
.nd-showcase-wrap {
  margin: 40px 0 56px;
}

.nd-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
}

.nd-tab-btn {
  padding: 8px 16px;
  border-radius: 9999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.nd-tab-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.nd-tab-btn.is-active {
  background: #635bff;
  border-color: #635bff;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(99, 91, 255, 0.25);
}

.nd-browser-frame {
  border: 1px solid var(--vp-c-border);
  border-radius: 14px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  box-shadow: 0 12px 32px rgba(10, 37, 64, 0.08);
}

.dark .nd-browser-frame {
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.36);
}

.nd-browser-chrome {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-alt);
}

.nd-browser-dots {
  display: flex;
  gap: 6px;
}

.nd-browser-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--vp-c-border);
}

.nd-browser-title {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  color: var(--vp-c-text-3);
}

.nd-browser-body img {
  display: block;
  width: 100%;
  height: auto;
}

.nd-browser-caption {
  padding: 12px 18px;
  border-top: 1px solid var(--vp-c-border);
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  text-align: center;
}
</style>
