import { API_BASE } from '../utils/api';
import { useParams, Link } from 'react-router';
import { useState, useEffect } from 'react';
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
  meta: {
    display: 'flex',
    gap: 16,
    marginBottom: 24,
    fontSize: 14,
    color: colors.textSecondary,
  },
  buttons: {
    display: 'flex',
    gap: 8,
    marginBottom: 24,
  },
  button: {
    padding: '10px 20px',
    backgroundColor: colors.primary,
    color: 'rgba(255, 255, 255, 1)',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 16,
  },
  buttonOutline: {
    padding: '10px 20px',
    backgroundColor: 'transparent',
    color: colors.primary,
    border: `1px solid ${colors.primary}`,
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 16,
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
    marginBottom: 8,
    color: colors.text,
  },
  text: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 1.6,
  },
  link: {
    color: colors.primary,
    textDecoration: 'none',
  },
});

interface ModData {
  name: string;
  author: string;
  game: string;
  description: string;
  changelog: string;
}

export function ModDetail() {
  const { gameshort, mod_id } = useParams();
  const [mod, setMod] = useState<ModData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMod = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE}/mod/${mod_id}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch mod: ${response.status}`);
        }
        const data = await response.json();
        setMod({
          name: data.name,
          author: data.author,
          game: data.game,
          description: data.description || 'No description available.',
          changelog: data.changelog || 'No changelog available.',
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load mod');
      } finally {
        setLoading(false);
      }
    };

    if (mod_id) {
      fetchMod();
    }
  }, [mod_id]);

  if (loading) {
    return (
      <ContentState
        state="loading"
        contentName="mod"
        loadingText="Loading mod details..."
      />
    );
  }

  if (error || !mod) {
    return (
      <ContentState
        state="error"
        contentName="mod"
        errorText={error || 'Mod not found'}
      />
    );
  }

  return (
    <div {...stylex.props(styles.container)}>
      <h1 {...stylex.props(styles.heading)}>{mod.name}</h1>
      <div {...stylex.props(styles.meta)}>
        <span>by {mod.author}</span>
        <span>{mod.game}</span>
      </div>
      <div {...stylex.props(styles.buttons)}>
        <button {...stylex.props(styles.button)}>Download</button>
        <button {...stylex.props(styles.buttonOutline)}>Like</button>
        <button {...stylex.props(styles.buttonOutline)}>Bookmark</button>
      </div>
      <div {...stylex.props(styles.section)}>
        <h2 {...stylex.props(styles.sectionTitle)}>Description</h2>
        <p {...stylex.props(styles.text)}>{mod.description}</p>
      </div>
      <div {...stylex.props(styles.section)}>
        <h2 {...stylex.props(styles.sectionTitle)}>Changelog</h2>
        <p {...stylex.props(styles.text)}>{mod.changelog}</p>
      </div>
      <div {...stylex.props(styles.section)}>
        <h2 {...stylex.props(styles.sectionTitle)}>Links</h2>
        <Link to={`/${gameshort}`} {...stylex.props(styles.link)}>
          Back to {mod.game}
        </Link>
      </div>
    </div>
  );
}