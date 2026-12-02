import type { LogoName } from '@trimble-oss/moduswebcomponents';
import {
  ModusWcButton,
  ModusWcIcon,
  ModusWcLogo,
  ModusWcMenu,
  ModusWcMenuItem,
  ModusWcNavbar,
  ModusWcPanel,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import { memo, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

import { NavIcon } from '../../../components/NavIcon';
import { PrototypeConfig } from '../../../components/layout/PrototypeConfig';
import { PROJECT_RECORDS } from '../../../data/projects';
import { activeProductSideNav, personaById } from '../../../experiments/config';
import { useExperiment } from '../../../experiments/ExperimentContext';
import { usePageTitle } from '../../../hooks/usePageTitle';
import { PRODUCTS, type ProductId } from '../../../products';
import {
  CONNECT_PROJECT_RAIL,
  connectDataPath,
  connectSectionPath,
  connectSettingsPath,
} from '../nav';

const PRODUCT_EMBLEM: Record<ProductId, LogoName> = {
  'admin-portal': 'trimble',
  connect: 'connect',
  'device-management': 'trimble',
  worksmanager: 'worksmanager',
};

function sectionFromPath(pathname: string, projectId: string): string {
  const prefix = `/connect/${projectId}/`;
  if (!pathname.startsWith(prefix)) {
    return '';
  }

  return pathname.slice(prefix.length).split('/')[0] ?? '';
}

const DATA_ITEMS = CONNECT_PROJECT_RAIL.filter((item) => item.group === 'data');
const SECTION_ITEMS = CONNECT_PROJECT_RAIL.filter((item) => item.group === 'section');
const SETTINGS_ITEMS = CONNECT_PROJECT_RAIL.filter((item) => item.group === 'settings');

function applyRailVisibility(menu: HTMLElement, checked: ReadonlySet<string>) {
  menu.querySelectorAll<HTMLElement>('[data-rail-id]').forEach((item) => {
    const id = item.dataset.railId ?? '';
    item.classList.toggle('connect-rail-item-hidden', !checked.has(id));
  });
  const showData = DATA_ITEMS.some((item) => checked.has(item.id));
  const showSettings = SETTINGS_ITEMS.some((item) => checked.has(item.id));
  menu
    .querySelector<HTMLElement>('[data-rail-group="data"]')
    ?.classList.toggle('connect-rail-item-hidden', !showData);
  menu
    .querySelector<HTMLElement>('[data-rail-group="settings"]')
    ?.classList.toggle('connect-rail-item-hidden', !showSettings);
}

function railHostHidden(event: CustomEvent<{ value?: string }>): boolean {
  const host = event.currentTarget;
  return host instanceof HTMLElement && host.classList.contains('connect-rail-item-hidden');
}

const ConnectProjectRail = memo(function ConnectProjectRail({
  menuRef,
  projectId,
  projectName,
  section,
  setting,
}: {
  menuRef: RefObject<HTMLElement | null>;
  projectId: string;
  projectName: string;
  section: string;
  setting: string;
}) {
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(setting.length > 0);

  useEffect(() => {
    if (setting) {
      setSettingsOpen(true);
    }
  }, [setting]);

  return (
    <ModusWcMenu ref={menuRef} aria-label={projectName} size="md">
      <ModusWcMenuItem
        label="All Projects"
        size="md"
        value="projects"
        onItemSelect={(event) => {
          if (event.detail?.value === 'projects') {
            navigate('/connect/projects');
          }
        }}
      >
        <NavIcon icon={{ type: 'modus', name: 'arrow_back' }} />
      </ModusWcMenuItem>
      <ModusWcMenuItem data-rail-group="data" hasSubmenu label="Data" size="md" value="data">
        <NavIcon icon={{ type: 'modus', name: 'folder_closed' }} />
        <ul className="modus-wc-menu-dropdown modus-wc-menu-dropdown-show">
          {DATA_ITEMS.map((item) => {
            const explorer = item.id === 'explorer';
            const current = explorer ? section === 'data' : section === item.value;
            return (
              <ModusWcMenuItem
                key={item.id}
                customClass={current ? 'connect-nav-current' : undefined}
                data-rail-id={item.id}
                label={item.label}
                selected={current}
                size="md"
                value={item.value}
                onItemSelect={(event) => {
                  if (railHostHidden(event) || event.detail?.value !== item.value) {
                    return;
                  }
                  navigate(
                    explorer
                      ? connectDataPath(projectId)
                      : connectSectionPath(projectId, item.value),
                  );
                }}
              >
                <NavIcon icon={{ type: 'modus', name: item.icon }} />
              </ModusWcMenuItem>
            );
          })}
        </ul>
      </ModusWcMenuItem>
      {SECTION_ITEMS.map((item) => {
        const current = section === item.value;
        return (
          <ModusWcMenuItem
            key={item.id}
            customClass={current ? 'connect-nav-current' : undefined}
            data-rail-id={item.id}
            label={item.label}
            selected={current}
            size="md"
            value={item.value}
            onItemSelect={(event) => {
              if (!railHostHidden(event) && event.detail?.value === item.value) {
                navigate(connectSectionPath(projectId, item.value));
              }
            }}
          >
            <NavIcon icon={{ type: 'modus', name: item.icon }} />
          </ModusWcMenuItem>
        );
      })}
      <ModusWcMenuItem data-rail-group="settings" hasSubmenu label="Settings" size="md" value="settings" onItemSelect={(event) => {
        if (event.target !== event.currentTarget) {
          return;
        }
        if (event.detail?.value === 'settings') {
          setSettingsOpen((open) => !open);
        }
      }}>
        <NavIcon icon={{ type: 'modus', name: 'settings' }} />
        <ul
          className={
            settingsOpen
              ? 'modus-wc-menu-dropdown modus-wc-menu-dropdown-show'
              : 'modus-wc-menu-dropdown'
          }
        >
          {SETTINGS_ITEMS.map((item) => {
            const current = setting === item.value;
            return (
              <ModusWcMenuItem
                key={item.id}
                customClass={current ? 'connect-nav-current' : undefined}
                data-rail-id={item.id}
                label={item.label}
                selected={current}
                size="md"
                value={item.value}
                onItemSelect={(event) => {
                  if (!railHostHidden(event) && event.detail?.value === item.value) {
                    setSettingsOpen(true);
                    navigate(connectSettingsPath(projectId, item.value));
                  }
                }}
              >
                <NavIcon icon={{ type: 'modus', name: item.icon }} />
              </ModusWcMenuItem>
            );
          })}
        </ul>
      </ModusWcMenuItem>
    </ModusWcMenu>
  );
});

function settingFromPath(pathname: string, projectId: string): string {
  const prefix = `/connect/${projectId}/settings/`;
  if (!pathname.startsWith(prefix)) {
    return '';
  }

  return pathname.slice(prefix.length).split('/')[0] ?? '';
}

export function ConnectProjectShell() {
  const { projectId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { config } = useExperiment();
  const project = PROJECT_RECORDS.find((record) => record.id === projectId) ?? null;
  const section = sectionFromPath(location.pathname, projectId);
  const setting = settingFromPath(location.pathname, projectId);
  const checkedIds = activeProductSideNav(config, 'connect');
  const menuRef = useRef<HTMLElement>(null);
  const userCard = personaById(config.persona).user;
  const [appsMenuOpen, setAppsMenuOpen] = useState(false);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) {
      return;
    }
    applyRailVisibility(menu, new Set(checkedIds));
  }, [checkedIds]);
  usePageTitle(project?.name ?? 'Project not found', 'Trimble Connect');

  if (!project) {
    return (
      <div className="connect-project-missing">
        <ModusWcTypography hierarchy="h1" label="Project not found" size="xl">
          Project not found
        </ModusWcTypography>
        <ModusWcTypography
          customClass="app-muted"
          hierarchy="p"
          label="This project is not in the prototype."
        >
          This project is not in the prototype.
        </ModusWcTypography>
        <ModusWcButton
          color="primary"
          size="sm"
          variant="filled"
          onButtonClick={() => navigate('/connect/projects')}
        >
          All projects
        </ModusWcButton>
      </div>
    );
  }

  return (
    <div className="connect-project-shell">
      <ModusWcNavbar
        appsMenuOpen={appsMenuOpen}
        customClass="app-shell-navbar connect-project-navbar sticky top-0"
        logoName="connect"
        mainMenuOpen={false}
        userCard={userCard}
        visibility={{
          ai: false,
          apps: true,
          help: true,
          logo: true,
          mainMenu: true,
          notifications: false,
          search: true,
          searchInput: false,
          user: true,
        }}
        onAppsMenuOpenChange={(event) => {
          setAppsMenuOpen(Boolean(event.detail));
        }}
      >
        <div slot="start" className="connect-project-heading">
          <ModusWcTypography label={project.name} size="md">
            <span>{project.name}</span>
          </ModusWcTypography>
          <ModusWcIcon decorative name="expand_more" size="sm" />
        </div>
        <div slot="center" hidden />
        <div slot="apps">
          <ModusWcPanel aria-label="Products" floating height="auto" width="fit-content">
            <div slot="body" className="app-product-grid">
              {PRODUCTS.map((product) => (
                <ModusWcButton
                  key={product.id}
                  aria-current={product.id === 'connect' ? 'page' : undefined}
                  aria-label={product.label}
                  color="tertiary"
                  disabled={product.id === 'worksmanager' || product.id === 'admin-portal'}
                  size="sm"
                  variant="borderless"
                  onButtonClick={() => {
                    if (product.id === 'worksmanager' || product.id === 'admin-portal') {
                      return;
                    }
                    navigate(product.homePath);
                    setAppsMenuOpen(false);
                  }}
                >
                  <span className="app-product-tile">
                    <ModusWcLogo alt="" emblem name={PRODUCT_EMBLEM[product.id]} />
                    <ModusWcTypography size="sm" label={product.label} />
                  </span>
                </ModusWcButton>
              ))}
            </div>
          </ModusWcPanel>
        </div>
        <div slot="end" className="flex items-center gap-1">
          <PrototypeConfig />
        </div>
      </ModusWcNavbar>
      <div className="connect-project-body">
        <aside className="connect-project-rail">
          <ConnectProjectRail
            menuRef={menuRef}
            projectId={project.id}
            projectName={project.name}
            section={section}
            setting={setting}
          />
        </aside>
        <main id="connect-project-main" tabIndex={-1} className="connect-project-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
