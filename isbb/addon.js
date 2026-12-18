// Enhanced Banking Functionality
(function() {
  'use strict';

  // Toast notification system
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    const root = document.body || document.documentElement;
    root.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // Crypto Swap Functionality
  const swapFrom = document.getElementById('swapFrom');
  const swapTo = document.getElementById('swapTo');
  const swapAmount = document.getElementById('swapAmount');
  const swapRate = document.getElementById('swapRate');
  const swapBtn = document.getElementById('swapBtn');
  const swapArrow = document.getElementById('swapArrow');

  const cryptoRates = {
    BTC: { USDT: 43250, ETH: 15.8, USDC: 43240, BNB: 68.5, SOL: 312 },
    ETH: { USDT: 2735, BTC: 0.063, USDC: 2734, BNB: 4.34, SOL: 19.8 },
    USDT: { BTC: 0.000023, ETH: 0.000366, USDC: 1.0, BNB: 0.00158, SOL: 0.0072 },
    USDC: { BTC: 0.000023, ETH: 0.000366, USDT: 1.0, BNB: 0.00158, SOL: 0.0072 },
    BNB: { BTC: 0.0146, ETH: 0.23, USDT: 632, USDC: 632, SOL: 4.56 },
    SOL: { BTC: 0.0032, ETH: 0.0505, USDT: 139, USDC: 139, BNB: 0.219 }
  };

  function updateSwapRate() {
    const from = swapFrom?.value;
    const to = swapTo?.value;
    const amount = parseFloat(swapAmount?.value) || 0;
    
    if (swapRate) {
      if (from && to && from !== to && cryptoRates[from] && cryptoRates[from][to]) {
        const rate = cryptoRates[from][to];
        const result = amount * rate;
        swapRate.textContent = `1 ${from} = ${rate.toLocaleString()} ${to}  →  You receive: ${result.toFixed(4)} ${to}`;
        swapRate.style.color = 'var(--success)';
      } else if (from === to) {
        swapRate.textContent = 'Select different currencies';
        swapRate.style.color = 'var(--warning)';
      } else {
        swapRate.textContent = 'Rate unavailable for this pair';
        swapRate.style.color = 'var(--mute)';
      }
    }
  }

  if (swapFrom) swapFrom.addEventListener('change', updateSwapRate);
  if (swapTo) swapTo.addEventListener('change', updateSwapRate);
  if (swapAmount) swapAmount.addEventListener('input', updateSwapRate);

  if (swapArrow) {
    swapArrow.addEventListener('click', () => {
      const temp = swapFrom.value;
      swapFrom.value = swapTo.value;
      swapTo.value = temp;
      updateSwapRate();
    });
  }

  if (swapBtn) {
    swapBtn.addEventListener('click', async () => {
      const from = swapFrom.value;
      const to = swapTo.value;
      const amount = parseFloat(swapAmount.value);
      
      if (!from || !to || from === to) {
        showToast('Please select different currencies', 'error');
        return;
      }
      if (!amount || amount <= 0) {
        showToast('Enter a valid amount', 'error');
        return;
      }
      
      swapBtn.disabled = true;
      swapBtn.textContent = 'Processing...';
      
      // Simulate API call
      await new Promise(r => setTimeout(r, 1500));
      
      swapBtn.disabled = false;
      swapBtn.textContent = 'Swap Now';
      showToast(`Successfully swapped ${amount} ${from} → ${(amount * (cryptoRates[from]?.[to] || 0)).toFixed(4)} ${to}`, 'success');
      swapAmount.value = '';
      updateSwapRate();
    });
  }

  // 3D Card Preview Enhancement
  const cardTier = document.getElementById('cardTier');
  const cardCurrency = document.getElementById('cardCurrency');
  const previewCardBtn = document.getElementById('previewCardBtn');
  const orderCardBtn = document.getElementById('orderCardBtn');
  const cardCanvas = document.getElementById('cardCanvas');

  let cardRenderer, cardScene, cardCamera, cardMesh;
  let animationId = null;

  const cardDesigns = {
    standard: { 
      color: 0x64748b, 
      metalness: 0.3, 
      roughness: 0.4,
      name: 'STANDARD',
      features: ['Virtual only', 'Crypto wallet', 'Basic limits']
    },
    gold: { 
      color: 0xffc107, 
      metalness: 0.8, 
      roughness: 0.2,
      name: 'GOLD',
      features: ['Metal card', '2% crypto back', 'Priority support']
    },
    platinum: { 
      color: 0xe2e2e2, 
      metalness: 0.9, 
      roughness: 0.1,
      name: 'PLATINUM',
      features: ['Titanium metal', '3% crypto back', 'Lounge access', 'Futures trading']
    },
    black: { 
      color: 0x1a1a1a, 
      metalness: 1.0, 
      roughness: 0.05,
      name: 'BLACK',
      features: ['Carbon fiber', '5% crypto back', 'Concierge', 'Futures & Options', 'Unlimited limits']
    }
  };

  async function initCard3D() {
    if (cardRenderer) return;
    
    try {
      const { THREE } = await import('three');
      
      cardRenderer = new THREE.WebGLRenderer({ 
        canvas: cardCanvas, 
        antialias: true, 
        alpha: true 
      });
      cardRenderer.setSize(cardCanvas.clientWidth, cardCanvas.clientHeight);
      cardRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      cardRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      cardRenderer.toneMappingExposure = 1.2;
      cardRenderer.outputColorSpace = THREE.SRGBColorSpace;

      cardScene = new THREE.Scene();
      cardCamera = new THREE.PerspectiveCamera(45, cardCanvas.clientWidth / cardCanvas.clientHeight, 0.1, 100);
      cardCamera.position.set(0, 0, 3);

      // Lights
      const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5);
      cardScene.add(hemi);
      
      const keyLight = new THREE.DirectionalLight(0xffffff, 2);
      keyLight.position.set(2, 3, 4);
      cardScene.add(keyLight);
      
      const rimLight = new THREE.DirectionalLight(0xff7a45, 1.5);
      rimLight.position.set(-3, 1, -2);
      cardScene.add(rimLight);

      // Card geometry
      const cardGeo = new THREE.RoundedBoxGeometry(1.586, 1, 0.08, 4, 0.04);
      const cardMat = new THREE.MeshPhysicalMaterial({
        color: cardDesigns.gold.color,
        metalness: cardDesigns.gold.metalness,
        roughness: cardDesigns.gold.roughness,
        clearcoat: 1,
        clearcoatRoughness: 0.1
      });
      
      cardMesh = new THREE.Mesh(cardGeo, cardMat);
      cardScene.add(cardMesh);

      // Chip
      const chipGeo = new THREE.RoundedBoxGeometry(0.25, 0.18, 0.02, 2, 0.005);
      const chipMat = new THREE.MeshPhysicalMaterial({
        color: 0xffd700,
        metalness: 1,
        roughness: 0.1
      });
      const chip = new THREE.Mesh(chipGeo, chipMat);
      chip.position.set(-0.6, 0.3, 0.055);
      cardMesh.add(chip);

      // Contact pads on chip
      const padGeo = new THREE.BoxGeometry(0.03, 0.015, 0.005);
      const padMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          const pad = new THREE.Mesh(padGeo, padMat);
          pad.position.set(
            -0.6 + (i - 1.5) * 0.045,
            0.3 + (j - 0.5) * 0.03,
            0.06
          );
          cardMesh.add(pad);
        }
      }

      // Card text (using sprite)
      const createTextSprite = (text, size, color, pos) => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.font = `bold ${size}px Orbitron, sans-serif`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.fillText(text, 256, 80);
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(1.2, 0.3, 1);
        sprite.position.copy(pos);
        sprite.position.z = 0.06;
        return sprite;
      };

      const nameSprite = createTextSprite('ISBANK GLOBAL', 48, '#ffffff', new THREE.Vector3(0, 0.25, 0));
      cardMesh.add(nameSprite);

      const tierSprite = createTextSprite('GOLD', 36, '#ffd700', new THREE.Vector3(0, 0.05, 0));
      cardMesh.add(tierSprite);

      const numberSprite = createTextSprite('•••• •••• •••• 4242', 32, '#e0e0e0', new THREE.Vector3(0, -0.2, 0));
      cardMesh.add(numberSprite);

      // Animation loop
      let currentRotationY = 0;
      let targetRotationY = 0;
      
      function animateCard() {
        animationId = requestAnimationFrame(animateCard);
        
        // Smooth rotation toward target
        currentRotationY += (targetRotationY - currentRotationY) * 0.05;
        cardMesh.rotation.y = currentRotationY;
        cardMesh.rotation.x = Math.sin(Date.now() * 0.0005) * 0.05;
        
        cardRenderer.render(cardScene, cardCamera);
      }
      
      animateCard();
      
      // Handle resize
      window.addEventListener('resize', onCardResize);
      
    } catch (e) {
      console.warn('Card 3D init failed:', e);
      showToast('3D preview unavailable', 'error');
    }
  }

  function onCardResize() {
    if (!cardRenderer || !cardCamera || !cardCanvas) return;
    cardCamera.aspect = cardCanvas.clientWidth / cardCanvas.clientHeight;
    cardCamera.updateProjectionMatrix();
    cardRenderer.setSize(cardCanvas.clientWidth, cardCanvas.clientHeight);
  }

  function updateCardDesign(tier) {
    if (!cardMesh || !cardDesigns[tier]) return;
    
    const design = cardDesigns[tier];
    cardMesh.material.color.setHex(design.color);
    cardMesh.material.metalness = design.metalness;
    cardMesh.material.roughness = design.roughness;
    
    // Update tier text sprite
    cardMesh.children.forEach(child => {
      if (child.isSprite && child.material.map) {
        const canvas = child.material.map.image;
        if (canvas && canvas.width === 512 && canvas.height === 128) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, 512, 128);
          ctx.font = `bold 36px Orbitron, sans-serif`;
          ctx.fillStyle = tier === 'gold' ? '#ffd700' : tier === 'platinum' ? '#e2e2e2' : tier === 'black' ? '#ff7a45' : '#94a3b8';
          ctx.textAlign = 'center';
          ctx.fillText(design.name, 256, 80);
          child.material.map.needsUpdate = true;
        }
      }
    });
  }

  if (previewCardBtn) {
    previewCardBtn.addEventListener('click', async () => {
      await initCard3D();
      const tier = cardTier?.value || 'gold';
      updateCardDesign(tier);
      targetRotationY = 0;
      showToast(`Previewing ${cardDesigns[tier].name} card`, 'info');
    });
  }

  if (cardTier) {
    cardTier.addEventListener('change', () => {
      if (cardMesh) updateCardDesign(cardTier.value);
    });
  }

  if (orderCardBtn) {
    orderCardBtn.addEventListener('click', () => {
      const tier = cardTier?.value || 'gold';
      const currency = cardCurrency?.value || 'USD';
      showToast(`${cardDesigns[tier].name} card (${currency}) order submitted for admin review`, 'success');
    });
  }

  // Loan Application
  window.applyLoan = function(type) {
    const loans = {
      personal: { name: 'Personal Loan', max: '$100,000', rate: '5.9% APR' },
      business: { name: 'Business Loan', max: '$500,000', rate: '4.5% APR' },
      crypto: { name: 'Crypto-Backed Loan', max: '70% LTV', rate: '3.9% APR' }
    };
    const loan = loans[type];
    if (loan) {
      showToast(`${loan.name} application started. Admin will review within 24h.`, 'info');
      // Scroll to contact or signin
      document.getElementById('signin')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  window.applyCard = function(tier) {
    const design = cardDesigns[tier];
    if (design) {
      showToast(`${design.name} card application submitted for approval`, 'success');
      document.getElementById('signin')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Sign In Handler
  window.handleSignIn = function(form) {
    const email = form.querySelector('[name="email"]')?.value;
    const password = form.querySelector('[name="password"]')?.value;
    
    if (!email || !password) {
      showToast('Please enter email and password', 'error');
      return;
    }
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';
    
    // Simulate auth check
    setTimeout(() => {
      // In real app, this would check with backend
      const approved = localStorage.getItem('isbank_approved') === 'true';
      
      if (approved) {
        showToast('Sign in successful! Redirecting to dashboard...', 'success');
        setTimeout(() => {
          window.location.href = '/dashboard'; // Would redirect to dashboard
        }, 1500);
      } else {
        showToast('Account pending admin approval. Check email for updates.', 'info');
      }
      
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In';
    }, 1500);
  };

  // Account Creation Handler
  window.handleAccountCreation = function(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    
    // Simulate submission
    setTimeout(() => {
      showToast('Application submitted! Await admin approval for account details via email.', 'success');
      form.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Application';
    }, 1500);
  };

  // Forgot Password Handler
  window.handleForgotPassword = function(form) {
    const email = form.querySelector('[name="email"]')?.value;
    if (!email) {
      showToast('Enter your registered email', 'error');
      return;
    }
    showToast('Password reset link sent to ' + email, 'success');
    form.reset();
  };

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    // Initial swap rate
    updateSwapRate();
    
    // Add scroll reveal for new sections
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
        }
      });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.rv:not(.in)').forEach(el => observer.observe(el));
  }

  // Expose for global access
  window.showToast = showToast;
  window.updateSwapRate = updateSwapRate;
})();
