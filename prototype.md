---
theme: default
title: Following climate hazards along the food supply chain
layout: title-card
aspectRatio: 16/9
canvasWidth: 1920
colorSchema: dark
transition: fade
fonts:
  provider: none
---

<div class="title-shade"></div>

# Following climate hazards along the food supply chain

<div class="c3s-presenter-name">Ignacio Saldivia Gonzatti</div>
<div class="c3s-presenter-role">Climate and food systems researcher<br>Wageningen University</div>

<style>
/* Title on the left: the presenter stands on the right. A soft shade keeps it readable over the Earth. */
.title-shade { position: absolute; left: -10%; top: 18%; width: 72%; height: 82%; background: radial-gradient(ellipse at 42% 52%, rgba(0, 18, 46, .82) 0%, rgba(0, 18, 46, .6) 45%, rgba(0, 18, 46, 0) 72%); pointer-events: none; }
.c3s--title h1 { left: 3.6%; top: 33%; width: 50%; text-shadow: 0 3px 24px rgba(0, 10, 30, .7); }
.c3s-presenter-name { left: 3.6%; top: 72%; text-shadow: 0 2px 14px rgba(0, 10, 30, .8); }
.c3s-presenter-role { left: 3.6%; top: 79.5%; text-shadow: 0 2px 14px rgba(0, 10, 30, .8); }
</style>

---
layout: story
story: hook
clicks: 3
---

<HookCards />

<!--
Imagine a maize-producing region. This season, rains arrive late and then stop too early. [click] This causes a poor harvest. [PAUSE]

But the story does not end in the field. A few weeks later, [click] maize prices rise in a market hundreds of kilometres away. [PAUSE]

A climate hazard rarely affects food security only where it occurs. [click] In this video, we will look at how C3S climate data, combined with the foodshed lens, can help us follow climate hazards along the food supply chain, from the field to the plate.
-->

---
layout: story
story: foodshed
clicks: 5
---

<!--
Let’s start with the foodshed. Think of the city where maize prices rose. [click] Imagine that it gets most of its maize from just two regions. [click] If the same drought hits both, the city’s food supply is at risk. [PAUSE]

Where else can the city get its food? [click] From other regions in the country, [click] or even from abroad. [PAUSE] All these places together form the city’s foodshed: [click] the geographical area from which food is actually or potentially supplied to a defined population.

By linking production areas to the people they supply, the foodshed shows where climate hazards can disrupt food supply, and how far their effects can travel. Supply is most at risk when a population relies on only a few regions, or when its supplying regions are exposed to the same hazard.
-->

---
layout: story
story: chain
clicks: 5
---

<!--
But food supply is more than production. [click] Food system activities can be grouped into [click] producing, [click] processing and packaging, [click] distributing and retailing, [click] and consuming food. Climate hazards can affect each of them. So let’s follow them, one step at a time.
-->

---
layout: story
story: producing
clicks: 3
---

<ActivityCards activity="producing" :vars="['precipitation', 'temperature', 'radiation', 'humidity', 'wind']" />

<!--
First: PRODUCING food. [click] Droughts, heat and floods can reduce crop yields, livestock productivity, fisheries and water availability. [click] Using the foodshed lens, we might ask what the self-sufficiency ratio of our city is: how much of its food can be produced in surrounding areas, regionally or nationally. [click] For production, C3S data that can help us include precipitation, temperature, solar radiation, humidity and wind.
-->

---
layout: story
story: processing
clicks: 3
---

<ActivityCards activity="processing" :vars="['temperature', 'humidity', 'heavyPrecipitation']" />

<!--
Next: PROCESSING and PACKAGING. [click] Heat, humidity and extreme events can spoil stored food and disrupt processing. [click] Here, we might ask where our city’s food is stored and processed, and which hazards those sites face. [click] For processing and packaging, C3S data that can help us include temperature, humidity and heavy precipitation.
-->

---
layout: story
story: distributing
clicks: 3
---

<ActivityCards activity="distributing" :vars="['heavyPrecipitation', 'strongWind']" />

<!--
Then: DISTRIBUTING and RETAILING. [click] Floods, storms and other extremes can damage roads, ports and supply routes, delaying deliveries and raising transport costs. [click] So we might ask: how well are the regions that supply our city connected to it? Even after a good harvest, a flooded road can still leave markets short of food. [click] For distribution, C3S data that can help us include heavy precipitation and strong winds, to assess flood and storm risk along these routes.
-->

---
layout: story
story: consuming
clicks: 3
---

<ActivityCards activity="consuming" :vars="['temperature', 'precipitation', 'humidity']" />

<!--
And finally: CONSUMING food. [click] Climate hazards can affect water quality, food safety, disease risk and the availability of nutritious foods. [click] Using the foodshed lens, we might ask how diverse our city’s food supply is: does it provide enough nutrients, not just enough calories? [click] For consumption, C3S data that can help us include temperature, precipitation and humidity, as they affect both food safety and the production of different food groups.
-->

---
layout: story
story: data
clicks: 3
---

<DataFlow />

<!--
So far, we have seen which climate variables matter at each step. But how do C3S data help answer these questions? Let’s take producing food as an example. [click] Climate data drive crop simulations, which estimate crop yields. In other words, they translate weather into something that matters for food: how much a region can be expected to harvest. [click] These estimates are then combined with demographic, socioeconomic and trade data [click] to derive foodshed indicators, such as the self-sufficiency ratio. In this way, C3S data help show where in the foodshed a climate shock could affect food supply.
-->

---
layout: story
story: horizons
clicks: 3
---

<TimeHorizons />

<!--
Which C3S data can help also depends on the time horizon. [click] To look back, the ERA5 reanalysis provides consistent historical climate information. With it, we can reconstruct past growing seasons and establish a reference climate. [click] To look at the coming months, SEAS5 provides possible climate conditions for the season ahead. [click] Finally, for the coming decades, C3S climate projections, such as CMIP6, can show how all these indicators may change under different climate scenarios. [PAUSE] Why do we need all three? Looking back with reanalysis data helps us understand how climate has shaped harvests and food supply in the past. Looking at the coming months gives decision makers time to prepare before a shock reaches the food supply. And looking decades ahead helps us design adaptation strategies.
-->

---
layout: story
story: summary
clicks: 3
---

<SummaryCards />

<!--
In this video, you have seen how [click] the foodshed lens and [click] C3S climate data work together. The foodshed connects food-producing regions with consuming populations. C3S data help us understand which climate hazards those regions, and the links between them, may face, from past seasons to the coming decades. From producing to consuming, each step of the supply chain has its own climate hazards, which can ultimately affect our food security. [PAUSE]

[click] Next, it is your turn. You will help Nyasha use C3S data to assess how the 2015/16 and 2023/24 droughts affected maize availability in Zimbabwe.
-->

---
layout: thank-you
---

# Thank you
