
import {
  useGame,
  useGameFeaturedMods,
  useGameNewMods,
  useGamePopularMods,
} from '../features/games/api/game';

import {
  Link,
  useParams,
} from 'react-router';

import { useEffect, useState } from 'react';
import * as stylex from '@stylexjs/stylex';

import {
  colors,
  radii,
} from '../styles/tokens.stylex';

import {
  getMediaUrl,
  handleMediaError,
} from '../utils/media';

import { ItemCard } from '../components/ItemCard';
import { FeaturedSlideshow } from '../components/FeaturedSlideshow';
import { ContentState } from '../components/states/ContentState';

import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../utils/api';

import {
  Star,
  Sparkles,
  Clock3,
  TrendingUp,
  Layers,
} from 'lucide-react';

import {
  usePageMenu,
  type PageMenu,
} from '../components/Layout';

// ============================================
// Types
// ============================================

interface GameCategory {
  id: number;
  name: string;
  stub: string;
}

// ============================================
// Styles
// ============================================

const styles = stylex.create({

  container: {
    padding: 24,
  },

  header: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 24,
    marginBottom: 32,
    padding: 24,
    backgroundColor: colors.bgAlt,
    borderRadius: radii.none,
  },

  gameLogo: {
    width: 120,
    height: 120,
    objectFit: 'contain',
    borderRadius: radii.none,
  },

  gameInfo: {
    flex: 1,
    minWidth: 0,
  },

  gameName: {
    fontSize: 32,
    fontWeight: 700,
    color: colors.text,
    marginBottom: 16,
  },

  gameDescription: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 1.6,
    marginBottom: 16,
  },

  stats: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 32,
  },

  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },

  statValue: {
    fontSize: 24,
    fontWeight: 700,
    color: colors.primary,
  },

  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  tabs: {
    display: 'flex',
    gap: 8,
    marginBottom: 32,
    borderBottom: `1px solid ${colors.border}`,
    paddingBottom: 8,
  },

  tab: {
    padding: '8px 16px',
    fontSize: 16,
    fontWeight: 500,
    color: colors.textSecondary,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: radii.none,
    cursor: 'pointer',
  },

  tabActive: {
    color: colors.primary,
    borderBottom: `2px solid ${colors.primary}`,
  },

  section: {
    marginBottom: 48,
  },

  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: 700,
    color: colors.text,
  },

  sectionLink: {
    fontSize: 14,
    color: colors.primary,
    textDecoration: 'none',
  },

  modGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 16,
  },
});

// ============================================
// Game detail
// ============================================

