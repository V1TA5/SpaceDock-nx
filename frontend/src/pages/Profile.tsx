import { useProfile } from '../features/users/api/users';
import { useParams, Link } from 'react-router';
import * as stylex from '@stylexjs/stylex';
import { colors, fonts } from '../styles/tokens.stylex';
import { ContentState } from '../components/states/ContentState';

const styles = stylex.create({
  container: { padding: 24 },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 24,
    marginBottom: 16,
    color: colors.text,
  },
  text: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 1.6,
  },
  card: {
    border: `1px solid ${colors.border}`,
    borderRadius: 0,
    padding: 16,
    marginBottom: 16,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 16,
  },
  modCard: {
    border: `1px solid ${colors.border}`,
    borderRadius: 0,
    padding: 12,
    textDecoration: 'none',
    color: 'inherit',
    display: 'block',
  },
  modName: {
    fontWeight: 'bold',
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  modGame: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  loading: {
    padding: 16,
    color: colors.textSecondary,
  },
  error: {
    padding: 16,
    color: colors.error,
  },
  link: {
    color: colors.primary,
    textDecoration: 'none',
  },
});

interface Mod {
  id: number;
  name: string;
  game: string;
  category: string;
}

export function Profile() {
  const { username } = useParams();
  const { data: profile, isLoading, error } = useProfile(username || '');


  if (isLoading) {
    return (
      <ContentState
        state="loading"
        contentName="profile"
        loadingText="Loading profile..."
      />
    );
  }

  if (error) {
    return (
      <ContentState
        state="error"
        contentName="profile"
        errorText={error}
      />
    );
  }

  if (!profile) {
    return (
      <ContentState
        state="empty"
        contentName="profile"
        emptyText="Profile not found"
      />
    );
  }

  return (
    <div {...stylex.props(styles.container)}>
      <h1 {...stylex.props(styles.heading)}>{profile.username}</h1>
      {profile.description && <p {...stylex.props(styles.text)}>{profile.description}</p>}
      <div {...stylex.props(styles.card)}>
        <h2 {...stylex.props(styles.heading)}>Mods</h2>
        {profile.mods && profile.mods.length > 0 ? (
          <div {...stylex.props(styles.grid)}>
            {profile.mods.map((mod: Mod) => (
              <Link key={mod.id} to={`/mods/${mod.id}`} {...stylex.props(styles.modCard)}>
                <div {...stylex.props(styles.modName)}>{mod.name}</div>
                <div {...stylex.props(styles.modGame)}>{mod.game}</div>
              </Link>
            ))}
          </div>
        ) : (
          <p {...stylex.props(styles.text)}>No mods yet.</p>
        )}
      </div>
    </div>
  );
}
