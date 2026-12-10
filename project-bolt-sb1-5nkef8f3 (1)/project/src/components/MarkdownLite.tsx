interface MarkdownLiteProps {
  text: string;
}

function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-navy-800">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export default function MarkdownLite({ text }: MarkdownLiteProps) {
  const blocks = text.split('\n');

  return (
    <div className="space-y-2 text-[13.5px] leading-relaxed">
      {blocks.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
              <span>{renderInline(trimmed.slice(2), `b${i}`)}</span>
            </div>
          );
        }

        if (/^\d+\.\s/.test(trimmed)) {
          const [num, ...rest] = trimmed.split(' ');
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="shrink-0 font-semibold text-teal-700">{num}</span>
              <span>{renderInline(rest.join(' '), `b${i}`)}</span>
            </div>
          );
        }

        return <p key={i}>{renderInline(trimmed, `b${i}`)}</p>;
      })}
    </div>
  );
}
