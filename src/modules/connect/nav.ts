export type ConnectProjectNavItem = {
  value: string;
  label: string;
  icon: string;
};

export type ConnectRailGroup = 'data' | 'section' | 'settings';

/** One project-rail entry. `id` is the prototype-config value. `value` is the route segment. */
export type ConnectRailItem = ConnectProjectNavItem & {
  id: string;
  group: ConnectRailGroup;
};

/** Project rail, in display order. Settings BCF Topics uses its own config id. */
export const CONNECT_PROJECT_RAIL: readonly ConnectRailItem[] = [
  { id: 'explorer', value: 'explorer', label: 'Explorer', icon: 'folder_open', group: 'data' },
  { id: 'views', value: 'views', label: 'Views', icon: 'window_views', group: 'data' },
  { id: 'releases', value: 'releases', label: 'Releases', icon: 'tag', group: 'data' },
  { id: 'activity', value: 'activity', label: 'Activity', icon: 'history', group: 'section' },
  { id: 'bcf-topics', value: 'bcf-topics', label: 'BCF Topics', icon: 'comment', group: 'section' },
  { id: 'shared-model', value: 'shared-model', label: 'Shared Model', icon: 'cube', group: 'section' },
  { id: 'field-data', value: 'field-data', label: 'Field Data', icon: 'map', group: 'section' },
  {
    id: 'reality-capture',
    value: 'reality-capture',
    label: 'Reality Capture',
    icon: 'camera',
    group: 'section',
  },
  { id: 'todo', value: 'todo', label: 'ToDo', icon: 'check', group: 'section' },
  { id: 'team', value: 'team', label: 'Team', icon: 'people_group', group: 'section' },
  { id: 'devices', value: 'devices', label: 'Devices', icon: 'in_field_device', group: 'section' },
  {
    id: 'property-set-libraries',
    value: 'property-set-libraries',
    label: 'Property Set Libraries',
    icon: 'bookings',
    group: 'section',
  },
  { id: 'marketplace', value: 'marketplace', label: 'Marketplace', icon: 'apps', group: 'section' },
  {
    id: 'settings-project-details',
    value: 'project-details',
    label: 'Project Details',
    icon: 'view_grid',
    group: 'settings',
  },
  {
    id: 'settings-site-configurations',
    value: 'site-configurations',
    label: 'Site Configurations',
    icon: 'gears',
    group: 'settings',
  },
  {
    id: 'settings-mixed-fleet',
    value: 'mixed-fleet-settings',
    label: 'Mixed Fleet Settings',
    icon: 'delivery_truck',
    group: 'settings',
  },
  {
    id: 'settings-permissions-overview',
    value: 'permissions-overview',
    label: 'Permissions Overview',
    icon: 'shield',
    group: 'settings',
  },
  {
    id: 'settings-bcf-topics',
    value: 'bcf-topics',
    label: 'BCF Topics',
    icon: 'comment',
    group: 'settings',
  },
  {
    id: 'settings-apps-capabilities',
    value: 'apps-capabilities',
    label: 'Apps & Capabilities',
    icon: 'widgets',
    group: 'settings',
  },
  {
    id: 'settings-notifications',
    value: 'notifications',
    label: 'Notifications',
    icon: 'notifications',
    group: 'settings',
  },
  { id: 'settings-units', value: 'units', label: 'Units', icon: 'swap', group: 'settings' },
  { id: 'settings-tags', value: 'tags', label: 'Tags', icon: 'tag', group: 'settings' },
  {
    id: 'settings-permissions',
    value: 'permissions',
    label: 'Permissions',
    icon: 'key',
    group: 'settings',
  },
  { id: 'settings-sync', value: 'sync', label: 'Sync', icon: 'sync', group: 'settings' },
];

function railNavItem(item: ConnectRailItem): ConnectProjectNavItem {
  return { value: item.value, label: item.label, icon: item.icon };
}

/** Children of Data, after Explorer. */
export const CONNECT_DATA_ITEMS: readonly ConnectProjectNavItem[] = CONNECT_PROJECT_RAIL.filter(
  (item) => item.group === 'data' && item.id !== 'explorer',
).map(railNavItem);

/** Sections under a Connect project, other than the Data group. */
export const CONNECT_PROJECT_SECTIONS: readonly ConnectProjectNavItem[] = CONNECT_PROJECT_RAIL.filter(
  (item) => item.group === 'section',
).map(railNavItem);

/** Pages under Settings. BCF Topics also stays in the flat rail. */
export const CONNECT_SETTINGS_ITEMS: readonly ConnectProjectNavItem[] = CONNECT_PROJECT_RAIL.filter(
  (item) => item.group === 'settings',
).map(railNavItem);

/** Checklist label. The settings copy of BCF Topics is distinct from the section item. */
export function connectRailConfigLabel(item: ConnectRailItem): string {
  return item.id === 'settings-bcf-topics' ? 'BCF Topics (Settings)' : item.label;
}

export function connectSectionLabel(section: string): string | null {
  return (
    CONNECT_DATA_ITEMS.find((item) => item.value === section)?.label ??
    CONNECT_PROJECT_SECTIONS.find((item) => item.value === section)?.label ??
    null
  );
}

export function connectSettingsLabel(setting: string): string | null {
  return CONNECT_SETTINGS_ITEMS.find((item) => item.value === setting)?.label ?? null;
}

export function connectSettingsPath(projectId: string, setting: string): string {
  return `/connect/${projectId}/settings/${setting}`;
}

export function connectSectionPath(projectId: string, section: string): string {
  return `/connect/${projectId}/${section}`;
}

export function connectDataPath(projectId: string): string {
  return `/connect/${projectId}/data`;
}
