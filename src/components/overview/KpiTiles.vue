<template>
  <div class="grid-4">
    <div
      v-for="tile in tiles"
      :key="tile.title"
      class="ck-stat-tile"
    >
      <div class="kpi-tile">
        <div class="kpi-tile__info">
          <p class="kpi-tile__label">{{ tile.title }}</p>
          <p class="kpi-tile__value">{{ loading ? '—' : tile.value }}</p>
          <p v-if="tile.trend" class="kpi-tile__trend">{{ loading ? 'Loading...' : tile.trend }}</p>
        </div>
        <div
          class="kpi-tile__icon"
          :style="{ backgroundColor: tile.color + '20', color: tile.color }"
        >
          <component :is="tile.icon" :size="24" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Users, Target, Scale, Database } from 'lucide-vue-next'
import { getDashboardStats } from '../../api/index.js'

const loading = ref(true)
const stats = ref({
  totalUsers: 0,
  activeUsers: 0,
  totalMealLogs: 0,
  totalActivityLogs: 0,
  totalCaloriesToday: 0
})

onMounted(async () => {
  try {
    stats.value = await getDashboardStats()
  } catch (e) {
    console.error('Failed to fetch dashboard stats:', e)
  } finally {
    loading.value = false
  }
})

const tiles = computed(() => [
  {
    title: 'Total Enrolled Research Subjects',
    value: stats.value.totalUsers,
    icon: Users,
    trend: `${stats.value.activeUsers} active this week`,
    color: '#10b981'
  },
  {
    title: 'Total Meal Logs',
    value: stats.value.totalMealLogs.toLocaleString(),
    icon: Target,
    trend: 'All-time logged meals',
    color: '#10b981'
  },
  {
    title: 'Total Activity Logs',
    value: stats.value.totalActivityLogs.toLocaleString(),
    icon: Scale,
    trend: 'All-time workouts',
    color: '#f59e0b'
  },
  {
    title: 'Calories Logged Today',
    value: stats.value.totalCaloriesToday.toLocaleString(),
    icon: Database,
    trend: 'Aggregated from all users',
    color: '#10b981'
  }
])
</script>

<style scoped>
.kpi-tile {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.kpi-tile__info {
  flex: 1;
}

.kpi-tile__label {
  font-size: 0.875rem;
  color: var(--ck-gray-600);
  margin-bottom: 0.5rem;
}

.kpi-tile__value {
  font-size: 1.875rem;
  font-weight: 600;
  color: var(--ck-gray-800);
  margin-bottom: 0.25rem;
}

.kpi-tile__trend {
  font-size: 0.75rem;
  color: var(--ck-gray-500);
}

.kpi-tile__icon {
  width: 3rem;
  height: 3rem;
  border-radius: var(--ck-radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
