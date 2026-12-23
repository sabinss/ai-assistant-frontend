// Values that the backend stores when no tools are set.
const EMPTY_TOOL_VALUES = ["", "na", "n/a", "none", "null", "-"]

/**
 * Parse a stored tool list ("a, b", one name per line, or an array) into unique tool names.
 * The rules match `parse_tool_names` in the agent repo.
 */
export function parseToolNames(raw: string | string[] | null | undefined): string[] {
  if (!raw) return []
  const items = Array.isArray(raw) ? raw : raw.split(/[,\n;]/)
  const names = items
    .map((item) =>
      item
        .replace(/[\u200b\u2060]/g, "") // hidden characters from copied text
        .trim()
        .replace(/^[`'"\s]+|[`'"\s]+$/g, "")
    )
    .filter((name) => !EMPTY_TOOL_VALUES.includes(name.toLowerCase()))
  return Array.from(new Set(names))
}
