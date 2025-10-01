import { useRef, useState, useEffect } from 'react';
import { useNotionStore } from '@/stores/notionStore';
import { BlockMenu } from './BlockMenu';
import { BlockWrapper } from './BlockWrapper';
import DOMPurify from 'dompurify';
import { CalloutBlock } from './blocks/CalloutBlock';
import { ToggleBlock } from './blocks/ToggleBlock';
import { ImageBlock } from './blocks/ImageBlock';
import { VideoBlock } from './blocks/VideoBlock';
import { CodeBlockAdvanced } from './blocks/CodeBlockAdvanced';
import { QuoteBlock } from './blocks/QuoteBlock';
import { DividerBlock } from './blocks/DividerBlock';
import { BookmarkBlock } from './blocks/BookmarkBlock';
import { FileBlock } from './blocks/FileBlock';
import { AudioBlock } from './blocks/AudioBlock';
import { EquationBlock } from './blocks/EquationBlock';
import { RichTextToolbar } from './RichTextToolbar';
import { cn } from '@/lib/utils';
import type { Block as BlockType } from '@/types/notion';
import { Checkbox } from '@/components/ui/checkbox';
import { useRichText } from '@/hooks/use-rich-text';

interface BlockProps {
  block: BlockType;
  index: number;
}

export const Block = ({ block, index }: BlockProps) => {
  const { updateBlock, deleteBlock, addBlockAfter } = useNotionStore();
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const { handleKeyDown: handleRichTextKeyDown, toggleFormat } = useRichText();

  useEffect(() => {
    if (contentRef.current) {
      const sanitizedContent = DOMPurify.sanitize(block.content || '', {
        ALLOWED_TAGS: ['b', 'i', 'u', 's', 'strong', 'em', 'strike', 'code', 'a'],
        ALLOWED_ATTR: ['href', 'class']
      });
      contentRef.current.innerHTML = sanitizedContent;
    }
  }, [block.id, block.content]);

  const checkMarkdownShortcuts = (text: string) => {
    const shortcuts: Array<{ pattern: RegExp; type: BlockType['type']; removePrefix?: boolean }> = [
      { pattern: /^###\s/, type: 'h3', removePrefix: true },
      { pattern: /^##\s/, type: 'h2', removePrefix: true },
      { pattern: /^#\s/, type: 'h1', removePrefix: true },
      { pattern: /^[*-]\s/, type: 'bullet', removePrefix: true },
      { pattern: /^1\.\s/, type: 'numbered', removePrefix: true },
      { pattern: /^\[\s?\]\s/, type: 'todo', removePrefix: true },
      { pattern: /^>\s/, type: 'quote', removePrefix: true },
      { pattern: /^```/, type: 'code', removePrefix: true },
      { pattern: /^---$/, type: 'divider', removePrefix: true },
    ];

    for (const shortcut of shortcuts) {
      if (shortcut.pattern.test(text)) {
        if (shortcut.removePrefix && contentRef.current) {
          const newContent = text.replace(shortcut.pattern, '');
          contentRef.current.textContent = newContent;
        }
        updateBlock(block.id, { type: shortcut.type, content: contentRef.current?.textContent || '' });
        return true;
      }
    }
    return false;
  };

  const handleContentChange = () => {
    if (contentRef.current) {
      const textContent = contentRef.current.textContent || '';
      
      if (checkMarkdownShortcuts(textContent)) {
        setTimeout(() => contentRef.current?.focus(), 0);
        return;
      }

      const rawHTML = contentRef.current.innerHTML || '';
      const sanitizedHTML = DOMPurify.sanitize(rawHTML, {
        ALLOWED_TAGS: ['b', 'i', 'u', 's', 'strong', 'em', 'strike', 'code', 'a'],
        ALLOWED_ATTR: ['href', 'class']
      });
      updateBlock(block.id, { content: sanitizedHTML });

      // Check for slash command
      if (textContent.startsWith('/')) {
        const rect = contentRef.current.getBoundingClientRect();
        setMenuPosition({ x: rect.left, y: rect.bottom });
        setShowMenu(true);
      } else {
        setShowMenu(false);
      }
    }
  };

  // Renderizar blocos especiais
  if (block.type === 'callout') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <CalloutBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'toggle') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <ToggleBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'image') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <ImageBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'video') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <VideoBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'code') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <CodeBlockAdvanced block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'quote') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <QuoteBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'divider') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <DividerBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'bookmark') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <BookmarkBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'file') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <FileBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'audio') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <AudioBlock block={block} />
      </BlockWrapper>
    );
  }

  if (block.type === 'equation') {
    return (
      <BlockWrapper blockId={block.id} index={index}>
        <EquationBlock block={block} />
      </BlockWrapper>
    );
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    handleRichTextKeyDown(e);

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addBlockAfter(block.id);
      setShowMenu(false);
    }

    if (e.key === 'Backspace' && !block.content) {
      e.preventDefault();
      deleteBlock(block.id);
    }

    if (e.key === 'Escape') {
      setShowMenu(false);
    }
  };

  const handleMenuSelect = (newType: string) => {
    updateBlock(block.id, { type: newType as BlockType['type'], content: '' });
    setShowMenu(false);
    setTimeout(() => contentRef.current?.focus(), 0);
  };

  const getBlockClassName = () => {
    const baseClass = 'outline-none min-h-[28px] py-1 px-0.5';
    
    switch (block.type) {
      case 'h1':
        return cn(baseClass, 'text-3xl font-bold mt-6 mb-2');
      case 'h2':
        return cn(baseClass, 'text-2xl font-bold mt-4 mb-1');
      case 'h3':
        return cn(baseClass, 'text-xl font-bold mt-3 mb-1');
      case 'bullet':
        return cn(baseClass, 'pl-6 relative before:content-["•"] before:absolute before:left-2');
      case 'numbered':
        return cn(baseClass, 'pl-6');
      default:
        return baseClass;
    }
  };

  if (block.type === 'todo') {
    return (
      <BlockWrapper blockId={block.id} index={index} className="notion-hover rounded px-1">
        <div className="flex items-start gap-2 py-1">
          <Checkbox
            checked={block.checked}
            onCheckedChange={(checked) => updateBlock(block.id, { checked: !!checked })}
            className="mt-1.5"
            data-testid={`checkbox-${block.id}`}
          />
          <div
            ref={contentRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleContentChange}
            onKeyDown={handleKeyDown}
            className={cn(
              'flex-1 outline-none min-h-[28px]',
              block.checked && 'line-through text-muted-foreground'
            )}
            data-placeholder="To-do"
            data-notion-block-editor="true"
            data-testid={`block-content-${block.id}`}
          />
          {showMenu && (
            <BlockMenu
              position={menuPosition}
              onSelect={handleMenuSelect}
              onClose={() => setShowMenu(false)}
            />
          )}
        </div>
      </BlockWrapper>
    );
  }

  return (
    <BlockWrapper blockId={block.id} index={index} className="notion-hover rounded px-1">
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleContentChange}
        onKeyDown={handleKeyDown}
        className={getBlockClassName()}
        data-placeholder='Digite "/" para comandos'
        data-notion-block-editor="true"
        data-testid={`block-content-${block.id}`}
      />
      
      {showMenu && (
        <BlockMenu
          position={menuPosition}
          onSelect={handleMenuSelect}
          onClose={() => setShowMenu(false)}
          searchQuery={block.content}
        />
      )}
      
      <RichTextToolbar onFormat={toggleFormat} />
    </BlockWrapper>
  );
};
