import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronDown, ChevronUp } from 'lucide-react';

const CollapsibleMessage = ({ content, maxLength = 200 }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const needsCollapse = content && content.length > maxLength;

  const displayContent = needsCollapse && !isExpanded
    ? content.substring(0, maxLength) + '...'
    : content;

  return (
    <div className="collapsible-message">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {displayContent}
      </ReactMarkdown>
      {needsCollapse && (
        <button
          onClick={(e) => {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent-color)',
            cursor: 'pointer',
            padding: '6px 0',
            fontSize: '13px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            marginTop: '4px',
            outline: 'none'
          }}
        >
          {isExpanded ? (
            <><ChevronUp size={14} /> Show Less</>
          ) : (
            <><ChevronDown size={14} /> Show More</>
          )}
        </button>
      )}
    </div>
  );
};

export default CollapsibleMessage;
