<template>
  <address class="mw-disclosure"><small>{{ line }}</small></address>
</template>

<script setup lang="ts">
// The trading disclosure a company's website must show: its registered name beside the trading name, where it is registered, its number
// and its registered office, plus a contact address. The default wording and address come from `@meddleware/design-tokens/notice.json`
// (`entity.disclosure`, `contacts.general`), the one source every Meddleware site and the Link in Bio renderer read.
import { computed } from 'vue'
import notice from '@meddleware/design-tokens/notice.json'

const props = withDefaults(defineProps<{
  /** The disclosure sentence (default: Meddleware Ltd's, from `notice.json`). A self-hosted deployment passes its own operator's. */
  text?: string
  /** The contact email shown after the sentence (default: the general address in `notice.json`); `''` leaves it out. */
  contact?: string
}>(), {
  text: notice.entity.disclosure,
  contact: notice.contacts.general,
})

// One string, so a template whitespace condense cannot drop the space before "Contact".
const line = computed(() => (props.contact ? `${props.text} Contact: ${props.contact}` : props.text))
// Template: <address> is the element for a page's contact and identity details; <small> marks it as legal fine print. The address is text,
// not a mailto link: the URL-binding rule allows only checked https links, and a plain address is all the disclosure needs.
</script>

<style scoped>
/* Fine print in the footer's own colour; the browser's italic default for <address> is dropped, the leading is the body's normal one (not the
   page's looser default), and the line wraps at a narrow width. */
.mw-disclosure {
  font-style: normal;
  line-height: var(--leading-normal);
  max-width: 100%;
  overflow-wrap: anywhere;
}
</style>
