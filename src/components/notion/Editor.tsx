import { useEffect, useRef } from 'react';
import { useNotionStore } from '@/stores/notionStore';
import { Block } from './Block';
import { DatabaseView } from './DatabaseView';
import { Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const emojiList = ['📄', '📝', '📋', '📌', '📍', '🎯', '🚀', '💡', '⭐', '🔥', '💰', '📊', '📈', '🎨', '🎭', '🎪', '🎬', '🎮', '🎲', '🎯', '🏆', '🏅', '🎖️', '🏁', '🎗️'];

export const Editor = () => {
  const { getCurrentPage, updatePage } = useNotionStore();
  const currentPage = getCurrentPage();
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (titleRef.current && currentPage) {
      titleRef.current.textContent = currentPage.title;
    }
  }, [currentPage?.id]);

  if (!currentPage) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">Selecione uma página</p>
      </div>
    );
  }

  const handleTitleChange = () => {
    if (titleRef.current) {
      const newTitle = titleRef.current.textContent || 'Sem título';
      updatePage(currentPage.id, { title: newTitle });
    }
  };

  const handleIconChange = (icon: string) => {
    updatePage(currentPage.id, { icon });
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-24 py-12">
        {/* Icon and Title */}
        <div className="mb-8">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                className="h-20 w-20 text-6xl p-0 hover:bg-muted mb-2"
              >
                {currentPage.icon}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="grid grid-cols-8 gap-2">
                {emojiList.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleIconChange(emoji)}
                    className="text-2xl hover:bg-muted rounded p-1 transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <div
            ref={titleRef}
            contentEditable
            suppressContentEditableWarning
            onBlur={handleTitleChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                (e.target as HTMLDivElement).blur();
              }
            }}
            className="text-5xl font-bold outline-none"
            data-placeholder="Sem título"
          />
        </div>

        {/* Blocks */}
        <div className="space-y-1">
          {currentPage.blocks.map((block, index) => (
            <Block key={block.id} block={block} index={index} />
          ))}
        </div>

        {/* Databases */}
        <div className="mt-8 space-y-8">
          {currentPage.databases.map((database) => (
            <DatabaseView key={database.id} database={database} />
          ))}
        </div>
      </div>
    </div>
  );
};
