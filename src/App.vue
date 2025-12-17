<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { departmentsApi, type CreateDepartmentDto, type Department, type UpdateDepartmentDto } from './api'

const loading = ref(false)
const error = ref<string | null>(null)
const items = ref<Department[]>([])

const form = reactive<CreateDepartmentDto>({
  code: '',
  name: '',
  description: '',
})

const editId = ref<number | null>(null)
const editForm = reactive<UpdateDepartmentDto>({
  code: '',
  name: '',
  description: '',
})

const canCreate = computed(() => {
  return !loading.value && form.code.trim().length > 0 && form.name.trim().length > 0
})

function isEditing(id: number) {
  return editId.value === id
}

async function load() {
  loading.value = true
  error.value = null
  try {
    items.value = await departmentsApi.list()
  } catch (e: any) {
    error.value = e?.message ?? String(e)
  } finally {
    loading.value = false
  }
}

async function create() {
  if (!canCreate.value) return
  loading.value = true
  error.value = null
  try {
    const created = await departmentsApi.create({
      code: form.code.trim(),
      name: form.name.trim(),
      description: form.description?.trim() || undefined,
    })
    items.value = [created, ...items.value]
    form.code = ''
    form.name = ''
    form.description = ''
  } catch (e: any) {
    error.value = e?.message ?? String(e)
  } finally {
    loading.value = false
  }
}

function startEdit(d: Department) {
  editId.value = d.id
  editForm.code = d.code
  editForm.name = d.name
  editForm.description = d.description ?? ''
}

function cancelEdit() {
  editId.value = null
  editForm.code = ''
  editForm.name = ''
  editForm.description = ''
}

async function saveEdit() {
  if (editId.value == null) return
  loading.value = true
  error.value = null
  try {
    const updated = await departmentsApi.update(editId.value, {
      code: editForm.code?.trim() || undefined,
      name: editForm.name?.trim() || undefined,
      description: (editForm.description as string | undefined)?.trim?.() || undefined,
    })
    items.value = items.value.map((x) => (x.id === updated.id ? updated : x))
    cancelEdit()
  } catch (e: any) {
    error.value = e?.message ?? String(e)
  } finally {
    loading.value = false
  }
}

async function removeItem(id: number) {
  if (!confirm('Hapus department ini?')) return
  loading.value = true
  error.value = null
  try {
    await departmentsApi.remove(id)
    items.value = items.value.filter((x) => x.id !== id)
  } catch (e: any) {
    error.value = e?.message ?? String(e)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="page">
    <header class="header">
      <h1>Departments</h1>
      <button class="btn" :disabled="loading" @click="load">Refresh</button>
    </header>

    <section class="card">
      <h2>Create</h2>

      <div class="grid">
        <label>
          Code
          <input v-model.trim="form.code" placeholder="HR" />
        </label>

        <label>
          Name
          <input v-model.trim="form.name" placeholder="Human Resource" />
        </label>

        <label class="full">
          Description
          <input v-model="form.description" placeholder="desc (optional)" />
        </label>
      </div>

      <div class="row">
        <button class="btn primary" :disabled="!canCreate" @click="create">Create</button>
      </div>
    </section>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading" class="muted">Loading...</p>

    <section class="card">
      <h2>List</h2>

      <div v-if="items.length === 0" class="muted">Belum ada data.</div>

      <table v-else class="table">
        <thead>
          <tr>
            <th style="width: 80px">ID</th>
            <th style="width: 120px">Code</th>
            <th>Name</th>
            <th>Description</th>
            <th style="width: 220px">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="d in items" :key="d.id">
            <td>{{ d.id }}</td>

            <template v-if="isEditing(d.id)">
              <td><input v-model.trim="editForm.code" /></td>
              <td><input v-model.trim="editForm.name" /></td>
              <td><input v-model="editForm.description" /></td>
              <td class="actions">
                <button class="btn primary" :disabled="loading" @click="saveEdit">Save</button>
                <button class="btn" :disabled="loading" @click="cancelEdit">Cancel</button>
              </td>
            </template>

            <template v-else>
              <td>{{ d.code }}</td>
              <td>{{ d.name }}</td>
              <td>{{ d.description ?? '-' }}</td>
              <td class="actions">
                <button class="btn" :disabled="loading" @click="startEdit(d)">Edit</button>
                <button class="btn danger" :disabled="loading" @click="removeItem(d.id)">Delete</button>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
.page {
  max-width: 980px;
  margin: 24px auto;
  padding: 0 16px;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

h1 {
  margin: 0;
  font-size: 24px;
}

.card {
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

h2 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #e5e7eb;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 12px;
}

.grid .full {
  grid-column: 1 / -1;
}

label {
  display: grid;
  gap: 6px;
  color: #cbd5e1;
  font-size: 12px;
}

input {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #374151;
  background: #0b1220;
  color: #e5e7eb;
  outline: none;
}

.row {
  margin-top: 12px;
  display: flex;
  gap: 8px;
}

.btn {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #374151;
  background: #0b1220;
  color: #e5e7eb;
  cursor: pointer;
}

.btn.primary {
  border-color: #2563eb;
}

.btn.danger {
  border-color: #ef4444;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.muted {
  color: #94a3b8;
}

.error {
  color: #fecaca;
  background: #450a0a;
  border: 1px solid #7f1d1d;
  padding: 10px 12px;
  border-radius: 10px;
  margin-bottom: 16px;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border-top: 1px solid #1f2937;
  padding: 10px 8px;
  text-align: left;
  color: #e5e7eb;
  vertical-align: top;
}

td.actions {
  display: flex;
  gap: 8px;
}
</style>
