<script setup lang="ts">
import { reactive } from 'vue'

type ToastType = 'success' | 'error' | 'info'

type ToastItem = {
  id: number
  type: ToastType
  message: string
}

const toasts = reactive<ToastItem[]>([])
let seq = 1

function show(type: ToastType, message: string, timeoutMs = 2500) {
  const id = seq++
  toasts.push({ id, type, message })

  window.setTimeout(() => {
    const idx = toasts.findIndex((t) => t.id === id)
    if (idx !== -1) toasts.splice(idx, 1)
  }, timeoutMs)
}

defineExpose({ show })
</script>

<template>
  <div class="toast-host" aria-live="polite" aria-atomic="true">
    <div v-for="t in toasts" :key="t.id" class="toast" :class="t.type">
      <div class="icon" aria-hidden="true">✓</div>
      <div class="msg">{{ t.message }}</div>
    </div>
  </div>
</template>

<style scoped>
/* posisi kanan bawah, dan setiap toast mepet kanan */
.toast-host {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 9999;

  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-end;

  pointer-events: none;
}

.toast {
  pointer-events: none;

  display: flex;
  align-items: center;
  gap: 12px;

  padding: 10px 14px;
  border-radius: 12px;
  box-sizing: border-box;

  width: fit-content;
  max-width: min(520px, calc(100vw - 32px));
}

.msg {
  font-size: 13px;
  line-height: 1.2;
  word-break: break-word;
}

.icon {
  width: 28px;
  height: 28px;
  border-radius: 999px;

  display: flex;
  align-items: center;
  justify-content: center;

  font-weight: 900;
  flex: 0 0 auto;
}

/* variants */
.toast.success {
  background: #ecfdf5;
  border: 1px solid #86efac;
  color: #065f46;
}

.toast.success .icon {
  background: #16a34a;
  color: #fff;
}

.toast.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.toast.error .icon {
  background: #dc2626;
  color: #fff;
}

.toast.info {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e40af;
}

.toast.info .icon {
  background: #2563eb;
  color: #fff;
}
</style>
