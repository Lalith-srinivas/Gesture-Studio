import React from 'react';
import InGameGestureGuide from './InGameGestureGuide';

/**
 * TutorialGate
 * Wraps a game component.
 * Renders the game canvas and non-blocking InGameGestureGuide directly
 * without any full-screen overlay pop-ups on page load.
 */
export default function TutorialGate({ gameName, children }) {
  return (
    <>
      {children}
      <InGameGestureGuide gameName={gameName} />
    </>
  );
}
