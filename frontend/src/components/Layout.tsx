
import {
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';

import {
  Link,
  Outlet,
  useNavigate,
  useOutletContext,
} from 'react-router';

import { useTranslation } from 'react-i18next';
import * as stylex from '@stylexjs/stylex';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';

import {
  BookOpen,
  Heart,
  MessageCircle,
  Menu,
  X,
  User,
  Upload,
  LogOut,
  Moon,
  Sun,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import {
  colors,
  fonts,
  themes,
  spacing,
  radii,
  fontSizes,
  headerColors,
  headerDark,
} from '../styles/tokens.stylex';

// ============================================
// Dimensions
// ============================================

const DIMS = {
  headerHeight: 56,
  sidebarWidth: 240,
  sidebarCollapsedWidth: 64,
};

// ============================================
// Types
// ============================================

export interface Game {
  id: number;
  name: string;
  slug: string;
}

export interface Category {
  id: number;
  name: string;
  to: string;
}

export interface PageMenuItem {
  id: string;
  label: string;
  to: string;
  icon: ComponentType<{ size?: number }>;
  active?: boolean;
}

export interface PageMenu {
  title: string;
  items: PageMenuItem[];
}

export interface LayoutContext {
  setPageMenu: (menu: PageMenu | null) => void;
}

// ============================================
// Page menu hook
// ============================================

export function usePageMenu() {
  const { setPageMenu } = useOutletContext<LayoutContext>();

  return setPageMenu;
}

// ============================================
// Props
// ============================================

interface LayoutProps {
  children?: ReactNode;
  game?: Game;
  categories?: Category[];
  activeCategoryId?: number;
  user?: { name: string } | null;
  luckyDipTo?: string;
  searchPath?: string;
  onLogout?: () => void;
}

const DONATE_URL =
  'https://www.patreon.com/user?u=2903335&ty=p';

const CHAT_URL = 'https://matrix.to/#/#SpaceDock:52k.de';

// ============================================
// Styles
// ============================================

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: colors.bg,
    color: colors.text,
    fontFamily: fonts.body,
  },

  header: {
    position: 'sticky',
    top: 0,
    zIndex: 50,
    display: 'flex',
    alignItems: 'center',
    gap: spacing.md,
    height: DIMS.headerHeight,
    flexShrink: 0,
    paddingInline: spacing.md,
    backgroundColor: headerColors.bg,
    color: headerColors.text,
    borderBottom: `1px solid ${headerColors.border}`,
    boxShadow: headerColors.shadow,
  },

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.sm,
    minWidth: 0,
  },

  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.md,
    marginInlineStart: 'auto',
  },

  logoLink: {
    display: 'flex',
    alignItems: 'center',
    color: 'inherit',
    textDecoration: 'none',
  },

  logo: {
    height: 32,
    display: 'block',
  },

  burger: {
    display: 'none',
    padding: spacing.sm,
    border: 'none',
    backgroundColor: 'transparent',
    color: headerColors.text,
    cursor: 'pointer',
    alignItems: 'center',
    justifyContent: 'center',

    '@media (max-width: 768px)': {
      display: 'flex',
    },
  },

  iconButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    border: 0,
    backgroundColor: 'transparent',
    color: headerColors.text,
    cursor: 'pointer',

    ':hover': {
      color: colors.primary,
    },

    ':focus-visible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: 2,
    },
  },

  body: {
    display: 'flex',
    flex: 1,
    minHeight: 0,
  },

  // Sidebar

sidebar: {
  position: 'fixed',
  top: DIMS.headerHeight,
  left: 0,
  bottom: 0,
  width: DIMS.sidebarWidth,
  height: `calc(100dvh - ${DIMS.headerHeight}px)`,
  boxSizing: 'border-box',
  padding: spacing.md,
  backgroundColor: colors.bgAlt,
  color: colors.text,
  borderRight: `1px solid ${colors.borderStrong}`,
  overflowY: 'auto',
  overflowX: 'hidden',
  overscrollBehavior: 'contain',
  zIndex: 40,
  transition: 'width 0.2s ease, transform 0.2s ease',
  boxShadow: '2px 0 8px rgba(0,0,0,0.2)',

  '@media (max-width: 768px)': {
    transform: 'translateX(-100%)',
    boxShadow: '2px 0 8px rgba(0,0,0,0.2)',
  },
},

sidebarCollapsed: {
  width: DIMS.sidebarCollapsedWidth,
},

