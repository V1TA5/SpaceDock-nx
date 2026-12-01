import { ReactNode, useState } from 'react';
import { Link } from 'react-router';
import * as stylex from '@stylexjs/stylex';
import { colors, fonts, spacing, radii } from '../styles/tokens.stylex';
import fallbackThumbnail from '../assets/images/background-s.png';

const styles = stylex.create({
  card: {
    flex: '1 1 9cm',
    maxWidth: '9cm',
    borderRadius: radii.none,
    overflow: 'hidden',
    borderWidth: 1,
    border: `1px solid ${colors.cardBorder}`,
    backgroundColor: colors.bgAlt,
    textDecoration: 'none',
    color: 'inherit',
    display: 'block',
    boxShadow: colors.shadow,
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    paddingBottom: '56.25%',
    backgroundColor: colors.bgAlt,
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  version: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    color: '#fff',
    padding: `${spacing.xs} ${spacing.sm}`,
    fontSize: 12,
    borderRadius: radii.none,
    fontFamily: fonts.body,
  },
  info: {
    padding: `${spacing.xs} ${spacing.sm}`,
    backgroundColor: colors.cardInfo,
  },
  name: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: 600,
    color: colors.text,
    marginBottom: 0,
    marginTop: 0,
  },
  cardHovered: {
    borderColor: colors.primary,
  },
  hoverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  hoverDescription: {
    color: '#fff',
    fontSize: 13,
    textAlign: 'center',
    fontFamily: fonts.body,
  },
});

export interface ItemCardProps {
  to: string;
  image?: string;
  title: string;
  version?: string;
  gameVersion?: string;
  description?: string;
  downloads?: number;
  children?: ReactNode;
}

export function ItemCard({ to, image, title, version, gameVersion, description, downloads, children }: ItemCardProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link to={to} {...stylex.props(styles.card, hovered && styles.cardHovered)} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div {...stylex.props(styles.imageWrapper)}>
        <img
          src={image || fallbackThumbnail}
          alt={title}
          loading="lazy"
          {...stylex.props(styles.image)}
        />
        {version && (
          <span {...stylex.props(styles.version)}>{version}{gameVersion ? ` for ${gameVersion}` : ''}</span>
        )}
        {hovered && description && (
          <div {...stylex.props(styles.hoverOverlay)}>
            <span {...stylex.props(styles.hoverDescription)}>{description}</span>
          </div>
        )}
      </div>
      <div {...stylex.props(styles.info)}>
        <h3 {...stylex.props(styles.name)}>{title}</h3>
        {children}
      </div>
    </Link>
  );
}