<script setup lang="ts">
import { SPONSOR_LINKS } from '../../siteConfig'

defineProps<{
  compact?: boolean
}>()
</script>

<template>
  <section :class="['nd-support', { 'nd-support--compact': compact }]">
    <div class="nd-support-inner">
      <div class="nd-support-copy">
        <strong v-if="!compact">Support nodium</strong>
        <span v-else class="nd-support-label">Support nodium</span>
        <p v-if="!compact">
          nodium is 100% open source under the MIT License. If it saves your NOC team time, consider buying us a coffee.
        </p>
      </div>
      <div class="nd-support-actions">
        <a
          class="nd-support-btn nd-support-btn--bmc"
          :href="SPONSOR_LINKS.buyMeACoffee"
          target="_blank"
          rel="noreferrer"
        >
          Buy Me a Coffee ↗
        </a>
        <a
          class="nd-support-btn nd-support-btn--saweria"
          :href="SPONSOR_LINKS.saweria"
          target="_blank"
          rel="noreferrer"
        >
          Saweria ↗
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.nd-support {
  margin: 56px 0 16px;
  padding: 24px 28px;
  border-radius: 14px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
}

.nd-support--compact {
  margin: 32px 0 0;
  padding: 14px 18px;
  border-radius: 10px;
}

.nd-support-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.nd-support-copy strong {
  display: block;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin-bottom: 4px;
}

.nd-support-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.nd-support-copy p {
  margin: 0;
  font-size: 0.925rem;
  color: var(--vp-c-text-2);
}

.nd-support-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.nd-support-btn {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.16s ease;
}

.nd-support-btn--bmc {
  background: #635bff;
  color: #ffffff !important;
}

.nd-support-btn--bmc:hover {
  background: #7a73ff;
}

.nd-support-btn--saweria {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1) !important;
  border: 1px solid var(--vp-c-border);
}

.nd-support-btn--saweria:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1) !important;
}
</style>
