function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function toHighlightedJson(value: unknown): string {
  const raw = JSON.stringify(value, null, 2);
  const escaped = escapeHtml(raw);

  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(?=\s*:)?|\btrue\b|\bfalse\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?)/g,
    (token) => {
      if (token.startsWith('"')) {
        const cssClass = token.endsWith(':') ? 'json-key' : 'json-string';
        return `<span class="${cssClass}">${token}</span>`;
      }

      if (token === 'true' || token === 'false') {
        return `<span class="json-boolean">${token}</span>`;
      }

      if (token === 'null') {
        return `<span class="json-null">${token}</span>`;
      }

      return `<span class="json-number">${token}</span>`;
    },
  );
}
