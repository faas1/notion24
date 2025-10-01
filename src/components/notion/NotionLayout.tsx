import { useEffect } from 'react';
import { useNotionStore } from '@/stores/notionStore';
import { Sidebar } from './Sidebar';
import { Editor } from './Editor';
import { Topbar } from './Topbar';

export const NotionLayout = () => {
  const { pages, addPage, currentPageId } = useNotionStore();

  useEffect(() => {
    if (pages.length === 0) {
      addPage();
    }
  }, [pages.length, addPage]);

  if (!currentPageId) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Topbar />
        <Editor />
      </div>
    </div>
  );
};
