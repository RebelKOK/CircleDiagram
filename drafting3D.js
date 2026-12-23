/* ==========================================================================
   drafting3D.js — Hybrid High-DPI Millimeter Graph Paper & Ultra-Realistic
   Three.js WebGL 3D Drafting Instruments Engine
   - Exact 1:1 calibration: 1 Three.js world unit = 1 cm on the graph paper
   - Supports Top-Down Exact (Orthographic, pixel-locked 2D DPR canvas +
     transparent WebGL overlay) AND 3D Drafting Desk (28° tilted perspective
     where the archival graph sheet itself lives as a textured 3D mesh!)
   - Procedural PBR tools: Pencil3D, Ruler3D, SetSquare3D, Compass3D, Protractor3D
   - Graceful fallback if Three.js CDN or WebGL is unavailable
   ========================================================================== */
(function (root) {
  'use strict';

  const LINE_STYLES = {
    axis: { color: '#1e293b', width: 2.1, dash: [] },
    'vector-nl': { color: '#0284c7', width: 2.2, dash: [] },
    'vector-sc': { color: '#2563eb', width: 2.3, dash: [] },
    'vector-fl': { color: '#0f766e', width: 2.8, dash: [] },
    'vector-pf': { color: '#7c3aed', width: 2.6, dash: [] },
    'vector-rotor': { color: '#db2777', width: 2.2, dash: [] },
    'vector-ext-stator': { color: '#0891b2', width: 2.5, dash: [] },
    'construction-thin': { color: '#64748b', width: 1.35, dash: [6, 5] },
    bisector: { color: '#dc2626', width: 1.5, dash: [8, 5] },
    'bisector-arc': { color: '#ef4444', width: 1.15, dash: [4, 4] },
    'construction-arc': { color: '#0d9488', width: 1.5, dash: [6, 4] },
    semicircle: { color: '#0f172a', width: 2.4, dash: [] },
    output: { color: '#059669', width: 2.4, dash: [] },
    torque: { color: '#ea580c', width: 2.3, dash: [] },
    'power-drop': { color: '#334155', width: 1.9, dash: [] },
    extension: { color: '#059669', width: 1.85, dash: [7, 5] },
    parallel: { color: '#10b981', width: 1.95, dash: [8, 5] },
    'parallel-trq': { color: '#ea580c', width: 2.0, dash: [8, 5] },
    'normal-trq': { color: '#ea580c', width: 1.5, dash: [5, 4] },
    'normal-out': { color: '#059669', width: 1.5, dash: [5, 4] },
    'measure-trq': { color: '#d97706', width: 2.6, dash: [] },
    'measure-out': { color: '#047857', width: 2.6, dash: [] },
  };

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  /* ------------------ Subtle Web Audio Synthesizer ------------------ */
  class DraftingAudio {
    constructor() {
      this.enabled = false;
      this.ctx = null;
      this.scratchGain = null;
      this.noiseSource = null;
      this.filter = null;
    }
    setEnabled(flag) {
      this.enabled = !!flag;
      if (this.enabled) {
        this.ensureContext();
      } else {
        this.stopScratch();
      }
    }
    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const bufLen = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
      }
      this.noiseBuffer = buf;
    }
    playTap() {
      if (!this.enabled || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(55, this.ctx.currentTime + 0.06);
        g.gain.setValueAtTime(0.055, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.07);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.075);
      } catch (_) {}
    }
    setScratch(level) {
      if (!this.enabled || !this.ctx || level <= 0.01) {
        this.stopScratch();
        return;
      }
      try {
        if (!this.noiseSource) {
          this.noiseSource = this.ctx.createBufferSource();
          this.noiseSource.buffer = this.noiseBuffer;
          this.noiseSource.loop = true;
          this.filter = this.ctx.createBiquadFilter();
          this.filter.type = 'bandpass';
          this.filter.frequency.value = 2600;
          this.filter.Q.value = 1.8;
          this.scratchGain = this.ctx.createGain();
          this.scratchGain.gain.value = 0.001;
          this.noiseSource.connect(this.filter);
          this.filter.connect(this.scratchGain);
          this.scratchGain.connect(this.ctx.destination);
          this.noiseSource.start();
        }
        const now = this.ctx.currentTime;
        this.scratchGain.gain.setTargetAtTime(clamp(level, 0, 1) * 0.032, now, 0.03);
        this.filter.frequency.setTargetAtTime(2100 + Math.random() * 700, now, 0.04);
      } catch (_) {}
    }
    stopScratch() {
      if (this.scratchGain && this.ctx) {
        try {
          this.scratchGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
        } catch (_) {}
      }
    }
  }

  /* ------------------ Main DraftingEngine Class ------------------ */
  class DraftingEngine {
    constructor(containerEl, opts = {}) {
      this.container = containerEl;
      this.onStepComplete = opts.onStepComplete || (() => {});
      this.onStateChange = opts.onStateChange || (() => {});
      this.audio = new DraftingAudio();

      this.problem = null;
      this.sol = null;
      this.steps = [];
      this.segmentMap = {};

      // Playback state
      this.completedCount = 0; // Steps 0..completedCount-1 fully inked
      this.activeStepIdx = -1; // Currently animating step index
      this.animProgress = 0; // 0..1 inside active step
      this.animDurationMs = 1700;
      this.speed = 1.0;
      this.isPlayingAll = false;
      this.isAnimatingSingle = false;
      this.lastFrameTime = 0;
      this.rafId = null;

      // Camera & View transform (in cm)
      this.cameraMode = 'top'; // 'top' | 'desk'
      this.deskTiltTarget = 0; // 0 = top-down, 1 = 3D desk perspective
      this.deskTilt = 0;
      this.zoom = 1.0; // Multiplier on auto-fit px/cm
      this.panCm = { x: 0, y: 0 };
      this.fit = { cx: 10, cy: 6, pxPerCm: 28 };
      this.width = 900;
      this.height = 560;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Highlight state from Section D hover
      this.highlightedKeys = [];
      this.highlightPulsePhase = 0;

      // Paper grain pattern cache
      this.grainPattern = null;

      // Live readout badge (drawn in canvas corner / overlay)
      this.liveReadout = '';
      this.darkPaper = false;

      // Build DOM layers
      this._initLayers();
      this._initThree();
      this._bindInteractions();
      this.resize();
      this._startLoop();
    }

    _initLayers() {
      this.container.innerHTML = '';
      this.container.style.position = 'relative';
      this.container.style.overflow = 'hidden';

      // Crisp 2D canvas for Top-Down Exact mode
      this.canvas2d = document.createElement('canvas');
      this.canvas2d.className = 'drafting-canvas-2d';
      this.canvas2d.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
      this.ctx2d = this.canvas2d.getContext('2d');
      this.container.appendChild(this.canvas2d);

      // Transparent WebGL canvas for 3D instruments (and full 3D desk mode!)
      this.canvas3d = document.createElement('canvas');
      this.canvas3d.className = 'drafting-canvas-3d';
      this.canvas3d.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
      this.container.appendChild(this.canvas3d);

      // Offscreen high-res sheet canvas used as 3D paper texture in Desk mode
      this.sheetCanvas = document.createElement('canvas');
      this.sheetCanvas.width = 2048;
      this.sheetCanvas.height = 1280;
      this.sheetCtx = this.sheetCanvas.getContext('2d');
      this.sheetDirty = true;

      // Floating live measurement pill inside viewport
      this.hudBadge = document.createElement('div');
      this.hudBadge.className = 'drafting-hud-badge';
      this.hudBadge.dir = 'ltr';
      this.hudBadge.style.display = 'none';
      this.container.appendChild(this.hudBadge);

      // Build subtle archival paper grain
      this._buildGrainPattern();
    }

    _buildGrainPattern() {
      const gc = document.createElement('canvas');
      gc.width = 160;
      gc.height = 160;
      const g = gc.getContext('2d');
      const img = g.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() > 0.5 ? 255 : 0;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = Math.floor(Math.random() * 8);
      }
      g.putImageData(img, 0, 0);
      this.grainPattern = this.ctx2d.createPattern(gc, 'repeat');
    }

    /* ---------------- Three.js PBR Scene & 4 Instruments ---------------- */
    _initThree() {
      this.hasWebGL = false;
      if (!window.THREE) {
        console.warn('Three.js not loaded — running in crisp 2D fallback mode.');
        return;
      }
      const THREE = window.THREE;
      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas3d,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (THREE.ACESFilmicToneMapping) {
          this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
          this.renderer.toneMappingExposure = 1.08;
        }
        if (THREE.sRGBEncoding) {
          this.renderer.outputEncoding = THREE.sRGBEncoding;
        }
      } catch (e) {
        console.warn('WebGL unavailable — running in crisp 2D fallback mode.', e);
        return;
      }

      this.hasWebGL = true;
      this.scene = new THREE.Scene();

      // Orthographic camera for strict 1:1 pixel-locked Top-Down Exact mode
      this.orthoCam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 120);
      this.orthoCam.position.set(0, 0, 38);
      this.orthoCam.lookAt(0, 0, 0);

      // Perspective camera for tilted 3D Drafting Desk mode
      this.perspCam = new THREE.PerspectiveCamera(36, 1.6, 0.5, 180);

      // Studio drafting lighting
      const hemi = new THREE.HemisphereLight(0xf8fbff, 0x94a3b8, 0.85);
      this.scene.add(hemi);

      const lamp = new THREE.DirectionalLight(0xfff6e5, 1.35);
      lamp.position.set(-14, 18, 28); // ~35 deg warm drafting desk lamp
      lamp.castShadow = true;
      lamp.shadow.mapSize.set(2048, 2048);
      lamp.shadow.camera.near = 2;
      lamp.shadow.camera.far = 90;
      lamp.shadow.camera.left = -28;
      lamp.shadow.camera.right = 28;
      lamp.shadow.camera.top = 24;
      lamp.shadow.camera.bottom = -24;
      lamp.shadow.bias = -0.0005;
      lamp.shadow.radius = 2.5;
      this.scene.add(lamp);
      this.lamp = lamp;

      const rim = new THREE.DirectionalLight(0xcbe4ff, 0.55);
      rim.position.set(24, -10, 16);
      this.scene.add(rim);

      // Shadow-catcher plane at z = 0 for Top-Down Exact mode
      this.shadowCatcher = new THREE.Mesh(
        new THREE.PlaneGeometry(140, 140),
        new THREE.ShadowMaterial({ opacity: 0.24, color: 0x0f172a })
      );
      this.shadowCatcher.position.set(12, 8, -0.005);
      this.shadowCatcher.receiveShadow = true;
      this.scene.add(this.shadowCatcher);

      // 3D Drafting Desk & Archival Paper Sheet (visible ONLY in Desk perspective mode!)
      this.deskGroup = new THREE.Group();
      this.deskGroup.visible = false;

      // Desk wood/slate tabletop under the sheet
      const deskMat = new THREE.MeshStandardMaterial({
        color: 0x2a313b,
        roughness: 0.72,
        metalness: 0.12,
      });
      this.deskBoard = new THREE.Mesh(new THREE.BoxGeometry(100, 72, 0.6), deskMat);
      this.deskBoard.position.set(12, 7, -0.36);
      this.deskBoard.receiveShadow = true;
      this.deskGroup.add(this.deskBoard);

      // Paper sheet thickness edge
      this.sheetEdge = new THREE.Mesh(
        new THREE.BoxGeometry(36, 22, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.9 })
      );
      this.sheetEdge.position.set(12, 7, -0.022);
      this.sheetEdge.receiveShadow = true;
      this.sheetEdge.castShadow = true;
      this.deskGroup.add(this.sheetEdge);

      // Live canvas texture mapped 1:1 to exact cm world coordinates
      this.sheetTexture = new THREE.CanvasTexture(this.sheetCanvas);
      this.sheetTexture.anisotropy = 8;
      this.sheetTexture.minFilter = THREE.LinearFilter;
      this.sheetTexture.magFilter = THREE.LinearFilter;
      if (THREE.sRGBEncoding) this.sheetTexture.encoding = THREE.sRGBEncoding;

      this.sheetMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 22),
        new THREE.MeshStandardMaterial({
          map: this.sheetTexture,
          roughness: 0.94,
          metalness: 0.0,
        })
      );
      this.sheetMesh.position.set(12, 7, 0);
      this.sheetMesh.receiveShadow = true;
      this.deskGroup.add(this.sheetMesh);
      this.scene.add(this.deskGroup);

      // Build the 4 high-detail 3D procedural instruments
      this.pencil = this._buildPencil3D();
      this.ruler = this._buildRuler3D();
      this.setSquare = this._buildSetSquare3D();
      this.compass = this._buildCompass3D();
      this.protractor = this._buildProtractor3D();

      this.scene.add(this.pencil.root);
      this.scene.add(this.ruler.root);
      this.scene.add(this.setSquare.root);
      this.scene.add(this.compass.root);
      this.scene.add(this.protractor.root);

      this._hideAllTools();
    }

    _buildPencil3D() {
      const THREE = window.THREE;
      // Local (0,0,0) is EXACTLY the graphite tip point!
      const root = new THREE.Group();
      const tiltGroup = new THREE.Group();
      // Tilt pencil realistically: ~60° elevation above paper, angled slightly right-back
      tiltGroup.rotation.order = 'ZYX';
      tiltGroup.rotation.z = Math.PI * 0.18;
      tiltGroup.rotation.x = Math.PI * 0.19; // lean along +Y / +Z away from vertical
      tiltGroup.rotation.y = Math.PI * 0.08;
      // Cylinder runs along +Z axis in tiltGroup
      root.add(tiltGroup);

      const leadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.35, roughness: 0.32 });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0xe3ba8b, roughness: 0.78, metalness: 0.0 });
      const paintMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.12 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.88, roughness: 0.22 });
      const eraserMat = new THREE.MeshStandardMaterial({ color: 0xf4a4a4, roughness: 0.88, metalness: 0.0 });

      const addSegZ = (geo, mat, zCenter) => {
        geo.rotateX(-Math.PI / 2); // cone tip points toward -Z? Wait: rotateX(-PI/2) puts +Y apex toward -Z!
        const m = new THREE.Mesh(geo, mat);
        m.position.z = zCenter;
        m.castShadow = true;
        tiltGroup.add(m);
        return m;
      };

      // Graphite tip (height 0.42, apex at z = 0)
      addSegZ(new THREE.ConeGeometry(0.088, 0.42, 16), leadMat, 0.21);
      // Sharpened cedar wood cone frustum (z = 0.42 thin tip to 1.48 hex barrel)
      addSegZ(new THREE.CylinderGeometry(0.088, 0.28, 1.06, 18), woodMat, 0.95);
      // Hexagonal lacquered wooden barrel (z = 1.48 to 11.48)
      const hex = new THREE.CylinderGeometry(0.31, 0.31, 10.0, 6);
      hex.rotateX(-Math.PI / 2);
      const hexMesh = new THREE.Mesh(hex, paintMat);
      hexMesh.position.z = 6.48;
      hexMesh.castShadow = true;
      tiltGroup.add(hexMesh);
      // Gold stripe print near ferrule
      const band = new THREE.CylinderGeometry(0.313, 0.313, 0.28, 6);
      band.rotateX(-Math.PI / 2);
      const bandMesh = new THREE.Mesh(band, brassMat);
      bandMesh.position.z = 11.0;
      tiltGroup.add(bandMesh);
      // Ridged brass ferrule (z = 11.48 to 12.68)
      const fer = new THREE.CylinderGeometry(0.305, 0.305, 1.2, 24);
      fer.rotateX(-Math.PI / 2);
      const ferMesh = new THREE.Mesh(fer, brassMat);
      ferMesh.position.z = 12.08;
      ferMesh.castShadow = true;
      tiltGroup.add(ferMesh);
      // Ferrule crimp rings
      for (const rz of [11.68, 11.88, 12.28, 12.48]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.307, 0.022, 8, 24), brassMat);
        ring.position.z = rz;
        tiltGroup.add(ring);
      }
      // Eraser cap
      const er = new THREE.CylinderGeometry(0.285, 0.295, 0.72, 24);
      er.rotateX(-Math.PI / 2);
      const erMesh = new THREE.Mesh(er, eraserMat);
      erMesh.position.z = 13.02;
      erMesh.castShadow = true;
      tiltGroup.add(erMesh);

      return { root, tiltGroup };
    }

    _makeRulerTexture(lengthCm = 30, widthCm = 2.6) {
      const ppm = 100; // 100 px per cm => crisp 1mm ticks at 10 px
      const c = document.createElement('canvas');
      c.width = Math.round(lengthCm * ppm);
      c.height = Math.round(widthCm * ppm);
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);

      // Subtle icy tint along ruler edge
      const grad = g.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, 'rgba(224,242,254,0.52)');
      grad.addColorStop(0.25, 'rgba(248,250,252,0.16)');
      grad.addColorStop(1, 'rgba(186,230,253,0.40)');
      g.fillStyle = grad;
      g.fillRect(0, 0, c.width, c.height);

      // Engraved mm / 5mm / cm graduations along TOP edge (y = 0 -> working edge!)
      g.strokeStyle = 'rgba(15, 23, 42, 0.88)';
      g.fillStyle = 'rgba(15, 23, 42, 0.92)';
      g.font = 'bold 34px "JetBrains Mono", Consolas, monospace';
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let mm = 0; mm <= lengthCm * 10; mm++) {
        const x = mm * 10;
        let h = 24;
        let lw = 1.6;
        if (mm % 10 === 0) {
          h = 56;
          lw = 2.8;
          if (mm > 0 && mm < lengthCm * 10) {
            g.fillText(String(mm / 10), x, 62);
          }
        } else if (mm % 5 === 0) {
          h = 40;
          lw = 2.1;
        }
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
      // Subtle branding text
      g.fillStyle = 'rgba(30, 58, 138, 0.65)';
      g.font = '600 28px "Inter", sans-serif';
      g.textAlign = 'right';
      g.fillText('THERAJA PRECISION STUDIO · 1 mm', c.width - 45, c.height - 52);

      // Double frosted guideline
      g.strokeStyle = 'rgba(14, 116, 144, 0.25)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, c.height - 22);
      g.lineTo(c.width, c.height - 22);
      g.stroke();

      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 8;
      return tex;
    }

    _buildRuler3D() {
      const THREE = window.THREE;
      const root = new THREE.Group();
      const lengthCm = 30;
      const widthCm = 2.6;
      const thick = 0.22;

      // Working edge at local y = 0; body extends into y = -widthCm..-0.01
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(lengthCm, 0);
      shape.lineTo(lengthCm, -widthCm);
      shape.lineTo(0, -widthCm);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: thick,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.03,
        bevelSegments: 2,
      });
      const acrylicMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6f6fe,
        transparent: true,
        opacity: 0.44,
        roughness: 0.08,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        depthWrite: false,
      });
      const body = new THREE.Mesh(geo, acrylicMat);
      body.position.set(0, -0.02, 0.04);
      body.castShadow = true;
      body.receiveShadow = true;
      root.add(body);

      // Crisp engraved graduation plane on top surface
      const tex = this._makeRulerTexture(lengthCm, widthCm);
      const top = new THREE.Mesh(
        new THREE.PlaneGeometry(lengthCm, widthCm),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
      );
      top.position.set(lengthCm / 2, -widthCm / 2 - 0.02, thick + 0.095);
      root.add(top);

      // Fine steel-blue edge highlight
      const edgeLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, thick + 0.096),
          new THREE.Vector3(lengthCm, 0, thick + 0.096),
        ]),
        new THREE.LineBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.85 })
      );
      root.add(edgeLine);

      return { root, lengthCm };
    }

    _buildSetSquare3D() {
      const THREE = window.THREE;
      // Right-angle triangle with working hypotenuse/leg along local +X (y = 0, body below y = 0)
      const root = new THREE.Group();
      const legA = 14.5; // horizontal edge along +X
      const legB = 8.4; // vertical edge going into -Y
      const thick = 0.22;

      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(legA, 0);
      shape.lineTo(0, -legB);
      shape.closePath();

      // Triangular inner cutout
      const hole = new THREE.Path();
      hole.moveTo(1.5, -1.3);
      hole.lineTo(legA - 3.9, -1.3);
      hole.lineTo(1.5, -legB + 2.5);
      hole.closePath();
      shape.holes.push(hole);

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: thick,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.03,
        bevelSegments: 2,
      });
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xdcfce7,
        transparent: true,
        opacity: 0.42,
        roughness: 0.08,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        depthWrite: false,
      });
      const body = new THREE.Mesh(geo, mat);
      body.position.set(0, -0.02, 0.04);
      body.castShadow = true;
      root.add(body);

      // Tick marks along working edge (local y = 0)
      const pts = [];
      for (let mm = 0; mm <= legA * 10; mm += 2) {
        const x = mm / 10;
        const h = mm % 10 === 0 ? 0.55 : mm % 5 === 0 ? 0.36 : 0.22;
        pts.push(new THREE.Vector3(x, -0.02, thick + 0.098));
        pts.push(new THREE.Vector3(x, -0.02 - h, thick + 0.098));
      }
      const tickGeo = new THREE.BufferGeometry().setFromPoints(pts);
      root.add(
        new THREE.LineSegments(
          tickGeo,
          new THREE.LineBasicMaterial({ color: 0x065f46, transparent: true, opacity: 0.8 })
        )
      );

      // Edge line
      root.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, thick + 0.1),
            new THREE.Vector3(legA, 0, thick + 0.1),
            new THREE.Vector3(0, -legB, thick + 0.1),
            new THREE.Vector3(0, 0, thick + 0.1),
          ]),
          new THREE.LineBasicMaterial({ color: 0x059669, transparent: true, opacity: 0.8 })
        )
      );

      return { root, legA };
    }

    _buildCompass3D() {
      const THREE = window.THREE;
      // Local (0,0,0) = SHARP NEEDLE TIP planted at circle center!
      const root = new THREE.Group();
      const steel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.22 });
      const darkSteel = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.28 });
      const brass = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.88, roughness: 0.2 });
      const leadMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.35, roughness: 0.35 });

      const legA = new THREE.Group(); // Needle leg (hinge -> needle tip)
      const legB = new THREE.Group(); // Lead leg (hinge -> graphite tip)
      const head = new THREE.Group(); // Top hinge + knurled grip handle

      // Construct each leg along -Y of its pivot so rotating around Z tilts them nicely
      const buildLegMesh = (parent, isLead) => {
        // Shaft length normalized to 1.0 unit along local -Y, scaled dynamically by LEG_LEN
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.19), steel);
        shaft.position.set(0, -0.39, 0);
        shaft.castShadow = true;
        parent.add(shaft);

        const clampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.16, 12), brass);
        clampCollar.position.set(0, -0.78, 0);
        parent.add(clampCollar);

        const tip = new THREE.Mesh(
          new THREE.ConeGeometry(isLead ? 0.085 : 0.055, 0.22, 12),
          isLead ? leadMat : darkSteel
        );
        tip.rotation.x = Math.PI; // point down along -Y
        tip.position.set(0, -0.89, 0);
        tip.castShadow = true;
        parent.add(tip);
      };

      buildLegMesh(legA, false);
      buildLegMesh(legB, true);

      // Hinge head & knurled handle
      const hingeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 20), darkSteel);
      hingeDisc.rotation.x = Math.PI / 2;
      hingeDisc.castShadow = true;
      head.add(hingeDisc);

      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.44, 14), brass);
      screw.rotation.x = Math.PI / 2;
      head.add(screw);

      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 1.85, 16), steel);
      handle.position.set(0, 1.15, 0);
      handle.castShadow = true;
      head.add(handle);

      const knurlTop = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), brass);
      knurlTop.position.set(0, 2.08, 0);
      head.add(knurlTop);

      // Center adjustment bow rod (scaled horizontally between legs)
      const bowBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 10), brass);
      bowBar.rotation.z = Math.PI / 2;
      bowBar.castShadow = true;
      const bowWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16), brass);
      bowWheel.rotation.z = Math.PI / 2;
      bowWheel.castShadow = true;

      // Sub-assembly rotated upright from paper (+Z = up)
      const upright = new THREE.Group();
      upright.rotation.x = Math.PI / 2; // Now upright local +Y maps to world +Z!
      upright.add(legA, legB, head, bowBar, bowWheel);
      root.add(upright);

      // Pose function: plants needle dead-center at (cx, cy, 0), lead at (cx + R*cos(ang), cy + R*sin(ang), 0)
      const setPose = (cx, cy, R, angRad, liftZ = 0) => {
        const legLen = Math.max(9.2, R * 0.72);
        const halfR = clamp(R / 2, 0.15, legLen * 0.94);
        const theta = Math.asin(halfR / legLen); // exact hinge half-angle!
        const hingeH = Math.sqrt(legLen * legLen - halfR * halfR);

        root.position.set(cx, cy, liftZ);
        root.rotation.set(0, 0, angRad); // upright local +X points straight toward graphite tip!

        // Inside upright: needle at (0,0,0), lead at (R, 0, 0), hinge at (R/2, hingeH, 0)
        head.position.set(halfR, hingeH, 0);
        legA.position.set(halfR, hingeH, 0);
        legA.scale.set(1, legLen, 1);
        legA.rotation.z = -theta; // tips legA (-Y) toward (0,0,0)!

        legB.position.set(halfR, hingeH, 0);
        legB.scale.set(1, legLen, 1);
        legB.rotation.z = theta; // tips legB (-Y) toward (R,0,0)!

        const barY = hingeH * 0.56;
        const barSpan = Math.max(0.4, (hingeH - barY) * 2 * Math.tan(theta));
        bowBar.position.set(halfR, barY, 0);
        bowBar.scale.set(1, barSpan, 1);
        bowWheel.position.set(halfR, barY, 0);
      };

      return { root, setPose };
    }

    _makeProtractorTexture(radiusCm = 4.2) {
      const size = 1024;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size / 2;
      const g = c.getContext('2d');
      const cx = size / 2;
      const cy = size / 2;
      const R = size / 2 - 12;

      g.clearRect(0, 0, c.width, c.height);
      g.save();
      g.beginPath();
      g.arc(cx, cy, R, Math.PI, 0, false);
      g.lineTo(cx + R * 0.45, cy);
      g.arc(cx, cy, R * 0.45, 0, Math.PI, true);
      g.closePath();
      g.fillStyle = 'rgba(186, 230, 253, 0.44)';
      g.fill();
      g.restore();

      g.strokeStyle = 'rgba(15, 23, 42, 0.96)';
      g.fillStyle = 'rgba(15, 23, 42, 0.98)';
      g.font = 'bold 30px "JetBrains Mono", Consolas, monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let d = 0; d <= 180; d++) {
        const rad = (d * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const outer = R - 2;
        let inner = outer - 22;
        g.lineWidth = 2.0;
        if (d % 10 === 0) {
          inner = outer - 52;
          g.lineWidth = 3.8;
          const tr = outer - 84;
          g.fillText(String(d), cx - cos * tr, cy - sin * tr);
        } else if (d % 5 === 0) {
          inner = outer - 38;
          g.lineWidth = 2.8;
        }
        g.beginPath();
        g.moveTo(cx - cos * outer, cy - sin * outer);
        g.lineTo(cx - cos * inner, cy - sin * inner);
        g.stroke();
      }

      // Crosshair at origin
      g.strokeStyle = 'rgba(220, 38, 38, 0.85)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx - 26, cy - 2);
      g.lineTo(cx + 26, cy - 2);
      g.moveTo(cx, cy - 26);
      g.lineTo(cx, cy);
      g.stroke();

      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 8;
      return tex;
    }

    _buildProtractor3D() {
      const THREE = window.THREE;
      const root = new THREE.Group();
      const R = 4.2;
      const thick = 0.16;

      // Extruded semicircle spanning local +Y (angle 0°) clockwise to -Y (angle 180°) in +X half-plane!
      const shape = new THREE.Shape();
      shape.absarc(0, 0, R, Math.PI, 0, true);
      shape.lineTo(R * 0.45, 0);
      shape.absarc(0, 0, R * 0.45, 0, Math.PI, false);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: thick,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.025,
        bevelSegments: 2,
      });
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.40,
        roughness: 0.08,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        depthWrite: false,
      });
      const inner = new THREE.Group();
      // Rotate -90° so 0° sits at +Y (vertical voltage axis) and +90° sits at +X!
      inner.rotation.z = -Math.PI / 2;
      const body = new THREE.Mesh(geo, mat);
      body.position.z = 0.04;
      body.castShadow = true;
      inner.add(body);

      const tex = this._makeProtractorTexture(R);
      const top = new THREE.Mesh(
        new THREE.PlaneGeometry(R * 2, R),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
      );
      top.position.set(0, R / 2, thick + 0.085);
      inner.add(top);

      root.add(inner);
      return { root, R };
    }

    _hideAllTools() {
      if (!this.hasWebGL) return;
      this.pencil.root.visible = false;
      this.ruler.root.visible = false;
      this.setSquare.root.visible = false;
      this.compass.root.visible = false;
      this.protractor.root.visible = false;
    }

    /* ---------------- Public API ---------------- */
    loadProblem(problem, sol, steps, segmentMap) {
      this.problem = problem;
      this.sol = sol;
      this.steps = steps || [];
      this.segmentMap = segmentMap || {};
      this.completedCount = this.steps.length; // Show completed diagram immediately by default
      this.activeStepIdx = -1;
      this.animProgress = 0;
      this.isPlayingAll = false;
      this.isAnimatingSingle = false;
      this.highlightedKeys = [];
      this.hudBadge.style.display = 'none';
      this._hideAllTools();
      this.audio.stopScratch();
      this.resetView();
      this.sheetDirty = true;
      this._emitState();
    }

    setCameraMode(mode) {
      this.cameraMode = mode === 'desk' ? 'desk' : 'top';
      this.deskTiltTarget = this.cameraMode === 'desk' ? 1 : 0;
      this.sheetDirty = true;
      this._emitState();
    }

    setDarkPaper(isDark) {
      this.darkPaper = !!isDark;
      this.sheetDirty = true;
    }

    setSpeed(mult) {
      this.speed = clamp(Number(mult) || 1, 0.5, 2.5);
    }

    setSoundEnabled(flag) {
      this.audio.setEnabled(flag);
    }

    setHighlightedSegments(keys) {
      this.highlightedKeys = Array.isArray(keys) ? keys.filter(Boolean) : [];
      this.sheetDirty = true;
    }

    resetView() {
      this.zoom = 1.0;
      this.panCm = { x: 0, y: 0 };
      this._computeFit();
      this.sheetDirty = true;
    }

    zoomBy(factor) {
      this.zoom = clamp(this.zoom * factor, 0.55, 4.0);
      this.sheetDirty = true;
    }

    resetSteps() {
      this.isPlayingAll = false;
      this.isAnimatingSingle = false;
      this.completedCount = 0;
      this.activeStepIdx = -1;
      this.animProgress = 0;
      this.hudBadge.style.display = 'none';
      this._hideAllTools();
      this.audio.stopScratch();
      this.sheetDirty = true;
      this._emitState();
    }

    jumpToStep(index, animate = true) {
      if (!this.steps.length) return;
      const idx = clamp(index, 0, this.steps.length - 1);
      this.isPlayingAll = false;
      if (animate) {
        this.completedCount = idx;
        this.activeStepIdx = idx;
        this.animProgress = 0;
        this.isAnimatingSingle = true;
        this.audio.playTap();
      } else {
        this.completedCount = idx + 1;
        this.activeStepIdx = -1;
        this.animProgress = 0;
        this.isAnimatingSingle = false;
        this._hideAllTools();
      }
      this.sheetDirty = true;
      this._emitState();
    }

    nextStep() {
      if (!this.steps.length) return;
      if (this.activeStepIdx >= 0) {
        // Finish current immediately and advance
        this.completedCount = this.activeStepIdx + 1;
        this.activeStepIdx = -1;
      }
      if (this.completedCount < this.steps.length) {
        this.jumpToStep(this.completedCount, true);
      }
    }

    prevStep() {
      if (!this.steps.length) return;
      this.isPlayingAll = false;
      this.isAnimatingSingle = false;
      this.activeStepIdx = -1;
      this.completedCount = Math.max(0, this.completedCount - 1);
      this._hideAllTools();
      this.hudBadge.style.display = 'none';
      this.audio.stopScratch();
      this.sheetDirty = true;
      this._emitState();
    }

    replayStep() {
      if (!this.steps.length) return;
      const idx = this.activeStepIdx >= 0 ? this.activeStepIdx : Math.max(0, this.completedCount - 1);
      this.jumpToStep(idx, true);
    }

    togglePlayAll() {
      if (!this.steps.length) return;
      if (this.isPlayingAll) {
        this.isPlayingAll = false;
        this.audio.stopScratch();
        this._emitState();
        return;
      }
      if (this.completedCount >= this.steps.length && this.activeStepIdx < 0) {
        this.completedCount = 0;
      }
      this.isPlayingAll = true;
      this.isAnimatingSingle = false;
      if (this.activeStepIdx < 0) {
        this.activeStepIdx = this.completedCount;
        this.animProgress = 0;
        this.audio.playTap();
      }
      this.sheetDirty = true;
      this._emitState();
    }

    _emitState() {
      const currentIdx = this.activeStepIdx >= 0 ? this.activeStepIdx : Math.max(0, this.completedCount - 1);
      this.onStateChange({
        completedCount: this.completedCount,
        totalSteps: this.steps.length,
        activeStepIdx: this.activeStepIdx,
        currentIdx,
        isPlayingAll: this.isPlayingAll,
        cameraMode: this.cameraMode,
      });
    }

    /* ---------------- Layout & Coordinate Transform ---------------- */
    resize() {
      const rect = this.container.getBoundingClientRect();
      this.width = Math.max(320, rect.width);
      this.height = Math.max(360, rect.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas2d.width = Math.round(this.width * this.dpr);
      this.canvas2d.height = Math.round(this.height * this.dpr);
      this.canvas2d.style.width = `${this.width}px`;
      this.canvas2d.style.height = `${this.height}px`;

      if (this.hasWebGL) {
        this.renderer.setPixelRatio(this.dpr);
        this.renderer.setSize(this.width, this.height, false);
        this.perspCam.aspect = this.width / this.height;
        this.perspCam.updateProjectionMatrix();
      }
      this._computeFit();
      this.sheetDirty = true;
    }

    _computeFit() {
      if (!this.sol) return;
      const b = this.sol.bounds;
      const spanX = Math.max(8, b.maxX - b.minX);
      const spanY = Math.max(6, b.maxY - b.minY);
      const pad = 0.80;
      const pxPerCm = Math.min((this.width * pad) / spanX, (this.height * pad) / spanY);
      this.fit = {
        cx: (b.minX + b.maxX) / 2,
        cy: (b.minY + b.maxY) / 2,
        pxPerCm,
      };
      // Fit 3D archival paper sheet neatly around diagram bounds
      if (this.hasWebGL) {
        const sheetW = Math.max(spanX + 5, spanY * 1.6 + 4);
        const sheetH = Math.max(spanY + 4, sheetW / 1.65);
        this.sheetBounds = {
          minX: this.fit.cx - sheetW / 2,
          maxX: this.fit.cx + sheetW / 2,
          minY: this.fit.cy - sheetH / 2,
          maxY: this.fit.cy + sheetH / 2,
          w: sheetW,
          h: sheetH,
        };
        this.sheetMesh.geometry.dispose();
        this.sheetMesh.geometry = new THREE.PlaneGeometry(sheetW, sheetH);
        this.sheetMesh.position.set(this.fit.cx, this.fit.cy, 0);

        this.sheetEdge.geometry.dispose();
        this.sheetEdge.geometry = new THREE.BoxGeometry(sheetW + 0.14, sheetH + 0.14, 0.06);
        this.sheetEdge.position.set(this.fit.cx, this.fit.cy, -0.032);

        this.deskBoard.position.set(this.fit.cx, this.fit.cy, -0.37);
        this.lamp.shadow.camera.left = -sheetW * 0.9;
        this.lamp.shadow.camera.right = sheetW * 0.9;
        this.lamp.shadow.camera.top = sheetH * 0.9;
        this.lamp.shadow.camera.bottom = -sheetH * 0.9;
        this.lamp.position.set(this.fit.cx - sheetW * 0.55, this.fit.cy + sheetH * 0.55, 28);
        this.lamp.target.position.set(this.fit.cx, this.fit.cy, 0);
        this.scene.add(this.lamp.target);
        this.lamp.shadow.camera.updateProjectionMatrix();
      }
    }

    _getViewCmBox() {
      const pxPerCm = this.fit.pxPerCm * this.zoom;
      const halfW = this.width / (2 * pxPerCm);
      const halfH = this.height / (2 * pxPerCm);
      const cx = this.fit.cx - this.panCm.x;
      const cy = this.fit.cy - this.panCm.y;
      return { left: cx - halfW, right: cx + halfW, bottom: cy - halfH, top: cy + halfH, pxPerCm, cx, cy };
    }

    /* ---------------- Pan & Zoom Mouse/Touch ---------------- */
    _bindInteractions() {
      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      const pointers = new Map();
      let lastPinchDist = null;

      this.canvas2d.addEventListener('pointerdown', (e) => {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try { this.canvas2d.setPointerCapture(e.pointerId); } catch (_) {}
        if (pointers.size === 1) {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          this.canvas2d.style.cursor = 'grabbing';
        } else if (pointers.size === 2) {
          dragging = false;
          const pts = Array.from(pointers.values());
          lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        }
      });
      this.canvas2d.addEventListener('pointermove', (e) => {
        if (pointers.has(e.pointerId)) {
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }
        if (pointers.size === 2) {
          const pts = Array.from(pointers.values());
          const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          if (lastPinchDist && d > 10) {
            this.zoomBy(d / lastPinchDist);
          }
          lastPinchDist = d;
          return;
        }
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        const pxPerCm = this.fit.pxPerCm * this.zoom;
        this.panCm.x += dx / pxPerCm;
        this.panCm.y -= dy / pxPerCm;
        this.sheetDirty = true;
      });
      const endDrag = (e) => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) lastPinchDist = null;
        if (pointers.size === 0) {
          dragging = false;
          this.canvas2d.style.cursor = 'grab';
        } else if (pointers.size === 1) {
          const rem = Array.from(pointers.values())[0];
          dragging = true;
          lastX = rem.x;
          lastY = rem.y;
        }
      };
      this.canvas2d.addEventListener('pointerup', endDrag);
      this.canvas2d.addEventListener('pointercancel', endDrag);
      this.canvas2d.style.cursor = 'grab';

      this.canvas2d.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const factor = e.deltaY < 0 ? 1.12 : 0.89;
          this.zoomBy(factor);
        },
        { passive: false }
      );

      this._resizeHandler = () => this.resize();
      window.addEventListener('resize', this._resizeHandler);

      if (typeof ResizeObserver !== 'undefined') {
        this._resizeObserver = new ResizeObserver(() => this.resize());
        this._resizeObserver.observe(this.container);
      }
    }

    /* ---------------- Main Render & Animation Loop ---------------- */
    _startLoop() {
      this.lastFrameTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(64, now - this.lastFrameTime);
        this.lastFrameTime = now;
        this._update(dt, now);
        this._render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _update(dt) {
      // Smooth tilt transition between Top-Down Exact and 3D Desk
      this.deskTilt = lerp(this.deskTilt, this.deskTiltTarget, Math.min(1, dt * 0.008));

      // Pulse animation when formula segment is hovered
      if (this.highlightedKeys.length > 0) {
        this.highlightPulsePhase += dt * 0.006;
        if (this.deskTilt > 0.02) this.sheetDirty = true;
      }

      // Step animation progression
      if (this.activeStepIdx >= 0 && this.steps[this.activeStepIdx]) {
        const step = this.steps[this.activeStepIdx];
        const baseDur =
          step.action === 'semicircle'
            ? 2300
            : step.action === 'bisectorArcs'
            ? 2200
            : step.action === 'angle'
            ? 1900
            : 1550;
        const dur = baseDur / this.speed;
        this.animProgress += dt / dur;

        if (this.animProgress >= 1) {
          this.animProgress = 1;
          this.completedCount = this.activeStepIdx + 1;
          const finishedIdx = this.activeStepIdx;
          this.activeStepIdx = -1;
          this.audio.stopScratch();
          this.sheetDirty = true;
          this.onStepComplete(finishedIdx);

          if (this.isPlayingAll && this.completedCount < this.steps.length) {
            this.activeStepIdx = this.completedCount;
            this.animProgress = 0;
            this.audio.playTap();
          } else {
            this.isPlayingAll = false;
            this.isAnimatingSingle = false;
            this._hideAllTools();
            this.hudBadge.style.display = 'none';
          }
          this._emitState();
        } else {
          this.sheetDirty = true;
        }
      }
    }

    _render() {
      if (!this.sol) return;
      const inDeskMode = this.hasWebGL && this.deskTilt > 0.015;

      // 1) Update 3D instrument poses for active step
      this._updateToolPoses();

      // 2) Render Top-Down crisp 2D canvas OR offscreen 3D paper sheet texture
      if (!inDeskMode) {
        this.canvas2d.style.opacity = '1';
        const box = this._getViewCmBox();
        this._drawSheet(this.ctx2d, this.width, this.height, this.dpr, box, false);
        if (this.hasWebGL) {
          this.deskGroup.visible = false;
          this.shadowCatcher.visible = true;
          this.orthoCam.left = box.left;
          this.orthoCam.right = box.right;
          this.orthoCam.top = box.top;
          this.orthoCam.bottom = box.bottom;
          this.orthoCam.updateProjectionMatrix();
          this.renderer.render(this.scene, this.orthoCam);
        }
      } else {
        // 3D Drafting Desk Mode! Render graph paper + live ink into texture
        this.canvas2d.style.opacity = '0';
        if (this.sheetDirty && this.sheetBounds) {
          this._drawSheet(
            this.sheetCtx,
            this.sheetCanvas.width,
            this.sheetCanvas.height,
            1,
            {
              left: this.sheetBounds.minX,
              right: this.sheetBounds.maxX,
              bottom: this.sheetBounds.minY,
              top: this.sheetBounds.maxY,
              pxPerCm: this.sheetCanvas.width / this.sheetBounds.w,
            },
            true
          );
          this.sheetTexture.needsUpdate = true;
          this.sheetDirty = false;
        }
        this.deskGroup.visible = true;
        this.shadowCatcher.visible = false;

        // Perspective camera tilted ~30° forward from top-down, zoomed cleanly
        const span = Math.max(this.sheetBounds.w * 0.92, this.sheetBounds.h * 1.48) / this.zoom;
        const dist = span * 0.98;
        const tiltRad = 0.56 * this.deskTilt; // ~32° dramatic 3D drafting desk tilt!
        const cx = this.fit.cx - this.panCm.x;
        const cy = this.fit.cy - this.panCm.y;
        const az = -0.14 * this.deskTilt; // subtle natural right-hand viewing angle
        this.perspCam.position.set(
          cx + Math.sin(az) * Math.sin(tiltRad) * dist,
          cy - Math.cos(az) * Math.sin(tiltRad) * dist,
          Math.cos(tiltRad) * dist
        );
        this.perspCam.up.set(0, 0, 1);
        this.perspCam.lookAt(cx, cy - 0.35 * this.deskTilt, 0);
        this.renderer.render(this.scene, this.perspCam);
      }
    }

    /* ---------------- Pose Instruments Synchronized 1:1 ---------------- */
    _updateToolPoses() {
      if (this.activeStepIdx < 0 || !this.steps[this.activeStepIdx]) {
        this._hideAllTools();
        this.hudBadge.style.display = 'none';
        return;
      }
      const step = this.steps[this.activeStepIdx];
      const p = this.animProgress; // 0..1
      this._hideAllTools();

      // Show live measurement badge
      this.hudBadge.style.display = 'block';
      this.hudBadge.textContent = String(step.metrics || step.title).replace(/([A-Z])'/g, '$1\u2032');

      if (!this.hasWebGL) return;

      if (step.action === 'line') {
        const dx = step.to.x - step.from.x;
        const dy = step.to.y - step.from.y;
        const len = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const drawStart = 0.22;
        const drawEnd = 0.86;
        const drawT = clamp((p - drawStart) / (drawEnd - drawStart), 0, 1);
        const enterT = easeOutCubic(clamp(p / drawStart, 0, 1));
        const exitT = easeInOutCubic(clamp((p - drawEnd) / (1 - drawEnd), 0, 1));

        // Ruler or Set-Square aligned flush along line vector
        const isSquare = step.tool === 'setsquare';
        const toolObj = isSquare ? this.setSquare : this.ruler;
        toolObj.root.visible = true;
        // Shift ruler so line sits cleanly inside its working edge range
        const ux = dx / (len || 1);
        const uy = dy / (len || 1);
        const backOff = isSquare ? Math.max(0.6, (this.setSquare.legA - len) * 0.25) : 1.5;
        const baseX = step.from.x - ux * backOff;
        const baseY = step.from.y - uy * backOff;
        const hoverZ = (1 - enterT) * 2.4 + exitT * 2.8;
        const slideY = (1 - enterT) * -2.2 + exitT * -2.6;
        const nx = -uy;
        const ny = ux;
        toolObj.root.position.set(baseX + nx * slideY, baseY + ny * slideY, hoverZ);
        toolObj.root.rotation.set(0, 0, angle);

        // Pencil tip glides pixel-for-pixel along the inked tip!
        this.pencil.root.visible = true;
        const tipX = lerp(step.from.x, step.to.x, drawT);
        const tipY = lerp(step.from.y, step.to.y, drawT);
        const pencilZ = p < drawStart ? (1 - enterT) * 3.8 + 0.12 : p > drawEnd ? exitT * 4.0 : 0;
        this.pencil.root.position.set(tipX, tipY, pencilZ);

        // Audio scratch while tip is on paper
        this.audio.setScratch(p >= drawStart && p <= drawEnd ? 0.85 : 0);
      } else if (step.action === 'angle') {
        const enterT = easeOutCubic(clamp(p / 0.25, 0, 1));
        const exitT = easeInOutCubic(clamp((p - 0.84) / 0.16, 0, 1));
        const hoverZ = (1 - enterT) * 2.6 + exitT * 2.8;

        this.protractor.root.visible = true;
        this.protractor.root.position.set(
          step.center.x - (1 - enterT) * 1.5 + exitT * 1.5,
          step.center.y,
          hoverZ
        );
        this.protractor.root.rotation.set(0, 0, 0);

        // Pencil marks the angle tick at end of sweep!
        const sweepT = clamp((p - 0.28) / 0.52, 0, 1);
        const rad = (step.angleDeg * sweepT * Math.PI) / 180;
        const rMark = step.arcRadius || 2.0;
        const mx = step.center.x + rMark * Math.sin(rad);
        const my = step.center.y + rMark * Math.cos(rad);
        this.pencil.root.visible = true;
        this.pencil.root.position.set(
          mx,
          my,
          p < 0.28 ? (1 - enterT) * 3.5 + 0.35 : p > 0.8 ? exitT * 3.8 : 0.08
        );
        this.audio.setScratch(sweepT > 0.88 && p <= 0.82 ? 0.5 : 0);
      } else if (step.action === 'semicircle' || step.action === 'arc') {
        const sweepStart = 0.24;
        const sweepEnd = 0.86;
        const enterT = easeOutCubic(clamp(p / sweepStart, 0, 1));
        const sweepT = easeInOutCubic(clamp((p - sweepStart) / (sweepEnd - sweepStart), 0, 1));
        const exitT = easeInOutCubic(clamp((p - sweepEnd) / (1 - sweepEnd), 0, 1));
        const ang = lerp(step.startAngle, step.endAngle, sweepT);
        const liftZ = (1 - enterT) * 3.4 + exitT * 3.6;

        this.compass.root.visible = true;
        this.compass.setPose(step.center.x, step.center.y, step.radius, ang, liftZ);
        this.audio.setScratch(p >= sweepStart && p <= sweepEnd ? 0.72 : 0);
      } else if (step.action === 'bisectorArcs') {
        this.compass.root.visible = true;
        const firstHalf = p < 0.5;
        const localP = firstHalf ? p * 2 : (p - 0.5) * 2;
        const center = firstHalf ? step.p1 : step.p2;
        const other = firstHalf ? step.p2 : step.p1;
        const baseAng = Math.atan2(other.y - center.y, other.x - center.x);
        const sweepT = clamp((localP - 0.18) / 0.68, 0, 1);
        const ang = baseAng + lerp(-0.92, 0.92, easeInOutCubic(sweepT));
        const liftZ = localP < 0.18 ? (1 - localP / 0.18) * 2.5 : localP > 0.86 ? ((localP - 0.86) / 0.14) * 2.5 : 0;
        this.compass.setPose(center.x, center.y, step.arcR, ang, liftZ);
        this.audio.setScratch(sweepT > 0 && sweepT < 1 ? 0.62 : 0);
      }
    }

    /* ---------------- High-DPI Graph Paper & Technical Ink ---------------- */
    _drawSheet(ctx, w, h, dpr, box, isDeskTexture) {
      const pxPerCm = box.pxPerCm;
      const toX = (x) => (x - box.left) * pxPerCm;
      const toY = (y) => (box.top - y) * pxPerCm;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1) Archival drafting paper background — force LTR on canvas so O' never flips to 'O!
      ctx.direction = 'ltr';
      if (this.darkPaper) {
        ctx.fillStyle = '#0f1722';
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, w, h);
        bgGrad.addColorStop(0, '#fcfaf3');
        bgGrad.addColorStop(0.5, '#f9f6ec');
        bgGrad.addColorStop(1, '#f4f0e3');
        ctx.fillStyle = bgGrad;
      }
      ctx.fillRect(0, 0, w, h);
      if (this.grainPattern && !this.darkPaper) {
        ctx.fillStyle = this.grainPattern;
        ctx.fillRect(0, 0, w, h);
      }

      // 2) Authentic 3-tier cyan-green engineering millimeter grid
      const xStart = Math.floor(box.left * 10) / 10;
      const xEnd = Math.ceil(box.right * 10) / 10;
      const yStart = Math.floor(box.bottom * 10) / 10;
      const yEnd = Math.ceil(box.top * 10) / 10;

      const drawGrid = (stepCm, color, lineW) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineW;
        ctx.beginPath();
        for (let ix = Math.round(xStart / stepCm); ix <= Math.round(xEnd / stepCm); ix++) {
          const xv = ix * stepCm;
          const sx = toX(xv);
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx, h);
        }
        for (let iy = Math.round(yStart / stepCm); iy <= Math.round(yEnd / stepCm); iy++) {
          const yv = iy * stepCm;
          const sy = toY(yv);
          ctx.moveTo(0, sy);
          ctx.lineTo(w, sy);
        }
        ctx.stroke();
      };

      const minorOk = pxPerCm >= 18;
      if (minorOk) {
        drawGrid(
          0.1,
          this.darkPaper ? 'rgba(56, 189, 248, 0.08)' : 'rgba(14, 148, 136, 0.14)',
          0.55
        );
      }
      drawGrid(
        0.5,
        this.darkPaper ? 'rgba(56, 189, 248, 0.16)' : 'rgba(13, 148, 136, 0.28)',
        0.85
      );
      drawGrid(
        1.0,
        this.darkPaper ? 'rgba(56, 189, 248, 0.30)' : 'rgba(15, 118, 110, 0.48)',
        1.25
      );

      // 3) Subtle cm numeric borders (positioned cleanly below point-label band!)
      const fontSize = isDeskTexture ? 24 : 11;
      ctx.font = `600 ${fontSize}px "JetBrains Mono", Consolas, monospace`;
      ctx.fillStyle = this.darkPaper ? 'rgba(148, 163, 184, 0.82)' : 'rgba(15, 118, 110, 0.88)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const labelStep = pxPerCm < 24 && !isDeskTexture ? 2 : 1;
      const borderY = Math.min(h - fontSize - 6, toY(0) + (isDeskTexture ? 38 : 26));
      for (let cm = Math.ceil(box.left); cm <= Math.floor(box.right); cm++) {
        if (cm % labelStep !== 0 || cm < 0) continue;
        ctx.fillText(String(cm), toX(cm), Math.max(4, borderY));
      }
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const borderX = Math.max(fontSize * 2, toX(0) - 6);
      for (let cm = Math.ceil(box.bottom); cm <= Math.floor(box.top); cm++) {
        if (cm % labelStep !== 0 || cm < 0) continue;
        ctx.fillText(String(cm), Math.min(w - 8, borderX), toY(cm));
      }

      // Drafting sheet outer border frame in Desk mode
      if (isDeskTexture) {
        ctx.strokeStyle = this.darkPaper ? '#334155' : '#0f766e';
        ctx.lineWidth = 4;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = this.darkPaper ? '#cbd5e1' : '#0f172a';
        ctx.font = 'bold 26px "JetBrains Mono", Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(
          `${this.problem.shortLabel}  |  Scale: 1 cm = ${this.sol.scaleI} A  |  S_P = ${this.sol.SP.toFixed(1)} W/cm`,
          w - 38,
          h - 32
        );
      }

      // 4) Draw completed steps (full ink) + active animating step (partial ink!)
      const lwScale = isDeskTexture ? 2.1 : 1.0;
      const drawnLabels = [];

      const renderStep = (step, prog) => {
        const drawT =
          step.action === 'line'
            ? clamp((prog - 0.22) / 0.64, 0, 1)
            : step.action === 'angle'
            ? clamp((prog - 0.28) / 0.52, 0, 1)
            : step.action === 'semicircle' || step.action === 'arc'
            ? easeInOutCubic(clamp((prog - 0.24) / 0.62, 0, 1))
            : step.action === 'bisectorArcs'
            ? prog
            : 1;

        if (drawT <= 0.001 && prog < 1) return;

        if (step.action === 'line') {
          this._drawLineStep(ctx, step, drawT, toX, toY, pxPerCm, lwScale);
        } else if (step.action === 'angle') {
          this._drawAngleStep(ctx, step, drawT, toX, toY, pxPerCm, lwScale);
        } else if (step.action === 'semicircle' || step.action === 'arc') {
          this._drawArcStep(ctx, step, drawT, toX, toY, pxPerCm, lwScale);
        } else if (step.action === 'bisectorArcs') {
          this._drawBisectorArcsStep(ctx, step, prog, toX, toY, pxPerCm, lwScale);
        }

        // Queue point labels once step is nearly finished
        if (prog >= 0.85 && step.labels) {
          for (const lb of step.labels) {
            drawnLabels.push(lb);
          }
        }
      };

      for (let i = 0; i < this.completedCount && i < this.steps.length; i++) {
        renderStep(this.steps[i], 1);
      }
      if (this.activeStepIdx >= 0 && this.steps[this.activeStepIdx]) {
        renderStep(this.steps[this.activeStepIdx], this.animProgress);
      }

      // 5) Draw luminous highlighted segments when hovering Section D formula badges
      if (this.highlightedKeys.length > 0) {
        const pulse = 0.65 + 0.35 * Math.sin(this.highlightPulsePhase);
        for (const key of this.highlightedKeys) {
          const seg = this.segmentMap[key];
          if (!seg) continue;
          ctx.save();
          ctx.strokeStyle = seg.color || '#f59e0b';
          ctx.globalAlpha = 0.42 * pulse;
          ctx.lineWidth = 14 * lwScale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(toX(seg.from.x), toY(seg.from.y));
          ctx.lineTo(toX(seg.to.x), toY(seg.to.y));
          ctx.stroke();

          ctx.globalAlpha = 1;
          ctx.strokeStyle = seg.color || '#f59e0b';
          ctx.lineWidth = 4.2 * lwScale;
          ctx.beginPath();
          ctx.moveTo(toX(seg.from.x), toY(seg.from.y));
          ctx.lineTo(toX(seg.to.x), toY(seg.to.y));
          ctx.stroke();

          // Endpoints glow
          for (const p of [seg.from, seg.to]) {
            ctx.fillStyle = seg.color || '#f59e0b';
            ctx.beginPath();
            ctx.arc(toX(p.x), toY(p.y), 5.2 * lwScale, 0, Math.PI * 2);
            ctx.fill();
          }
          // Length callout pill offset neatly away from endpoints for short vertical segments
          const mx = (toX(seg.from.x) + toX(seg.to.x)) / 2;
          const my = (toY(seg.from.y) + toY(seg.to.y)) / 2;
          const cmLen = Math.hypot(seg.to.x - seg.from.x, seg.to.y - seg.from.y);
          const isShortVert = cmLen < 1.8 && Math.abs(seg.to.x - seg.from.x) < 0.3;
          const txt = `${seg.label} = ${cmLen.toFixed(2)} cm`;
          ctx.font = `700 ${(isDeskTexture ? 24 : 12)}px "JetBrains Mono", Consolas, monospace`;
          const tw = ctx.measureText(txt).width + 14 * lwScale;
          const th = (isDeskTexture ? 36 : 21);
          const pillX = isShortVert ? mx + tw / 2 + 22 * lwScale : mx;
          const pillY = isShortVert ? my : my - 18 * lwScale;
          if (isShortVert) {
            ctx.strokeStyle = seg.color || '#f59e0b';
            ctx.lineWidth = 1.6 * lwScale;
            ctx.beginPath();
            ctx.moveTo(mx, my);
            ctx.lineTo(pillX - tw / 2, pillY);
            ctx.stroke();
          }
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(pillX - tw / 2, pillY - th / 2, tw, th, 6 * lwScale) : ctx.rect(pillX - tw / 2, pillY - th / 2, tw, th);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, pillX, pillY);
          ctx.restore();
        }
      }

      // 6) Draw clean smart non-overlapping point labels
      this._drawLabels(ctx, drawnLabels, toX, toY, isDeskTexture);

      // 7) Subtle corner legend scale badge in Top-Down mode
      if (!isDeskTexture && this.sol) {
        const txt = `Scale: 1 cm = ${this.sol.scaleI} A  |  S_P = ${this.sol.SP.toFixed(1)} W/cm`;
        ctx.font = '600 11px "JetBrains Mono", Consolas, monospace';
        const tw = ctx.measureText(txt).width + 16;
        ctx.fillStyle = this.darkPaper ? 'rgba(15,23,42,0.82)' : 'rgba(255,253,245,0.88)';
        ctx.strokeStyle = this.darkPaper ? 'rgba(56,189,248,0.35)' : 'rgba(15,118,110,0.35)';
        ctx.lineWidth = 1;
        ctx.fillRect(12, 12, tw, 24);
        ctx.strokeRect(12, 12, tw, 24);
        ctx.fillStyle = this.darkPaper ? '#bae6fd' : '#0f766e';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, 20, 24);
      }

      ctx.restore();
    }

    _styleFor(name) {
      const s = LINE_STYLES[name] || LINE_STYLES.axis;
      if (!this.darkPaper) return s;
      // High-contrast ink colors for dark drafting table mode
      if (s.color === '#1e293b' || s.color === '#0f172a') return Object.assign({}, s, { color: '#e2e8f0' });
      if (s.color === '#334155') return Object.assign({}, s, { color: '#cbd5e1' });
      if (s.color === '#64748b') return Object.assign({}, s, { color: '#94a3b8' });
      return s;
    }

    _drawArrow(ctx, x1, y1, x2, y2, size, color) {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - size * Math.cos(ang - 0.34), y2 - size * Math.sin(ang - 0.34));
      ctx.lineTo(x2 - size * Math.cos(ang + 0.34), y2 - size * Math.sin(ang + 0.34));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawRightAngle(ctx, ra, toX, toY, pxPerCm, lwScale) {
      const size = Math.max(0.28, Math.min(0.45, 11 / pxPerCm));
      let vx, vy, d1x, d1y, d2x, d2y;
      if (ra.exactPerp) {
        const { center, lineA, lineB, target } = ra.exactPerp;
        const ldx = lineB.x - lineA.x;
        const ldy = lineB.y - lineA.y;
        const lLen2 = ldx * ldx + ldy * ldy;
        const t = ((center.x - lineA.x) * ldx + (center.y - lineA.y) * ldy) / lLen2;
        vx = lineA.x + t * ldx;
        vy = lineA.y + t * ldy;
        const lLen = Math.sqrt(lLen2);
        d1x = ldx / lLen;
        d1y = ldy / lLen;
        const nLen = Math.hypot(target.x - vx, target.y - vy) || 1;
        d2x = (target.x - vx) / nLen;
        d2y = (target.y - vy) / nLen;
      } else {
        vx = ra.vertex.x;
        vy = ra.vertex.y;
        const l1 = Math.hypot(ra.p1.x - vx, ra.p1.y - vy) || 1;
        const l2 = Math.hypot(ra.p2.x - vx, ra.p2.y - vy) || 1;
        d1x = (ra.p1.x - vx) / l1;
        d1y = (ra.p1.y - vy) / l1;
        d2x = (ra.p2.x - vx) / l2;
        d2y = (ra.p2.y - vy) / l2;
      }
      ctx.save();
      ctx.strokeStyle = this.darkPaper ? '#94a3b8' : '#475569';
      ctx.lineWidth = 1.3 * lwScale;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(toX(vx + d1x * size), toY(vy + d1y * size));
      ctx.lineTo(toX(vx + (d1x + d2x) * size), toY(vy + (d1y + d2y) * size));
      ctx.lineTo(toX(vx + d2x * size), toY(vy + d2y * size));
      ctx.stroke();
      ctx.restore();
    }

    _drawLineStep(ctx, step, t, toX, toY, pxPerCm, lwScale) {
      const st = this._styleFor(step.style);
      const ex = lerp(step.from.x, step.to.x, t);
      const ey = lerp(step.from.y, step.to.y, t);
      ctx.save();
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.width * lwScale;
      ctx.setLineDash((st.dash || []).map((v) => v * lwScale));
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(toX(step.from.x), toY(step.from.y));
      ctx.lineTo(toX(ex), toY(ey));
      ctx.stroke();
      ctx.restore();

      if (step.arrowEnd && t >= 0.92) {
        this._drawArrow(ctx, toX(step.from.x), toY(step.from.y), toX(step.to.x), toY(step.to.y), 9 * lwScale, st.color);
      }
      if (step.extraSegment && t >= 0.95) {
        const es = this._styleFor(step.extraSegment.style);
        ctx.save();
        ctx.strokeStyle = es.color;
        ctx.lineWidth = es.width * lwScale;
        ctx.beginPath();
        ctx.moveTo(toX(step.extraSegment.from.x), toY(step.extraSegment.from.y));
        ctx.lineTo(toX(step.extraSegment.to.x), toY(step.extraSegment.to.y));
        ctx.stroke();
        ctx.restore();
        if (step.extraSegment.arrowEnd) {
          this._drawArrow(
            ctx,
            toX(step.extraSegment.from.x),
            toY(step.extraSegment.from.y),
            toX(step.extraSegment.to.x),
            toY(step.extraSegment.to.y),
            9 * lwScale,
            es.color
          );
        }
      }
      if (t >= 0.9) {
        if (step.rightAngle) this._drawRightAngle(ctx, step.rightAngle, toX, toY, pxPerCm, lwScale);
        if (step.dotEnd) {
          this._drawDot(ctx, toX(step.to.x), toY(step.to.y), 3.6 * lwScale, st.color);
        }
        if (step.dotPoints) {
          for (const dp of step.dotPoints) {
            this._drawDot(ctx, toX(dp.x), toY(dp.y), 3.2 * lwScale, st.color);
          }
        }
      }
    }

    _drawDot(ctx, x, y, r, color) {
      ctx.save();
      ctx.fillStyle = this.darkPaper ? '#0f1722' : '#fcfaf3';
      ctx.beginPath();
      ctx.arc(x, y, r + 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawAngleStep(ctx, step, t, toX, toY, pxPerCm, lwScale) {
      const cx = toX(step.center.x);
      const cy = toY(step.center.y);
      const rPx = step.arcRadius * pxPerCm;
      const startA = -Math.PI / 2; // straight up (+Y voltage axis) in canvas coordinates
      const endA = startA + ((step.angleDeg * t) * Math.PI) / 180;
      ctx.save();
      // Faint wedge fill
      ctx.fillStyle = step.color === '#dc2626' ? 'rgba(220,38,38,0.08)' : 'rgba(37,99,235,0.08)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rPx, startA, endA, false);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = step.color || '#dc2626';
      ctx.lineWidth = 1.6 * lwScale;
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, startA, endA, false);
      ctx.stroke();

      if (t >= 0.92 && step.tickAt) {
        this._drawDot(ctx, toX(step.tickAt.x), toY(step.tickAt.y), 2.8 * lwScale, step.color || '#dc2626');
        const midA = startA + ((step.angleDeg * 0.56) * Math.PI) / 180;
        const lx = cx + (rPx + 20 * lwScale) * Math.cos(midA);
        const ly = cy + (rPx + 20 * lwScale) * Math.sin(midA);
        ctx.font = `700 ${Math.round(10.5 * (lwScale > 1.5 ? 1.85 : 1))}px "JetBrains Mono", Consolas, monospace`;
        const tw = ctx.measureText(step.labelText).width + 8 * lwScale;
        const th = Math.round(15 * (lwScale > 1.5 ? 1.7 : 1));
        ctx.fillStyle = this.darkPaper ? 'rgba(15, 23, 34, 0.85)' : 'rgba(252, 250, 243, 0.88)';
        ctx.fillRect(lx - tw / 2, ly - th / 2, tw, th);
        ctx.fillStyle = step.color || '#dc2626';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(step.labelText, lx, ly);
      }
      ctx.restore();
    }

    _drawArcStep(ctx, step, t, toX, toY, pxPerCm, lwScale) {
      const st = this._styleFor(step.style || 'semicircle');
      const cx = toX(step.center.x);
      const cy = toY(step.center.y);
      const rPx = step.radius * pxPerCm;
      // Convert standard math angle (CCW from +X) to canvas angle (CW from +X)
      const a0 = -step.startAngle;
      const a1 = -lerp(step.startAngle, step.endAngle, t);
      const anticlockwise = step.endAngle > step.startAngle;

      ctx.save();
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.width * lwScale;
      ctx.setLineDash((st.dash || []).map((v) => v * lwScale));
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, a0, a1, anticlockwise);
      ctx.stroke();
      ctx.restore();

      if (step.markPoint && t >= 0.92) {
        this._drawDot(ctx, toX(step.markPoint.x), toY(step.markPoint.y), 3.8 * lwScale, '#0f766e');
      }
    }

    _drawBisectorArcsStep(ctx, step, prog, toX, toY, pxPerCm, lwScale) {
      const st = this._styleFor('bisector-arc');
      const rPx = step.arcR * pxPerCm;
      const drawOne = (center, other, localT) => {
        if (localT <= 0) return;
        const base = Math.atan2(other.y - center.y, other.x - center.x);
        const a0 = -(base - 0.92);
        const a1 = -(base + lerp(-0.92, 0.92, clamp(localT, 0, 1)));
        ctx.save();
        ctx.strokeStyle = st.color;
        ctx.lineWidth = st.width * lwScale;
        ctx.setLineDash((st.dash || []).map((v) => v * lwScale));
        ctx.beginPath();
        ctx.arc(toX(center.x), toY(center.y), rPx, a0, a1, true);
        ctx.stroke();
        ctx.restore();
      };
      drawOne(step.p1, step.p2, clamp((prog * 2 - 0.18) / 0.68, 0, 1));
      drawOne(step.p2, step.p1, clamp(((prog - 0.5) * 2 - 0.18) / 0.68, 0, 1));
    }

    _drawLabels(ctx, labels, toX, toY, isDeskTexture) {
      const fs = isDeskTexture ? 26 : 13;
      ctx.save();
      ctx.font = `700 ${fs}px "Inter", "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const placed = [];
      for (const lb of labels) {
        let sx = toX(lb.at.x + (lb.dx || 0));
        let sy = toY(lb.at.y + (lb.dy || 0));
        // Simple collision repulsion so no two point letters ever overlap
        const minDist = fs * 1.15;
        for (let iter = 0; iter < 4; iter++) {
          for (const prev of placed) {
            const dx = sx - prev.x;
            const dy = sy - prev.y;
            const d = Math.hypot(dx, dy);
            if (d < minDist) {
              const push = (minDist - d) * 0.65 + 2;
              const nx = d > 0.1 ? dx / d : 0;
              const ny = d > 0.1 ? dy / d : -1;
              sx += nx * push;
              sy += ny * push;
            }
          }
        }
        placed.push({ x: sx, y: sy });

        const labelStr = String(lb.text).replace(/([A-Z])'/g, '$1\u2032');
        const metrics = ctx.measureText(labelStr);
        const padX = isDeskTexture ? 8 : 4;
        const boxW = metrics.width + padX * 2;
        const boxH = fs + (isDeskTexture ? 6 : 3);
        ctx.fillStyle = this.darkPaper ? 'rgba(15, 23, 34, 0.78)' : 'rgba(252, 250, 243, 0.85)';
        ctx.fillRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH);
        ctx.fillStyle = lb.subtle
          ? this.darkPaper
            ? '#94a3b8'
            : '#64748b'
          : this.darkPaper
          ? '#f8fafc'
          : '#0f172a';
        ctx.fillText(labelStr, sx, sy + 1);
      }
      ctx.restore();
    }
  }

  if (root) {
    root.DraftingEngine = DraftingEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
