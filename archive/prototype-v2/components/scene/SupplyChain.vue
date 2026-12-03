<script setup>
// The four food-system activities, with a climate hazard travelling from field to plate.
defineProps({ active: Boolean })
const stages = [
  { id: 'produce', label: 'Producing' },
  { id: 'process', label: 'Processing &', label2: 'packaging' },
  { id: 'distribute', label: 'Distributing &', label2: 'retailing' },
  { id: 'consume', label: 'Consuming' },
]
const X0 = 150, GAP = 300, Y = 150
</script>

<template>
  <svg class="chain" :class="{ active }" viewBox="0 0 1200 330" aria-label="Producing, processing and packaging, distributing and retailing, consuming">
    <defs>
      <radialGradient id="pulse-glow"><stop stop-color="#fff2c0" /><stop offset="0.35" stop-color="#ff9a3c" stop-opacity="0.9" /><stop offset="1" stop-color="#ff6a1a" stop-opacity="0" /></radialGradient>
    </defs>
    <path :d="`M${X0},${Y} H${X0 + GAP * 3}`" class="link" />
    <path :d="`M${X0},${Y} H${X0 + GAP * 3}`" class="link-flow" />
    <circle r="34" fill="url(#pulse-glow)" class="pulse" :cy="Y" />

    <!-- Hazard source -->
    <g :transform="`translate(${X0 - 2},${Y - 118})`" class="hazard-tag">
      <circle r="17" fill="#ffd36e" />
      <g stroke="#ffd36e" stroke-width="4" stroke-linecap="round">
        <line v-for="a in 8" :key="a" :x1="Math.cos(a * Math.PI / 4) * 24" :y1="Math.sin(a * Math.PI / 4) * 24" :x2="Math.cos(a * Math.PI / 4) * 32" :y2="Math.sin(a * Math.PI / 4) * 32" />
      </g>
      <text x="44" y="9" class="hazard-text">Drought</text>
    </g>

    <g v-for="(s, i) in stages" :key="s.id" :transform="`translate(${X0 + GAP * i},${Y})`" class="stage" :style="{ animationDelay: (0.9 + i * 0.95) + 's' }">
      <circle r="76" class="badge" />
      <circle r="76" class="badge-ring" :style="{ animationDelay: (0.6 + i * 1.2) + 's' }" />
      <g class="icon" transform="scale(1.15)">
        <template v-if="s.id === 'produce'">
          <path d="M0,34 V-30" /><path d="M0,14 Q-20,4 -30,-12 Q-14,-6 0,6" /><path d="M0,-2 Q20,-12 30,-28 Q14,-20 0,-10" /><path d="M0,22 Q16,16 26,2" />
          <path d="M-4,-30 l-6,-10 M0,-30 v-12 M4,-30 l6,-10" /><path d="M-38,34 H38" />
        </template>
        <template v-else-if="s.id === 'process'">
          <path d="M-30,34 V-12 Q-30,-34 -12,-34 Q6,-34 6,-12 V34" /><path d="M-30,-6 H6 M-30,10 H6" />
          <path d="M12,34 V8 Q12,-2 24,-4 Q36,-2 36,8 V34 Z" /><path d="M18,-4 l6,-6 l6,6" /><path d="M-38,34 H42" />
        </template>
        <template v-else-if="s.id === 'distribute'">
          <path d="M-40,18 V-16 H8 V18 Z" /><path d="M8,-6 H26 L38,8 V18 H8" /><circle cx="-24" cy="24" r="8" /><circle cx="24" cy="24" r="8" />
          <path d="M-40,18 H-32 M-16,18 H16 M32,18 H38" />
        </template>
        <template v-else>
          <path d="M-38,4 H38 Q34,32 0,32 Q-34,32 -38,4 Z" /><path d="M-14,-6 q-6,-8 0,-16 q6,-8 0,-16 M2,-6 q-6,-8 0,-16 q6,-8 0,-16 M18,-6 q-6,-8 0,-16 q6,-8 0,-16" />
        </template>
      </g>
      <text y="118" text-anchor="middle" class="stage-label">{{ s.label }}</text>
      <text v-if="s.label2" y="148" text-anchor="middle" class="stage-label">{{ s.label2 }}</text>
    </g>
  </svg>
</template>

<style scoped>
.chain { width: 100%; overflow: visible; }
.link { stroke: #fff; stroke-opacity: .35; stroke-width: 6; fill: none; }
.link-flow { stroke: #ffd25e; stroke-width: 6; fill: none; stroke-dasharray: 2 22; stroke-linecap: round; animation: flow 1.2s linear infinite; }
@keyframes flow { to { stroke-dashoffset: -24; } }
.badge { fill: #0b2a57; stroke: #fff; stroke-opacity: .5; stroke-width: 3; }
.badge-ring { fill: none; stroke: #ff8a3d; stroke-width: 6; opacity: 0; }
.icon path, .icon circle { fill: none; stroke: #fff; stroke-width: 3.6; stroke-linecap: round; stroke-linejoin: round; }
.stage-label { fill: #fff; font: 800 28px Arial, sans-serif; }
.hazard-text { fill: #ffd36e; font: 900 28px "Arial Black", Arial, sans-serif; }
.pulse { opacity: 0; }
.active .pulse { animation: travel 4.6s cubic-bezier(.45,.05,.55,.95) 0.6s infinite; }
@keyframes travel {
  0% { cx: 150px; opacity: 0; } 8% { opacity: 1; } 78% { cx: 1050px; opacity: 1; } 92%, 100% { cx: 1050px; opacity: 0; }
}
.active .badge-ring { animation: hit 4.6s ease-out infinite; }
@keyframes hit { 0% { opacity: 0; } 4% { opacity: 1; } 22%, 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .active .pulse, .active .badge-ring, .link-flow { animation: none; } }
</style>
