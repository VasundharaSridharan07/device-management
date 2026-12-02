import { CONNECT_PROJECT_RAIL } from '../modules/connect/nav';
import { isNavItemId, orderedSideNav, type NavItemId } from '../modules/device-management/nav';
import { productById, type ProductId } from '../products';

const CONNECT_RAIL_IDS = CONNECT_PROJECT_RAIL.map((item) => item.id);

const STORAGE_KEY = 'devicemanagement.prototype';

export type PersonaId = 'licensed-admin' | 'product-user';

export type ManageProjectsVariantId = 'option-01' | 'option-02';

export type InventoryViewId = 'device-only' | 'device-and-asset';

export type PrototypeUser = {
  avatarAlt: string;
  email: string;
  name: string;
};

export type Persona = {
  id: PersonaId;
  /** Permission in the account, such as Licensed Admin. */
  role: string;
  /** Who this persona is in the field, such as Fleet / Equipment Manager. */
  label: string;
  description: string;
  user: PrototypeUser;
};

export type ManageProjectsVariant = {
  id: ManageProjectsVariantId;
  label: string;
  description: string;
};

export type InventoryView = {
  id: InventoryViewId;
  label: string;
  description: string;
};

export type DeviceManagementPrototype = {
  manageProjects: ManageProjectsVariantId;
  inventoryView: InventoryViewId;
  sideNav: NavItemId[];
};

/** Side navigation for a product that has no A/B variables yet. */
export type ProductPrototype = {
  sideNav: string[];
};

export type ConnectEditionId = 'connect' | 'site-management';

export type ConnectEdition = {
  id: ConnectEditionId;
  label: string;
};

export type ConnectSideNav = Record<ConnectEditionId, string[]>;

export type ConnectPrototype = {
  edition: ConnectEditionId;
  sideNav: ConnectSideNav;
};

export type ExperimentProducts = {
  'device-management': DeviceManagementPrototype;
  worksmanager: ProductPrototype;
  connect: ConnectPrototype;
  'admin-portal': ProductPrototype;
};

export const CONNECT_EDITIONS: readonly ConnectEdition[] = [
  { id: 'connect', label: 'Trimble Connect' },
  { id: 'site-management', label: 'Trimble Connect Site Management' },
];

export type ExperimentConfig = {
  persona: PersonaId;
  products: ExperimentProducts;
};

export const PERSONAS: readonly Persona[] = [
  {
    id: 'licensed-admin',
    role: 'Licensed Admin',
    label: 'Fleet / Equipment Manager',
    description:
      'Administers the account. Can create groups, register devices, update firmware versions, take remote control of devices, remove devices from projects, and clean up data.',
    user: {
      avatarAlt: 'Vasundhara Sridharan',
      email: 'vasundhara_sridharan@trimble.com',
      name: 'Vasundhara Sridharan',
    },
  },
  {
    id: 'product-user',
    role: 'Product User',
    label: 'Field operator',
    description:
      'Works with devices already in the account. Groups and project membership stay read-only.',
    user: {
      avatarAlt: 'Rakeshwar T',
      email: 'rakeshwar_t@trimble.com',
      name: 'Rakeshwar T',
    },
  },
];

export const MANAGE_PROJECTS_VARIANTS: readonly ManageProjectsVariant[] = [
  {
    id: 'option-01',
    label: 'Project cleanup (only unassign)',
    description: 'Assigned projects only. Remove a device or asset, and open the project.',
  },
  {
    id: 'option-02',
    label: 'Assign and unassign',
    description: 'Assigned and available projects, filtered by server location.',
  },
];

export const INVENTORY_VIEWS: readonly InventoryView[] = [
  {
    id: 'device-only',
    label: 'Device only view',
    description:
      'Map and devices stay in device context. Asset view and View asset stay hidden.',
  },
  {
    id: 'device-and-asset',
    label: 'Device and asset view',
    description: 'Device view and asset view, including View asset on device details.',
  },
];

export const DEFAULT_SIDE_NAV: readonly NavItemId[] = [
  'map',
  'devices',
  'alerts',
  'configurations',
  'firmware-updates',
];

