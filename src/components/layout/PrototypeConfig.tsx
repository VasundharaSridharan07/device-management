import {
  ModusWcButton,
  ModusWcButtonGroup,
  ModusWcCheckbox,
  ModusWcDivider,
  ModusWcIcon,
  ModusWcModal,
  ModusWcRadio,
  ModusWcTabs,
  ModusWcTooltip,
  ModusWcTypography,
  type ITab,
} from '@trimble-oss/moduswebcomponents-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import {
  CONNECT_EDITIONS,
  INVENTORY_VIEWS,
  MANAGE_PROJECTS_VARIANTS,
  PERSONAS,
  activeProductSideNav,
  type ConnectEditionId,
  type InventoryViewId,
  type ManageProjectsVariantId,
  type PersonaId,
} from '../../experiments/config';
import { useExperiment } from '../../experiments/ExperimentContext';
import {
  closeModusDialog,
  findModusDialog,
  showModusDialog,
} from '../../modules/device-management/components/modusDialog';
import {
  CONNECT_PROJECT_RAIL,
  connectRailConfigLabel,
  type ConnectRailGroup,
} from '../../modules/connect/nav';
import { PRIMARY_NAV } from '../../modules/device-management/nav';
import { PRODUCTS, productById, productFromPath, type ProductId } from '../../products';

const PROTOTYPE_CONFIG_MODAL_ID = 'prototype-config-modal';
const SETTINGS_TOOLTIP_ID = 'prototype-settings-tip';

const PRODUCT_TABS: ITab[] = PRODUCTS.map((product) => ({ label: product.label }));

function readChecked(event: CustomEvent<InputEvent>): boolean {
  const target = event.detail?.target;
  return target instanceof HTMLInputElement && target.checked;
}

function tabIndexForPath(pathname: string): number {
  const productId = productFromPath(pathname).id;
  const index = PRODUCTS.findIndex((product) => product.id === productId);
  return index < 0 ? 0 : index;
}

const RAIL_GROUP_LABEL: Partial<Record<ConnectRailGroup, string>> = {
  data: 'Data',
  settings: 'Settings',
};

type ChecklistItem = {
  value: string;
  label: string;
  group?: string;
};

function SideNavChecklist({
  items,
  productId,
  selected,
  onToggle,
}: {
  items: readonly ChecklistItem[];
  productId: ProductId;
  selected: readonly string[];
  onToggle: (id: string) => (event: CustomEvent<InputEvent>) => void;
}) {
  return items.map((item, index) => {
    const showGroup = Boolean(item.group) && item.group !== items[index - 1]?.group;
    return (
      <div key={item.value}>
        {showGroup ? (
          <ModusWcTypography
            customClass="app-muted"
            hierarchy="p"
            label={item.group ?? ''}
            size="sm"
            weight="semibold"
          >
            <span>{item.group}</span>
          </ModusWcTypography>
        ) : null}
        <div className="prototype-config-choice">
          <ModusWcCheckbox
            aria-label={item.label}
            inputId={`prototype-side-nav-${productId}-${item.value}`}
            label={item.label}
            size="sm"
            value={selected.some((id) => id === item.value)}
            onInputChange={onToggle(item.value)}
          />
        </div>
      </div>
    );
  });
}

function checklistItems(productId: ProductId): ChecklistItem[] {
  if (productId === 'device-management') {
    return PRIMARY_NAV.map((item) => ({ value: item.value, label: item.label }));
  }

  const productItems = productById(productId).nav.map((item) => ({
    value: item.value,
    label: item.label,
  }));
  if (productId !== 'connect') {
    return productItems;
  }

  return [
    ...productItems,
    ...CONNECT_PROJECT_RAIL.map((item) => ({
      value: item.id,
      label: connectRailConfigLabel(item),
      group: RAIL_GROUP_LABEL[item.group],
    })),
  ];
}

function ConnectEditionToggle({
  edition,
  onChange,
}: {
  edition: ConnectEditionId;
  onChange: (edition: ConnectEditionId) => void;
}) {
  return (
    <div className="prototype-config-edition">
      <ModusWcButtonGroup
        aria-label="Trimble Connect product"
        color="tertiary"
        selectionType="single"
        variant="outlined"
        onButtonGroupClick={(event) => {
          const label = event.detail.button.textContent?.trim();
          const match = CONNECT_EDITIONS.find((item) => item.label === label);
          if (match) {
            onChange(match.id);
          }
        }}
      >
        {CONNECT_EDITIONS.map((item) => (
          <ModusWcButton key={item.id} pressed={edition === item.id} size="sm">
            <span>{item.label}</span>
          </ModusWcButton>
        ))}
      </ModusWcButtonGroup>
    </div>
  );
}

