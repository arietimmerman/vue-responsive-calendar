<template>
  <dialog ref="dialog" class="rc-dialog" :aria-labelledby="'rc-title-' + _uid"
    @cancel.prevent="$emit('close')" @click.self="$emit('close')">
    <div>
      <header :id="'rc-title-' + _uid"><slot name="header"/></header>
      <strong><slot name="date"/></strong>
      <section><slot name="body"/></section>
      <footer>
        <div><slot name="location"/> <slot name="calendar"/></div>
        <slot name="footer"><button type="button" autofocus @click="$emit('close')">{{ closeLabel }}</button></slot>
      </footer>
    </div>
  </dialog>
</template>

<script>
export default {
  props: { closeLabel: { type: String, default: 'Close' } },
  mounted () { this.$refs.dialog.showModal() },
  beforeDestroy () { this.$refs.dialog.close() }
}
</script>

<style>
.rc-dialog {
  width: min(420px, 90vw);
  border: none;
  padding: 0;
  color: #172941;
  border-radius: 16px;
  box-shadow: 0 15px 70px #11234133;
  font: 15px/1.5 system-ui, sans-serif;
  overflow-wrap: anywhere;
}
.rc-dialog::backdrop { background: #10233d66 }
.rc-dialog > div { padding: 24px }
.rc-dialog h3 { margin: 0 0 6px; font-size: 21px }
.rc-dialog strong { color: #3552ac; font-weight: 500 }
.rc-dialog section { margin: 16px 0; white-space: pre-line }
.rc-dialog footer { display: flex; justify-content: space-between; align-items: center; gap: 12px }
.rc-dialog footer button { background: #314db1; color: white; padding: 9px 16px; border: 0; border-radius: 8px; cursor: pointer }
</style>
