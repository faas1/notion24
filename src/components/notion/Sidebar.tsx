import { useState } from 'react';
import { useNotionStore } from '@/stores/notionStore';
import { Search, Plus, ChevronRight, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Page } from '@/types/notion';

export const Sidebar = () => {
  const { pages, currentPageId, setCurrentPage, addPage, searchQuery, setSearchQuery } = useNotionStore();
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

  const toggleExpand = (pageId: string) => {
    setExpandedPages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(pageId)) {
        newSet.delete(pageId);
      } else {
        newSet.add(pageId);
      }
      return newSet;
    });
  };

  const getFilteredPages = () => {
    if (!searchQuery) return pages;
    return pages.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const getPagesByParent = (parentId?: string) => {
    return getFilteredPages().filter(p => p.parentId === parentId);
  };

  const renderPage = (page: Page, level: number = 0) => {
    const hasChildren = pages.some(p => p.parentId === page.id);
    const isExpanded = expandedPages.has(page.id);
    const isActive = currentPageId === page.id;

    return (
      <div key={page.id}>
        <div
          className={cn(
            'group flex items-center gap-1 rounded px-2 py-1 text-sm cursor-pointer notion-hover',
            isActive && 'bg-notion-bg-hover'
          )}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => setCurrentPage(page.id)}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(page.id);
              }}
              className="p-0.5 hover:bg-muted rounded"
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </button>
          )}
          {!hasChildren && <span className="w-4" />}
          <span className="text-base">{page.icon}</span>
          <span className="flex-1 truncate">{page.title}</span>
          <Button
            variant="ghost"
            size="sm"
            className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation();
              addPage(page.id);
            }}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        {hasChildren && isExpanded && (
          <div>
            {getPagesByParent(page.id).map(child => renderPage(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const rootPages = getPagesByParent(undefined);

  return (
    <div className="w-60 bg-sidebar border-r border-sidebar-border flex flex-col h-full">
      <div className="p-3 border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-3 py-1.5 font-semibold">
          <span className="text-base">📝</span>
          <span className="text-sm">Meu Workspace</span>
        </div>
      </div>

      <div className="p-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-8 text-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2">
        {rootPages.map(page => renderPage(page))}
      </div>

      <div className="p-2 border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-sm"
          onClick={() => addPage()}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nova Página
        </Button>
      </div>
    </div>
  );
};
