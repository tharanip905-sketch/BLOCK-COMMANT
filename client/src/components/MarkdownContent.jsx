import React from 'react';

function renderInline(text) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**')) {
      parts.push(<strong key={match.index} className="font-semibold text-white">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*')) {
      parts.push(<em key={match.index}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`')) {
      parts.push(
        <code key={match.index} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-[#FF805F]">
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export default function MarkdownContent({ content }) {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let inCode = false;
  let codeBuf = [];
  let listType = null;
  let listItems = [];

  const flushList = (key) => {
    if (!listType) return;
    const Tag = listType;
    blocks.push(
      <Tag key={`list-${key}`}>
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInline(item)}</li>
        ))}
      </Tag>
    );
    listType = null;
    listItems = [];
  };

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      flushList(i);
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        blocks.push(
          <pre key={`code-${i}`}>
            <code>{codeBuf.join('\n')}</code>
          </pre>
        );
        inCode = false;
      }
      return;
    }
    if (inCode) {
      codeBuf.push(line);
      return;
    }
    if (!trimmed) {
      flushList(i);
      return;
    }
    if (trimmed.startsWith('### ')) {
      flushList(i);
      blocks.push(<h3 key={i}>{renderInline(trimmed.slice(4))}</h3>);
    } else if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
      flushList(i);
      const offset = trimmed.startsWith('## ') ? 3 : 2;
      blocks.push(<h2 key={i}>{renderInline(trimmed.slice(offset))}</h2>);
    } else if (trimmed.startsWith('> ')) {
      flushList(i);
      blocks.push(<blockquote key={i}>{renderInline(trimmed.slice(2))}</blockquote>);
    } else if (/^[-*] /.test(trimmed)) {
      if (listType && listType !== 'ul') flushList(i);
      listType = 'ul';
      listItems.push(trimmed.slice(2));
    } else if (/^\d+\. /.test(trimmed)) {
      if (listType && listType !== 'ol') flushList(i);
      listType = 'ol';
      listItems.push(trimmed.replace(/^\d+\. /, ''));
    } else {
      flushList(i);
      blocks.push(<p key={i}>{renderInline(trimmed)}</p>);
    }
  });
  flushList('end');

  return <div className="article-prose">{blocks}</div>;
}
