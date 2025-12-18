<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DepartmentTable from '../components/DepartmentTable.vue'
import DepartmentModal from '../components/DepartmentModal.vue'
import ToastHost from '../components/ToastHost.vue'
import { departmentApi, type Department } from '../departments/department.api'

const loading = ref(false)
const error = ref<string | null>(null)

const search = ref('')
const debouncedSearch = ref('')
let t: any = null

const page = ref(1)
const limit = ref(10)

const raw = ref<Department[]>([])
const total = ref(0)

const modalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const selected = ref<Department | null>(null)

const toastRef = ref<InstanceType<typeof ToastHost> | null>(null)

function debounceSearch(v: string) {
  if (t) clearTimeout(t)
  t = setTimeout(() => {
    debouncedSearch.value = v.trim()
    page.value = 1
    load()
  }, 300)
}

async function load() {
  loading.value = true
  error.value = null
  try {
    const res = await departmentApi.findAll({
      page: page.value,
      limit: limit.value,
      search: debouncedSearch.value,
    })

    const data = Array.isArray(res.data) ? res.data : []
    
    const filtered = debouncedSearch.value
      ? data.filter((x) =>
          (x.name ?? '').toLowerCase().includes(debouncedSearch.value.toLowerCase()),
        )
      : data

    total.value = typeof res.total === 'number' ? res.total : filtered.length

    const looksLikeServerPaging = filtered.length <= limit.value && total.value > filtered.length
    raw.value = looksLikeServerPaging
      ? filtered
      : filtered.slice((page.value - 1) * limit.value, page.value * limit.value)
  } catch (e: any) {
    error.value = e?.message ?? String(e)
    toastRef.value?.show('error', error.value ?? 'Terjadi error')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  modalMode.value = 'create'
  selected.value = null
  modalOpen.value = true
}

async function openEdit(item: Department) {
  modalMode.value = 'edit'
  try {
    loading.value = true
    selected.value = await departmentApi.findById(item.id)
    modalOpen.value = true
  } catch (e: any) {
    toastRef.value?.show('error', e?.message ?? String(e))
  } finally {
    loading.value = false
  }
}

function closeModal() {
  modalOpen.value = false
}

function genCodeFromName(name: string) {
  const cleaned = name.replace(/[^a-z0-9]/gi, '').toUpperCase()
  return cleaned.slice(0, 6) || 'DEP'
}

async function submitModal(payload: { name: string; description?: string }) {
  try {
    loading.value = true
    error.value = null

    if (modalMode.value === 'create') {
      await departmentApi.create({
        name: payload.name,
        description: payload.description,
        code: genCodeFromName(payload.name),
      })
      toastRef.value?.show('success', 'Department berhasil dibuat')
    } else {
      if (!selected.value) return
      await departmentApi.update(selected.value.id, {
        name: payload.name,
        description: payload.description,
        code: genCodeFromName(payload.name),
      })
      toastRef.value?.show('success', 'Department berhasil diupdate')
    }

    closeModal()
    await load()
  } catch (e: any) {
    error.value = e?.message ?? String(e)
    toastRef.value?.show('error', error.value ?? 'Terjadi error')
  } finally {
    loading.value = false
  }
}

async function softDelete(item: Department) {
  if (!confirm('Nonaktifkan department ini?')) return
  try {
    loading.value = true
    await departmentApi.remove(item.id)
    toastRef.value?.show('success', 'Department berhasil dinonaktifkan')
    await load()
  } catch (e: any) {
    toastRef.value?.show('error', e?.message ?? String(e))
  } finally {
    loading.value = false
  }
}

function onPageChange(p: number) {
  page.value = p
  load()
}

function onLimitChange(l: number) {
  limit.value = l
  page.value = 1
  load()
}

onMounted(load)
</script>

<template>
  <div class="page">
    <ToastHost ref="toastRef" />

    <h1 class="title">Department</h1>

    <section class="card">
      <div class="top">
        <div class="left">
          <h2>Department List</h2>

          <div class="search">
            <input
              v-model="search"
              placeholder="Cari department..."
              @input="debounceSearch(search)"
            />
            <span class="icon">⌕</span>
          </div>
        </div>

        <button class="btn primary" type="button" :disabled="loading" @click="openCreate">
          Buat Department
        </button>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <DepartmentTable
        :items="raw"
        :loading="loading"
        :page="page"
        :limit="limit"
        :total="total"
        @edit="openEdit"
        @delete="softDelete"
        @pageChange="onPageChange"
        @limitChange="onLimitChange"
      />
    </section>

    <DepartmentModal
      :open="modalOpen"
      :mode="modalMode"
      :initial="selected"
      @close="closeModal"
      @submit="submitModal"
    />
  </div>
</template>

<style scoped>
.page {
  padding: 18px;
  background: #f5f7fb;
  min-height: 100vh;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
}

.title {
  margin: 0 0 14px 0;
  font-size: 18px;
  color: #111827;
}

.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
}

.top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

h2 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #111827;
  font-weight: 700;
}

.search {
  position: relative;
  width: 520px;
  max-width: 60vw;
}

.search input {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 10px 40px 10px 12px;
  font-size: 13px;
  outline: none;
}

.search input:focus {
  border-color: #0aa64b;
}

.icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.btn {
  border: 1px solid #d1d5db;
  background: #fff;
  padding: 10px 14px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
}

.btn.primary {
  background: #0aa64b;
  border-color: #0aa64b;
  color: #fff;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  margin: 0 0 12px 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
  font-size: 13px;
}
</style>
