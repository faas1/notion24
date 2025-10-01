import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Page, Block, Database, NotionState, BlockType, DatabaseViewType } from '@/types/notion';

interface NotionStore extends NotionState {
  // Page actions
  addPage: (parentId?: string) => void;
  deletePage: (pageId: string) => void;
  updatePage: (pageId: string, updates: Partial<Page>) => void;
  setCurrentPage: (pageId: string) => void;
  
  // Block actions
  addBlock: (type?: BlockType) => void;
  addBlockAfter: (afterBlockId: string, type?: BlockType) => void;
  deleteBlock: (blockId: string) => void;
  updateBlock: (blockId: string, updates: Partial<Block>) => void;
  moveBlockUp: (blockId: string) => void;
  moveBlockDown: (blockId: string) => void;
  reorderBlocks: (startIndex: number, endIndex: number) => void;
  
  // Database actions
  addDatabase: () => void;
  updateDatabase: (dbId: string, updates: Partial<Database>) => void;
  deleteDatabase: (dbId: string) => void;
  
  // Search
  setSearchQuery: (query: string) => void;
  
  // Export/Import
  exportData: () => string;
  importData: (data: string) => void;
  
  // Helpers
  getCurrentPage: () => Page | null;
}

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

export const useNotionStore = create<NotionStore>()(
  persist(
    (set, get) => ({
      pages: [],
      currentPageId: null,
      searchQuery: '',
      blockCounter: 0,
      dbCounter: 0,

      addPage: (parentId?: string) => {
        const newPage: Page = {
          id: generateId(),
          title: 'Nova Página',
          icon: '📄',
          blocks: [],
          databases: [],
          parentId,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        set((state) => ({
          pages: [...state.pages, newPage],
          currentPageId: newPage.id,
        }));
      },

      deletePage: (pageId: string) => {
        set((state) => {
          const filteredPages = state.pages.filter(p => p.id !== pageId && p.parentId !== pageId);
          return {
            pages: filteredPages,
            currentPageId: state.currentPageId === pageId 
              ? (filteredPages[0]?.id || null) 
              : state.currentPageId,
          };
        });
      },

      updatePage: (pageId: string, updates: Partial<Page>) => {
        set((state) => ({
          pages: state.pages.map(p => 
            p.id === pageId 
              ? { ...p, ...updates, updatedAt: Date.now() } 
              : p
          ),
        }));
      },

      setCurrentPage: (pageId: string) => {
        set({ currentPageId: pageId });
      },

      addBlock: (type: BlockType = 'text') => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        const newBlock: Block = {
          id: generateId(),
          type,
          content: '',
          checked: false,
        };

        get().updatePage(currentPage.id, {
          blocks: [...currentPage.blocks, newBlock],
        });
      },

      addBlockAfter: (afterBlockId: string, type: BlockType = 'text') => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        const newBlock: Block = {
          id: generateId(),
          type,
          content: '',
          checked: false,
        };

        const blocks = [...currentPage.blocks];
        const index = blocks.findIndex(b => b.id === afterBlockId);
        
        if (index !== -1) {
          blocks.splice(index + 1, 0, newBlock);
          get().updatePage(currentPage.id, { blocks });
        }
      },

      deleteBlock: (blockId: string) => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        get().updatePage(currentPage.id, {
          blocks: currentPage.blocks.filter(b => b.id !== blockId),
        });
      },

      updateBlock: (blockId: string, updates: Partial<Block>) => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        get().updatePage(currentPage.id, {
          blocks: currentPage.blocks.map(b => 
            b.id === blockId ? { ...b, ...updates } : b
          ),
        });
      },

      moveBlockUp: (blockId: string) => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        const blocks = [...currentPage.blocks];
        const index = blocks.findIndex(b => b.id === blockId);
        
        if (index > 0) {
          [blocks[index - 1], blocks[index]] = [blocks[index], blocks[index - 1]];
          get().updatePage(currentPage.id, { blocks });
        }
      },

      moveBlockDown: (blockId: string) => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        const blocks = [...currentPage.blocks];
        const index = blocks.findIndex(b => b.id === blockId);
        
        if (index < blocks.length - 1) {
          [blocks[index], blocks[index + 1]] = [blocks[index + 1], blocks[index]];
          get().updatePage(currentPage.id, { blocks });
        }
      },

      reorderBlocks: (startIndex: number, endIndex: number) => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        const blocks = [...currentPage.blocks];
        const [removed] = blocks.splice(startIndex, 1);
        blocks.splice(endIndex, 0, removed);
        
        get().updatePage(currentPage.id, { blocks });
      },

      addDatabase: () => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        const newDatabase: Database = {
          id: generateId(),
          title: 'Nova Database',
          fields: [
            { id: generateId(), name: 'Nome', type: 'text' },
            { id: generateId(), name: 'Status', type: 'select', options: ['A fazer', 'Em progresso', 'Concluído'] },
          ],
          rows: [],
          view: 'table',
        };

        get().updatePage(currentPage.id, {
          databases: [...currentPage.databases, newDatabase],
        });
      },

      updateDatabase: (dbId: string, updates: Partial<Database>) => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        get().updatePage(currentPage.id, {
          databases: currentPage.databases.map(db => 
            db.id === dbId ? { ...db, ...updates } : db
          ),
        });
      },

      deleteDatabase: (dbId: string) => {
        const currentPage = get().getCurrentPage();
        if (!currentPage) return;

        get().updatePage(currentPage.id, {
          databases: currentPage.databases.filter(db => db.id !== dbId),
        });
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query });
      },

      exportData: () => {
        const state = get();
        return JSON.stringify({
          pages: state.pages,
          blockCounter: state.blockCounter,
          dbCounter: state.dbCounter,
        }, null, 2);
      },

      importData: (data: string) => {
        try {
          const parsed = JSON.parse(data);
          set({
            pages: parsed.pages || [],
            blockCounter: parsed.blockCounter || 0,
            dbCounter: parsed.dbCounter || 0,
            currentPageId: parsed.pages[0]?.id || null,
          });
        } catch (error) {
          console.error('Error importing data:', error);
        }
      },

      getCurrentPage: () => {
        const state = get();
        return state.pages.find(p => p.id === state.currentPageId) || null;
      },
    }),
    {
      name: 'notion-clone-storage',
    }
  )
);