export function GameDetail() {
  const { t } = useTranslation();

  const { gameshort } = useParams();

  const setPageMenu = usePageMenu();

  const [activeTab, setActiveTab] = useState('all');

  // ==========================================
  // Fetch game
  // ==========================================

  const {
    data: game,
    isLoading: loading,
    isError: gameError,
  } = useGame(gameshort || '');

  const gameId = game?.id;

  // ==========================================
  // Fetch game categories
  // ==========================================

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery<GameCategory[]>({
    queryKey: ['gameCategories', gameId],

    queryFn: async () => {
      const response = await fetch(
        `${API_BASE}/game/${gameId}/category/all`
      );

      if (!response.ok) {
        throw new Error(
          `Failed to load categories: ${response.status}`
        );
      }

      return response.json();
    },

    enabled: !!gameId,
  });

  // Use the actual enabled category.
  const category =
    categories.find(c => c.stub === 'general') ||
    categories[0];

  const categoryStub = category?.stub;

  // ==========================================
  // Page-specific sidebar menu
  // ==========================================

  useEffect(() => {

    if (!game) {
      setPageMenu(null);
      return;
    }

    const base = `/${game.short}`;
    const categoryPath = categoryStub ?? 'general';

    const menu: PageMenu = {
      title: game.name,

      items: [
        {
          id: 'featured',
          label: 'Featured',
          to: `${base}/${categoryPath}/browse/featured`,
          icon: Star,
        },
        {
          id: 'new',
          label: 'New',
          to: `${base}/${categoryPath}/browse/new`,
          icon: Sparkles,
        },
        {
          id: 'updated',
          label: 'Updated',
          to: `${base}/${categoryPath}/browse/updated`,
          icon: Clock3,
        },
        {
          id: 'popular',
          label: 'Popular',
          to: `${base}/${categoryPath}/browse/top`,
          icon: TrendingUp,
        },
        {
          id: 'all',
          label: 'All',
          to: base,
          icon: Layers,
        },
      ],
    };

    setPageMenu(menu);

    return () => {
      setPageMenu(null);
    };

  }, [
    game?.name,
    game?.short,
    categoryStub,
    setPageMenu,
  ]);

  // ==========================================
  // Fetch mods
  // ==========================================

  const {
    data: featuredMods = [],
    isLoading: featuredLoading,
    isError: featuredError,
  } = useGameFeaturedMods(
    gameId,
    categoryStub
  );

  const {
    data: newMods = [],
    isLoading: newLoading,
    isError: newError,
  } = useGameNewMods(
    gameId,
    categoryStub
  );

  const {
    data: topMods = [],
    isLoading: topLoading,
    isError: topError,
  } = useGamePopularMods(
    gameId,
    categoryStub
  );

  // ==========================================
  // Tabs
  // ==========================================

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  // ==========================================
  // Loading / error states
  // ==========================================

  if (loading) {
    return (
      <ContentState
        state="loading"
        contentName="game"
        loadingText={t('gameDetail.loading')}
      />
    );
  }

  if (gameError || !game) {
    return (
      <ContentState
        state="error"
        contentName="game"
        errorText={t('gameDetail.notFound')}
      />
    );
  }

  // ==========================================
  // Featured slideshow data
  // ==========================================

  const featuredItems = featuredMods.map(mod => ({
    id: String(mod.id),
    name: mod.name,
    modifier: mod.author || 'Unknown',
    description: mod.short_description || '',
    image: getMediaUrl(mod.background),
    href: mod.url,
  }));

  // ==========================================
  // Render
  // ==========================================

  return (
    <div {...stylex.props(styles.container)}>

      {/* Game Header */}

      <div {...stylex.props(styles.header)}>

        {game.thumbnail && (
          <img
            src={getMediaUrl(game.thumbnail)}
            alt={game.name}
            onError={handleMediaError}
            {...stylex.props(styles.gameLogo)}
          />
        )}

        <div {...stylex.props(styles.gameInfo)}>

          <h1 {...stylex.props(styles.gameName)}>
            {game.name}
          </h1>

          {game.description && (
            <p {...stylex.props(styles.gameDescription)}>
              {game.description}
            </p>
          )}

          <div {...stylex.props(styles.stats)}>

            <div {...stylex.props(styles.statItem)}>
              <span {...stylex.props(styles.statValue)}>
                {newMods.length + topMods.length}
              </span>

              <span {...stylex.props(styles.statLabel)}>
                {t('gameDetail.mods')}
              </span>
            </div>

            <div {...stylex.props(styles.statItem)}>
              <span {...stylex.props(styles.statValue)}>
                0
              </span>

              <span {...stylex.props(styles.statLabel)}>
                {t('gameDetail.users')}
              </span>
            </div>

            <div {...stylex.props(styles.statItem)}>
              <span {...stylex.props(styles.statValue)}>
                0
              </span>

              <span {...stylex.props(styles.statLabel)}>
                {t('gameDetail.downloads')}
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* Featured Slideshow */}

      {featuredLoading || categoriesLoading ? (
        <ContentState
          state="loading"
          contentName="featured mods"
        />
      ) : featuredError ? (
        <ContentState
          state="error"
          contentName="featured mods"
        />
      ) : featuredItems.length > 0 ? (
        <FeaturedSlideshow
          items={featuredItems}
          autoPlay
          interval={6000}
          showDots={false}
          showArrows={false}
        />
      ) : null}

      {/* Tabs */}

      <div {...stylex.props(styles.tabs)}>

        {['all', 'mods'].map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => handleTabChange(tab)}
            aria-pressed={activeTab === tab}
            {...stylex.props(
              styles.tab,
              activeTab === tab && styles.tabActive
            )}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}

      </div>

      {/* Category loading/error */}

      {categoriesError && (
        <ContentState
          state="error"
          contentName="game categories"
        />
      )}

      {!categoriesLoading &&
        !categoriesError &&
        !category && (
          <ContentState
            state="empty"
            contentName="game categories"
            emptyText="No enabled categories are available for this game."
          />
        )}

      {/* New Mods */}

      {(activeTab === 'all' || activeTab === 'mods') &&
        !categoriesLoading && category && (

          <section {...stylex.props(styles.section)}>

            <div {...stylex.props(styles.sectionHeader)}>

              <h2 {...stylex.props(styles.sectionTitle)}>
                {t('gameDetail.newMods')}
              </h2>

              <Link
                to={`/${game.short}/${categoryStub}/browse/new`}
                {...stylex.props(styles.sectionLink)}
              >
                {t('gameDetail.viewAll')}
              </Link>

            </div>

            {newLoading ? (
              <ContentState
                state="loading"
                contentName="new mods"
                loadingText={t('gameDetail.loadingNew')}
              />
            ) : newError ? (
              <ContentState
                state="error"
                contentName="new mods"
              />
            ) : newMods.length === 0 ? (
              <ContentState
                state="empty"
                contentName="new mods"
                emptyText={t('gameDetail.noNew')}
              />
            ) : (
              <div {...stylex.props(styles.modGrid)}>

                {newMods.map(mod => {
                  const latestVersion = mod.versions?.[0] || null;

                  return (
                    <ItemCard
                      key={mod.id}
                      to={mod.url}
                      image={getMediaUrl(mod.background)}
                      title={mod.name}
                      version={latestVersion?.friendly_version}
                      gameVersion={latestVersion?.game_version}
                      description={mod.short_description || undefined}
                    />
                  );
                })}

              </div>
            )}

          </section>
        )}

      {/* Top Mods */}

      {(activeTab === 'all' || activeTab === 'mods') &&
        !categoriesLoading && category && (

          <section {...stylex.props(styles.section)}>

            <div {...stylex.props(styles.sectionHeader)}>

              <h2 {...stylex.props(styles.sectionTitle)}>
                {t('gameDetail.topMods')}
              </h2>

              <Link
                to={`/${game.short}/${categoryStub}/browse/top`}
                {...stylex.props(styles.sectionLink)}
              >
                {t('gameDetail.viewAll')}
              </Link>

            </div>

            {topLoading ? (
              <ContentState
                state="loading"
                contentName="top mods"
                loadingText={t('gameDetail.loadingTop')}
              />
            ) : topError ? (
              <ContentState
                state="error"
                contentName="top mods"
              />
            ) : topMods.length === 0 ? (
              <ContentState
                state="empty"
                contentName="top mods"
                emptyText={t('gameDetail.noTop')}
              />
            ) : (
              <div {...stylex.props(styles.modGrid)}>

                {topMods.map(mod => {
                  const latestVersion = mod.versions?.[0] || null;

                  return (
                    <ItemCard
                      key={mod.id}
                      to={mod.url}
                      image={getMediaUrl(mod.background)}
                      title={mod.name}
                      version={latestVersion?.friendly_version}
                      gameVersion={latestVersion?.game_version}
                      description={mod.short_description || undefined}
                    />
                  );
                })}

              </div>
            )}

          </section>
        )}

    </div>
  );
}