function ProductSettingsPanel({ productId }: { productId: ProductId }) {
  const { config, setManageProjects, setInventoryView, setConnectEdition, setSideNav } =
    useExperiment();
  const isDeviceManagement = productId === 'device-management';
  const sideNav = activeProductSideNav(config, productId);
  const navItems = checklistItems(productId);

  const selectVariant = (variant: ManageProjectsVariantId) => (event: CustomEvent<InputEvent>) => {
    if (readChecked(event)) {
      setManageProjects(variant);
    }
  };

  const selectInventoryView =
    (inventoryView: InventoryViewId) => (event: CustomEvent<InputEvent>) => {
      if (readChecked(event)) {
        setInventoryView(inventoryView);
      }
    };

  const toggleSideNav = (id: string) => (event: CustomEvent<InputEvent>) => {
    const selected = new Set(sideNav);
    if (readChecked(event)) {
      selected.add(id);
    } else {
      selected.delete(id);
    }
    setSideNav(productId, [...selected]);
  };

  return (
    <div className="prototype-config-panel">
      <fieldset className="prototype-config-group">
        <legend>
          <ModusWcTypography hierarchy="h3" label="A/B testing" size="sm" weight="semibold">
            A/B testing
          </ModusWcTypography>
        </legend>
        {isDeviceManagement ? (
          <>
            <ModusWcTypography
              customClass="app-muted"
              hierarchy="p"
              label="Manage projects"
              size="sm"
              weight="semibold"
            >
              Manage projects
            </ModusWcTypography>
            {MANAGE_PROJECTS_VARIANTS.map((variant) => (
              <div key={variant.id} className="prototype-config-choice">
                <ModusWcRadio
                  aria-label={variant.label}
                  inputId={`prototype-manage-projects-${variant.id}`}
                  label={variant.label}
                  name="prototype-manage-projects"
                  size="sm"
                  value={config.products['device-management'].manageProjects === variant.id}
                  onInputChange={selectVariant(variant.id)}
                />
                <ModusWcTypography
                  customClass="app-muted prototype-config-hint"
                  hierarchy="p"
                  label={variant.description}
                  size="sm"
                >
                  <span>{variant.description}</span>
                </ModusWcTypography>
              </div>
            ))}
            <ModusWcTypography
              customClass="app-muted"
              hierarchy="p"
              label="Device and asset views"
              size="sm"
              weight="semibold"
            >
              Device and asset views
            </ModusWcTypography>
            {INVENTORY_VIEWS.map((view) => (
              <div key={view.id} className="prototype-config-choice">
                <ModusWcRadio
                  aria-label={view.label}
                  inputId={`prototype-inventory-view-${view.id}`}
                  label={view.label}
                  name="prototype-inventory-view"
                  size="sm"
                  value={config.products['device-management'].inventoryView === view.id}
                  onInputChange={selectInventoryView(view.id)}
                />
                <ModusWcTypography
                  customClass="app-muted prototype-config-hint"
                  hierarchy="p"
                  label={view.description}
                  size="sm"
                >
                  <span>{view.description}</span>
                </ModusWcTypography>
              </div>
            ))}
          </>
        ) : (
          <ModusWcTypography
            customClass="app-muted"
            hierarchy="p"
            label="No tests for this product yet."
            size="sm"
          >
            No tests for this product yet.
          </ModusWcTypography>
        )}
      </fieldset>
      <ModusWcDivider />
      <fieldset className="prototype-config-group">
        <legend className={productId === 'connect' ? 'prototype-config-nav-legend' : undefined}>
          {productId === 'connect' ? (
            <div className="prototype-config-nav-header">
              <div className="prototype-config-nav-heading">
                <ModusWcTypography hierarchy="h3" label="Side navigation" size="sm" weight="semibold">
                  Side navigation
                </ModusWcTypography>
                <ModusWcTypography
                  customClass="app-muted"
                  hierarchy="p"
                  label="Checked items appear in this order."
                  size="sm"
                >
                  Checked items appear in this order.
                </ModusWcTypography>
              </div>
              <ConnectEditionToggle
                edition={config.products.connect.edition}
                onChange={setConnectEdition}
              />
            </div>
          ) : (
            <ModusWcTypography hierarchy="h3" label="Side navigation" size="sm" weight="semibold">
              Side navigation
            </ModusWcTypography>
          )}
        </legend>
        {productId === 'connect' ? null : (
          <ModusWcTypography
            customClass="app-muted"
            hierarchy="p"
            label="Checked items appear in this order."
            size="sm"
          >
            Checked items appear in this order.
          </ModusWcTypography>
        )}
        {productId === 'connect' ? (
          <div className="prototype-config-nav-columns">
            <div className="prototype-config-nav-column">
              <SideNavChecklist
                items={navItems.filter((item) => item.group !== 'Settings')}
                productId={productId}
                selected={sideNav}
                onToggle={toggleSideNav}
              />
            </div>
            <div className="prototype-config-nav-column">
              <SideNavChecklist
                items={navItems.filter((item) => item.group === 'Settings')}
                productId={productId}
                selected={sideNav}
                onToggle={toggleSideNav}
              />
            </div>
          </div>
        ) : (
          <SideNavChecklist
            items={navItems}
            productId={productId}
            selected={sideNav}
            onToggle={toggleSideNav}
          />
        )}
      </fieldset>
    </div>
  );
}

