import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { activeProductSideNav } from '../../experiments/config';
import { useExperiment } from '../../experiments/ExperimentContext';
import { useViewportWidth } from '../../hooks/useViewportWidth';
import { navFromPath, PRIMARY_NAV, visibleNavItems } from '../../modules/device-management/nav';
import { DM_MAP_PATH } from '../../modules/device-management/paths';
import { PRODUCTS, productFromPath, selectedProductNav } from '../../products';
import { AppSideNav, type SideNavItem } from './AppSideNav';
import { PUSH_LAYOUT_MIN_PX } from '../../theme/shell';
import { AppNavbar } from './AppNavbar';

export function AppShell() {
  const width = useViewportWidth();
  const isPush = width >= PUSH_LAYOUT_MIN_PX;
  const location = useLocation();
  const navigate = useNavigate();
  const { config } = useExperiment();
  const product = productFromPath(location.pathname);
  const current = navFromPath(location.pathname);
  const isDeviceManagement = product.id === 'device-management';
  const selected = isDeviceManagement
    ? current.value
    : selectedProductNav(product, location.pathname);
  const isMap = location.pathname === DM_MAP_PATH || location.pathname === '/';
  const isConnectProjects = location.pathname === '/connect/projects';
  const [expanded, setExpanded] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= PUSH_LAYOUT_MIN_PX,
  );

  useEffect(() => {
    setExpanded(isPush);
  }, [isPush]);

  useEffect(() => {
    if (!isPush) {
      setExpanded(false);
    }
  }, [isPush, location.pathname]);

  useEffect(() => {
    const allowed = new Set<string>(activeProductSideNav(config, product.id));
    const currentValue =
      product.id === 'device-management'
        ? current.value
        : selectedProductNav(product, location.pathname);
    if (allowed.has(currentValue)) {
      return;
    }

    const nextPath =
      product.id === 'device-management'
        ? visibleNavItems(config.products['device-management'].sideNav)[0]?.path
        : product.nav.find((item) => allowed.has(item.value))?.path;
    if (!nextPath || nextPath === location.pathname) {
      return;
    }

    navigate(nextPath, { replace: true });
  }, [config.products, current.value, location.pathname, navigate, product]);

  const handleToggleNav = useCallback(() => {
    setExpanded((currentExpanded) => !currentExpanded);
  }, []);

  useLayoutEffect(() => {
    if (!isConnectProjects) {
      return;
    }

    const main = document.getElementById('main-content');
    if (!main) {
      return;
    }

    main.style.marginLeft = '0';
  }, [isConnectProjects]);

  const railItems = useMemo<SideNavItem[]>(() => {
    const deviceItems = PRIMARY_NAV.map((item) => ({
      ...item,
      productId: 'device-management',
    }));
    const otherItems = PRODUCTS.flatMap((entry) =>
      entry.id === 'device-management'
        ? []
        : entry.nav.map((item) => ({ ...item, productId: entry.id })),
    );
    return [...deviceItems, ...otherItems];
  }, []);
  const visibleByProduct = useMemo(() => {
    return new Map<string, ReadonlySet<string>>(
      PRODUCTS.map((entry) => [entry.id, new Set(activeProductSideNav(config, entry.id))]),
    );
  }, [config.products]);

  return (
    <div className="app-shell">
      <AppNavbar
        isWide={isPush}
        productLabel={product.label}
        showMainMenu={!isConnectProjects}
        onToggleNav={handleToggleNav}
      />
      <div className="app-shell-body">
        {isConnectProjects ? null : (
          <AppSideNav
            expanded={expanded}
            isPush={isPush}
            activeProductId={product.id}
            items={railItems}
            menuLabel={product.label}
            selected={selected}
            visibleByProduct={visibleByProduct}
            onExpandedChange={setExpanded}
          />
        )}
        <main
          id="main-content"
          tabIndex={-1}
          className={
            isMap
              ? 'map-main outline-none'
              : isConnectProjects
                ? 'connect-projects-main outline-none'
                : 'flex flex-col gap-3 px-4 py-4 outline-none lg:px-6'
          }
          onClick={() => {
            if (!isPush && expanded) {
              setExpanded(false);
            }
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
