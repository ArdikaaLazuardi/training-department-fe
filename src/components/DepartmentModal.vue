<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type { Department } from '../departments/department.api'

const props = defineProps<{
  open: boolean
  mode: 'create' | 'edit'
  initial?: Department | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: { name: string; description?: string }): void
}>()

const form = reactive({
  name: '',
  description: '',
})

watch(
  () => props.open,
  (v) => {
    if (!v) return
    form.name = props.initial?.name ?? ''
    form.description = props.initial?.description ?? ''
  },
  { immediate: true },
)

const title = computed(() => (props.mode === 'create' ? 'Buat Department' : 'Edit Department'))
const canSubmit = computed(() => form.name.trim().length > 0)

function submit() {
  if (!canSubmit.value) return
  emit('submit', {
    name: form.name.trim(),
    description: form.description.trim() ? form.description.trim() : undefined,
  })
}
</script>

<template>
  <div v-if="open" class="overlay" @click.self="emit('close')">
    <div class="modal">
      <div class="head">
        <div>
          <h3>{{ title }}</h3>
          <p>Isi data department.</p>
        </div>
        <button class="x" type="button" @click="emit('close')">×</button>
      </div>

      <div class="body">
        <label>
          Nama <span class="req">*</span>
          <input v-model="form.name" placeholder="Masukkan nama department" />
        </label>

        <label>
          Deskripsi
          <textarea v-model="form.description" rows="3" placeholder="Masukkan deskripsi department (opsional)"></textarea>
        </label>
      </div>

      <div class="foot">
        <button class="btn" type="button" @click="emit('close')">Batal</button>
        <button class="btn primary" type="button" :disabled="!canSubmit" @click="submit">Simpan</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: grid;
  place-items: center;
  padding: 16px;
}

.modal {
  width: 520px;
  max-width: 100%;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.25);
  overflow: hidden;
}

.head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #eef2f7;
}

h3 {
  margin: 0;
  font-size: 16px;
  color: #111827;
}

p {
  margin: 4px 0 0 0;
  font-size: 12px;
  color: #6b7280;
}

.x {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #fff;
  cursor: pointer;
  font-size: 18px;
}

.body {
  padding: 16px;
  display: grid;
  gap: 12px;
}

label {
  display: grid;
  gap: 6px;
  font-size: 12px;
  color: #374151;
}

.req {
  color: #ef4444;
}

input, textarea {
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 10px 12px;
  outline: none;
  font-size: 13px;
}

input:focus, textarea:focus {
  border-color: #0aa64b;
}

.foot {
  padding: 12px 16px;
  border-top: 1px solid #eef2f7;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn {
  border: 1px solid #d1d5db;
  background: #fff;
  padding: 9px 14px;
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
</style>
