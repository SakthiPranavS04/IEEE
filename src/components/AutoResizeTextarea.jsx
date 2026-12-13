import React, { useRef, useEffect } from 'react';

/**
 * Dynamically resizing textarea that stays compact for short text
 * and expands smoothly as content grows.
 */
const AutoResizeTextarea = ({
  value = '',
  onChange,
  minRows = 2,
  maxHeight = 420,
  style = {},
  className = '',
  ...props
}) => {
  const textareaRef = useRef(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  const handleChange = (e) => {
    if (onChange) onChange(e);
    requestAnimationFrame(adjustHeight);
  };

  return (
    <textarea
      ref={textareaRef}
      rows={minRows}
      value={value}
      onChange={handleChange}
      className={`auto-resize-textarea ${className}`.trim()}
      style={{
        resize: 'none',
        overflow: 'hidden',
        minHeight: `${minRows * 24 + 20}px`,
        lineHeight: 1.55,
        transition: 'height 0.14s ease, border-color 0.2s ease, box-shadow 0.2s ease',
        ...style,
      }}
      {...props}
    />
  );
};

export default AutoResizeTextarea;
