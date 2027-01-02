<script setup>
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { categories, journeys, guideLink, hasDemoGuide } from './catalog'
const query = ref('')
const filtered = computed(() => categories.map(category => ({ ...category, items: category.items.filter(item => (category.title + ' ' + item.join(' ')).toLowerCase().includes(query.value.trim().toLowerCase())) })).filter(category => category.items.length))
const count = computed(() => filtered.value.reduce((total, category) => total + category.items.length, 0))
</script>

<template>
  <main class="guide-hub">
    <header class="hub-hero"><p class="eyebrow">OSM / 使用教程 · 全功能永久免费</p><h1>从你想做的事开始。</h1><p>OSM 软件一站式全功能永久免费、开箱即用。无论是第一次部署、从 ETKN 升级、配置内置 PT 或 Trakt，还是换个设备接着看，<br />这里都有对应的操作路径——6 组高频核心教程已内置「交互动画」步骤演示，点开即看。</p></header>
    <div class="hub-search"><label for="guide-filter">查找教程</label><div><span aria-hidden="true">⌕</span><input id="guide-filter" v-model="query" type="search" placeholder="试试：交互动画、网络穿透、智能分类、洗版、预算护栏、PT、Trakt…" /><kbd>标题 / 关键词</kbd></div><p role="status" aria-live="polite">{{ query.trim() ? `找到 ${count} 篇教程` : '按标题与关键词筛选（搜「交互动画」可直达带动画演示的指南）；搜索正文请使用顶部「搜索教程」。' }}</p></div>
    <section v-if="!query.trim()" class="hub-journeys" aria-label="按使用阶段开始"><a v-for="item in journeys" :key="item.number" class="journey-card" :href="withBase(guideLink(item.link))"><div class="journey-card-head"><span class="card-number">{{ item.number }}</span><span v-if="hasDemoGuide(item.link)" class="guide-demo-tag">交互动画</span></div><h2>{{ item.title }}</h2><p>{{ item.text }}</p><span class="card-link">{{ item.label }} ↗</span></a></section>
    <div class="hub-directory"><section v-for="category in filtered" :key="category.title" class="directory-group"><header><h2>{{ category.title }}</h2><p>{{ category.note }}</p></header><ul><li v-for="item in category.items" :key="item[1]"><a :href="withBase(guideLink(item[1]))"><span class="directory-item-title"><span>{{ item[0] }}</span><span v-if="hasDemoGuide(item[1])" class="guide-demo-tag">交互动画</span></span><span aria-hidden="true">↗</span></a></li></ul></section><div v-if="!count" class="hub-empty"><h2>暂时没有匹配的教程</h2><p>换个关键词，或使用顶部搜索查找正文。</p><button class="wiki-button" @click="query = ''">查看全部教程</button></div></div>
    <aside class="hub-support"><span>还是没有找到？</span><a :href="withBase('/zh/faq/troubleshooting.html')">先按故障现象排查 →</a><a :href="withBase('/zh/guide/scheduler.html')">学会查看任务日志 →</a></aside>
  </main>
</template>
