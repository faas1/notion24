import { useState } from 'react';
import { useNotionStore } from '@/stores/notionStore';
import type { Database, DatabaseViewType, Filter, Sort, FilterCondition, SortDirection } from '@/types/notion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, Kanban, Calendar as CalendarIcon, List, Plus, Trash2, LayoutGrid, GanttChart, Filter as FilterIcon, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DatabaseViewProps {
  database: Database;
}

export const DatabaseView = ({ database }: DatabaseViewProps) => {
  const { updateDatabase, deleteDatabase } = useNotionStore();
  const [editingTitle, setEditingTitle] = useState(false);
  const [showFilterDialog, setShowFilterDialog] = useState(false);
  const [showSortDialog, setShowSortDialog] = useState(false);

  const views: { type: DatabaseViewType; icon: any; label: string }[] = [
    { type: 'table', icon: Table, label: 'Tabela' },
    { type: 'board', icon: Kanban, label: 'Kanban' },
    { type: 'gallery', icon: LayoutGrid, label: 'Galeria' },
    { type: 'calendar', icon: CalendarIcon, label: 'Calendário' },
    { type: 'list', icon: List, label: 'Lista' },
    { type: 'timeline', icon: GanttChart, label: 'Timeline' },
  ];

  const applyFilter = (row: any, filter: Filter) => {
    const field = database.fields.find(f => f.id === filter.fieldId);
    if (!field) return true;
    
    const value = row.values[filter.fieldId];
    
    switch (filter.condition) {
      case 'equals':
        return value === filter.value;
      case 'does_not_equal':
        return value !== filter.value;
      case 'contains':
        return String(value || '').toLowerCase().includes(String(filter.value || '').toLowerCase());
      case 'does_not_contain':
        return !String(value || '').toLowerCase().includes(String(filter.value || '').toLowerCase());
      case 'is_empty':
        return value === '' || value == null;
      case 'is_not_empty':
        return value !== '' && value != null;
      case 'greater_than':
        return Number(value) > Number(filter.value);
      case 'less_than':
        return Number(value) < Number(filter.value);
      case 'before':
        return new Date(value) < new Date(filter.value);
      case 'after':
        return new Date(value) > new Date(filter.value);
      case 'checked':
        return value === true;
      case 'unchecked':
        return value === false;
      default:
        return true;
    }
  };

  const getFilteredAndSortedRows = () => {
    let rows = [...database.rows];
    
    if (database.filters && database.filters.length > 0) {
      rows = rows.filter(row => 
        database.filters!.every(filter => applyFilter(row, filter))
      );
    }
    
    if (database.sorts && database.sorts.length > 0) {
      rows.sort((a, b) => {
        for (const sort of database.sorts!) {
          const field = database.fields.find(f => f.id === sort.fieldId);
          if (!field) continue;
          
          let aVal = a.values[sort.fieldId];
          let bVal = b.values[sort.fieldId];
          let comparison = 0;
          
          if (field.type === 'number') {
            aVal = Number(aVal) || 0;
            bVal = Number(bVal) || 0;
            comparison = aVal - bVal;
          } else if (field.type === 'date') {
            const aTime = aVal ? new Date(aVal).getTime() : 0;
            const bTime = bVal ? new Date(bVal).getTime() : 0;
            const aDate = Number.isFinite(aTime) ? aTime : 0;
            const bDate = Number.isFinite(bTime) ? bTime : 0;
            comparison = aDate - bDate;
          } else if (field.type === 'checkbox') {
            aVal = Boolean(aVal);
            bVal = Boolean(bVal);
            comparison = Number(aVal) - Number(bVal);
          } else {
            aVal = String(aVal || '').toLowerCase();
            bVal = String(bVal || '').toLowerCase();
            comparison = aVal.localeCompare(bVal);
          }
          
          if (comparison !== 0) {
            return sort.direction === 'ascending' ? comparison : -comparison;
          }
        }
        return 0;
      });
    }
    
    return rows;
  };

  const addFilter = () => {
    const newFilter: Filter = {
      fieldId: database.fields[0].id,
      condition: 'equals',
      value: ''
    };
    updateDatabase(database.id, {
      filters: [...(database.filters || []), newFilter]
    });
  };

  const updateFilter = (index: number, updates: Partial<Filter>) => {
    const filters = [...(database.filters || [])];
    filters[index] = { ...filters[index], ...updates };
    updateDatabase(database.id, { filters });
  };

  const removeFilter = (index: number) => {
    const filters = (database.filters || []).filter((_, i) => i !== index);
    updateDatabase(database.id, { filters });
  };

  const addSort = () => {
    const newSort: Sort = {
      fieldId: database.fields[0].id,
      direction: 'ascending'
    };
    updateDatabase(database.id, {
      sorts: [...(database.sorts || []), newSort]
    });
  };

  const updateSort = (index: number, updates: Partial<Sort>) => {
    const sorts = [...(database.sorts || [])];
    sorts[index] = { ...sorts[index], ...updates };
    updateDatabase(database.id, { sorts });
  };

  const removeSort = (index: number) => {
    const sorts = (database.sorts || []).filter((_, i) => i !== index);
    updateDatabase(database.id, { sorts });
  };

  const addRow = () => {
    const newRow = {
      id: Date.now().toString(),
      values: {},
    };
    database.fields.forEach(field => {
      newRow.values[field.id] = field.type === 'checkbox' ? false : '';
    });
    updateDatabase(database.id, {
      rows: [...database.rows, newRow],
    });
  };

  const deleteRow = (rowId: string) => {
    updateDatabase(database.id, {
      rows: database.rows.filter(r => r.id !== rowId),
    });
  };

  const updateRowValue = (rowId: string, fieldId: string, value: any) => {
    updateDatabase(database.id, {
      rows: database.rows.map(row =>
        row.id === rowId
          ? { ...row, values: { ...row.values, [fieldId]: value } }
          : row
      ),
    });
  };

  const renderTableView = () => {
    const rows = getFilteredAndSortedRows();
    
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted">
              {database.fields.map(field => (
                <th key={field.id} className="px-4 py-2 text-left text-sm font-semibold border-b border-r border-border">
                  {field.name}
                </th>
              ))}
              <th className="w-12 border-b border-border"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
            <tr key={row.id} className="hover:bg-muted/50">
              {database.fields.map(field => (
                <td key={field.id} className="px-4 py-2 border-b border-r border-border">
                  {field.type === 'select' ? (
                    <Select
                      value={row.values[field.id] || ''}
                      onValueChange={(value) => updateRowValue(row.id, field.id, value)}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map(option => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === 'checkbox' ? (
                    <input
                      type="checkbox"
                      checked={row.values[field.id] || false}
                      onChange={(e) => updateRowValue(row.id, field.id, e.target.checked)}
                      className="h-4 w-4"
                    />
                  ) : field.type === 'date' ? (
                    <Input
                      type="date"
                      value={row.values[field.id] || ''}
                      onChange={(e) => updateRowValue(row.id, field.id, e.target.value)}
                      className="h-8 text-sm"
                    />
                  ) : (
                    <Input
                      type={field.type === 'number' ? 'number' : 'text'}
                      value={row.values[field.id] || ''}
                      onChange={(e) => updateRowValue(row.id, field.id, e.target.value)}
                      className="h-8 text-sm"
                    />
                  )}
                </td>
              ))}
              <td className="border-b border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => deleteRow(row.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button
        variant="ghost"
        size="sm"
        onClick={addRow}
        className="mt-2 w-full text-sm"
      >
        <Plus className="h-4 w-4 mr-2" />
        Nova linha
      </Button>
    </div>
    );
  };

  const renderBoardView = () => {
    const statusField = database.fields.find(f => f.type === 'select');
    if (!statusField?.options) {
      return <div className="p-4 text-sm text-muted-foreground">Adicione um campo de seleção para usar a visualização Kanban</div>;
    }

    const filteredRows = getFilteredAndSortedRows();

    return (
      <div className="flex gap-4 overflow-x-auto p-4">
        {statusField.options.map(status => (
          <div key={status} className="flex-shrink-0 w-64 bg-muted rounded-lg p-3">
            <div className="font-semibold text-sm mb-3">{status}</div>
            <div className="space-y-2">
              {filteredRows
                .filter(row => row.values[statusField.id] === status)
                .map(row => (
                  <div key={row.id} className="bg-background p-3 rounded border border-border hover:shadow-sm transition-shadow">
                    {database.fields
                      .filter(f => f.id !== statusField.id)
                      .map(field => (
                        <div key={field.id} className="text-sm mb-1">
                          <span className="font-medium">{field.name}:</span>{' '}
                          {row.values[field.id]?.toString() || '-'}
                        </div>
                      ))}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderListView = () => {
    const rows = getFilteredAndSortedRows();
    
    return (
      <div className="space-y-2 p-4">
        {rows.map(row => (
        <div key={row.id} className="flex items-center gap-4 p-3 bg-muted rounded hover:bg-muted/70 transition-colors">
          {database.fields.map(field => (
            <div key={field.id} className="flex-1">
              <div className="text-xs text-muted-foreground mb-1">{field.name}</div>
              <div className="text-sm">{row.values[field.id]?.toString() || '-'}</div>
            </div>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteRow(row.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        variant="ghost"
        size="sm"
        onClick={addRow}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        Nova linha
      </Button>
    </div>
    );
  };

  const renderGalleryView = () => {
    const imageField = database.fields.find(f => f.type === 'url');
    const rows = getFilteredAndSortedRows();
    
    return (
      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rows.map(row => (
            <div key={row.id} className="border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow group">
              {imageField && row.values[imageField.id] ? (
                <div className="aspect-video bg-muted relative overflow-hidden">
                  <img 
                    src={row.values[imageField.id]} 
                    alt="Card preview" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              ) : (
                <div className="aspect-video bg-muted flex items-center justify-center">
                  <LayoutGrid className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              <div className="p-4">
                {database.fields.filter(f => f.id !== imageField?.id).map(field => (
                  <div key={field.id} className="mb-2">
                    <div className="text-xs text-muted-foreground mb-1">{field.name}</div>
                    <div className="text-sm font-medium">{row.values[field.id]?.toString() || '-'}</div>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteRow(row.id)}
                  className="w-full mt-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Deletar
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={addRow}
          className="w-full mt-4"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo card
        </Button>
      </div>
    );
  };

  const renderCalendarView = () => {
    const dateField = database.fields.find(f => f.type === 'date');
    
    if (!dateField) {
      return (
        <div className="p-8 text-center text-muted-foreground">
          Adicione um campo de data para usar a visualização de calendário
        </div>
      );
    }

    const filteredRows = getFilteredAndSortedRows();
    const currentDate = new Date();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    
    const formatLocalDate = (year: number, month: number, day: number) => {
      return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    };
    
    const titleField = database.fields.find(f => f.type === 'text') || database.fields[0];
    
    return (
      <div className="p-4">
        <div className="mb-4 text-center font-semibold">
          {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map(day => (
            <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
              {day}
            </div>
          ))}
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {days.map(day => {
            const dateStr = formatLocalDate(currentDate.getFullYear(), currentDate.getMonth(), day);
            const dayEvents = filteredRows.filter(row => row.values[dateField.id] === dateStr);
            
            return (
              <div key={day} className="border border-border rounded p-1 min-h-[80px] hover:bg-muted/50 transition-colors">
                <div className="text-xs font-medium mb-1">{day}</div>
                <div className="space-y-1">
                  {dayEvents.map(row => (
                    <div key={row.id} className="text-xs bg-primary/10 text-primary rounded px-1 py-0.5 truncate">
                      {row.values[titleField.id]?.toString() || 'Sem título'}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={addRow}
          className="w-full mt-4"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo evento
        </Button>
      </div>
    );
  };

  const renderTimelineView = () => {
    const dateField = database.fields.find(f => f.type === 'date');
    
    if (!dateField) {
      return (
        <div className="p-8 text-center text-muted-foreground">
          Adicione um campo de data para usar a visualização de timeline
        </div>
      );
    }

    const filteredRows = getFilteredAndSortedRows();
    const rowsWithDates: Array<{ row: any; date: Date | null }> = filteredRows.map(row => ({
      row,
      date: row.values[dateField.id] ? new Date(row.values[dateField.id]) : null
    }));

    const validRows = rowsWithDates.filter(item => item.date && !isNaN(item.date.getTime()));
    const invalidRows = rowsWithDates.filter(item => !item.date || isNaN(item.date.getTime()));

    const sortedValidRows = (!database.sorts || database.sorts.length === 0) 
      ? validRows.sort((a, b) => a.date!.getTime() - b.date!.getTime())
      : validRows;

    return (
      <div className="p-4">
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-4">
            {sortedValidRows.map(({ row, date }) => (
              <div key={row.id} className="relative flex gap-4 group">
                <div className="flex-shrink-0 w-32 text-sm text-muted-foreground pt-1">
                  {date!.toLocaleDateString('pt-BR')}
                </div>
                <div className="relative flex-shrink-0">
                  <div className="w-4 h-4 rounded-full bg-primary border-4 border-background" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="bg-muted rounded-lg p-4 hover:shadow-md transition-shadow">
                    {database.fields.filter(f => f.id !== dateField.id).map(field => (
                      <div key={field.id} className="mb-2">
                        <span className="text-xs text-muted-foreground">{field.name}:</span>{' '}
                        <span className="text-sm font-medium">{row.values[field.id]?.toString() || '-'}</span>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteRow(row.id)}
                      className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Deletar
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {invalidRows.length > 0 && (
              <>
                <div className="text-sm font-semibold text-muted-foreground pt-4">Sem data</div>
                {invalidRows.map(({ row }) => (
                  <div key={row.id} className="relative flex gap-4 group pl-32">
                    <div className="flex-1 pb-4">
                      <div className="bg-muted/50 rounded-lg p-4 hover:shadow-md transition-shadow border-l-4 border-muted-foreground/30">
                        {database.fields.filter(f => f.id !== dateField.id).map(field => (
                          <div key={field.id} className="mb-2">
                            <span className="text-xs text-muted-foreground">{field.name}:</span>{' '}
                            <span className="text-sm font-medium">{row.values[field.id]?.toString() || '-'}</span>
                          </div>
                        ))}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteRow(row.id)}
                          className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Deletar
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={addRow}
          className="w-full mt-4"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo item
        </Button>
      </div>
    );
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          {editingTitle ? (
            <Input
              value={database.title}
              onChange={(e) => updateDatabase(database.id, { title: e.target.value })}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setEditingTitle(false);
              }}
              className="h-7 text-sm font-semibold w-48"
              autoFocus
            />
          ) : (
            <h3
              className="text-sm font-semibold cursor-pointer hover:bg-muted px-2 py-1 rounded"
              onClick={() => setEditingTitle(true)}
            >
              {database.title}
            </h3>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-background rounded p-1">
            {views.map(({ type, icon: Icon, label }) => (
              <Button
                key={type}
                variant={database.view === type ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 px-2"
                onClick={() => updateDatabase(database.id, { view: type })}
                title={label}
              >
                <Icon className="h-4 w-4" />
              </Button>
            ))}
          </div>

          <Dialog open={showFilterDialog} onOpenChange={setShowFilterDialog}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7">
                <FilterIcon className="h-4 w-4 mr-1" />
                Filtrar{database.filters && database.filters.length > 0 && ` (${database.filters.length})`}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Filtros</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                {(database.filters || []).map((filter, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Select value={filter.fieldId} onValueChange={(value) => updateFilter(index, { fieldId: value })}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {database.fields.map(field => (
                          <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={filter.condition} onValueChange={(value) => updateFilter(index, { condition: value as FilterCondition })}>
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="equals">Igual a</SelectItem>
                        <SelectItem value="does_not_equal">Diferente de</SelectItem>
                        <SelectItem value="contains">Contém</SelectItem>
                        <SelectItem value="does_not_contain">Não contém</SelectItem>
                        <SelectItem value="is_empty">Vazio</SelectItem>
                        <SelectItem value="is_not_empty">Não vazio</SelectItem>
                        <SelectItem value="greater_than">Maior que</SelectItem>
                        <SelectItem value="less_than">Menor que</SelectItem>
                      </SelectContent>
                    </Select>
                    {!['is_empty', 'is_not_empty', 'checked', 'unchecked'].includes(filter.condition) && (
                      <Input
                        value={filter.value || ''}
                        onChange={(e) => updateFilter(index, { value: e.target.value })}
                        placeholder="Valor"
                        className="flex-1"
                      />
                    )}
                    <Button variant="ghost" size="sm" onClick={() => removeFilter(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button onClick={addFilter} variant="outline" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar filtro
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showSortDialog} onOpenChange={setShowSortDialog}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7">
                <ArrowUpDown className="h-4 w-4 mr-1" />
                Ordenar{database.sorts && database.sorts.length > 0 && ` (${database.sorts.length})`}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ordenação</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                {(database.sorts || []).map((sort, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Select value={sort.fieldId} onValueChange={(value) => updateSort(index, { fieldId: value })}>
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {database.fields.map(field => (
                          <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={sort.direction} onValueChange={(value) => updateSort(index, { direction: value as SortDirection })}>
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ascending">Crescente</SelectItem>
                        <SelectItem value="descending">Decrescente</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="sm" onClick={() => removeSort(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button onClick={addSort} variant="outline" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar ordenação
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteDatabase(database.id)}
            className="h-7"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div>
        {database.view === 'table' && renderTableView()}
        {database.view === 'board' && renderBoardView()}
        {database.view === 'gallery' && renderGalleryView()}
        {database.view === 'list' && renderListView()}
        {database.view === 'calendar' && renderCalendarView()}
        {database.view === 'timeline' && renderTimelineView()}
      </div>
    </div>
  );
};