const OTHER_PRODUCTS = ['worksmanager', 'connect', 'admin-portal'] as const satisfies readonly Exclude<
  ProductId,
  'device-management'
>[];

function catalogSideNav(productId: (typeof OTHER_PRODUCTS)[number]): string[] {
  const productNav = productById(productId).nav.map((item) => item.value);
  if (productId !== 'connect') {
    return productNav;
  }

  return [...productNav, ...CONNECT_RAIL_IDS];
}

/** On the checklist for both editions. Unchecked in the Trimble Connect default. */
const CONNECT_OPTIONAL_RAIL_IDS = [
  'devices',
  'settings-site-configurations',
  'settings-mixed-fleet',
] as const;

const SITE_MANAGEMENT_SIDE_NAV = [
  'projects',
  'explorer',
  'views',
  'activity',
  'bcf-topics',
  'field-data',
  'team',
  'devices',
  'settings-project-details',
  'settings-site-configurations',
  'settings-mixed-fleet',
  'settings-units',
] as const;

function connectDefaultSideNav(edition: ConnectEditionId): string[] {
  const catalog = catalogSideNav('connect');
  if (edition === 'site-management') {
    const selected = new Set<string>(SITE_MANAGEMENT_SIDE_NAV);
    return catalog.filter((id) => selected.has(id));
  }

  const optional = new Set<string>(CONNECT_OPTIONAL_RAIL_IDS);
  return catalog.filter((id) => !optional.has(id));
}

function connectSideNavRecord(): ConnectSideNav {
  return {
    connect: connectDefaultSideNav('connect'),
    'site-management': connectDefaultSideNav('site-management'),
  };
}

export function createDefaultExperimentConfig(): ExperimentConfig {
  return {
    persona: 'licensed-admin',
    products: {
      'device-management': {
        manageProjects: 'option-01',
        inventoryView: 'device-only',
        sideNav: [...DEFAULT_SIDE_NAV],
      },
      worksmanager: { sideNav: catalogSideNav('worksmanager') },
      connect: { edition: 'connect', sideNav: connectSideNavRecord() },
      'admin-portal': { sideNav: catalogSideNav('admin-portal') },
    },
  };
}

export const DEFAULT_EXPERIMENT_CONFIG: ExperimentConfig = createDefaultExperimentConfig();

export function personaById(id: PersonaId): Persona {
  return PERSONAS.find((persona) => persona.id === id) ?? PERSONAS[0];
}

export function manageProjectsVariant(id: ManageProjectsVariantId): ManageProjectsVariant {
  return MANAGE_PROJECTS_VARIANTS.find((variant) => variant.id === id) ?? MANAGE_PROJECTS_VARIANTS[0];
}

/** Device and asset toggles, plus View asset on device details. */
export function showsAssetView(inventoryView: InventoryViewId): boolean {
  return inventoryView === 'device-and-asset';
}

/** Account administration: groups, device registration, and project assignment. */
export function canAdministerDevices(persona: PersonaId): boolean {
  return persona === 'licensed-admin';
}

function isPersonaId(value: unknown): value is PersonaId {
  return PERSONAS.some((persona) => persona.id === value);
}

function isManageProjectsVariantId(value: unknown): value is ManageProjectsVariantId {
  return MANAGE_PROJECTS_VARIANTS.some((variant) => variant.id === value);
}

