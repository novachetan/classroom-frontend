import { forwardRef } from 'react';
import { Player } from '@lottiefiles/react-lottie-player';

/**
 * ClassroomLottie
 * A clean, reusable Lottie vector animation component.
 *
 * Supports both imported local JSON animation objects and remote URLs.
 * Automatically centers vectors and scales crisply across all screen densities.
 *
 * @param {Object|string} animationData - Imported local JSON animation object or URL string
 * @param {string|Object} src - Remote URL string or imported local JSON object (alternative to animationData)
 * @param {string|number} width - Player width (default: "200px")
 * @param {string|number} height - Player height (default: "200px")
 * @param {boolean} loop - Whether the animation should loop continuously (default: true)
 * @param {boolean} autoplay - Whether the animation starts playing on load (default: true)
 * @param {number} speed - Playback speed multiplier (default: 1)
 * @param {string} className - Additional CSS classes for the outer container
 * @param {Object} style - Additional inline styles for the outer container
 * @param {Object} playerStyle - Additional inline styles for the Lottie Player itself
 */
const ClassroomLottie = forwardRef(function ClassroomLottie(
  {
    animationData,
    src,
    width = '200px',
    height = '200px',
    loop = true,
    autoplay = true,
    speed = 1,
    className = '',
    style = {},
    playerStyle = {},
    ...playerProps
  },
  ref
) {
  const resolvedSource = animationData || src;

  if (!resolvedSource) {
    return null;
  }

  const formattedWidth = typeof width === 'number' ? `${width}px` : width;
  const formattedHeight = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden ${className}`.trim()}
      style={{ width: formattedWidth, height: formattedHeight, ...style }}
    >
      <Player
        ref={ref}
        src={resolvedSource}
        autoplay={autoplay}
        loop={loop}
        speed={speed}
        style={{
          width: '100%',
          height: '100%',
          ...playerStyle,
        }}
        rendererSettings={{
          preserveAspectRatio: 'xMidYMid meet',
          clearCanvas: false,
        }}
        {...playerProps}
      />
    </div>
  );
});

export default ClassroomLottie;

