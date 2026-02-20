interface JsonViewerProps {
  title: string;
  content: string;
}

export function JsonViewer({ title, content }: JsonViewerProps) {
  return (
    <section className="json-viewer">
      <header>
        <h4>{title}</h4>
      </header>
      <pre>{content}</pre>
    </section>
  );
}
