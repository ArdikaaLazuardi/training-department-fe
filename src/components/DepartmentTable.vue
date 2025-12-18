<script setup lang="ts">
import { computed } from 'vue'
import type { Department } from '../departments/department.api'

const props = defineProps<{
  items: Department[]
  loading: boolean
  page: number
  limit: number
  total: number
}>()

const emit = defineEmits<{
  (e: 'edit', item: Department): void
  (e: 'delete', item: Department): void
  (e: 'pageChange', page: number): void
  (e: 'limitChange', limit: number): void
}>()

const totalPages = computed(() =>
  Math.max(1, Math.ceil((props.total || 0) / props.limit)),
)

const fromToText = computed(() => {
  if (props.total === 0) return 'Menampilkan 0 data'
  const from = (props.page - 1) * props.limit + 1
  const to = Math.min(props.page * props.limit, props.total)
  return `Menampilkan ${from} – ${to} dari ${props.total} data`
})

function prev() {
  if (props.page <= 1) return
  emit('pageChange', props.page - 1)
}

function next() {
  if (props.page >= totalPages.value) return
  emit('pageChange', props.page + 1)
}

function formatDate(d?: any) {
  if (!d) return '-'
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return '-'
  return dt.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="tableWrap">
    <div v-if="loading" class="state">Loading...</div>
    <div v-else-if="items.length === 0" class="state">Belum ada data.</div>

    <table v-else class="table">
      <colgroup>
        <col style="width: 80px" />
        <col style="width: 260px" />
        <col />
        <col style="width: 170px" />
        <col style="width: 190px" />
      </colgroup>

      <thead>
        <tr>
          <th class="center">No</th>
          <th class="center">Nama</th>
          <th class="center">Deskripsi</th>
          <th class="center">Tanggal Dibuat</th>
          <th class="center">Aksi</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(it, idx) in items" :key="it.id">
          <td class="center">
            {{ (page - 1) * limit + idx + 1 }}
          </td>

          <!-- PAKAI CLASS centerFull (bukan cuma text-align) -->
          <td class="centerFull cellText" :title="it.name">
            <span class="cellInner">{{ it.name }}</span>
          </td>

          <td class="centerFull cellText" :title="it.description || '-'">
            <span class="cellInner">{{ it.description || '-' }}</span>
          </td>

          <td class="center">
            {{ formatDate((it as any).createdAt ?? (it as any).created_at) }}
          </td>

          <td class="center">
            <div class="actions">
              <button class="btn" type="button" @click="emit('edit', it)">Edit</button>
              <button class="btn danger" type="button" @click="emit('delete', it)">Delete</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="footer">
      <div class="left">
        {{ fromToText }}
        <span class="sep">|</span>

        <label class="limit">
          Per halaman:
          <select
            :value="limit"
            @change="
              emit('limitChange', Number(($event.target as HTMLSelectElement).value))
            "
          >
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="20">20</option>
          </select>
        </label>
      </div>

      <div class="right">
        <button class="pager" type="button" :disabled="page <= 1" @click="prev">‹</button>
        <div class="pageBox">{{ page }}</div>
        <button class="pager" type="button" :disabled="page >= totalPages" @click="next">›</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tableWrap {
  margin-top: 10px;
}

.state {
  font-size: 13px;
  color: #6b7280;
  padding: 10px 0;
}

.table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
  table-layout: fixed;
}

thead th {
  background: #0aa64b;
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  padding: 12px 12px;
  border-right: 1px solid rgba(255, 255, 255, 0.22);
  vertical-align: middle;
}

thead th:last-child {
  border-right: none;
}

tbody tr {
  height: 56px;
}

tbody td {
  padding: 12px 12px;
  border-top: 1px solid #eef2f7;
  font-size: 13px;
  color: #111827;
  vertical-align: middle;
  line-height: 1.4;
}

.center {
  text-align: center;
}

.centerFull {
  text-align: center;
  padding-left: 12px;
  padding-right: 12px;
}

.cellInner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

/* ellipsis tetap aman walau di-center */
.cellText {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.actions {
  display: inline-flex;
  gap: 10px;
  justify-content: center;
  align-items: center;
}

.btn {
  border: 1px solid #cbd5e1;
  background: #fff;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12px;
  cursor: pointer;
}

.btn.danger {
  border-color: #ef4444;
  color: #ef4444;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 6px;
  color: #374151;
  font-size: 12px;
}

.left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sep {
  color: #9ca3af;
}

.limit select {
  margin-left: 8px;
  padding: 4px 8px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background: #fff;
}

.right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pager {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #fff;
  cursor: pointer;
}

.pager:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pageBox {
  min-width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  display: grid;
  place-items: center;
  background: #fff;
}
</style>
