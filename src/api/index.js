/**
 * CalorieKo Admin API Service
 *
 * Connects the Vue.js admin panel to the Laravel API's admin endpoints.
 * All requests go through Vite's dev proxy (/api → http://127.0.0.1:8000/api).
 */

const API_BASE = '/api/admin'

async function fetchJSON(endpoint) {
    const res = await fetch(`${API_BASE}${endpoint}`)
    if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`)
    return res.json()
}

// ── User Profiles ──
export async function getProfiles() {
    return fetchJSON('/profiles')
}

export async function getProfile(uid) {
    return fetchJSON(`/profiles/${uid}`)
}

// ── Food Items ──
export async function getFoods() {
    return fetchJSON('/foods')
}

export async function getFood(id) {
    return fetchJSON(`/foods/${id}`)
}

// ── Activity Logs ──
export async function getActivityLogs() {
    return fetchJSON('/activity-logs')
}

export async function getActivityLog(id) {
    return fetchJSON(`/activity-logs/${id}`)
}

// ── Meal Logs (with items) ──
export async function getMealLogs() {
    return fetchJSON('/meal-logs')
}

export async function getMealLog(id) {
    return fetchJSON(`/meal-logs/${id}`)
}

// ── Daily Nutrition Summaries ──
export async function getNutritionSummaries() {
    return fetchJSON('/nutrition-summaries')
}

export async function getNutritionSummary(id) {
    return fetchJSON(`/nutrition-summaries/${id}`)
}

// ── Health Check ──
export async function getHealth() {
    const res = await fetch('/api/health')
    if (!res.ok) throw new Error(`API ${res.status}`)
    return res.json()
}

// ── Aggregate helpers (for dashboard KPIs) ──
export async function getDashboardStats() {
    const [profiles, activityLogs, mealLogs, summaries] = await Promise.all([
        getProfiles(),
        getActivityLogs(),
        getMealLogs(),
        getNutritionSummaries()
    ])

    const todayEpochDay = Math.floor(Date.now() / 86400000)
    const todaySummaries = summaries.filter(s => s.date_epoch_day === todayEpochDay)
    const totalCaloriesToday = todaySummaries.reduce((sum, s) => sum + (s.total_calories || 0), 0)

    return {
        totalUsers: profiles.length,
        activeUsers: profiles.filter(p => {
            // Consider active if they have recent activity (within 7 days)
            const weekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000)
            return activityLogs.some(log => log.uid === p.uid && log.timestamp > weekAgo)
        }).length,
        totalMealLogs: mealLogs.length,
        totalActivityLogs: activityLogs.length,
        totalCaloriesToday: Math.round(totalCaloriesToday),
        profiles,
        activityLogs,
        mealLogs,
        summaries
    }
}
