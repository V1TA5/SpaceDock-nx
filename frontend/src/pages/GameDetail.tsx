import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router';
import * as stylex from '@stylexjs/stylex';
import { colors, fonts, spacing, radii } from '../styles/tokens.stylex';
import { ItemCard } from '../components/ItemCard';
import { FeaturedSlideshow } from '../components/FeaturedSlideshow';
import { ContentState } from '../components/states/ContentState';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  container: { padding: 24 },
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
  gameInfo: { flex: 1 },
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
  section: { marginBottom: 48 },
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
  slideshowContainer: {
    display: 'flex',
    gap: 24,
    marginBottom: 48,
  },
  slideshowMain: {
    flex: 1,
    minHeight: 300,
    borderRadius: radii.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.bgAlt,
  },
  slideshowImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'opacity 0.3s ease',
  },
  slideshowInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
    color: '#fff',
  },
  slideshowTitle: {
    fontSize: 24,
    fontWeight: 700,
    marginBottom: 8,
  },
  slideshowDescription: {
    fontSize: 16,
    opacity: 0.9,
  },
  slideshowList: {
    width: 200,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    overflowY: 'auto',
    maxHeight: 350,
  },
  slideshowListItem: {
    padding: 12,
    borderRadius: radii.sm,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: colors.bgAlt,
    border: `1px solid ${colors.border}`,
  },
  slideshowListItemActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
    color: '#fff',
  },
  slideshowItemTitle: {
    fontSize: 14,
    fontWeight: 600,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  slideshowItemCategory: {
    fontSize: 12,
    opacity: 0.7,
  },
});

interface Game {
  id: number;
  name: string;
  short: string;
  logo?: string;
  description?: string;
}