sidebarOpen: {
  '@media (max-width: 768px)': {
    transform: 'translateX(0)',
  },
},


  sidebarInner: {
    width: '100%',
  },

  group: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.xs / 2,
    marginBottom: spacing.lg,
    width: '100%',
  },

  groupLabel: {
    margin: `0 0 ${spacing.xs}px`,
    paddingInline: spacing.sm,
    fontSize: fontSizes.small,
    fontWeight: 'bold',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: colors.textSecondary,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  },

  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    minHeight: 40,
    boxSizing: 'border-box',
    padding: spacing.sm,
    borderLeft: '3px solid transparent',
    color: colors.text,
    textDecoration: 'none',
    fontSize: 15,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    backgroundColor: 'transparent',

    ':hover': {
      backgroundColor: colors.surfaceHover,
      color: colors.primary,
    },

    ':focus-visible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: -2,
    },
  },

  navItemActive: {
    borderLeftColor: colors.primary,
    backgroundColor: colors.surface,
    color: colors.primary,
    fontWeight: 'bold',
  },

  navItemCollapsed: {
    justifyContent: 'flex-start',
    paddingInline: spacing.sm,
  },

  navIcon: {
    flexShrink: 0,
  },

  navLabel: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  divider: {
    height: 1,
    backgroundColor: colors.borderStrong,
    marginBlock: spacing.md,
    width: '100%',
  },

  sidebarFooter: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTop: `1px solid ${colors.borderStrong}`,
  },

  sidebarToggle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: spacing.sm,
    width: '100%',
    minHeight: 40,
    padding: spacing.sm,
    border: 0,
    backgroundColor: 'transparent',
    color: colors.text,
    cursor: 'pointer',
    fontSize: 15,
    fontFamily: fonts.body,

    ':hover': {
      backgroundColor: colors.surfaceHover,
      color: colors.primary,
    },

    ':focus-visible': {
      outline: `2px solid ${colors.primary}`,
      outlineOffset: 2,
    },
  },

  main: {
    flex: 1,
    minWidth: 0,
    marginLeft: DIMS.sidebarWidth,
    backgroundColor: colors.bg,
    color: colors.text,
    transition: 'margin-left 0.2s ease',

    '@media (max-width: 768px)': {
      marginLeft: 0,
    },
  },

  mainCollapsed: {
    marginLeft: DIMS.sidebarCollapsedWidth,

    '@media (max-width: 768px)': {
      marginLeft: 0,
    },
  },

  overlay: {
    display: 'none',

    '@media (max-width: 768px)': {
      display: 'block',
      position: 'fixed',
      inset: `${DIMS.headerHeight}px 0 0`,
      backgroundColor: 'rgba(0,0,0,0.5)',
      zIndex: 35,
    },
  },

  dropdownButton: {
    padding: spacing.sm,
    border: 0,
    backgroundColor: 'transparent',
    color: headerColors.text,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: spacing.xs,
  },

  dropdownContent: {
    backgroundColor: colors.surface,
    color: colors.text,
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: radii.md,
    padding: spacing.xs,
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    minWidth: 180,
    zIndex: 100,
  },

  dropdownItem: {
    padding: `${spacing.sm}px ${spacing.md}px`,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: spacing.sm,
    color: colors.text,
    fontSize: fontSizes.body,
    fontFamily: fonts.body,
    textDecoration: 'none',
    borderRadius: radii.sm,
    outline: 'none',

    ':hover': {
      backgroundColor: colors.surfaceHover,
    },

    ':focus': {
      backgroundColor: colors.surfaceHover,
    },
  },

  dropdownSeparator: {
    height: 1,
    backgroundColor: colors.borderStrong,
    marginBlock: spacing.xs,
  },

  searchForm: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.sm,
  },

  searchInput: {
    padding: `${spacing.xs}px ${spacing.sm}px`,
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: radii.none,
    fontSize: fontSizes.body,
    width: 200,
    backgroundColor: colors.bg,
    color: colors.text,
    fontFamily: fonts.body,
  },

  searchButton: {
    padding: spacing.sm,
    border: `1px solid ${colors.primary}`,
    backgroundColor: colors.primary,
    color: '#ffffff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },

  footer: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: spacing.xl,
    rowGap: spacing.sm,
    backgroundColor: colors.bgAlt,
    borderTop: `1px solid ${colors.borderStrong}`,
    fontSize: fontSizes.body,
    padding: `${spacing.lg}px ${spacing.xl}px`,
  },

  footerLink: {
    color: colors.textSecondary,
    textDecoration: 'none',

    ':hover': {
      color: colors.primary,
    },
  },
});

// ============================================
// Navigation item
// ============================================