export function PrototypeConfig() {
  const { config, setPersona, resetExperimentConfig } = useExperiment();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    let dialog: HTMLDialogElement | null = null;
    let frame = 0;

    const handleClose = () => {
      setOpen(false);
    };

    const attach = () => {
      dialog = findModusDialog(PROTOTYPE_CONFIG_MODAL_ID);
      if (!dialog) {
        frame = requestAnimationFrame(attach);
        return;
      }

      dialog.addEventListener('close', handleClose);
    };

    attach();

    return () => {
      cancelAnimationFrame(frame);
      dialog?.removeEventListener('close', handleClose);
    };
  }, []);

  const openPanel = () => {
    setActiveTab(tabIndexForPath(location.pathname));
    setOpen(true);
    showModusDialog(PROTOTYPE_CONFIG_MODAL_ID);
  };

  const closePanel = () => {
    closeModusDialog(PROTOTYPE_CONFIG_MODAL_ID);
    setOpen(false);
  };

  const selectPersona = (persona: PersonaId) => (event: CustomEvent<InputEvent>) => {
    if (readChecked(event)) {
      setPersona(persona);
    }
  };

  return (
    <>
      <ModusWcTooltip
        content="UX Prototype Settings"
        position="bottom"
        tooltipId={SETTINGS_TOOLTIP_ID}
      >
        <ModusWcButton
          aria-describedby={SETTINGS_TOOLTIP_ID}
          aria-label="UX Prototype Settings"
          aria-pressed={open}
          color="tertiary"
          shape="square"
          size="md"
          variant="borderless"
          onButtonClick={openPanel}
        >
          <ModusWcIcon decorative name="settings" size="sm" />
        </ModusWcButton>
      </ModusWcTooltip>
      <ModusWcModal
        aria-label="UX Prototype Settings"
        customClass="prototype-config-modal"
        modalId={PROTOTYPE_CONFIG_MODAL_ID}
      >
        <div slot="header" className="prototype-config-header">
          <ModusWcTypography
            hierarchy="h2"
            label="UX Prototype Settings"
            size="md"
            weight="semibold"
          >
            UX Prototype Settings
          </ModusWcTypography>
          <ModusWcTypography
            customClass="app-muted"
            hierarchy="p"
            label="Choices apply immediately and stay on this browser."
            size="sm"
          >
            Choices apply immediately and stay on this browser.
          </ModusWcTypography>
        </div>
        <div slot="content" className="prototype-config-body">
          <fieldset className="prototype-config-group">
            <legend>
              <ModusWcTypography hierarchy="h3" label="Persona" size="sm" weight="semibold">
                Persona
              </ModusWcTypography>
            </legend>
            {PERSONAS.map((persona) => (
              <div key={persona.id} className="prototype-config-choice">
                <ModusWcRadio
                  aria-label={`${persona.label}, ${persona.role}`}
                  inputId={`prototype-persona-${persona.id}`}
                  label={persona.label}
                  name="prototype-persona"
                  size="sm"
                  value={config.persona === persona.id}
                  onInputChange={selectPersona(persona.id)}
                />
                <ModusWcTypography
                  customClass="app-muted prototype-config-hint"
                  hierarchy="p"
                  label={`${persona.role}. ${persona.description}`}
                  size="sm"
                >
                  <span>
                    {persona.role}. {persona.description}
                  </span>
                </ModusWcTypography>
              </div>
            ))}
          </fieldset>
          <ModusWcDivider />
          <div className="prototype-config-tabs">
            <ModusWcTabs
              activeTabIndex={activeTab}
              aria-label="Product settings"
              size="sm"
              tabStyle="bordered"
              tabs={PRODUCT_TABS}
              onTabChange={(event) => {
                setActiveTab(event.detail.newTab);
              }}
            >
              {PRODUCTS.map((product, index) => (
                <div key={product.id} slot={`tab-${index}`}>
                  <ProductSettingsPanel productId={product.id} />
                </div>
              ))}
            </ModusWcTabs>
          </div>
        </div>
        <div slot="footer" className="prototype-config-actions">
          <ModusWcButton
            color="tertiary"
            size="sm"
            variant="outlined"
            onButtonClick={resetExperimentConfig}
          >
            Reset defaults
          </ModusWcButton>
          <ModusWcButton color="tertiary" size="sm" variant="outlined" onButtonClick={closePanel}>
            Close
          </ModusWcButton>
        </div>
      </ModusWcModal>
    </>
  );
}
