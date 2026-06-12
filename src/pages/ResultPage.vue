<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

interface LeaderboardEntry {
  id: string
  name: string
  score: number
  distance: number
  date: string
}

const leaderboard = ref<LeaderboardEntry[]>([])
const lastScore = ref<LeaderboardEntry | null>(null)
const playerRank = ref<number>(-1)

onMounted(() => {
  const data = localStorage.getItem('surf-skate-leaderboard')
  if (data) {
    try {
      leaderboard.value = JSON.parse(data)
      if (leaderboard.value.length > 0) {
        lastScore.value = leaderboard.value[0]
        playerRank.value = leaderboard.value.findIndex(
          e => e.id === leaderboard.value[0].id
        ) + 1
      }
    } catch {
      leaderboard.value = []
    }
  }
})

const isNewRecord = computed(() => {
  return playerRank.value === 1
})

function playAgain() {
  router.push('/game')
}

function goHome() {
  router.push('/')
}

function getMedalEmoji(index: number): string {
  switch (index) {
    case 0: return '🥇'
    case 1: return '🥈'
    case 2: return '🥉'
    default: return `${index + 1}`
  }
}
</script>

<template>
  <div class="relative w-full h-full overflow-hidden bg-gradient-to-b from-sky-400 via-sky-300 to-blue-200">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-10 left-10 w-24 h-12 bg-white/80 rounded-full blur-sm"></div>
      <div class="absolute top-20 left-40 w-32 h-14 bg-white/70 rounded-full blur-sm"></div>
      <div class="absolute top-8 right-20 w-28 h-12 bg-white/80 rounded-full blur-sm"></div>
      
      <div class="absolute bottom-40 left-0 right-0 h-32 bg-gradient-to-t from-ocean-500 to-ocean-300"></div>
      <div class="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-amber-400 to-yellow-300"></div>
    </div>
    
    <div class="relative z-10 flex flex-col items-center justify-center h-full px-4 py-8 overflow-y-auto">
      <div class="w-full max-w-md animate-bounce-in">
        <div v-if="isNewRecord" class="text-center mb-4">
          <span class="inline-block px-6 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold rounded-full animate-pulse">
            🎉 新纪录!
          </span>
        </div>
        
        <div class="text-center mb-6">
          <h1 class="font-display text-5xl text-white drop-shadow-lg mb-2 text-shadow-lg">
            🏁 挑战完成!
          </h1>
        </div>
        
        <div class="bg-white/20 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/30 mb-6">
          <div class="text-center mb-6">
            <div class="text-white/70 mb-1">最终得分</div>
            <div class="text-6xl font-display text-sand-300 text-shadow-lg">
              {{ lastScore?.score || 0 }}
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4 text-center">
            <div class="bg-white/10 rounded-xl p-3">
              <div class="text-white/70 text-sm">滑行距离</div>
              <div class="text-2xl font-bold text-white">
                {{ lastScore?.distance || 0 }}m
              </div>
            </div>
            <div class="bg-white/10 rounded-xl p-3">
              <div class="text-white/70 text-sm">排名</div>
              <div class="text-2xl font-bold text-sand-300">
                #{{ playerRank > 0 ? playerRank : '-' }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="bg-white/20 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/30 mb-6">
          <h2 class="font-display text-2xl text-white mb-4 text-center text-shadow">🏆 排行榜</h2>
          
          <div class="space-y-2 max-h-64 overflow-y-auto">
            <div
              v-for="(entry, index) in leaderboard"
              :key="entry.id"
              :class="[
                'flex items-center gap-3 p-3 rounded-xl transition-colors',
                entry.id === lastScore?.id ? 'bg-sand-400/30 border border-sand-400/50' : 'bg-white/10 hover:bg-white/20'
              ]"
            >
              <span class="text-2xl w-8 text-center">
                {{ getMedalEmoji(index) }}
              </span>
              <div class="flex-1">
                <div class="text-white font-semibold">
                  {{ entry.name }}
                  <span v-if="entry.id === lastScore?.id" class="text-xs bg-sand-400 text-white px-2 py-0.5 rounded-full ml-2">
                    你
                  </span>
                </div>
                <div class="text-white/70 text-sm">{{ entry.distance }}m · {{ entry.date }}</div>
              </div>
              <div class="text-sand-300 font-bold text-xl">{{ entry.score }}</div>
            </div>
          </div>
          
          <div v-if="leaderboard.length === 0" class="text-center text-white/70 py-6">
            暂无记录
          </div>
        </div>
        
        <div class="space-y-3">
          <button
            @click="playAgain"
            class="w-full px-8 py-4 bg-gradient-to-r from-sunset-500 to-sunset-400 hover:from-sunset-400 hover:to-sunset-300 text-white text-xl font-bold rounded-xl shadow-lg shadow-sunset-500/40 transform hover:scale-105 transition-all duration-300 font-display"
          >
            🔄 再来一局
          </button>
          
          <button
            @click="goHome"
            class="w-full px-8 py-4 bg-white/20 hover:bg-white/30 text-white text-lg font-bold rounded-xl transition-all hover:scale-105 duration-300"
          >
            🏠 返回主页
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
