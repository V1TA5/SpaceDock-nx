import { useGame, useGameFeaturedMods, useGameNewMods, useGamePopularMods } from '../features/games/api/game';
import { Link, useParams } from 'react-router';
import * as stylex from '@stylexjs/stylex';
import { colors, fonts, spacing, radii } from '../styles/tokens.stylex';
import { getMediaUrl, handleMediaError } from '../utils/media';
import { ItemCard } from '../components/ItemCard';

import { FeaturedSlideshow } from '../components/FeaturedSlideshow';
import { ContentState } from '../components/states/ContentState';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  container: {
    padding: 24,
  },

  header: {
    display: 'flex',
    gap: 24,
    marginBottom: 32,
    padding: 24,
    backgroundColor: colors.bgAlt,
    borderRadius: radii.md,
  },

  gameLogo: {
    width: 120,
    height: 120,
    objectFit: 'contain',
    borderRadius: radii.sm,
  },

  gameInfo: {
    flex: 1,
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
    borderRadius: radii.sm,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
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

interface Game {
  id: number;
  name: string;
  short: string;
  thumbnail?: string;
  logo?: string;
  description?: string;
}

interface FeaturedMod {
  id: number;
  name: string;
  url: string;
  author?: string;
  short_description?: string;
  background?: string;
  category?: string;
  versions?: Array<{
    friendly_version?: string;
    game_version?: string;
  }>;
}

export function GameDetail() {
  const { t } = useTranslation();
  const { gameshort } = useParams();

  const { data: game, isLoading: loading } = useGame(gameshort || '');
  const { data: featuredMods = [] } = useGameFeaturedMods(gameshort || '');
  const { data: newMods = [] } = useGameNewMods(gameshort || '');
  const { data: topMods = [] } = useGamePopularMods(gameshort || '');


  // Loading state
  if (loading) {
    return (
      <ContentState
        state="loading"
        contentName="game"
        loadingText={t('gameDetail.loading')}
      />
    );
  }

  // Not found state
  if (!game) {
    return (
      <ContentState
        state="error"
        contentName="game"
        errorText={t('gameDetail.notFound')}
      />
    );
  }

  // Tab handling
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  // Featured slideshow items
  const featuredItems = featuredMods.map((mod) => ({
    id: String(mod.id),
    name: mod.name,
    modifier: mod.author || 'Unknown',
    description: mod.short_description,
    image: getMediaUrl(mod.background),
    href: mod.url,
  }));

  return (
    <div {...stylex.props(styles.container)}>

      {/* Game Header */}
      <div {...stylex.props(styles.header)}>

        <img
          src={getMediaUrl(game.thumbnail || game.logo)}
          alt={game.name}
          onError={handleMediaError}
          {...stylex.props(styles.gameLogo)}
        />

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
                0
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
      <FeaturedSlideshow
        items={featuredItems}
        autoPlay
        interval={6000}
        showDots={false}
        showArrows={false}
      />

      {/* Tabs */}
      <div {...stylex.props(styles.container)}>

        <div {...stylex.props(styles.tabs)}>

          {['all', 'mods'].map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              {...stylex.props(
                styles.tab,
                activeTab === tab && styles.tabActive
              )}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}

        </div>
      </div>

      {/* New Mods */}
      {(activeTab === 'all' || activeTab === 'mods') && (
        <div {...stylex.props(styles.section)}>

          <div {...stylex.props(styles.sectionHeader)}>

            <h2 {...stylex.props(styles.sectionTitle)}>
              {t('gameDetail.newMods')}
            </h2>

            <Link
              to={`/${game.short}/general/browse/new`}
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
          ) : newMods.length === 0 ? (
            <ContentState
              state="empty"
              contentName="new mods"
              emptyText={t('gameDetail.noNew')}
            />
          ) : (
            <div {...stylex.props(styles.modGrid)}>

              {newMods.map((mod) => {
                const latestVersion =
                  mod.versions?.[0] || null;

                return (
                  <ItemCard
                    key={mod.id}
                    to={mod.url}
                    image={getMediaUrl(mod.background)}
                    title={mod.name}
                    version={latestVersion?.friendly_version}
                    gameVersion={latestVersion?.game_version}
                    description={
                      mod.short_description || undefined
                    }
                  />
                );
              })}

            </div>
          )}

        </div>
      )}

      {/* Top Mods */}
      {(activeTab === 'all' || activeTab === 'mods') && (
        <div {...stylex.props(styles.section)}>

          <div {...stylex.props(styles.sectionHeader)}>

            <h2 {...stylex.props(styles.sectionTitle)}>
              {t('gameDetail.topMods')}
            </h2>

            <Link
              to={`/${game.short}/general/browse/top`}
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
          ) : topMods.length === 0 ? (
            <ContentState
              state="empty"
              contentName="top mods"
              emptyText={t('gameDetail.noTop')}
            />
          ) : (
            <div {...stylex.props(styles.modGrid)}>

              {topMods.map((mod) => {
                const latestVersion =
                  mod.versions?.[0] || null;

                return (
                  <ItemCard
                    key={mod.id}
                    to={mod.url}
                    image={getMediaUrl(mod.background)}
                    title={mod.name}
                    version={latestVersion?.friendly_version}
                    gameVersion={latestVersion?.game_version}
                    description={
                      mod.short_description || undefined
                    }
                  />
                );
              })}

            </div>
          )}

        </div>
      )}

    </div>
  );
}
