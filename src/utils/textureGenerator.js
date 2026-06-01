// Programmatic high-fidelity texture generator for 3D Solar System planets
// Generates HTML5 Canvas elements to be used directly as Three.js textures

// Helper to generate 2D value noise for procedural textures
function noise2D(x, y) {
  let X = Math.floor(x) & 255;
  let Y = Math.floor(y) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  let u = x * x * (3 - 2 * x);
  let v = y * y * (3 - 2 * y);
  
  // Simple hash function
  const hash = (i, j) => {
    const h = (i * 127 + j * 311) & 255;
    return (Math.sin(h) * 43758.5453) % 1;
  };

  let a = hash(X, Y);
  let b = hash(X + 1, Y);
  let c = hash(X, Y + 1);
  let d = hash(X + 1, Y + 1);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Generate turbulence (FBM - Fractional Brownian Motion)
function fbm(x, y, octaves = 4) {
  let value = 0;
  let amplitude = 1.0;
  let frequency = 1.0;
  let maxValue = 0;
  for (let i = 0; i < octaves; i++) {
    value += noise2D(x * frequency, y * frequency) * amplitude;
    maxValue += amplitude;
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  return value / maxValue;
}

export function generateSunTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#ff4500');
  grad.addColorStop(0.3, '#ff8c00');
  grad.addColorStop(0.5, '#ffa500');
  grad.addColorStop(0.7, '#ffcc00');
  grad.addColorStop(1, '#ff4500');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Add corona noise texture
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      const n = fbm(x * 0.05, y * 0.05, 3) * 0.25;
      data[idx] = Math.min(255, data[idx] * (1 + n));     // R
      data[idx+1] = Math.min(255, data[idx+1] * (1 + n)); // G
      data[idx+2] = Math.min(255, data[idx+2] * (1 + n)); // B
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function generateMercuryTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Base grey
  ctx.fillStyle = '#6e7075';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Add rock noise
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      const val = fbm(x * 0.08, y * 0.08, 4) * 0.35 - 0.15;
      data[idx] = Math.max(0, Math.min(255, data[idx] + val * 255));
      data[idx+1] = Math.max(0, Math.min(255, data[idx+1] + val * 255));
      data[idx+2] = Math.max(0, Math.min(255, data[idx+2] + val * 255));
    }
  }
  ctx.putImageData(imgData, 0, 0);
  
  // Draw craters
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 150; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const r = Math.random() * 8 + 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Add central peak
    if (r > 4) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.arc(x, y, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    }
  }
  
  return canvas;
}

