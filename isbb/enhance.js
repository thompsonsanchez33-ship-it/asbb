// 3D Enhancement for Banking Scene
import * as THREE from 'three';

let cardParticles = null;
let cardGlow = null;

try {
  const { scene, renderer, camera } = await window.craft3d.ready();
  
  // Add subtle particle atmosphere to card section
  function addCardAtmosphere() {
    const geo = new THREE.BufferGeometry();
    const count = 500;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const radius = 2 + Math.random() * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) - 1;
      positions[i * 3 + 2] = radius * Math.cos(phi) - 5;
      
      sizes[i] = Math.random() * 0.5 + 0.1;
      
      // Gold/orange particles
      const hue = 0.08 + Math.random() * 0.05;
      const sat = 0.8 + Math.random() * 0.2;
      const light = 0.5 + Math.random() * 0.3;
      const color = new THREE.Color().setHSL(hue, sat, light);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const mat = new THREE.PointsMaterial({
      size: 0.02,
      vertexColors: true,
      transparent: true,
      opacity: 0.4,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    
    cardParticles = new THREE.Points(geo, mat);
    cardParticles.position.set(0, 0, 0);
    scene.add(cardParticles);
    
    // Add glow ring for card section
    const ringGeo = new THREE.RingGeometry(1.8, 2.2, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff7a45,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    cardGlow = new THREE.Mesh(ringGeo, ringMat);
    cardGlow.rotation.x = -Math.PI / 2;
    cardGlow.position.set(0, -1, -5);
    scene.add(cardGlow);
  }
  
  addCardAtmosphere();
  
  // Animate particles
  window.craft3d.onFrame((dt) => {
    if (cardParticles) {
      cardParticles.rotation.y += dt * 0.02;
      const positions = cardParticles.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * dt * 0.01;
      }
      cardParticles.geometry.attributes.position.needsUpdate = true;
    }
    
    if (cardGlow) {
      cardGlow.material.opacity = 0.05 + Math.sin(Date.now() * 0.002) * 0.03;
      cardGlow.rotation.z += dt * 0.1;
    }
  });
  
} catch (e) {
  console.warn('Enhance.js 3D init failed:', e);
}
