/** Whether the page is used by touch, where there is no hover to play a motion. */
export const isTouch = () => matchMedia("(hover: none), (pointer: coarse)").matches;
/** How long the icon details wait before they play a motion by themselves, in milliseconds: the panel has appeared by then. */
export const AUTOPLAY_DELAY = 320;
