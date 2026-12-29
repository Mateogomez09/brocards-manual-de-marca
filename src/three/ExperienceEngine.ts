import * as THREE from 'three';
import type { AnatomyLayerId, CardFinish } from '../types/brand';
import { createContactShadow, createStudioEnvironment } from './studioEnvironment';
import { CardAssembly } from './cardAssembly';
import { BoxAssembly } from './boxAssembly';
import { MemoryConstellation } from './memoryConstellation';
import { NfcWaveEffect } from './nfcWaveEffect';
import { evaluateChoreography } from './cameraChoreography';

export interface EngineCallbacks {
  onProgressChange?: (progress: number) => void;
  onCardClick?: () => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export class ExperienceEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envTexture: THREE.Texture;

  private readonly stageGroup = new THREE.Group();
  private readonly contactShadow: THREE.Mesh;
  private readonly boxAssembly: BoxAssembly;
  private readonly heroCard: CardAssembly;
  private readonly companionCardA: CardAssembly;
  private readonly companionCardB: CardAssembly;
  private readonly memories: MemoryConstellation;
  private readonly nfcWaves: NfcWaveEffect;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2(0, 0);

  private targetProgress = 0.0;
  private currentProgress = 0.0;
  private pointerTarget = { x: 0, y: 0 };
  private pointerSmooth = { x: 0, y: 0 };
  private flipTarget = 0;
  private flipCurrent = 0;
  private isSealed = false;

  private rafId = 0;
  private lastTime = performance.now();
  private elapsed = 0;
  private readonly callbacks: EngineCallbacks;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = null;

