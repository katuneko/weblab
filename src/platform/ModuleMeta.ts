export type ModuleType =
  | 'shader'
  | 'tool'
  | 'twine'
  | 'console'
  | 'proof'
  | 'game'
  | 'note';

export type ModuleMeta = {
  id: string;
  title: string;
  type: ModuleType;
  entry: string;
  tags?: string[];
  description?: string;
  order?: number;
  icon?: string;
  hidden?: boolean;
};