export function generateVenusTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Base sulfuric orange/yellow bands
  ctx.fillStyle = '#bfa57a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let y = 0; y < canvas.height; y++) {
    const band = Math.sin(y * 0.1) * 0.15 + Math.cos(y * 0.03) * 0.1;
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      const swirl = fbm(x * 0.03 + y * 0.02, y * 0.05, 3) * 0.25;
      const factor = band + swirl;
      data[idx] = Math.max(0, Math.min(255, data[idx] * (1 + factor)));     // R
      data[idx+1] = Math.max(0, Math.min(255, data[idx+1] * (1 + factor * 0.8))); // G
      data[idx+2] = Math.max(0, Math.min(255, data[idx+2] * (1 + factor * 0.5))); // B (Venus is yellow/reddish)
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function generateEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Deep ocean blue
  ctx.fillStyle = '#0f2b5c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Draw continents procedurally using FBM noise
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let y = 0; y < canvas.height; y++) {
    // Map y to latitude (-90 to 90 degrees) to create poles
    const lat = (1 - (y / canvas.height) * 2) * Math.PI / 2;
    const cosLat = Math.cos(lat);
    
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      
      // Calculate noise on a sphere
      const rad = (x / canvas.width) * Math.PI * 2;
      const nx = Math.cos(rad) * cosLat;
      const ny = Math.sin(rad) * cosLat;
      const nz = Math.sin(lat);
      
      const val = fbm(nx * 2.5 + 5, ny * 2.5 + 5, 5); // continents noise threshold
      
      if (val > 0.44) {
        // Land
        const isDesert = fbm(nx * 1.5, ny * 1.5, 3) > 0.5 && Math.abs(lat) < 0.4;
        const isPole = Math.abs(lat) > 1.2; // Polar caps
        
        if (isPole) {
          data[idx] = 245;   // R
          data[idx+1] = 248; // G
          data[idx+2] = 250; // B
        } else if (isDesert) {
          // Sandy/Brown
          data[idx] = 160 + val * 40;  // R
          data[idx+1] = 135 + val * 20; // G
          data[idx+2] = 95;            // B
        } else {
          // Green vegetation
          data[idx] = 34 + val * 20;   // R
          data[idx+1] = 110 + val * 40; // G
          data[idx+2] = 48 + val * 15;  // B
        }
      } else if (val > 0.42) {
        // Shallow water/Beaches
        data[idx] = 28;   // R
        data[idx+1] = 85;  // G
        data[idx+2] = 120; // B
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function generateEarthSpecular() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Ocean reflects light highly (white), Land does not (black)
  ctx.fillStyle = '#ffffff'; // Ocean default
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let y = 0; y < canvas.height; y++) {
    const lat = (1 - (y / canvas.height) * 2) * Math.PI / 2;
    const cosLat = Math.cos(lat);
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      const rad = (x / canvas.width) * Math.PI * 2;
      const nx = Math.cos(rad) * cosLat;
      const ny = Math.sin(rad) * cosLat;
      const val = fbm(nx * 2.5 + 5, ny * 2.5 + 5, 5);
      
      if (val > 0.44) {
        // Land
        const isPole = Math.abs(lat) > 1.2;
        const reflectivity = isPole ? 180 : 15; // Ice is slightly reflective
        data[idx] = reflectivity;
        data[idx+1] = reflectivity;
        data[idx+2] = reflectivity;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function generateEarthCloudsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Clear transparent
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let y = 0; y < canvas.height; y++) {
    const lat = (1 - (y / canvas.height) * 2) * Math.PI / 2;
    const cosLat = Math.cos(lat);
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      const rad = (x / canvas.width) * Math.PI * 2;
      const nx = Math.cos(rad) * cosLat;
      const ny = Math.sin(rad) * cosLat;
      
      // Cloudy swirling noise patterns
      const val = fbm(nx * 4.0 + y * 0.005, ny * 4.0 - x * 0.002, 4);
      
      if (val > 0.48) {
        const opacity = Math.min(255, (val - 0.48) * 4.5 * 255);
        data[idx] = 255;       // R
        data[idx+1] = 255;     // G
        data[idx+2] = 255;     // B
        data[idx+3] = opacity; // A
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function generateMarsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Base rusty red
  ctx.fillStyle = '#b24a2d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let y = 0; y < canvas.height; y++) {
    const lat = (1 - (y / canvas.height) * 2) * Math.PI / 2;
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      
      // Darker desert basins, lighter iron sand
      const val = fbm(x * 0.08, y * 0.08, 4) * 0.4 - 0.2;
      
      // Apply noise
      data[idx] = Math.max(0, Math.min(255, data[idx] + val * 60));       // R
      data[idx+1] = Math.max(0, Math.min(255, data[idx+1] + val * 35));   // G
      data[idx+2] = Math.max(0, Math.min(255, data[idx+2] + val * 20));   // B
      
      // Polar Ice Caps (North and South)
      if (Math.abs(lat) > 1.35) {
        const cap = fbm(x * 0.1, y * 0.1, 2) * 0.15;
        if (Math.abs(lat) > 1.4 + cap) {
          data[idx] = 250;
          data[idx+1] = 250;
          data[idx+2] = 255;
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  
  // Large crater outlines
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const r = Math.random() * 12 + 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  
  return canvas;
}

export function generateJupiterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Jupiter base orange
  ctx.fillStyle = '#b07f35';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  
  // Base bands definition
  const bands = [];
  for (let y = 0; y < canvas.height; y++) {
    bands[y] = Math.sin(y * 0.12) * 0.2 + Math.cos(y * 0.04) * 0.12 + Math.sin(y * 0.015) * 0.08;
  }

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      
      // Swirl turbulence to make gas giant bands organic
      const swirlX = Math.sin(x * 0.005) * 8.0;
      const val = fbm(x * 0.02 + swirlX, y * 0.08, 4) * 0.3;
      const factor = bands[y] + val;
      
      // Calculate color mix
      if (factor > 0.08) {
        // Light cream bands
        data[idx] = Math.min(255, 235 + val * 40);      // R
        data[idx+1] = Math.min(255, 205 + val * 30);    // G
        data[idx+2] = Math.min(255, 175 + val * 20);    // B
      } else if (factor < -0.05) {
        // Dark brown belts
        data[idx] = Math.max(0, 140 + val * 50);        // R
        data[idx+1] = Math.max(0, 85 + val * 30);       // G
        data[idx+2] = Math.max(0, 50 + val * 20);       // B
      } else {
        // Base red-orange
        data[idx] = Math.max(0, Math.min(255, data[idx] * (1 + factor)));
        data[idx+1] = Math.max(0, Math.min(255, data[idx+1] * (1 + factor * 0.8)));
        data[idx+2] = Math.max(0, Math.min(255, data[idx+2] * (1 + factor * 0.6)));
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  
  // Paint the Great Red Spot on Jupiter! (Latitude around 22 degrees South = bottom-middle)
  // Let's place it at roughly y = 350, x = 600
  const spotX = 620;
  const spotY = 360;
  const rx = 42;
  const ry = 24;
  
  // Radial gradient for Great Red Spot
  const spotGrad = ctx.createRadialGradient(spotX, spotY, 2, spotX, spotY, rx);
  spotGrad.addColorStop(0, '#ab2b16');
  spotGrad.addColorStop(0.5, '#c23e27');
  spotGrad.addColorStop(0.8, '#d47348');
  spotGrad.addColorStop(1, 'transparent');
  
  ctx.save();
  ctx.beginPath();
  ctx.translate(spotX, spotY);
  ctx.scale(rx / ry, 1);
  ctx.arc(0, 0, ry, 0, Math.PI * 2);
  ctx.restore();
  ctx.fillStyle = spotGrad;
  ctx.fill();
  
  return canvas;
}

export function generateSaturnTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Saturn light golden beige bands
  ctx.fillStyle = '#e2cfa7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  
  for (let y = 0; y < canvas.height; y++) {
    const band = Math.sin(y * 0.08) * 0.08 + Math.cos(y * 0.02) * 0.06;
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      const noise = fbm(x * 0.04, y * 0.1, 2) * 0.05;
      const factor = band + noise;
      
      data[idx] = Math.min(255, data[idx] * (1 + factor));       // R
      data[idx+1] = Math.min(255, data[idx+1] * (1 + factor * 0.95)); // G
      data[idx+2] = Math.min(255, data[idx+2] * (1 + factor * 0.7));  // B
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function generateSaturnRingsTexture() {
  const canvas = document.createElement('canvas');
  // Rings are flat concentric bands mapping radius to transparency
  canvas.width = 1024;
  canvas.height = 4;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Radial ring bands: draw vertical lines of different colors/opacities
  // X represents distance from inner edge (0) to outer edge (1024)
  for (let x = 0; x < canvas.width; x++) {
    let opacity = 0;
    let r = 225, g = 205, b = 180;
    
    // Cassini division (gap in the ring)
    const normalizedX = x / canvas.width;
    if (normalizedX > 0.65 && normalizedX < 0.69) {
      opacity = 0.02; // Very empty
    } else if (normalizedX > 0.88) {
      // Outer dim ring (A ring edges)
      opacity = 0.2 - (normalizedX - 0.88) * 1.5;
      r = 195; g = 180; b = 160;
    } else if (normalizedX < 0.15) {
      // Inner C ring (semi-transparent)
      opacity = 0.1 + (normalizedX * 1.8);
      r = 180; g = 175; b = 165;
    } else {
      // Main B ring
      // Add fine sub-ring variations using high frequency sine waves
      const ringNoise = Math.sin(x * 0.3) * 0.15 + Math.cos(x * 0.08) * 0.1 + Math.sin(x * 1.2) * 0.05;
      opacity = 0.65 + ringNoise;
      
      // Slightly yellowish-grey particles
      r = 230 + ringNoise * 20;
      g = 210 + ringNoise * 15;
      b = 185;
    }
    
    opacity = Math.max(0, Math.min(1, opacity));
    
    ctx.fillStyle = `rgba(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)}, ${opacity})`;
    ctx.fillRect(x, 0, 1, canvas.height);
  }
  
  return canvas;
}

export function generateUranusTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Smooth ice cyan gradient
  ctx.fillStyle = '#b7e1e4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  
  for (let y = 0; y < canvas.height; y++) {
    const factor = Math.sin(y * 0.02) * 0.03;
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, data[idx] * (1 - factor)));
      data[idx+1] = Math.max(0, Math.min(255, data[idx+1] * (1 + factor * 0.5)));
      data[idx+2] = Math.max(0, Math.min(255, data[idx+2] * (1 + factor)));
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function generateNeptuneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Deep royal blue
  ctx.fillStyle = '#274687';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  
  for (let y = 0; y < canvas.height; y++) {
    // Rich blue bands
    const band = Math.sin(y * 0.06) * 0.08 + Math.cos(y * 0.015) * 0.05;
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;
      const val = fbm(x * 0.05, y * 0.1, 3) * 0.08;
      const factor = band + val;
      
      data[idx] = Math.max(0, Math.min(255, data[idx] * (1 + factor * 0.4)));     // R
      data[idx+1] = Math.max(0, Math.min(255, data[idx+1] * (1 + factor * 0.7))); // G
      data[idx+2] = Math.max(0, Math.min(255, data[idx+2] * (1 + factor * 1.3))); // B
    }
  }
  ctx.putImageData(imgData, 0, 0);
  
  // Draw Neptune's "Great Dark Spot" (similar to Jupiter's Spot but deep blue)
  // Let's place it at roughly y = 140, x = 320
  const spotX = 300;
  const spotY = 150;
  const rx = 30;
  const ry = 18;
  
  const spotGrad = ctx.createRadialGradient(spotX, spotY, 2, spotX, spotY, rx);
  spotGrad.addColorStop(0, '#10224d');
  spotGrad.addColorStop(0.6, '#182b5c');
  spotGrad.addColorStop(1, 'transparent');
  
  ctx.save();
  ctx.beginPath();
  ctx.translate(spotX, spotY);
  ctx.scale(rx / ry, 1);
  ctx.arc(0, 0, ry, 0, Math.PI * 2);
  ctx.restore();
  ctx.fillStyle = spotGrad;
  ctx.fill();
  
  return canvas;
}
