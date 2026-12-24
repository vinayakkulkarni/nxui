export interface CommandItem {
  label: string;
  icon?: string;
  shortcut?: string;
  group?: string;
  onSelect?: () => void;
}

export interface CommandMenuItem {
  id: string;
  title: string;
  /** A second line under the title. A row without one shows one line. */
  description?: string;
  icon?: string;
  onSelect?: () => void;
}

export interface CommandMenuGroup {
  title: string;
  items: CommandMenuItem[];
}
