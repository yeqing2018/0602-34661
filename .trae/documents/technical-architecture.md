## 1. 架构设计

```mermaid
graph LR
    A["Vue 3 应用层"] --> B["游戏状态管理 (Composables)"]
    B --> C["游戏引擎 (Canvas 2D)"]
    C --> D["物理系统"]
    C --> E["渲染系统"]
    C --> F["输入系统"]
    C --> G["碰撞检测"]
    C --> H["特技系统"]
    C --> I["得分系统"]
    B --> J["排行榜存储 (localStorage)"]
    A --> K["UI 组件 (Tailwind CSS)"]
```

## 2. 技术描述

- **前端框架**：Vue 3 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3
- **游戏渲染**：HTML5 Canvas 2D
- **状态管理**：Vue Composition API (Composables)
- **数据存储**：localStorage (本地排行榜)
- **构建工具**：Vite 5

## 3. 路由定义

| 路由 | 页面 | 用途 |
|------|------|------|
| / | HomePage | 游戏主页，开始游戏、查看排行榜 |
| /game | GamePage | 游戏主场景 |
| /result | ResultPage | 结算页面，展示得分和排名 |

## 4. 项目结构

```
src/
├── components/          # 通用 UI 组件
│   ├── GameButton.vue   # 游戏按钮组件
│   ├── ScoreBoard.vue   # 分数面板组件
│   └── Leaderboard.vue  # 排行榜组件
├── composables/         # Vue 组合式函数
│   ├── useGame.ts       # 游戏主逻辑
│   ├── usePhysics.ts    # 物理引擎
│   ├── useTricks.ts     # 特技系统
│   └── useScore.ts      # 得分系统
├── game/                # 游戏核心模块
│   ├── types.ts         # 类型定义
│   ├── Player.ts        # 玩家类
│   ├── Skateboard.ts    # 滑板类
│   ├── Terrain.ts       # 地形生成
│   ├── Obstacle.ts      # 障碍物
│   └── constants.ts     # 游戏常量
├── pages/               # 页面组件
│   ├── HomePage.vue     # 主页
│   ├── GamePage.vue     # 游戏页
│   └── ResultPage.vue   # 结算页
├── utils/               # 工具函数
│   ├── canvas.ts        # Canvas 工具
│   └── storage.ts       # 本地存储工具
├── App.vue              # 根组件
├── main.ts              # 入口文件
└── router.ts            # 路由配置
```

## 5. 游戏核心模块说明

### 5.1 物理系统
- 重力加速度
- 速度与位移计算
- 地面碰撞检测
- 坡道角度计算
- 空气阻力

### 5.2 玩家系统
- 左右移动控制
- 跳跃动作
- 空中姿态
- 摔倒状态
- 生命值管理

### 5.3 特技系统
- Ollie (豚跳)
- Kickflip (尖翻)
- Heelflip (跟翻)
- 空中旋转
- 特技组合加分

### 5.4 地形系统
- 平地路段
- 斜坡起跳台
- U 型池
- 障碍物分布
- 随机生成算法

### 5.5 得分系统
- 基础特技分数
- 难度系数
- 组合加成
- 路线完成奖励
- 碰撞扣分

## 6. 数据模型

### 6.1 游戏状态

```typescript
interface GameState {
  status: 'idle' | 'playing' | 'paused' | 'gameover'
  score: number
  distance: number
  lives: number
  currentTrick: Trick | null
  combo: number
  player: PlayerState
}
```

### 6.2 排行榜条目

```typescript
interface LeaderboardEntry {
  id: string
  name: string
  score: number
  distance: number
  date: string
}
```

### 6.3 玩家状态

```typescript
interface PlayerState {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  angularVelocity: number
  isGrounded: boolean
  isJumping: boolean
  isFalling: boolean
  isCrashed: boolean
}
```
