import * as stylex from '@stylexjs/stylex';

const styles = stylex.create({
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    gap: 16,
  },
  rocketContainer: {
    position: 'relative',
    width: 80,
    height: 80,
  },
  rocket: {
    width: 40,
    height: 40,
    backgroundColor: '#1A1A1A',
    borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    animation: 'rocketBounce 1.5s ease-in-out infinite',
  },
  flame: {
    position: 'absolute',
    left: '50%',
    top: '100%',
    transform: 'translateX(-50%)',
    width: 0,
    height: 0,
    borderLeft: '8px solid transparent',
    borderRight: '8px solid transparent',
    borderTop: '16px solid #FF6B35',
    animation: 'flameFlicker 0.3s ease-in-out infinite alternate',
  },
  star1: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    top: 10,
    left: 10,
    animation: 'starTwinkle 1s ease-in-out infinite',
  },
  star2: {
    position: 'absolute',
    width: 3,
    height: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    top: 20,
    right: 15,
    animation: 'starTwinkle 1.5s ease-in-out infinite 0.5s',
  },
  star3: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    bottom: 15,
    left: 20,
    animation: 'starTwinkle 1.2s ease-in-out infinite 0.3s',
  },
  text: {
    fontSize: 16,
    color: '#888888',
    textAlign: 'center',
    fontFamily: 'inherit',
  },
  '@keyframes rocketBounce': {
    '0%, 100%': { transform: 'translate(-50%, -50%)' },
    '50%': { transform: 'translate(-50%, -60%)' },
  },
  '@keyframes flameFlicker': {
    '0%': { borderTopWidth: '12px', opacity: 0.8 },
    '100%': { borderTopWidth: '20px', opacity: 1 },
  },
  '@keyframes starTwinkle': {
    '0%, 100%': { opacity: 1 },
    '50%': { opacity: 0.3 },
  },
});

interface LoadingProps {
  text?: string;
}

export function Loading({ text = 'Launching into space...' }: LoadingProps) {
  return (
    <div {...stylex.props(styles.container)}>
      <div {...stylex.props(styles.rocketContainer)}>
        <div {...stylex.props(styles.star1)} />
        <div {...stylex.props(styles.star2)} />
        <div {...stylex.props(styles.star3)} />
        <div {...stylex.props(styles.rocket)}>
          <div {...stylex.props(styles.flame)} />
        </div>
      </div>
      <span {...stylex.props(styles.text)}>{text}</span>
    </div>
  );
}