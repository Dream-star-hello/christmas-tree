import * as THREE from 'three';

export const TREE_COLORS = {
  LEAF_DARK: new THREE.Color('#0f5c2e'),
  LEAF_LIGHT: new THREE.Color('#2e8b57'),
  TRUNK: new THREE.Color('#4a3728'),
  ORNAMENT_RED: new THREE.Color('#ff3333'),
  ORNAMENT_GOLD: new THREE.Color('#ffd700'),
  STAR: new THREE.Color('#ffffcc'),
};

export const PARTICLE_COUNTS = {
  LEAVES: 5000,
  TRUNK: 600,
  ORNAMENTS: 200,
  SNOW: 1000,
};

export const GREETINGS = [
  "Merry Christmas!",
  "Happy Holidays!",
  "Peace & Joy",
  "Season's Greetings"
];

// Generate fake photo data with mixed aspect ratios
export const PHOTOS = Array.from({ length: 12 }).map((_, i) => {
  // Mix landscape (1.5) and portrait (0.66) and square (1.0)
  const types = [
    { ratio: 0.66, w: 400, h: 600 }, // Portrait
    { ratio: 1.5, w: 600, h: 400 },  // Landscape
    { ratio: 1.0, w: 500, h: 500 }   // Square
  ];
  const type = types[i % 3];
  
  return {
    id: `photo-${i}`,
    url: `https://picsum.photos/seed/${i + 200}/${type.w}/${type.h}`, 
    ratio: type.ratio
  };
});

export const MUSIC_URL = "https://cdn.pixabay.com/download/audio/2022/11/22/audio_febc508520.mp3";