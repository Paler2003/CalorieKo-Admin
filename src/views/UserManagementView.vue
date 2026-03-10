<template>
  <div class="user-mgmt">
    <!-- Header -->
    <div class="ck-card ck-card--elevated">
      <div class="mgmt-header">
        <div>
          <h2 class="page-title">User Management</h2>
          <p class="page-subtitle">Research Participant Registry &amp; Monitoring</p>
        </div>
        <div class="header-stats">
          <div class="header-stat">
            <span class="header-stat__value">{{ participants.length }}</span>
            <span class="header-stat__label">Total Participants</span>
          </div>
          <div class="header-stat">
            <span class="header-stat__value">{{ activeCount }}</span>
            <span class="header-stat__label">Active</span>
          </div>
        </div>
      </div>

      <!-- Search & Filters -->
      <div class="filters-bar">
        <div class="search-wrapper">
          <SearchIcon :size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search participants by name or UID..."
            class="ck-input ck-input--with-icon"
          />
        </div>
        <select v-model="statusFilter" class="ck-select" style="width: auto; min-width: 120px;">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="empty-state">
        <p>Loading participants from API...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="empty-state" style="color: #dc2626;">
        <p>⚠️ {{ error }}</p>
        <button class="ck-btn ck-btn--primary" style="margin-top: 0.5rem;" @click="loadData">Retry</button>
      </div>

      <!-- Participants Table -->
      <div v-else class="table-wrapper">
        <table class="ck-table">
          <thead>
            <tr>
              <th>UID</th>
              <th>Name</th>
              <th style="text-align: center;">Age</th>
              <th style="text-align: center;">Sex</th>
              <th>Goal</th>
              <th>Activity Level</th>
              <th style="text-align: center;">Weight</th>
              <th>Status</th>
              <th style="text-align: center;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in filteredParticipants" :key="p.uid">
              <td class="font-mono" style="font-weight: 500; color: var(--ck-gray-900); font-size: 0.75rem;">{{ shortenUid(p.uid) }}</td>
              <td style="font-weight: 500; color: var(--ck-gray-900);">{{ p.name }}</td>
              <td style="text-align: center;">{{ p.age }}</td>
              <td style="text-align: center;">{{ p.sex }}</td>
              <td>
                <span class="ck-badge" :class="goalBadgeClass(p.goal)">{{ formatGoal(p.goal) }}</span>
              </td>
              <td>{{ formatActivityLevel(p.activity_level) }}</td>
              <td style="text-align: center; font-weight: 500;">{{ p.weight }} kg</td>
              <td>
                <span
                  class="ck-badge"
                  :class="isActive(p) ? 'ck-badge--success' : 'ck-badge--outline'"
                >
                  {{ isActive(p) ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td style="text-align: center;">
                <button class="action-btn" @click="showDetail(p)">
                  <EyeIcon :size="16" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && !error && filteredParticipants.length === 0" class="empty-state">
        <p>No participants found.</p>
      </div>
    </div>

    <!-- Detail Modal -->
    <Teleport to="body">
      <div v-if="selectedParticipant" class="ck-overlay" @click.self="selectedParticipant = null">
        <div class="modal animate-fade-in">
          <div class="modal__header">
            <h3>Participant Details</h3>
            <button @click="selectedParticipant = null" class="modal__close"><XIcon :size="20" /></button>
          </div>
          <div class="modal__body">
            <div class="detail-grid">
              <div class="detail-row">
                <span class="detail-label">UID:</span>
                <span class="font-mono" style="font-size: 0.75rem;">{{ selectedParticipant.uid }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Name:</span>
                <span>{{ selectedParticipant.name }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Email:</span>
                <span>{{ selectedParticipant.email }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Age / Sex:</span>
                <span>{{ selectedParticipant.age }} / {{ selectedParticipant.sex }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Weight:</span>
                <span>{{ selectedParticipant.weight }} kg</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Height:</span>
                <span>{{ selectedParticipant.height }} cm</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Goal:</span>
                <span>{{ formatGoal(selectedParticipant.goal) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Activity Level:</span>
                <span>{{ formatActivityLevel(selectedParticipant.activity_level) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">BMI:</span>
                <span style="font-weight: 600;">{{ computeBMI(selectedParticipant) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Joined:</span>
                <span>{{ formatDate(selectedParticipant.created_at) }}</span>
              </div>
            </div>

            <div class="modal-actions">
              <button class="ck-btn ck-btn--primary" style="flex: 1;" @click="selectedParticipant = null">
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Search as SearchIcon,
  Eye as EyeIcon,
  X as XIcon
} from 'lucide-vue-next'
import { getProfiles, getActivityLogs } from '../api/index.js'

const searchQuery = ref('')
const statusFilter = ref('all')
const selectedParticipant = ref(null)
const loading = ref(true)
const error = ref(null)
const participants = ref([])
const activityLogs = ref([])

async function loadData() {
  loading.value = true
  error.value = null
  try {
    const [profiles, logs] = await Promise.all([getProfiles(), getActivityLogs()])
    participants.value = profiles
    activityLogs.value = logs
  } catch (e) {
    error.value = `Could not connect to API. Make sure 'php artisan serve' is running. (${e.message})`
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

const isActive = (p) => {
  const weekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000)
  return activityLogs.value.some(log => log.uid === p.uid && log.timestamp > weekAgo)
}

const activeCount = computed(() => participants.value.filter(p => isActive(p)).length)

const filteredParticipants = computed(() =>
  participants.value.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      p.uid.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchStatus = statusFilter.value === 'all' ||
      (statusFilter.value === 'active' && isActive(p)) ||
      (statusFilter.value === 'inactive' && !isActive(p))
    return matchSearch && matchStatus
  })
)

const shortenUid = (uid) => uid ? uid.substring(0, 8) + '...' : ''

const formatGoal = (goal) => {
  const map = {
    'gain_muscle': 'Build Muscle',
    'weight_loss': 'Weight Loss',
    'lose_weight': 'Weight Loss',
    'diabetes': 'Diabetes Mgmt',
    'general': 'General Health',
    'maintain': 'Maintain'
  }
  return map[goal] || goal || 'Not Set'
}

const goalBadgeClass = (goal) => {
  const map = {
    'gain_muscle': 'ck-badge--danger',
    'weight_loss': 'ck-badge--primary',
    'lose_weight': 'ck-badge--primary',
    'diabetes': 'ck-badge--warning',
    'general': 'ck-badge--success',
    'maintain': 'ck-badge--outline'
  }
  return map[goal] || 'ck-badge--outline'
}

const formatActivityLevel = (level) => {
  const map = {
    'not_very_active': 'Sedentary',
    'lightly_active': 'Light',
    'active': 'Active',
    'very_active': 'Very Active'
  }
  return map[level] || level || '—'
}

const computeBMI = (p) => {
  if (!p.weight || !p.height) return '—'
  const heightM = p.height / 100
  return (p.weight / (heightM * heightM)).toFixed(1)
}

const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const showDetail = (p) => { selectedParticipant.value = p }
</script>

<style scoped>
.user-mgmt { display: flex; flex-direction: column; gap: 1.5rem; }

.mgmt-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
.page-title { font-size: 1.5rem; font-weight: 600; color: var(--ck-gray-900); }
.page-subtitle { font-size: 0.875rem; color: var(--ck-gray-600); }

.header-stats { display: flex; gap: 1.5rem; }
.header-stat { text-align: center; }
.header-stat__value { font-size: 1.5rem; font-weight: 700; color: var(--ck-primary); display: block; }
.header-stat__label { font-size: 0.75rem; color: var(--ck-gray-500); }

.filters-bar { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; align-items: center; }
.search-wrapper { position: relative; flex: 1; min-width: 200px; }
.search-icon { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: var(--ck-gray-400); pointer-events: none; }

.table-wrapper {
  background: var(--ck-gray-50); border: 1px solid var(--ck-gray-200);
  border-radius: var(--ck-radius-lg); overflow-x: auto;
}

.action-btn {
  padding: 0.375rem; color: var(--ck-gray-500); border-radius: var(--ck-radius-md);
  transition: all var(--ck-transition-fast);
}
.action-btn:hover { background: var(--ck-gray-100); color: var(--ck-gray-800); }

.empty-state { text-align: center; padding: 2rem; color: var(--ck-gray-500); font-size: 0.875rem; }

/* Modal */
.modal {
  background: white; border-radius: var(--ck-radius-xl); width: 100%; max-width: 500px;
  box-shadow: var(--ck-shadow-2xl); overflow: hidden;
}
.modal__header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1.5rem; border-bottom: 1px solid var(--ck-gray-200);
}
.modal__header h3 { font-size: 1.125rem; font-weight: 600; color: var(--ck-gray-900); }
.modal__close { color: var(--ck-gray-400); padding: 0.25rem; border-radius: var(--ck-radius-md); }
.modal__close:hover { background: var(--ck-gray-100); color: var(--ck-gray-700); }
.modal__body { padding: 1.5rem; }

.detail-grid { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.5rem; }
.detail-row { display: flex; gap: 1rem; font-size: 0.875rem; }
.detail-label { color: var(--ck-gray-500); width: 120px; flex-shrink: 0; }

.modal-actions { display: flex; gap: 0.75rem; }
</style>