interface FeaturedMod {
  id: number;
  name: string;
  url: string;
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
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [featuredMods, setFeaturedMods] = useState<FeaturedMod[]>([]);
  const [newMods, setNewMods] = useState<FeaturedMod[]>([]);
  const [topMods, setTopMods] = useState<FeaturedMod[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [newLoading, setNewLoading] = useState(true);
  const [topLoading, setTopLoading] = useState(true);
  const [slideshowIndex, setSlideshowIndex] = useState(0);

  useEffect(() => {
    fetch('/api/game/all')
      .then(res => res.json())
      .then(games => {
        const found = games.find((g: Game) => g.short === gameshort);
        setGame(found || games[0]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [gameshort]);

  const loadFeatured = async (gameId: number) => {
    setFeaturedLoading(true);
    try {
      const res = await fetch(`/api/game/${gameId}/general/browse/featured`);
      const data = await res.json();
      setFeaturedMods(data.result || []);
    } catch {
      setFeaturedMods([]);
    }
    setFeaturedLoading(false);
  };

  const loadNew = async (gameId: number) => {
    setNewLoading(true);
    try {
      const res = await fetch(`/api/game/${gameId}/general/browse/new`);
      const data = await res.json();
      setNewMods(data.result || []);
    } catch {
      setNewMods([]);
    }
    setNewLoading(false);
  };

  const loadTop = async (gameId: number) => {
    setTopLoading(true);
    try {
      const res = await fetch(`/api/game/${gameId}/general/browse/top`);
      const data = await res.json();
      setTopMods(data.result || []);
    } catch {
      setTopMods([]);
    }
    setTopLoading(false);
  };

  useEffect(() => {
    if (!game) return;
    loadFeatured(game.id);
    loadNew(game.id);
    loadTop(game.id);
  }, [game]);

  if (loading) {
    return (
      <ContentState
        state="loading"
        contentName="game"
        loadingText={t('gameDetail.loading')}
      />
    );
  }

  if (!game) {
    return (
      <ContentState
        state="error"
        contentName="game"
        errorText={t('gameDetail.notFound')}
      />
    );
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (game) {
      if (tab === 'all') {
        loadFeatured(game.id);
        loadNew(game.id);
        loadTop(game.id);
      } else if (tab === 'mods') {
        loadFeatured(game.id);
      }
    }
  };
  const featuredItems = [
    {
      id: '1',
      name: 'SpaceDock',
      modifier: 'Alex',
      description: 'Discover something extraordinary.',
      image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1600',
      href: '/spacedock',
    },
    {
      id: '2',
      name: 'Deep Universe',
      modifier: 'Sarah',
      description: 'Explore the unknown.',
      image: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1600',
      href: '/universe',
    },
    {
      id: '3',
      name: 'Beyond Earth',
      modifier: 'James',
      description: 'A new perspective on our world.',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600',
      href: '/earth',
    },
    {
      id: '4',
      name: 'Into The Future',
      modifier: 'Alex',
      description: 'Technology meets imagination.',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600',
      href: '/future',
    },
  ];

  const featuredItems2 = featuredMods.map(mod => ({
    id: String(mod.id),
    name: mod.name,
    modifier: mod.author,
    description: mod.short_description,
    image: mod.background || '/static/default_game.png',
    href: mod.url,
  }));


  return (
    <div {...stylex.props(styles.container)}>
      {/* Game Header */}
      <div {...stylex.props(styles.header)}>
        <img
          src={game.logo || '/static/default_game.png'}
          alt={game.name}
          {...stylex.props(styles.gameLogo)}
        />
        <div {...stylex.props(styles.gameInfo)}>
          <h1 {...stylex.props(styles.gameName)}>{game.name}</h1>
          {game.description && (
            <p {...stylex.props(styles.gameDescription)}>{game.description}</p>
          )}
          <div {...stylex.props(styles.stats)}>
            <div {...stylex.props(styles.statItem)}>
              <span {...stylex.props(styles.statValue)}>0</span>
              <span {...stylex.props(styles.statLabel)}>{t('gameDetail.mods')}</span>
            </div>
            <div {...stylex.props(styles.statItem)}>
              <span {...stylex.props(styles.statValue)}>0</span>
              <span {...stylex.props(styles.statLabel)}>{t('gameDetail.users')}</span>
            </div>
            <div {...stylex.props(styles.statItem)}>
              <span {...stylex.props(styles.statValue)}>0</span>
              <span {...stylex.props(styles.statLabel)}>{t('gameDetail.downloads')}</span>
            </div>
          </div>
        </div>
      </div>

      <div {...stylex.props(styles.container)}>
        <FeaturedSlideshow
          items={featuredItems}
          autoPlay
          interval={6000}
          showDots
          showArrows
        />
      </div>

      <div {...stylex.props(styles.container)}>
        {/* Tabs */}
        <div {...stylex.props(styles.tabs)}>
          {['all', 'mods'].map(tab => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              {...stylex.props(styles.tab, activeTab === tab && styles.tabActive)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* New Mods Row */}
      {(activeTab === 'all' || activeTab === 'mods') && (
        <div {...stylex.props(styles.section)}>
          <div {...stylex.props(styles.sectionHeader)}>
            <h2 {...stylex.props(styles.sectionTitle)}>{t('gameDetail.newMods')}</h2>
            <Link to={`/${game.short}/general/browse/new`} {...stylex.props(styles.sectionLink)}>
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
                const latestVersion = mod.versions && mod.versions.length > 0 ? mod.versions[0] : null;
                return (
                  <ItemCard
                    key={mod.id}
                    to={mod.url}
                    image={mod.background || undefined}
                    title={mod.name}
                    version={latestVersion?.friendly_version}
                    gameVersion={latestVersion?.game_version}
                    description={mod.short_description || undefined}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Top Mods Row */}
      {(activeTab === 'all' || activeTab === 'mods') && (
        <div {...stylex.props(styles.section)}>
          <div {...stylex.props(styles.sectionHeader)}>
            <h2 {...stylex.props(styles.sectionTitle)}>{t('gameDetail.topMods')}</h2>
            <Link to={`/${game.short}/general/browse/top`} {...stylex.props(styles.sectionLink)}>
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
                const latestVersion = mod.versions && mod.versions.length > 0 ? mod.versions[0] : null;
                return (
                  <ItemCard
                    key={mod.id}
                    to={mod.url}
                    image={mod.background || undefined}
                    title={mod.name}
                    version={latestVersion?.friendly_version}
                    gameVersion={latestVersion?.game_version}
                    description={mod.short_description || undefined}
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