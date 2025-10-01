export type BlockType = 
  // Blocos Básicos
  | 'text' 
  | 'page'
  | 'h1' 
  | 'h2' 
  | 'h3' 
  | 'bullet' 
  | 'numbered' 
  | 'todo' 
  | 'toggle'
  | 'quote' 
  | 'divider'
  | 'callout'
  // Blocos de Mídia
  | 'image'
  | 'video'
  | 'audio'
  | 'file'
  | 'code'
  | 'equation'
  | 'bookmark'
  // Blocos de Database
  | 'table'
  | 'board'
  | 'gallery'
  | 'list'
  | 'calendar'
  | 'timeline'
  // Blocos Avançados
  | 'synced_block'
  | 'template'
  | 'breadcrumb'
  | 'table_of_contents'
  | 'column'
  | 'column_list'
  // Embeds
  | 'embed'
  | 'link_to_page';

export type DatabaseViewType = 'table' | 'board' | 'gallery' | 'calendar' | 'list' | 'timeline';

export type DatabaseFieldType = 'text' | 'number' | 'select' | 'multi-select' | 'date' | 'checkbox' | 'url';

export interface RichTextAnnotations {
  bold: boolean;
  italic: boolean;
  strikethrough: boolean;
  underline: boolean;
  code: boolean;
  color?: string;
}

export interface RichTextSegment {
  content: string;
  annotations: RichTextAnnotations;
  link?: string;
}

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  richText?: RichTextSegment[];
  checked?: boolean;
  language?: string; // Para code blocks
  url?: string; // Para image, video, bookmark, etc
  caption?: string;
  color?: string;
  icon?: string;
  properties?: Record<string, any>;
  children?: Block[];
}

export interface DatabaseField {
  id: string;
  name: string;
  type: DatabaseFieldType;
  options?: string[];
}

export interface DatabaseRow {
  id: string;
  values: Record<string, any>;
}

export type FilterCondition = 
  | 'equals' | 'does_not_equal' | 'contains' | 'does_not_contain'
  | 'is_empty' | 'is_not_empty' | 'greater_than' | 'less_than'
  | 'before' | 'after' | 'checked' | 'unchecked';

export type SortDirection = 'ascending' | 'descending';

export interface Filter {
  fieldId: string;
  condition: FilterCondition;
  value?: any;
}

export interface Sort {
  fieldId: string;
  direction: SortDirection;
}

export interface Database {
  id: string;
  title: string;
  fields: DatabaseField[];
  rows: DatabaseRow[];
  view: DatabaseViewType;
  filters?: Filter[];
  sorts?: Sort[];
}

export interface Page {
  id: string;
  title: string;
  icon: string;
  blocks: Block[];
  databases: Database[];
  parentId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface NotionState {
  pages: Page[];
  currentPageId: string | null;
  searchQuery: string;
  blockCounter: number;
  dbCounter: number;
}
