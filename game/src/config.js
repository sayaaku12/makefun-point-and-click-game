// Shared constants for The Clockmaker's Last Key: canvas size, the midnight
// deadline, and the palette the painted workshop is drawn from.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// The player has five in-game minutes of real time before midnight slips away.
export const TIME_LIMIT_SECONDS = 300;
export const MAX_WRONG_USES = 3;

// Maren walks at this speed in canvas pixels per second.
export const WALK_SPEED = 150;

// Layout bands: the painted scene, the dialogue box, and the inventory strip.
export const SCENE_H = 556;
export const DIALOGUE_Y = 556;
export const DIALOGUE_H = 84;
export const INVENTORY_Y = 640;
export const INVENTORY_H = 80;

export const PALETTE = {
  wall: '#4b3226',
  wallDark: '#3a251b',
  floor: '#6d4a2c',
  floorDark: '#5a3b21',
  wood: '#5a3a20',
  woodDark: '#452a15',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  cream: '#f7ead0',
  duskTop: '#2e1f4d',
  duskMid: '#7a3b5e',
  duskLow: '#e07a4a',
  lampGlow: '#ffb347',
  marenDress: '#2e6f6a',
  marenShawl: '#8a4b3a',
  marenSkin: '#e8b98d',
  marenHair: '#c9c2b8',
  ink: '#1c1210',
};
