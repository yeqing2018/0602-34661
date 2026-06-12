<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGame } from '@/composables/useGame'

const router = useRouter()
const canvasRef = ref<HTMLCanvasElement | null>(null)

const {
  gameState,
  currentTrick,
  isPaused,
  isGameOver,
  startGame,
  pauseGame,
  resumeGame,
  setupCanvas,
  getLeaderboard
} = useGame()

const showInstructions = ref(true)

onMounted(() => {
  if (canvasRef.value) {
    setupCanvas(canvasRef.value)
  }
  
  setTimeout(() => {
    showInstructions.value = false
    startGame()
  }, 2000)
})

function goHome() {
  router.push('/')
}

function goToResult() {
  router.push('/result')
}

watch(isGameOver, (val) => {
  if (val) {
    setTimeout(() => {
      goToResult()
    }, 1500)
  }
})
</script>

<template>
  <div class="relative w-full h-full bg-gradient-to-b from-sky-400 to-sky-200 overflow-hidden">
    <canvas
      ref="canvasRef"
      class="w-full h-full game-canvas"
    ></canvas>
    
    <div class="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none z-20">
      <div class="bg-black/40 backdrop-blur-sm rounded-xl px-4 py-3 text-white">
        <div class="text-sm text-white/70">得分</div>
        <div class="text-3xl font-bold font-display text-sand-300">{{ gameState.score }}</div>
      </div>
      
      <div class="flex flex-col items-end gap-2">
        <div class="bg-black/40 backdrop-blur-sm rounded-xl px-4 py-2 text-white">
          <div class="text-sm text-white/70">距离</div>
          <div class="text-xl font-bold">{{ gameState.distance }}m</div>
        </div>
        
        <div class="bg-black/40 backdrop-blur-sm rounded-xl px-4 py-2 text-white">
          <div class="text-sm text-white/70">生命</div>
          <div class="text-xl">
            <span v-for="i in gameState.maxLives" :key="i" class="mr-1">
              {{ i <= gameState.lives ? '❤️' : '🖤' }}
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="gameState.combo > 1" class="absolute top-1/4 left-1/2 -translate-x-1/2 pointer-events-none z-20">
      <div class="text-center animate-bounce">
        <div class="font-display text-5xl text-sand-300 text-shadow-lg">
          {{ gameState.combo }}x 连击!
        </div>
      </div>
    </div>
    
    <div v-if="currentTrick" class="absolute top-1/3 left-1/2 -translate-x-1/2 pointer-events-none z-20">
      <div class="text-center animate-pulse">
        <div class="font-display text-3xl text-white text-shadow-lg">
          {{ currentTrick.trick.name }}
        </div>
        <div class="w-32 h-2 bg-white/30 rounded-full mt-2 mx-auto overflow-hidden">
          <div 
            class="h-full bg-gradient-to-r from-sunset-400 to-sand-400 rounded-full transition-all duration-100"
            :style="{ width: `${currentTrick.progress * 100}%` }"
          ></div>
        </div>
      </div>
    </div>
    
    <div v-if="showInstructions" class="absolute inset-0 bg-black/50 flex items-center justify-center z-30">
      <div class="bg-white/20 backdrop-blur-md rounded-2xl p-8 text-center text-white max-w-md mx-4">
        <h2 class="font-display text-3xl mb-4">准备开始!</h2>
        <div class="space-y-2 text-left mb-6">
          <p>⬅️ ➡️ / A D - 左右移动</p>
          <p>⬆️ / W / 空格 - 跳跃</p>
          <p>Z / X - 旋转滑板做特技</p>
          <p>ESC - 暂停游戏</p>
        </div>
        <p class="text-white/70">游戏即将开始...</p>
      </div>
    </div>
    
    <div v-if="isPaused" class="absolute inset-0 bg-black/60 flex items-center justify-center z-30">
      <div class="bg-white/20 backdrop-blur-md rounded-2xl p-8 text-center text-white">
        <h2 class="font-display text-4xl mb-6">⏸️ 游戏暂停</h2>
        <div class="space-y-4">
          <button
            @click="resumeGame"
            class="w-full px-8 py-3 bg-gradient-to-r from-green-500 to-green-400 hover:from-green-400 hover:to-green-300 rounded-xl font-bold text-lg transition-all hover:scale-105"
          >
            ▶️ 继续游戏
          </button>
          <button
            @click="goHome"
            class="w-full px-8 py-3 bg-white/20 hover:bg-white/30 rounded-xl font-bold text-lg transition-all hover:scale-105"
          >
            🏠 返回主页
          </button>
        </div>
      </div>
    </div>
    
    <div v-if="isGameOver" class="absolute inset-0 bg-black/70 flex items-center justify-center z-30">
      <div class="bg-gradient-to-b from-red-500/40 to-orange-500/40 backdrop-blur-md rounded-2xl p-8 text-center text-white animate-bounce-in">
        <h2 class="font-display text-5xl mb-2">💥 游戏结束</h2>
        <p class="text-white/80 mb-6">正在结算分数...</p>
        <div class="text-6xl font-display text-sand-300">
          {{ gameState.score }}
        </div>
        <p class="text-white/70 mt-2">最终得分</p>
      </div>
    </div>
    
    <button
      @click="pauseGame"
      class="absolute top-4 right-4 z-10 w-12 h-12 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-xl transition-colors"
      v-if="!isPaused && !showInstructions"
    >
      ⏸️
    </button>
  </div>
</template>