function isInventoryViewId(value: unknown): value is InventoryViewId {
  return INVENTORY_VIEWS.some((view) => view.id === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value != null && !Array.isArray(value);
}

function sideNavFrom(value: unknown): NavItemId[] {
  if (!Array.isArray(value)) {
    return [...DEFAULT_SIDE_NAV];
  }

  const ordered = orderedSideNav(value);
  const hasKnownId = value.some(isNavItemId);
  if (!hasKnownId && value.length > 0) {
    return [...DEFAULT_SIDE_NAV];
  }

  return ordered;
}

function productSideNavFrom(
  productId: (typeof OTHER_PRODUCTS)[number],
  value: unknown,
): string[] {
  const catalog = catalogSideNav(productId);
  if (!Array.isArray(value)) {
    return catalog;
  }

  const known = new Set(catalog);
  const hasKnownId = value.some((id) => typeof id === 'string' && known.has(id));
  if (!hasKnownId && value.length > 0) {
    return catalog;
  }

  const selected = new Set(
    value.filter((id): id is string => typeof id === 'string' && known.has(id)),
  );
  return catalog.filter((id) => selected.has(id));
}

/** Saved configs from before the project rail only listed Projects. Keep the Trimble Connect default. */
function connectSideNavFrom(value: unknown, edition: ConnectEditionId): string[] {
  const fallback = connectDefaultSideNav(edition);
  if (!Array.isArray(value)) {
    return fallback;
  }

  const hasRailId = value.some((id) => typeof id === 'string' && CONNECT_RAIL_IDS.includes(id));
  if (!hasRailId && value.length > 0) {
    return connectDefaultSideNav('connect');
  }

  const catalog = catalogSideNav('connect');
  const known = new Set(catalog);
  const selected = new Set(
    value.filter((id): id is string => typeof id === 'string' && known.has(id)),
  );
  return catalog.filter((id) => selected.has(id));
}

function deviceManagementFrom(source: Record<string, unknown> | undefined): DeviceManagementPrototype {
  const defaults = DEFAULT_EXPERIMENT_CONFIG.products['device-management'];
  return {
    manageProjects: isManageProjectsVariantId(source?.manageProjects)
      ? source.manageProjects
      : defaults.manageProjects,
    inventoryView: isInventoryViewId(source?.inventoryView)
      ? source.inventoryView
      : defaults.inventoryView,
    sideNav: sideNavFrom(source?.sideNav),
  };
}

function connectFrom(source: Record<string, unknown> | undefined): ConnectPrototype {
  const stored = source?.sideNav;
  // Trimble Connect is the segment the app loads on. Switching still saves the other list.
  const edition = 'connect' as const;
  if (isRecord(stored)) {
    return {
      edition,
      sideNav: {
        connect: connectSideNavFrom(stored.connect, 'connect'),
        'site-management': connectSideNavFrom(stored['site-management'], 'site-management'),
      },
    };
  }

  return {
    edition,
    sideNav: {
      connect: connectSideNavFrom(stored, 'connect'),
      'site-management': connectDefaultSideNav('site-management'),
    },
  };
}

/** Side nav checks for the edition currently selected on Connect. */
export function activeProductSideNav(config: ExperimentConfig, productId: ProductId): readonly string[] {
  if (productId === 'connect') {
    const connect = config.products.connect;
    return connect.sideNav[connect.edition];
  }

  return config.products[productId].sideNav;
}

function productsFrom(record: Record<string, unknown>): ExperimentProducts {
  const nested = isRecord(record.products) ? record.products : null;
  const deviceSource = nested ? (isRecord(nested['device-management']) ? nested['device-management'] : {}) : record;

  return {
    'device-management': deviceManagementFrom(deviceSource),
    worksmanager: {
      sideNav: productSideNavFrom(
        'worksmanager',
        nested && isRecord(nested.worksmanager) ? nested.worksmanager.sideNav : undefined,
      ),
    },
    connect: connectFrom(nested && isRecord(nested.connect) ? nested.connect : undefined),
    'admin-portal': {
      sideNav: productSideNavFrom(
        'admin-portal',
        nested && isRecord(nested['admin-portal']) ? nested['admin-portal'].sideNav : undefined,
      ),
    },
  };
}

export function orderedProductSideNav(productId: ProductId, ids: readonly string[]): string[] {
  if (productId === 'device-management') {
    return orderedSideNav(ids);
  }

  return productSideNavFrom(productId, ids);
}

export function loadExperimentConfig(): ExperimentConfig {
  if (typeof window === 'undefined') {
    return createDefaultExperimentConfig();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultExperimentConfig();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return createDefaultExperimentConfig();
    }

    return {
      persona: isPersonaId(parsed.persona) ? parsed.persona : DEFAULT_EXPERIMENT_CONFIG.persona,
      products: productsFrom(parsed),
    };
  } catch {
    return createDefaultExperimentConfig();
  }
}

export function saveExperimentConfig(config: ExperimentConfig) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
