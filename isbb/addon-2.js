// Fix for space-template leftover: guard distEl textContent update
(function() {
  'use strict';
  
  // Provide a no-op distEl immediately so any early reference won't throw
  if (!document.getElementById('dist')) {
    window.distEl = { textContent: '', style: {} };
  }
  
  // Patch the global loop variable if it exists
  const originalLoop = window.__scene3dLoop;
  if (originalLoop) {
    window.__scene3dLoop = function(...args) {
      try {
        return originalLoop.apply(this, args);
      } catch (e) {
        if (e.message.includes("Cannot set properties of null")) {
          console.warn('Patched distEl null reference');
        } else {
          throw e;
        }
      }
    };
  }
  
  // Also patch after DOM ready in case the loop is assigned later
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        if (!document.getElementById('dist')) {
          window.distEl = { textContent: '', style: {} };
        }
      }, 0);
    });
  } else {
    setTimeout(() => {
      if (!document.getElementById('dist')) {
        window.distEl = { textContent: '', style: {} };
      }
    }, 0);
  }
})();
