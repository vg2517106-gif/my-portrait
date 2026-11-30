const PORTRAIT_DATA = {
  // Apni photo ko 'portrait.jpg' naam se isi folder mein rakhein
  // Ya agar Base64 string use karni ho toh yahan paste kar sakte hain
  imageSrc: "./portrait.jpg",

  // ASCII characters (dark se bright order mein)
  asciiChars: " .,:;+*?%S#@",

  // Grid density (chhota number = zyada detailed face)
  cellSize: 7,

  // Face aur shirt ki details sharp dikhane ke liye contrast & brightness
  contrast: 1.35,
  brightness: 10,

  // Reveal aur living wave animation ki speed
  revealSpeed: 0.018,
  shimmerIntensity: 0.22
};