    this.camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      40
    );

    this.envTexture = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    // Luz principal con contraste direccional 3D y recorte posterior
    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.45);
    keyLight.position.set(-2.8, 5.8, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#FFFFFF', 0.24);
    fillLight.position.set(4.2, 1.6, 2.0);
    this.scene.add(fillLight);

    const backRimLight = new THREE.DirectionalLight('#FFFFFF', 0.5);
    backRimLight.position.set(0, 3.2, -4.5);
    this.scene.add(backRimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    this.contactShadow = createContactShadow();
    this.boxAssembly = new BoxAssembly(maxAniso);
    this.heroCard = new CardAssembly(maxAniso);
    this.companionCardA = new CardAssembly(maxAniso);
    this.companionCardB = new CardAssembly(maxAniso);
    this.memories = new MemoryConstellation();
    this.nfcWaves = new NfcWaveEffect();

    this.heroCard.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    this.companionCardA.group.visible = false;
    this.companionCardB.group.visible = false;

    this.stageGroup.add(
      this.contactShadow,
      this.boxAssembly.group,
      this.heroCard.group,
      this.companionCardA.group,
      this.companionCardB.group,
      this.memories.group,
      this.nfcWaves.group
    );
    this.scene.add(this.stageGroup);

    this.setFinishAndLabel('blanco', "VERANO '27 · FORMENTERA", 'BC-MEM-2027-084');

    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('click', this.handleClick);

    this.animate();
  }

  public setTargetProgress(p: number): void {
    this.targetProgress = Math.max(0, Math.min(1, p));
  }

  public setFinishAndLabel(finish: CardFinish, label: string, uid: string): void {
    this.heroCard.setFinishAndLabel(finish, label, uid);

    const others: CardFinish[] = (['blanco', 'negro', 'rosa'] as CardFinish[]).filter(
      (f) => f !== finish
    );
    this.companionCardA.setFinishAndLabel(others[0], label, uid);
    this.companionCardB.setFinishAndLabel(others[1], label, uid);
  }

  public setFlipped(flipped: boolean): void {
    this.flipTarget = flipped ? Math.PI : 0;
  }

  public setHighlightLayer(layer: AnatomyLayerId): void {
    this.heroCard.setHighlightLayer(layer);
  }

  public setSealed(sealed: boolean): void {
    this.isSealed = sealed;
    this.nfcWaves.triggerPulse();
  }

  public setFeaturedMemory(index: number): void {
    this.memories.setFeaturedIndex(index);
  }

  public triggerNfcPulse(): void {
    this.nfcWaves.triggerPulse();
  }

  private handleResize = (): void => {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    this.pointerTarget.x = nx;
    this.pointerTarget.y = ny;
    this.pointerNdc.set(nx, ny);

    if (this.memories.group.visible) {
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.memories.getInteractableMeshes(), false);
      this.memories.setHoveredMesh(hits.length > 0 ? hits[0].object : null);
    } else {
      this.memories.setHoveredMesh(null);
    }
  };

  private handleClick = (): void => {
    if (this.currentProgress >= 0.28 && this.currentProgress <= 0.42) {
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObject(this.heroCard.group, true);
      if (hits.length > 0 && this.callbacks.onCardClick) {
        this.callbacks.onCardClick();
      }
    }
  };

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    const progressDamp = 1 - Math.exp(-4.5 * dt);
    const pointerDamp = 1 - Math.exp(-7.0 * dt);
    this.currentProgress += (this.targetProgress - this.currentProgress) * progressDamp;
    this.pointerSmooth.x += (this.pointerTarget.x - this.pointerSmooth.x) * pointerDamp;
    this.pointerSmooth.y += (this.pointerTarget.y - this.pointerSmooth.y) * pointerDamp;
    this.flipCurrent += (this.flipTarget - this.flipCurrent) * (1 - Math.exp(-7.5 * dt));

    if (this.callbacks.onProgressChange) {
      this.callbacks.onProgressChange(this.currentProgress);
    }

    const pose = evaluateChoreography(this.currentProgress);
    const isNarrow = window.innerWidth < 860;
    const stageX = isNarrow ? 0 : pose.stagePos[0];

    this.camera.position.set(
      pose.camPos[0] + this.pointerSmooth.x * 0.12,
      pose.camPos[1] + this.pointerSmooth.y * 0.08,
      pose.camPos[2]
    );
    this.camera.lookAt(pose.camLookAt[0], pose.camLookAt[1], pose.camLookAt[2]);

    this.stageGroup.position.set(stageX, pose.stagePos[1], pose.stagePos[2]);

    // Caja rígida 100% opaca
    this.boxAssembly.group.position.set(...pose.boxPos);
    this.boxAssembly.group.rotation.set(
      pose.boxRot[0] + this.pointerSmooth.y * 0.06,
      pose.boxRot[1] + this.pointerSmooth.x * 0.085,
      pose.boxRot[2]
    );
    // En el cierre final, la tapa permanece oculta hasta que la blanca empieza a bajar (p >= 0.962)
    const lidOpen =
      this.currentProgress >= 0.962
        ? 0.58 * (1 - smoothstep(0.962, 1.0, this.currentProgress))
        : pose.lidLift;
    this.boxAssembly.setState(lidOpen, pose.baseDrop, pose.boxVisible > 0.02);

    // Tarjeta 100% solidaria con la caja por cuaterniones mientras está encajada
    this.heroCard.group.visible = true;
    const floatFactor = smoothstep(0.26, 0.33, this.currentProgress);
    const idleFloat = Math.sin(this.elapsed * 1.4) * 0.016 * floatFactor;

    const qBox = this.boxAssembly.group.quaternion;
    const qSlotLocal = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    const qLocked = qBox.clone().multiply(qSlotLocal);

    const liftFromSlot = smoothstep(0.23, 0.28, this.currentProgress) * 0.52;
    const slotLocalOffset = new THREE.Vector3(
      0,
      0.034 + this.boxAssembly.baseGroup.position.y + liftFromSlot,
      0
    );
    const posLocked = slotLocalOffset
      .applyQuaternion(qBox)
      .add(this.boxAssembly.group.position);

    const freeBlend = smoothstep(0.26, 0.33, this.currentProgress);
    const posFree = new THREE.Vector3(
      pose.cardPos[0],
      pose.cardPos[1] + idleFloat,
      pose.cardPos[2]
    );
    const qFree = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        pose.cardRot[0] - this.pointerSmooth.y * 0.07 * floatFactor,
        pose.cardRot[1] + this.pointerSmooth.x * 0.11 * floatFactor + this.flipCurrent,
        pose.cardRot[2]
      )
    );

    // Cierre final circular en 3 fases:
    // 1) Negra y rosa se deslizan detrás de la blanca y desaparecen (0.942 -> 0.962)
    // 2) Solo la blanca gira horizontalmente y se encaja en el hueco (0.955 -> 0.976)
    // 3) La tapa aparece lejos atrás y baja para cerrar la caja (0.974 -> 1.000)
    const closingBlend = smoothstep(0.955, 0.976, this.currentProgress);

    if (freeBlend <= 0.001) {
      this.heroCard.group.position.copy(posLocked);
      this.heroCard.group.quaternion.copy(qLocked);
    } else if (closingBlend > 0.001) {
      const qCloseSlot = qBox.clone().multiply(qSlotLocal);
      const posCloseSlot = new THREE.Vector3(0, 0.034, 0)
        .applyQuaternion(qBox)
        .add(this.boxAssembly.group.position);
      this.heroCard.group.position.copy(posFree).lerp(posCloseSlot, closingBlend);
      this.heroCard.group.quaternion.copy(qFree).slerp(qCloseSlot, closingBlend);
    } else if (freeBlend >= 0.999) {
      this.heroCard.group.position.copy(posFree);
      this.heroCard.group.quaternion.copy(qFree);
    } else {
      this.heroCard.group.position.copy(posLocked).lerp(posFree, freeBlend);
      this.heroCard.group.quaternion.copy(qLocked).slerp(qFree, freeBlend);
    }
    const resolvedScale =
      closingBlend > 0.001
        ? THREE.MathUtils.lerp(pose.cardScale, 1.0, closingBlend)
        : pose.cardScale;
    this.heroCard.group.scale.setScalar(resolvedScale);
    this.heroCard.setExplode(pose.explodeAmount);

    // Sombra de contacto suave
    const shadowMat = this.contactShadow.material as THREE.MeshBasicMaterial;
    shadowMat.opacity =
      this.currentProgress > 0.92 ? 0.55 : pose.boxVisible > 0.2 ? 0.85 : 0.36;
    this.contactShadow.position.y =
      this.currentProgress > 0.92
        ? -1.08
        : this.currentProgress < 0.08
        ? -0.68
        : pose.boxVisible > 0.2
        ? -0.82
        : -1.06;

    // Constelación de recuerdos + ondas NFC (solo cuando la tarjeta ya está cerrada en Escena 05)
    const memoriesVis =
      smoothstep(0.555, 0.595, this.currentProgress) *
      (1 - smoothstep(0.635, 0.665, this.currentProgress));
    this.memories.group.position.copy(this.heroCard.group.position);
    this.memories.update(dt, memoriesVis, this.isSealed, this.elapsed);

    this.nfcWaves.group.position.copy(this.heroCard.group.position);
    this.nfcWaves.group.rotation.copy(this.heroCard.group.rotation);
    this.nfcWaves.update(dt, memoriesVis > 0.45 && !this.isSealed, this.elapsed);

    // Trío de acabados solo en Escena 08; se ocultan antes de que la blanca baje (p < 0.958)
    const enterFan = smoothstep(0.895, 0.935, this.currentProgress);
    const exitFan = 1 - smoothstep(0.942, 0.956, this.currentProgress);
    const fanSpread = enterFan * exitFan;
    const showTrio = this.currentProgress > 0.895 && this.currentProgress < 0.956;

    this.companionCardA.group.visible = showTrio;
    this.companionCardB.group.visible = showTrio;
    if (showTrio) {
      this.companionCardA.group.position.set(
        pose.cardPos[0] - 0.58 * fanSpread,
        pose.cardPos[1] - 0.06 + idleFloat * 0.7,
        pose.cardPos[2] - 0.28
      );
      this.companionCardA.group.rotation.set(-0.08, 0.2 * fanSpread, 0.04 * fanSpread);
      this.companionCardA.group.scale.setScalar(0.62);

      this.companionCardB.group.position.set(
        pose.cardPos[0] + 0.58 * fanSpread,
        pose.cardPos[1] - 0.06 - idleFloat * 0.6,
        pose.cardPos[2] - 0.28
      );
      this.companionCardB.group.rotation.set(-0.08, -0.2 * fanSpread, -0.04 * fanSpread);
      this.companionCardB.group.scale.setScalar(0.62);
    }

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('click', this.handleClick);
    this.heroCard.dispose();
    this.companionCardA.dispose();
    this.companionCardB.dispose();
    this.boxAssembly.dispose();
    this.memories.dispose();
    this.nfcWaves.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
  }
}
