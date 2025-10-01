import { useNotionStore } from '@/stores/notionStore';
import { Button } from '@/components/ui/button';
import { Plus, Database, Download, Upload, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export const Topbar = () => {
  const { addBlock, addDatabase, exportData, importData, getCurrentPage, deletePage } = useNotionStore();
  const currentPage = getCurrentPage();

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notion-clone-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Dados exportados com sucesso!');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const data = event.target?.result as string;
        importData(data);
        toast.success('Dados importados com sucesso!');
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleDeletePage = () => {
    if (!currentPage) return;
    if (confirm(`Tem certeza que deseja deletar a página "${currentPage.title}"?`)) {
      deletePage(currentPage.id);
      toast.success('Página deletada');
    }
  };

  return (
    <div className="flex items-center gap-2 px-24 py-3 border-b border-border">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => addBlock()}
        className="text-sm"
      >
        <Plus className="h-4 w-4 mr-2" />
        Bloco
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => addDatabase()}
        className="text-sm"
      >
        <Database className="h-4 w-4 mr-2" />
        Database
      </Button>
      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDeletePage}
          className="text-sm"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Deletar Página
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleExport}
          className="text-sm"
        >
          <Download className="h-4 w-4 mr-2" />
          Exportar
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleImport}
          className="text-sm"
        >
          <Upload className="h-4 w-4 mr-2" />
          Importar
        </Button>
      </div>
    </div>
  );
};
