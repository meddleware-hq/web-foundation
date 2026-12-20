<script setup lang="ts">
// Portable export (ADR-0013 commitment 2; INTEROP_PRIMITIVES.md P2, FU-0186): a button that hands a person what they made in an open format.
// Nothing is built until the button is pressed (`build` runs on the click), nothing is stored and nothing is sent: the text becomes a Blob and
// the browser saves it through a temporary link with a `download` name. The result is announced politely (a live region that is always mounted),
// and a failure to build says so instead of saving an empty file.
import { ref } from 'vue'
import { safeFileName, triggerDownload } from '@meddleware/web-utils'
import UiButton from './UiButton.vue'

// The two formats the platform exports: JSON (UTF-8, objects with a `version` member, RFC 3339 times) and CSV (RFC 4180).
const props = withDefaults(
  defineProps<{
    /** What the file contains, as the button's text ("Download the blob list (CSV)"): say the content and the format, never just "Export". */
    label: string
    /** The file's name, with its extension; unsafe characters are replaced. */
    filename: string
    /** The media type of the file (`application/json` for JSON, `text/csv` for CSV). */
    mime: string
    /** Builds the file's content when the button is pressed (so nothing is made before an action); may throw. */
    build: () => string | Blob
    /** The format, for the file name's fallback and the announcement. */
    format?: 'json' | 'csv'
    /** The button's look (default `secondary`). */
    variant?: 'primary' | 'secondary' | 'ghost'
    /** When true the button is inert. */
    disabled?: boolean
  }>(),
  { format: 'json', variant: 'secondary', disabled: false },
)

/** What the live region says: empty, then the result of the last press. */
const status = ref('')

/**
 * Build the content, save it as a download, and say what happened. A failure to build leaves no download.
 */
function save(): void {
  let content: string | Blob
  try {
    content = props.build()
  } catch {
    status.value = 'The file could not be made. Nothing was saved.'
    return
  }
  const name = safeFileName(props.filename, `export.${props.format}`)
  // A string is saved as UTF-8 text of the given type; a Blob the caller made keeps its own type.
  const blob = typeof content === 'string' ? new Blob([content], { type: `${props.mime};charset=utf-8` }) : content
  triggerDownload(blob, name)
  status.value = `Saved ${name}.`
}
// Template: a native button (UiButton); the status region is always mounted so a result is announced.
</script>

<template>
  <span class="mw-export">
    <UiButton :variant="variant" size="sm" :disabled="disabled" @click="save">{{ label }}</UiButton>
    <!-- Always mounted: a live region inserted together with its text is not reliably read. -->
    <span class="mw-visually-hidden" role="status">{{ status }}</span>
  </span>
</template>

<style scoped>
/* The wrapper only groups the button with its hidden status; it adds no layout of its own. */
.mw-export {
  display: inline-flex;
}
</style>
