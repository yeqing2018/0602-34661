<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const leaderboard = ref<Array<{ id: string; name: string; score: number; distance: number; date: string }>>([])

onMounted(() => {
  const data = localStorage.getItem('surf-skate-leaderboard')
  if (data) {
    try {
      leaderboard.value = JSON.parse(data)
    } catch {
      leaderboard.value = []
    }
  }
})

function startGame() {
  router.push('/game')
}

function getMedalColor(index: number): string {
  switch (index) {
    case 0:
      return 'text-yellow-400'
    case 1:
      return 'text-gray-300'
    case 2:
      return 'text-amber-600'
    default:
      return 'text-white/60'
  }
}
</script>

<template>
  <div class="relative w-full h-full overflow-hidden bg-gradient-to-b from-sky-400 via-sky-300 to-blue-200">
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute top-10 left-10 w-24 h-12 bg-white/80 rounded-full blur-sm animate-pulse-slow"></div>
      <div class="absolute top-20 left-40 w-32 h-14 bg-white/70 rounded-full blur-sm animate-pulse-slow" style="animation-delay: 1s;"></div>
      <div class="absolute top-8 right-20 w-28 h-12 bg-white/80 rounded-full blur-sm animate-pulse-slow" style="animation-delay: 0.5s;"></div>
      <div class="absolute top-32 right-40 w-20 h-10 bg-white/60 rounded-full blur-sm animate-pulse-slow" style="animation-delay: 1.5s;"></div>
      
      <div class="absolute top-16 right-32 w-20 h-20 rounded-full bg-gradient-to-br from-yellow-200 to-yellow-400 shadow-lg shadow-yellow-400/50 animate-pulse-slow"></div>
      
      <div class="absolute bottom-40 left-0 right-0 h-32 bg-gradient-to-t from-ocean-500 to-ocean-300">
        <svg class="absolute inset-0 w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0,60 C150,20 350,100 600,60 C850,20 1050,100 1200,60 L1200,120 L0,120 Z" fill="rgba(255,255,255,0.1)"/>
        </svg>
      </div>
      
      <div class="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-amber-400 to-yellow-300">
        <div class="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-gray-500 to-gray-600">
          <div class="absolute top-1/2 left-0 right-0 h-1 bg-white/80 -translate-y-1/2" style="background-image: repeating-linear-gradient(90deg, white 0px, white 30px, transparent 30px, transparent 50px);"></div>
        </div>
      </div>
    </div>
    
    <div class="relative z-10 flex flex-col items-center justify-center h-full px-4">
      <div class="text-center mb-8 animate-bounce-in">
        <h1 class="font-display text-6xl md:text-8xl text-white drop-shadow-lg mb-2 text-shadow-lg">
          🏄 冲浪滑板
        </h1>
        <p class="text-xl md:text-2xl text-white/90 font-body font-medium text-shadow">
          沿海公路特技大冒险
        </p>
      </div>
      
      <button
        @click="startGame"
        class="group relative px-12 py-5 bg-gradient-to-r from-sunset-500 to-sunset-400 hover:from-sunset-400 hover:to-sunset-300 text-white text-2xl font-bold rounded-full shadow-lg shadow-sunset-500/40 transform hover:scale-105 transition-all duration-300 mb-8"
      >
        <span class="relative z-10 font-display">🎮 开始游戏</span>
        <div class="absolute inset-0 rounded-full bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </button>
      
      <div class="w-full max-w-md bg-white/20 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/30 animate-slide-up" style="animation-delay: 0.2s;">
        <h2 class="font-display text-2xl text-white mb-4 text-center text-shadow">🏆 排行榜</h2>
        
        <div v-if="leaderboard.length > 0" class="space-y-2">
          <div
            v-for="(entry, index) in leaderboard.slice(0, 5)"
            :key="entry.id"
            class="flex items-center gap-3 p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors"
          >
            <span :class="['text-2xl font-bold w-8 text-center', getMedalColor(index)]">
              {{ index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}` }}
            </span>
            <div class="flex-1">
              <div class="text-white font-semibold">{{ entry.name }}</div>
              <div class="text-white/70 text-sm">{{ entry.distance }}m</div>
            </div>
            <div class="text-sand-300 font-bold text-xl">{{ entry.score }}</div>
          </div>
        </div>
        
        <div v-else class="text-center text-white/70 py-8">
          <p>暂无记录</p>
          <p class="text-sm mt-2">快来创造第一个记录吧！</p>
        </div>
      </div>
      
      <div class="mt-8 text-white/80 text-center max-w-md animate-slide-up" style="animation-delay: 0.4s;">
        <p class="font-display text-lg mb-2">🎯 操作说明</p>
        <div class="grid grid-cols-2 gap-2 text-sm">
          <div class="bg-white/10 rounded-lg p-2">⬅️ ➡️ 左右移动</div>
          <div class="bg-white/10 rounded-lg p-2">⬆️ / 空格 跳跃</div>
          <div class="bg-white/10 rounded-lg p-2">Z / X 旋转滑板</div>
          <div class="bg-white/10 rounded-lg p-2">ESC 暂停</div>
        </div>
      </div>
    </div>
  </div>
</template>
