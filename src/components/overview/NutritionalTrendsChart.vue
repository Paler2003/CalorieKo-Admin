<template>
  <div class="ck-card">
    <div class="chart-header">
      <h3 class="chart-title">Nutritional Quantification Trends (Aggregated Data)</h3>
      <p class="chart-subtitle">Live data from CalorieKo API</p>
    </div>

    <div v-if="loading" style="text-align: center; padding: 3rem; color: var(--ck-gray-500);">
      Loading nutritional data...
    </div>

    <template v-else>
      <div class="chart-container">
        <Bar :data="chartData" :options="chartOptions" />
      </div>

      <div class="grid-2 stats-footer">
        <div class="stat-box">
          <p class="stat-box__label">Total Calories Logged</p>
          <p class="stat-box__value" style="color: #10b981;">{{ totalCalories.toLocaleString() }}</p>
          <p class="stat-box__unit">kcal (all summaries)</p>
        </div>
        <div class="stat-box">
          <p class="stat-box__label">Total Macros (Protein / Carbs / Fat)</p>
          <p class="stat-box__value" style="color: #f59e0b;">{{ totalProtein }}g / {{ totalCarbs }}g / {{ totalFat }}g</p>
          <p class="stat-box__unit">grams (all summaries)</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { getNutritionSummaries } from '../../api/index.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const loading = ref(true)
const summaries = ref([])

onMounted(async () => {
  try {
    summaries.value = await getNutritionSummaries()
  } catch (e) {
    console.error('Failed to load nutrition summaries:', e)
  } finally {
    loading.value = false
  }
})

const totalCalories = computed(() =>
  Math.round(summaries.value.reduce((sum, s) => sum + (s.total_calories || 0), 0))
)

const totalProtein = computed(() =>
  Math.round(summaries.value.reduce((sum, s) => sum + (s.total_protein || 0), 0))
)

const totalCarbs = computed(() =>
  Math.round(summaries.value.reduce((sum, s) => sum + (s.total_carbs || 0), 0))
)

const totalFat = computed(() =>
  Math.round(summaries.value.reduce((sum, s) => sum + (s.total_fat || 0), 0))
)

const chartData = computed(() => ({
  labels: ['Aggregated Totals'],
  datasets: [
    {
      label: 'Total Calories',
      data: [totalCalories.value],
      backgroundColor: '#10b981',
      borderRadius: 8,
      barThickness: 80
    },
    {
      label: 'Protein (g)',
      data: [totalProtein.value],
      backgroundColor: '#3b82f6',
      borderRadius: 8,
      barThickness: 80
    },
    {
      label: 'Carbs (g)',
      data: [totalCarbs.value],
      backgroundColor: '#f59e0b',
      borderRadius: 8,
      barThickness: 80
    },
    {
      label: 'Fat (g)',
      data: [totalFat.value],
      backgroundColor: '#ef4444',
      borderRadius: 8,
      barThickness: 80
    }
  ]
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: '#374151',
        font: { size: 13 },
        usePointStyle: true,
        pointStyle: 'rect',
        padding: 20
      }
    },
    tooltip: {
      backgroundColor: '#fff',
      titleColor: '#1f2937',
      bodyColor: '#1f2937',
      borderColor: '#d1d5db',
      borderWidth: 1,
      callbacks: {
        label: (ctx) => `${ctx.raw.toLocaleString()}`
      }
    }
  },
  scales: {
    x: {
      grid: { color: '#e5e7eb' },
      ticks: { color: '#1f2937', font: { size: 13 } }
    },
    y: {
      grid: { color: '#e5e7eb' },
      ticks: { color: '#6b7280', font: { size: 12 } },
      title: { display: true, text: 'Value', color: '#6b7280' }
    }
  }
}
</script>

<style scoped>
.chart-header {
  margin-bottom: 1.5rem;
}

.chart-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--ck-gray-800);
  margin-bottom: 0.25rem;
}

.chart-subtitle {
  font-size: 0.875rem;
  color: var(--ck-gray-600);
}

.chart-container {
  height: 300px;
}

.stats-footer {
  margin-top: 1.5rem;
}

.stat-box {
  background: var(--ck-gray-50);
  border: 1px solid var(--ck-gray-200);
  border-radius: var(--ck-radius-lg);
  padding: 1rem;
}

.stat-box__label {
  font-size: 0.75rem;
  color: var(--ck-gray-600);
  margin-bottom: 0.25rem;
}

.stat-box__value {
  font-size: 1.5rem;
  font-weight: 600;
}

.stat-box__unit {
  font-size: 0.75rem;
  color: var(--ck-gray-500);
  margin-top: 0.25rem;
}
</style>