type IconType = ComponentType<{ size?: number }>;

function NavItem({
  icon: Icon,
  children,
  to,
  href,
  active,
  collapsed,
  onNavigate,
}: {
  icon: IconType;
  children: ReactNode;
  to?: string;
  href?: string;
  active?: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const sx = stylex.props(
    styles.navItem,
    active && styles.navItemActive,
    collapsed && styles.navItemCollapsed,
  );

  const label = String(children);

  const inner = (
    <>
      <Icon size={18} />
      {!collapsed && (
        <span {...stylex.props(styles.navLabel)}>
          {children}
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        {...sx}
        aria-current={active ? 'page' : undefined}
        aria-label={collapsed ? label : undefined}
        title={collapsed ? label : undefined}
        onClick={onNavigate}
      >
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      {...sx}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
    >
      {inner}
    </a>
  );
}

// ============================================
// Dark mode
// ============================================

function useDarkMode() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;

    const stored = localStorage.getItem('theme');

    if (stored !== null) {
      return stored === 'dark';
    }

    return window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;
  });

  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle('dark', dark);
    root.classList.toggle('light', !dark);
    root.style.colorScheme = dark ? 'dark' : 'light';

    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return [dark, setDark] as const;
}

// ============================================
// Layout
// ============================================

export function Layout({
  user,
  onLogout,
}: {
  user?: { name: string } | null;
  onLogout?: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [dark, setDark] = useDarkMode();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [pageMenu, setPageMenu] = useState<PageMenu | null>(null);
  const [query, setQuery] = useState('');

  const closeSidebar = () => setSidebarOpen(false);

  const theme = dark ? themes.dark : themes.light;

  const outletContext: LayoutContext = {
    setPageMenu,
  };

  return (
    <div {...stylex.props(theme, styles.root)}>

      {/* Header */}

      <header
        {...stylex.props(
          dark ? headerDark.dark : null,
          styles.header
        )}
      >
        <div {...stylex.props(styles.headerLeft)}>

          <button
            type="button"
            aria-label={
              sidebarOpen ? 'Close navigation' : 'Open navigation'
            }
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(o => !o)}
            {...stylex.props(styles.iconButton, styles.burger)}
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link
            to="/"
            aria-label="SpaceDock home"
            {...stylex.props(styles.logoLink)}
          >
            <img
              src="/logo.png"
              alt="SpaceDock"
              {...stylex.props(styles.logo)}
            />
          </Link>
        </div>

        <div {...stylex.props(styles.headerRight)}>

          {pageMenu && (
            <form
              role="search"
              onSubmit={e => {
                e.preventDefault();
                navigate(`/search?query=${encodeURIComponent(query)}`);
              }}
              {...stylex.props(styles.searchForm)}
            >
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search creations…"
                aria-label="Search creations"
                {...stylex.props(styles.searchInput)}
              />

              <button
                type="submit"
                aria-label="Search"
                {...stylex.props(styles.searchButton)}
              >
                <Search size={16} />
              </button>
            </form>
          )}

          {user && (
            <DropdownMenuPrimitive.Root>
              <DropdownMenuPrimitive.Trigger asChild>
                <button
                  type="button"
                  aria-label="User menu"
                  {...stylex.props(styles.dropdownButton)}
                >
                  <User size={18} />
                </button>
              </DropdownMenuPrimitive.Trigger>

              <DropdownMenuPrimitive.Portal>
                <DropdownMenuPrimitive.Content
                  align="end"
                  sideOffset={5}
                  {...stylex.props(theme, styles.dropdownContent)}
                >
                  <DropdownMenuPrimitive.Item asChild>
                    <Link
                      to="/profile"
                      {...stylex.props(styles.dropdownItem)}
                    >
                      <User size={16} />
                      Profile
                    </Link>
                  </DropdownMenuPrimitive.Item>

                  <DropdownMenuPrimitive.Item asChild>
                    <Link
                      to="/create/upload"
                      {...stylex.props(styles.dropdownItem)}
                    >
                      <Upload size={16} />
                      Upload creation
                    </Link>
                  </DropdownMenuPrimitive.Item>

                  <DropdownMenuPrimitive.Separator
                    {...stylex.props(styles.dropdownSeparator)}
                  />

                  <DropdownMenuPrimitive.Item
                    onSelect={onLogout}
                    {...stylex.props(styles.dropdownItem)}
                  >
                    <LogOut size={16} />
                    Log out
                  </DropdownMenuPrimitive.Item>
                </DropdownMenuPrimitive.Content>
              </DropdownMenuPrimitive.Portal>
            </DropdownMenuPrimitive.Root>
          )}

          <button
            type="button"
            aria-label={
              dark ? 'Switch to light mode' : 'Switch to dark mode'
            }
            onClick={() => setDark(!dark)}
            {...stylex.props(styles.iconButton)}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            aria-label="User profile"
            onClick={() => navigate(user ? '/profile' : '/login')}
            {...stylex.props(styles.iconButton)}
          >
            <User size={18} />
          </button>
        </div>
      </header>

      {/* Mobile overlay */}

      {sidebarOpen && (
        <div
          {...stylex.props(styles.overlay)}
          onClick={closeSidebar}
        />
      )}

      <div {...stylex.props(styles.body)}>

        {/* Sidebar */}

        <aside
          {...stylex.props(
            styles.sidebar,
            sidebarCollapsed && styles.sidebarCollapsed,
            sidebarOpen && styles.sidebarOpen,
          )}
        >
          <div {...stylex.props(styles.sidebarInner)}>

            <nav aria-label="Main navigation">

              {/* Shared navigation */}

              <div {...stylex.props(styles.group)}>
                <NavItem
                  to="/blog"
                  icon={BookOpen}
                  collapsed={sidebarCollapsed}
                  onNavigate={closeSidebar}
                >
                  {t('navigation.blog')}
                </NavItem>

                <NavItem
                  href="https://www.patreon.com/user?u=2903335&ty=p"
                  icon={Heart}
                  collapsed={sidebarCollapsed}
                >
                  {t('navigation.donate')}
                </NavItem>

                <NavItem
                  href="https://matrix.to/#/#SpaceDock:52k.de"
                  icon={MessageCircle}
                  collapsed={sidebarCollapsed}
                >
                  {t('navigation.chat')}
                </NavItem>
              </div>

              {/* Page-specific navigation */}

              {pageMenu && (
                <>
                  <div {...stylex.props(styles.divider)} />

                  <div {...stylex.props(styles.group)}>

                    {!sidebarCollapsed && (
                      <h2 {...stylex.props(styles.groupLabel)}>
                        {pageMenu.title}
                      </h2>
                    )}

                    {pageMenu.items.map(item => (
                      <NavItem
                        key={item.id}
                        to={item.to}
                        icon={item.icon}
                        active={item.active}
                        collapsed={sidebarCollapsed}
                        onNavigate={closeSidebar}
                      >
                        {item.label}
                      </NavItem>
                    ))}
                  </div>
                </>
              )}

            </nav>

            {/* Collapse control */}

            <div {...stylex.props(styles.sidebarFooter)}>
              <button
                type="button"
                aria-label={
                  sidebarCollapsed
                    ? 'Expand sidebar'
                    : 'Collapse sidebar'
                }
                aria-expanded={!sidebarCollapsed}
                onClick={() => {
                  setSidebarCollapsed(c => !c);
                }}
                {...stylex.props(styles.sidebarToggle)}
              >
                {sidebarCollapsed
                  ? <ChevronRight size={20} />
                  : <ChevronLeft size={20} />}

                {!sidebarCollapsed && (
                  <span>Collapse</span>
                )}
              </button>
            </div>

          </div>
        </aside>

        {/* Page content */}

        <main
          {...stylex.props(
            styles.main,
            sidebarCollapsed && styles.mainCollapsed,
          )}
        >
          <Outlet context={outletContext} />
        </main>

      </div>

      {/* Footer */}

      <footer {...stylex.props(styles.footer)}>
        <a
          href="https://github.com/KSP-SpaceDock/SpaceDock"
          {...stylex.props(styles.footerLink)}
        >
          {t('navigation.sourceCode')}
        </a>

        <a
          href="https://github.com/KSP-SpaceDock/SpaceDock/blob/master/api.md"
          {...stylex.props(styles.footerLink)}
        >
          {t('navigation.api')}
        </a>

        <Link
          to="/privacy"
          {...stylex.props(styles.footerLink)}
        >
          {t('navigation.termsAndPrivacy')}
        </Link>

        <a
          href="mailto:alpha@spacedock.info"
          {...stylex.props(styles.footerLink)}
        >
          {t('navigation.support')}
        </a>

        <a
          href="https://discord.gg/htPQYqC"
          {...stylex.props(styles.footerLink)}
        >
          Discord
        </a>

        <a
          href="http://webchat.esper.net/?channels=spacedock"
          {...stylex.props(styles.footerLink)}
        >
          IRC
        </a>
      </footer>

    </div>
  );
}
