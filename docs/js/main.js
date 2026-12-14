import { soundEngine } from './audio/soundEngine.js';
import { preloadCoreAssets } from './assets/assetsGenerator.js';
import { CONSUMABLE_CATALOG } from './engine/catalog/consumables.js';
import { getEquipmentById } from './engine/catalog/equipment.js';
import {
  chargeHoldTurn,
  getAllCombatDice,
  getMaxPlayableDice,
  isChargeDisabled,
  previewSelectedHand,
  rerollDice,
  resolveEnemyTurnStep,
  resolvePlayerAttackStep,
  setPreferredHandOverride,
  toggleSelectDie,
  useConsumableInCombat,
                         
} from './engine/combat.js';
import { MAX_CHARGE_HOLD_DICE } from './engine/constants.js';
import {
  installFromTray,
  resetCustomizeDraft,
  swapFunctionalFaces,
} from './engine/customization.js';
import {
  advanceAfterCombatWin,
  advanceAfterNonCombatNode,
  buyShopConsumable,
  buyShopEquipment,
  buyShopSkillTome,
  cancelPendingBossEquip,
  claimBossEquipmentReward,
  clearSavedRun,
  createNewRun,
  enterEndlessMode,
  finishCustomizationAndRollRoutes,
  forgeStarterFaceAtRest,
  loadSavedRun,
  pickFaceReward,
  rerollShop,
  resolveEventChoice,
  saveRunToStorage,
  selectPendingBossEquip,
  selectRouteOption,
  sellConsumable,
  sellEquipment,
  skipBossEquipmentForGold,
  upgradeSkillAtRest,
  useRestOption,
                    
} from './engine/runState.js';
             
                 
              
              
                
            
           
            
                        
import { t, toggleLocale } from './ui/i18n.js';
import { AmbientBgController } from './ui/stageBackgrounds.js';
import { playAttackVfx, playEnemyTurnVfx } from './ui/vfxOverlay.js';
import {
  renderClassPreviewFaceTooltipHtml,
  renderClassSelectHtml,
  renderCombatShellHtml,
  renderComboTableModalHtml,
  renderConsumableDetailModalHtml,
  renderCustomizeShellHtml,
  renderDeckInspectorModalHtml,
  renderDieHoldPopoverHtml,
  renderDiscardConfirmModalHtml,
  renderElementChartModalHtml,
  renderEquipModalHtml,
  renderEquipRewardHtml,
  renderEventHtml,
  renderFaceHoldTooltipHtml,
  renderFaceRewardHtml,
  renderHelpModalHtml,
  renderItemHoldTooltipHtml,
  renderMobilePauseOverlayHtml,
  renderRestForgeModalHtml,
  renderRestHtml,
  renderRestSkillGrindModalHtml,
  renderRotateOverlayHtml,
  renderRouteSelectHtml,
  renderRunEndHtml,
  renderShopHtml,
  renderStatusTooltipHtml,
  renderTargetedConsumableModalHtml,
  renderTitleBodyHtml,
  renderTopHudHtml,
  updateCombatPanelsHtml,
  updateCustomizePanelsHtml,
} from './ui/views.js';
import {
  CombatDice3DController,
  CustomizerDie3DController,
  ShowcaseDie3DController,
} from './webgl/diceRenderer.js';

                 
                    
                    
                        
                      
                                             
                                      
                                            
                                                                         
                               
                          
                                                            

class GameApp {
          root             ;
          rotateRoot              ;
          stageBg              ;
          hudRoot              ;
          stageBody              ;
          modalRoot              ;
          holdOverlayRoot              ;
          hoverTooltipRoot              ;

          savedRun                  = loadSavedRun();
          run                  = null;
          titleView                           = 'title';
          mountedPhase         = '';
          lastBgSig = '';

          rollVersion = 1;
          customPulseVersion = 0;
          selectedEnemyId                = null;
          altHandMenuOpen = false;
          mobileSleepPaused = false;
          wasHiddenForSleep = false;
          wasMobileFullscreen = false;
          intentionalFsExit = false;
          wakeOverlaySyncTimer                = null;
          selectedHeroClass              = 'warrior';
          inspectedClassFaceKey                = null;
          modal             = { kind: 'none' };
          combatWinTimer                = null;
          vfxTimer                = null;
          isVfxBusy = false;

          itemHoldTimer                = null;
          holdDownX = 0;
          holdDownY = 0;
          holdPointerId                = null;
          suppressNextClick = false;
          suppressResetTimer                = null;
          activeHoverEl                     = null;

          bgCtrl                             = null;
          showcaseCtrl                                 = null;
          combatCtrl                                = null;
          customizerCtrl                                   = null;

  constructor(root             ) {
    this.root = root;
    this.root.innerHTML = `
      <div class="viewport-shell">
        <div id="rotate-root"></div>
        <main class="game-stage">
          <div id="stage-bg" class="stage-bg"></div>
          <header id="hud-root"></header>
          <div id="stage-body" class="stage-body"></div>
          <div id="modal-root"></div>
          <div id="hold-overlay-root" class="hold-overlay-root"></div>
          <div id="hover-tooltip-root" class="hover-tooltip-root"></div>
        </main>
      </div>
    `;

    this.rotateRoot = document.getElementById('rotate-root') ;
    this.stageBg = document.getElementById('stage-bg') ;
    this.hudRoot = document.getElementById('hud-root') ;
    this.stageBody = document.getElementById('stage-body') ;
    this.modalRoot = document.getElementById('modal-root') ;
    this.holdOverlayRoot = document.getElementById('hold-overlay-root') ;
    this.hoverTooltipRoot = document.getElementById('hover-tooltip-root') ;

    this.bgCtrl = new AmbientBgController(this.stageBg);
    preloadCoreAssets();

    this.root.addEventListener('click', this.handleClick);
    this.root.addEventListener('pointerdown', this.handleHoldPointerDown);
    this.root.addEventListener('pointerover', this.handleMouseHoverIn);
    this.root.addEventListener('pointerout', this.handleMouseHoverOut);
    window.addEventListener('pointermove', this.handleHoldPointerMove);
    window.addEventListener('pointerup', this.handleHoldPointerEnd);
    window.addEventListener('pointercancel', this.handleHoldPointerEnd);
    this.root.addEventListener('contextmenu', this.handleHoldContextMenu);

    const onFullscreenStateChange = () => {
      if (this.isFullscreen()) {
        if (this.isTouchMobile()) {
          this.wasMobileFullscreen = true;
        }
        this.intentionalFsExit = false;
      } else {
        if (this.isTouchMobile() && this.wasMobileFullscreen && !this.intentionalFsExit) {
          this.wasMobileFullscreen = false;
          this.mobileSleepPaused = true;
        }
        this.intentionalFsExit = false;
      }
      this.updateMobileOverlays();
      this.syncFullscreenButtons();
    };
    document.addEventListener('fullscreenchange', onFullscreenStateChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenStateChange);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.wasHiddenForSleep = true;
        this.clearItemHoldTimer();
        this.clearHoldOverlay();
      } else {
        if (this.wasHiddenForSleep && this.isTouchMobile()) {
          this.mobileSleepPaused = true;
          this.updateMobileOverlays();
          this.syncFullscreenButtons();
        }
        this.wasHiddenForSleep = false;
      }
    });

    window.addEventListener('pagehide', () => {
      this.wasHiddenForSleep = true;
    });
    window.addEventListener('pageshow', (e) => {
      if ((e.persisted || this.wasHiddenForSleep) && this.isTouchMobile()) {
        this.wasHiddenForSleep = false;
        this.mobileSleepPaused = true;
        this.updateMobileOverlays();
        this.syncFullscreenButtons();
      }
    });

    window.addEventListener('resize', () => this.updateMobileOverlays());
    window.addEventListener('orientationchange', () => {
      this.updateMobileOverlays();
      window.setTimeout(() => this.updateMobileOverlays(), 220);
    });
    if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.addEventListener === 'function') {
      screen.orientation.addEventListener('change', () => this.updateMobileOverlays());
    }

    this.render(true);
  }

          clearItemHoldTimer() {
    if (this.itemHoldTimer !== null) {
      window.clearTimeout(this.itemHoldTimer);
      this.itemHoldTimer = null;
    }
  }

          showDieHoldOverlay(dieIdx        ) {
    if (!this.run?.combat) return;
    const allDice = getAllCombatDice(this.run);
    const die = allDice[dieIdx];
    if (!die) return;
    const roll = this.run.combat.rolls.find((r) => r.dieIndex === dieIdx);
    this.holdOverlayRoot.innerHTML = renderDieHoldPopoverHtml(die, roll?.rolledFaceIndex ?? 0);
  }

          clearHoldOverlay() {
    if (this.holdOverlayRoot) {
      this.holdOverlayRoot.innerHTML = '';
    }
    this.clearHoverTooltip();
  }

          clearHoverTooltip() {
    this.activeHoverEl = null;
    if (this.hoverTooltipRoot) {
      this.hoverTooltipRoot.innerHTML = '';
    }
  }

          buildTooltipHtmlForEl(holdEl             )         {
    const eqId = holdEl.dataset.holdEquip;
    const consId = holdEl.dataset.holdCons;
    const faceId = holdEl.dataset.holdFaceId;
    const statusKey = holdEl.dataset.statusTip;
    const statusVal = holdEl.dataset.statusVal ?? '';

    if (holdEl.dataset.classPreviewFace) {
      const [classId, idxStr] = holdEl.dataset.classPreviewFace.split(':');
      return renderClassPreviewFaceTooltipHtml(classId               , Number(idxStr));
    }
    if (eqId) {
      const eq = getEquipmentById(eqId);
      return renderItemHoldTooltipHtml(eq);
    }
    if (consId) {
      const tmpl = CONSUMABLE_CATALOG.find((c) => c.id === consId);
      if (tmpl) {
        return renderItemHoldTooltipHtml({ ...tmpl, instanceId: 'preview' });
      }
    }
    if (faceId) {
      const face = this.findFaceById(faceId);
      if (face) return renderFaceHoldTooltipHtml(face);
    }
    if (statusKey) {
      return renderStatusTooltipHtml(statusKey, statusVal);
    }
    return '';
  }

          positionHoverTooltip(anchorEl             ) {
    const stageEl = this.stageBg.parentElement;
    if (!stageEl || !this.hoverTooltipRoot) return;
    const sRect = stageEl.getBoundingClientRect();
    const aRect = anchorEl.getBoundingClientRect();
    const card = this.hoverTooltipRoot.firstElementChild                      ;
    if (!card) return;
    const cw = card.offsetWidth || 260;
    const ch = card.offsetHeight || 120;
    let left = aRect.left - sRect.left + aRect.width * 0.5 - cw * 0.5;
    left = Math.max(8, Math.min(sRect.width - cw - 8, left));
    let top = aRect.bottom - sRect.top + 8;
    if (top + ch > sRect.height - 8) {
      top = Math.max(8, aRect.top - sRect.top - ch - 8);
    }
    card.style.position = 'absolute';
    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  }

          handleMouseHoverIn = (e              ) => {
    if (e.pointerType !== 'mouse') return;
    if (this.holdOverlayRoot && this.holdOverlayRoot.innerHTML !== '') return;
    const target = e.target               ;
    const holdEl = target.closest(
      '[data-hold-equip], [data-hold-cons], [data-hold-face-id], [data-status-tip], [data-class-preview-face]',
    )                      ;
    if (!holdEl || holdEl === this.activeHoverEl) return;
    const html = this.buildTooltipHtmlForEl(holdEl);
    if (!html) return;
    this.activeHoverEl = holdEl;
    this.hoverTooltipRoot.innerHTML = html;
    this.positionHoverTooltip(holdEl);
  };

          handleMouseHoverOut = (e              ) => {
    if (e.pointerType !== 'mouse' || !this.activeHoverEl) return;
    const related = e.relatedTarget                      ;
    if (related && this.activeHoverEl.contains(related)) return;
    if (
      this.inspectedClassFaceKey &&
      this.activeHoverEl.dataset.classPreviewFace === this.inspectedClassFaceKey
    ) {
      return;
    }
    this.clearHoverTooltip();
  };

          handleHoldContextMenu = (e            ) => {
    const target = e.target               ;
    if (target.closest('[data-hold-equip], [data-hold-cons], [data-status-tip], [data-class-preview-face]')) {
      e.preventDefault();
    }
  };

          findFaceById(faceId        ) {
    if (!this.run) return null;
    const fromRewards = this.run.faceRewards.find((f) => f.id === faceId);
    if (fromRewards) return fromRewards;
    const fromTray = this.run.customizeDraft?.tray.find((f) => f.id === faceId);
    if (fromTray) return fromTray;
    for (const d of this.run.dice) {
      const found = d.faces.find((f) => f.id === faceId);
      if (found) return found;
    }
    return null;
  }

          handleHoldPointerDown = (e              ) => {
    if (e.button === 2) return;
    const target = e.target               ;
    if (target.closest('[data-buy-equip], [data-buy-cons], [data-reward-face-id], [data-boss-equip-id]')) return;
    const holdEl = target.closest(
      '[data-hold-equip], [data-hold-cons], [data-hold-face-id], [data-status-tip], [data-class-preview-face]',
    )                      ;
    if (!holdEl) return;

    this.clearItemHoldTimer();
    this.holdPointerId = e.pointerId;
    this.holdDownX = e.clientX;
    this.holdDownY = e.clientY;

    this.itemHoldTimer = window.setTimeout(() => {
      this.itemHoldTimer = null;
      if (this.holdPointerId === null) return;
      const html = this.buildTooltipHtmlForEl(holdEl);
      if (html) {
        this.clearHoverTooltip();
        this.holdOverlayRoot.innerHTML = html;
        this.suppressNextClick = true;
      }
    }, 360);
  };

          handleHoldPointerMove = (e              ) => {
    if (this.holdPointerId !== e.pointerId) return;
    if (Math.hypot(e.clientX - this.holdDownX, e.clientY - this.holdDownY) > 12) {
      this.clearItemHoldTimer();
    }
  };

          handleHoldPointerEnd = (e              ) => {
    if (this.holdPointerId !== e.pointerId) return;
    this.clearItemHoldTimer();
    this.holdPointerId = null;
    this.clearHoldOverlay();
    if (this.suppressNextClick) {
      if (this.suppressResetTimer !== null) window.clearTimeout(this.suppressResetTimer);
      this.suppressResetTimer = window.setTimeout(() => {
        this.suppressNextClick = false;
        this.suppressResetTimer = null;
      }, 150);
    }
  };

          isTouchMobile()          {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0 ||
      Math.min(window.innerWidth, window.innerHeight) < 600
    );
  }

          isPortraitMobile()          {
    if (!this.isTouchMobile()) return false;
    const vw = window.visualViewport?.width ?? window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    return vh > vw;
  }

          isFullscreen()          {
    const doc = document                                                           ;
    return Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
  }

          updateMobileOverlays() {
    if (!this.rotateRoot) return;
    const portraitLocked = this.isPortraitMobile();
    this.rotateRoot.innerHTML =
      renderRotateOverlayHtml(portraitLocked) +
      (this.mobileSleepPaused ? renderMobilePauseOverlayHtml(this.run?.stage ?? null) : '');
  }

          syncFullscreenButtons() {
    const showFsHighlight = this.isTouchMobile() && !this.isFullscreen();
    if (this.run) {
      this.hudRoot.innerHTML = renderTopHudHtml(this.run, soundEngine.isMuted(), showFsHighlight);
      return;
    }
    const stageFsBtn = this.stageBody?.querySelector('[data-action="enter-landscape-fs"]')                      ;
    if (stageFsBtn) {
      stageFsBtn.style.display = showFsHighlight ? '' : 'none';
    }
  }

          syncClassSelectionDom() {
    if (!this.stageBody) return;
    const cards = this.stageBody.querySelectorAll('.class-card[data-focus-class]');
    cards.forEach((el) => {
      const clsId = (el               ).dataset.focusClass;
      el.classList.toggle('is-selected', clsId === this.selectedHeroClass);
    });
    const dieBtns = this.stageBody.querySelectorAll('.class-die-face-btn[data-class-preview-face]');
    dieBtns.forEach((el) => {
      const key = (el               ).dataset.classPreviewFace;
      el.classList.toggle('is-inspected', Boolean(this.inspectedClassFaceKey && key === this.inspectedClassFaceKey));
    });
  }

          async enterMobileLandscapeFullscreen() {
    try {
      const el = document.documentElement                   
                                                      
       ;
      if (!this.isFullscreen()) {
        if (el.requestFullscreen) {
          try {
            await el.requestFullscreen({ navigationUI: 'hide' }                     );
          } catch {
            await el.requestFullscreen();
          }
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      }
    } catch {
      // Fullscreen may be blocked on iOS Safari or embedded iframes; continue gracefully
    }
    try {
      const orient = screen.orientation                         
                                            
       ;
      if (orient && typeof orient.lock === 'function') {
        try {
          await orient.lock('landscape');
        } catch {
          await orient.lock('landscape-primary');
        }
      }
    } catch {
      // Orientation lock only works on supported browsers (e.g., Android Chrome fullscreen)
    } finally {
      window.scrollTo?.(0, 1);
      this.updateMobileOverlays();
      this.syncFullscreenButtons();
      if (this.wakeOverlaySyncTimer !== null) {
        window.clearTimeout(this.wakeOverlaySyncTimer);
      }
      this.wakeOverlaySyncTimer = window.setTimeout(() => {
        this.wakeOverlaySyncTimer = null;
        this.updateMobileOverlays();
        this.syncFullscreenButtons();
      }, 260);
    }
  }

          destroy3DControllers() {
    this.showcaseCtrl?.destroy();
    this.showcaseCtrl = null;
    this.combatCtrl?.destroy();
    this.combatCtrl = null;
    this.customizerCtrl?.destroy();
    this.customizerCtrl = null;
  }

          cancelPendingCombatTimers() {
    if (this.combatWinTimer !== null) {
      window.clearTimeout(this.combatWinTimer);
      this.combatWinTimer = null;
    }
    if (this.vfxTimer !== null) {
      window.clearTimeout(this.vfxTimer);
      this.vfxTimer = null;
    }
    this.isVfxBusy = false;
  }

          isCombatTransitioning()          {
    return Boolean(
      this.isVfxBusy ||
        (this.run?.phase === 'combat' &&
          this.run.combat &&
          this.run.combat.enemies.every((e) => e.hp <= 0)),
    );
  }

          setRun(next                 , forceShellRebuild = false) {
    if (this.combatWinTimer !== null) {
      window.clearTimeout(this.combatWinTimer);
      this.combatWinTimer = null;
    }

    this.run = next;
    if (next) {
      saveRunToStorage(next);
      if (next.phase === 'defeat') {
        this.savedRun = null;
        soundEngine.defeatTone();
      } else if (next.phase === 'victory') {
        this.savedRun = next;
        soundEngine.victoryFanfare();
      } else {
        this.savedRun = next;
      }

      // Auto-advance after all enemies are defeated
      if (next.phase === 'combat' && next.combat && next.combat.enemies.every((e) => e.hp <= 0)) {
        soundEngine.victoryFanfare();
        this.combatWinTimer = window.setTimeout(() => {
          this.combatWinTimer = null;
          if (this.run) {
            this.setRun(advanceAfterCombatWin(this.run));
          }
        }, 650);
      }
    }

    this.render(forceShellRebuild);
  }

          updateStageBackground(act           , phase                   , isBoss         ) {
    const sig = `${act}|${phase}|${isBoss ? 1 : 0}`;
    if (this.lastBgSig !== sig) {
      this.lastBgSig = sig;
      this.bgCtrl?.setScene(act, phase, isBoss);
    }
  }

          render(forceShellRebuild = false) {
    this.updateMobileOverlays();
    const muted = soundEngine.isMuted();
    const showFsHighlight = this.isTouchMobile() && !this.isFullscreen();

    if (!this.run) {
      this.updateStageBackground(1, 'title', false);
      this.hudRoot.className = '';
      this.hudRoot.innerHTML = '';
      this.stageBody.className = '';
      this.stageBody.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;position:relative;z-index:2;';

      const desiredPhase = `title_${this.titleView}`;
      if (this.mountedPhase !== desiredPhase || forceShellRebuild) {
        this.destroy3DControllers();
        if (this.titleView === 'class_select') {
          this.stageBody.innerHTML = renderClassSelectHtml(
            muted,
            showFsHighlight,
            this.selectedHeroClass,
            this.inspectedClassFaceKey,
          );
        } else {
          this.stageBody.innerHTML = renderTitleBodyHtml(this.savedRun?.stage ?? null, muted, showFsHighlight);
          const host = document.getElementById('showcase-3d-host');
          if (host) {
            this.showcaseCtrl = new ShowcaseDie3DController(host);
          }
        }
        this.mountedPhase = desiredPhase;
      }
      this.renderModal();
      return;
    }

    const run = this.run;
    this.updateStageBackground(run.act, run.phase, Boolean(run.combat?.isBoss));
    this.hudRoot.className = 'top-hud';
    this.hudRoot.innerHTML = renderTopHudHtml(run, muted, showFsHighlight);
    this.stageBody.className = 'stage-body';
    this.stageBody.style.cssText = '';

    const phaseChanged = this.mountedPhase !== run.phase || forceShellRebuild;
    if (phaseChanged) {
      this.altHandMenuOpen = false;
      this.destroy3DControllers();
      this.mountedPhase = run.phase;

      if (run.phase === 'combat') {
        this.stageBody.innerHTML = renderCombatShellHtml();
        const host = document.getElementById('combat-3d-host');
        if (host) {
          this.combatCtrl = new CombatDice3DController(
            host,
            (dieIdx) => this.handleToggleDie(dieIdx),
            (dieIdx) => this.showDieHoldOverlay(dieIdx),
            () => this.clearHoldOverlay(),
          );
        }
      } else if (run.phase === 'customize') {
        this.stageBody.innerHTML = renderCustomizeShellHtml();
        const host = document.getElementById('customizer-3d-host');
        if (host) {
          this.customizerCtrl = new CustomizerDie3DController(host, (faceIdx) => {
            if (!this.run?.customizeDraft) return;
            this.run = {
              ...this.run,
              customizeDraft: {
                ...this.run.customizeDraft,
                selectedFaceIndex: faceIdx,
                lastErrorKey: null,
              },
            };
            this.render(false);
          });
        }
      }
    }

    // Update phase bodies
    if (run.phase === 'combat' && run.combat) {
      const { curseBannerHtml, arenaHtml, playerBarHtml, bottomHtml } = updateCombatPanelsHtml(
        run,
        this.selectedEnemyId,
        this.altHandMenuOpen,
      );
      const curseSlot = document.getElementById('combat-curse-banner');
      if (curseSlot) curseSlot.innerHTML = curseBannerHtml;
      document.getElementById('combat-arena') .innerHTML = arenaHtml;
      document.getElementById('combat-player-bar') .innerHTML = playerBarHtml;
      document.getElementById('combat-bottom') .innerHTML = bottomHtml;

      const allDice = getAllCombatDice(run);
      this.combatCtrl?.update(
        allDice,
        run.combat.rolls,
        run.combat.selectedDiceIndices,
        this.rollVersion,
        run.combat.chargedNextHand,
      );
    } else if (run.phase === 'face_reward') {
      this.stageBody.innerHTML = renderFaceRewardHtml(
        run.faceRewards,
        run.faceRewardPickCount,
        run.faceRewardPickedIds,
      );
    } else if (run.phase === 'equip_reward') {
      this.stageBody.innerHTML = renderEquipRewardHtml(run);
    } else if (run.phase === 'customize' && run.customizeDraft) {
      const { tabsHtml, rightHtml, hintText } = updateCustomizePanelsHtml(run.customizeDraft);
      document.getElementById('custom-dice-tabs') .innerHTML = tabsHtml;
      document.getElementById('custom-right') .innerHTML = rightHtml;
      document.getElementById('custom-3d-hint') .textContent = hintText;

      const currentDie =
        run.customizeDraft.dice[run.customizeDraft.selectedDieIndex] ?? run.customizeDraft.dice[0];
      this.customizerCtrl?.update(
        currentDie,
        run.customizeDraft.selectedFaceIndex,
        this.customPulseVersion,
      );
    } else if (run.phase === 'route_select') {
      this.stageBody.innerHTML = renderRouteSelectHtml(run);
      const scrollWrap = document.getElementById('roadmap-scroll-wrap');
      const nextHd = scrollWrap?.querySelector('.roadmap-stage-hd.next-stage')                      ;
      if (scrollWrap && nextHd) {
        scrollWrap.scrollLeft = Math.max(0, nextHd.offsetLeft - scrollWrap.clientWidth * 0.32);
      }
    } else if (run.phase === 'shop' && run.shop) {
      this.stageBody.innerHTML = renderShopHtml(run);
    } else if (run.phase === 'rest') {
      this.stageBody.innerHTML = renderRestHtml(run);
    } else if (run.phase === 'event' && run.event) {
      this.stageBody.innerHTML = renderEventHtml(run.event, run.gold);
    } else if (run.phase === 'victory' || run.phase === 'defeat') {
      this.stageBody.innerHTML = renderRunEndHtml(run, run.phase === 'victory');
    }

    this.renderModal();
  }

          renderModal() {
    if (this.modal.kind === 'none') {
      this.modalRoot.innerHTML = '';
      return;
    }

    if (this.modal.kind === 'help') {
      this.modalRoot.innerHTML = renderHelpModalHtml();
      return;
    }

    if (this.modal.kind === 'elements') {
      this.modalRoot.innerHTML = renderElementChartModalHtml();
      return;
    }

    if (!this.run) {
      this.modalRoot.innerHTML = '';
      return;
    }

    if (this.modal.kind === 'combos') {
      this.modalRoot.innerHTML = renderComboTableModalHtml(this.run);
    } else if (this.modal.kind === 'rest_skill') {
      this.modalRoot.innerHTML = renderRestSkillGrindModalHtml(this.run);
    } else if (this.modal.kind === 'rest_forge') {
      this.modalRoot.innerHTML = renderRestForgeModalHtml(
        this.run,
        this.modal.dieIdx,
        this.modal.faceIdx,
      );
    } else if (this.modal.kind === 'deck') {
      const dice = this.run.phase === 'combat' ? getAllCombatDice(this.run) : this.run.dice;
      this.modalRoot.innerHTML = renderDeckInspectorModalHtml(dice, this.modal.dieIndex);
    } else if (this.modal.kind === 'equip') {
      const eq = this.run.equipment.find((e) => e.id === (this.modal                       ).equipId);
      this.modalRoot.innerHTML = eq ? renderEquipModalHtml(eq, this.run) : '';
    } else if (this.modal.kind === 'cons') {
      const c = this.run.consumables.find(
        (x) => x.instanceId === (this.modal                              ).consInstanceId,
      );
      this.modalRoot.innerHTML = c ? renderConsumableDetailModalHtml(c, this.run) : '';
    } else if (this.modal.kind === 'targeted_cons' && this.run.combat) {
      this.modalRoot.innerHTML = renderTargetedConsumableModalHtml(
        this.modal.item,
        this.run,
        this.modal.chiselDieIdx,
      );
    } else if (this.modal.kind === 'discard_confirm' && this.run.customizeDraft) {
      this.modalRoot.innerHTML = renderDiscardConfirmModalHtml(this.run.customizeDraft.tray.length);
    } else {
      this.modalRoot.innerHTML = '';
    }
  }

          handleToggleDie(idx        ) {
    if (!this.run || this.isCombatTransitioning()) return;
    const wasSelected = this.run.combat?.selectedDiceIndices.includes(idx) ?? false;
    const next = toggleSelectDie(this.run, idx);
    if (next !== this.run) {
      this.altHandMenuOpen = false;
      soundEngine.diceSelect(!wasSelected);
      this.setRun(next);
    }
  }

          applyConsumablePayload(item                , payload                   ) {
    if (!this.run) return;
    const next = useConsumableInCombat(this.run, item.instanceId, payload);
    if (item.id === 'ruby_potion') soundEngine.healChime();
    else if (item.id === 'bastion_scroll') soundEngine.shieldGain();
    else if (item.id === 'fireflask') soundEngine.aoeBlast();
    else if (item.id === 'phantom_die' || item.id === 'alchemist_chisel' || item.id === 'prismatic_dye') {
      soundEngine.diceRoll();
      this.rollVersion += 1;
    } else {
      soundEngine.elementCrit();
    }
    this.modal = { kind: 'none' };
    this.setRun(next);
  }

          handleClick = (e            ) => {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }

    const target = e.target               ;
    if (this.inspectedClassFaceKey && !target.closest('[data-class-preview-face]')) {
      this.inspectedClassFaceKey = null;
      this.syncClassSelectionDom();
      this.clearHoverTooltip();
    }

    // 1. Check specific data attributes via closest()
    const actionEl = target.closest('[data-action]')                      ;
    if (actionEl) {
      const action = actionEl.dataset.action ;
      if (action === 'close-modal') {
        if (target === actionEl || actionEl.tagName === 'BUTTON') {
          this.modal = { kind: 'none' };
          this.renderModal();
          return;
        }
      }

      if (action === 'resume-mobile-pause') {
        this.mobileSleepPaused = false;
        this.wasHiddenForSleep = false;
        soundEngine.diceSelect(true);
        void this.enterMobileLandscapeFullscreen();
        this.updateMobileOverlays();
        return;
      }

      if (action === 'enter-landscape-fs') {
        void this.enterMobileLandscapeFullscreen();
        this.updateMobileOverlays();
        return;
      }

      if (action === 'lang') {
        toggleLocale();
        this.render(this.run === null);
        return;
      }

      if (action === 'mute') {
        soundEngine.toggleMute();
        const showFsHighlight = this.isTouchMobile() && !this.isFullscreen();
        if (!this.run) this.render(true);
        else this.hudRoot.innerHTML = renderTopHudHtml(this.run, soundEngine.isMuted(), showFsHighlight);
        return;
      }

      if (action === 'fullscreen') {
        if (!this.isFullscreen()) {
          void this.enterMobileLandscapeFullscreen();
        } else {
          this.intentionalFsExit = true;
          try {
            void document.exitFullscreen?.();
          } catch {
            // ignore
          }
        }
        return;
      }

      if (action === 'help') {
        this.modal = { kind: 'help' };
        this.renderModal();
        return;
      }

      if (action === 'open-elements') {
        this.modal = { kind: 'elements' };
        this.renderModal();
        return;
      }

      if (action === 'new-run') {
        if (this.isTouchMobile()) {
          void this.enterMobileLandscapeFullscreen();
        }
        this.cancelPendingCombatTimers();
        this.clearHoldOverlay();
        this.inspectedClassFaceKey = null;
        this.modal = { kind: 'none' };
        this.titleView = 'class_select';
        this.render(true);
        return;
      }

      if (action === 'back-title') {
        this.inspectedClassFaceKey = null;
        this.clearHoverTooltip();
        this.titleView = 'title';
        this.render(true);
        return;
      }

      if (action === 'restart-run') {
        if (this.isTouchMobile()) {
          void this.enterMobileLandscapeFullscreen();
        }
        this.cancelPendingCombatTimers();
        this.clearHoldOverlay();
        this.inspectedClassFaceKey = null;
        clearSavedRun();
        this.savedRun = null;
        this.run = null;
        this.selectedEnemyId = null;
        this.altHandMenuOpen = false;
        this.modal = { kind: 'none' };
        this.titleView = 'class_select';
        this.render(true);
        return;
      }

      if (action === 'continue-run' && this.savedRun) {
        if (this.isTouchMobile()) {
          void this.enterMobileLandscapeFullscreen();
        }
        this.cancelPendingCombatTimers();
        this.clearHoldOverlay();
        this.inspectedClassFaceKey = null;
        this.altHandMenuOpen = false;
        this.rollVersion += 1;
        this.setRun(this.savedRun, true);
        return;
      }

      if (action !== 'close-modal' && !this.run) return;
      if (!this.run && action === 'close-modal') {
        // Still allow non-modal clicks when title screen has no run, otherwise ignore
      }

      if (this.run && action === 'open-combos') {
        this.modal = { kind: 'combos' };
        this.renderModal();
        return;
      }

      if (this.run && action === 'open-deck') {
        this.modal = { kind: 'deck', dieIndex: null };
        this.renderModal();
        return;
      }

      if (this.run && action === 'toggle-alt-hands') {
        this.altHandMenuOpen = !this.altHandMenuOpen;
        this.render(false);
        return;
      }

      // Combat actions
      if (this.run && action === 'reroll-selected' && this.run.combat && !this.isCombatTransitioning()) {
        const indices = this.run.combat.selectedDiceIndices;
        if (this.run.rerollsLeft > 0 && indices.length >= 1 && indices.length <= 5) {
          this.altHandMenuOpen = false;
          this.rollVersion += 1;
          soundEngine.diceRoll();
          this.setRun(rerollDice(this.run, indices));
        }
        return;
      }

      if (this.run && action === 'charge-hold' && this.run.combat && !this.isCombatTransitioning()) {
        if (isChargeDisabled(this.run)) return;
        const heldCount = this.run.combat.selectedDiceIndices.length;
        if (heldCount > MAX_CHARGE_HOLD_DICE) return;
        this.clearHoldOverlay();
        this.altHandMenuOpen = false;
        const afterCharge = chargeHoldTurn(this.run);
        this.rollVersion += 1;
        this.setRun(afterCharge);
        const actions = afterCharge.combat?.lastEnemyActions ?? [];
        playEnemyTurnVfx(this.stageBody, actions);
        const dealtDmg = actions.some((a) => a.damageToPlayer > 0);
        const shieldBlockedOrGained = actions.some((a) => a.blockedByShield > 0 || a.shieldGained > 0);
        if (dealtDmg) {
          soundEngine.attackHit();
        } else if (shieldBlockedOrGained) {
          soundEngine.shieldGain();
        } else if (afterCharge.phase === 'combat') {
          soundEngine.diceRoll();
        }
        return;
      }

      if (this.run && action === 'play-hand' && this.run.combat && !this.isCombatTransitioning()) {
        const maxPlay = getMaxPlayableDice(this.run);
        if (
          this.run.combat.selectedDiceIndices.length < 1 ||
          this.run.combat.selectedDiceIndices.length > maxPlay
        ) {
          return;
        }
        const living = this.run.combat.enemies.filter((x) => x.hp > 0);
        const targetId =
          living.find((x) => x.id === this.selectedEnemyId)?.id ?? living[0]?.id ?? null;

        const selectedIndices = [...this.run.combat.selectedDiceIndices];
        const preview = previewSelectedHand(this.run, targetId);
        const allPts = this.combatCtrl?.getDiceScreenPositions(this.stageBody) ?? [];
        const playedDiePoints = selectedIndices
          .map((idx) => allPts.find((p) => p.dieIndex === idx))
          .filter((p)                                                  => Boolean(p))
          .map((p) => ({ x: p.x, y: p.y }));

        this.clearHoldOverlay();
        this.altHandMenuOpen = false;
        this.isVfxBusy = true;
        const afterAttack = resolvePlayerAttackStep(this.run, targetId);
        const summary = afterAttack.combat?.lastPlayedSummary;
        if (summary) {
          if (summary.counteredEnemyIds.length > 0) soundEngine.elementCrit();
          else if (summary.isAoe) soundEngine.aoeBlast();
          else soundEngine.attackHit();
        }

        this.setRun(afterAttack);
        playAttackVfx(this.stageBody, summary, {
          playedDiePoints,
          handTitle: preview ? t(`hand.${preview.best.handType}`) : undefined,
          comboMult: preview?.best.comboMult,
          elemComboMult: preview?.best.elemComboMult,
          chargeMult: preview?.best.chargeMult,
        });

        const allDead = afterAttack.combat?.enemies.every((e) => e.hp <= 0) ?? false;
        if (afterAttack.phase === 'combat' && afterAttack.combat && !allDead) {
          this.vfxTimer = window.setTimeout(() => {
            this.vfxTimer = null;
            this.isVfxBusy = false;
            if (!this.run || this.run.phase !== 'combat' || !this.run.combat) return;
            const afterEnemy = resolveEnemyTurnStep(this.run);
            this.rollVersion += 1;
            this.setRun(afterEnemy);
            const actions = afterEnemy.combat?.lastEnemyActions ?? [];
            playEnemyTurnVfx(this.stageBody, actions);

            const dealtDmg = actions.some((a) => a.damageToPlayer > 0);
            const shieldBlockedOrGained = actions.some((a) => a.blockedByShield > 0 || a.shieldGained > 0);
            if (dealtDmg) {
              soundEngine.attackHit();
            } else if (shieldBlockedOrGained) {
              soundEngine.shieldGain();
            } else if (afterEnemy.phase === 'combat') {
              soundEngine.diceRoll();
            }
          }, 460);
        } else {
          this.isVfxBusy = false;
        }
        return;
      }

      // Customize actions
      if (this.run && action === 'install-tray' && this.run.customizeDraft) {
        const d = this.run.customizeDraft;
        if (d.selectedTrayFaceId) {
          const nextDraft = installFromTray(d, d.selectedTrayFaceId, d.selectedDieIndex, d.selectedFaceIndex);
          this.customPulseVersion += 1;
          soundEngine.socketInstall();
          this.setRun({ ...this.run, customizeDraft: nextDraft });
        }
        return;
      }

      if (this.run && action === 'swap-face' && this.run.customizeDraft) {
        const d = this.run.customizeDraft;
        const slot = d.dice[d.selectedDieIndex].faces[d.selectedFaceIndex];
        if (slot.isStarter) {
          this.setRun({
            ...this.run,
            customizeDraft: { ...d, swapSource: null, lastErrorKey: 'custom.error.starter_locked' },
          });
          return;
        }
        if (!d.swapSource) {
          this.setRun({
            ...this.run,
            customizeDraft: {
              ...d,
              selectedTrayFaceId: null,
              swapSource: { dieIndex: d.selectedDieIndex, faceIndex: d.selectedFaceIndex },
              lastErrorKey: null,
            },
          });
          return;
        }
        const nextDraft = swapFunctionalFaces(
          d,
          d.swapSource.dieIndex,
          d.swapSource.faceIndex,
          d.selectedDieIndex,
          d.selectedFaceIndex,
        );
        if (!nextDraft.lastErrorKey) {
          this.customPulseVersion += 1;
          soundEngine.socketInstall();
        }
        this.setRun({ ...this.run, customizeDraft: nextDraft });
        return;
      }

      if (this.run && action === 'reset-draft' && this.run.customizeDraft) {
        this.setRun({ ...this.run, customizeDraft: resetCustomizeDraft(this.run.customizeDraft) });
        return;
      }

      if (this.run && action === 'finish-customize' && this.run.customizeDraft) {
        if (this.run.customizeDraft.tray.length > 0) {
          this.modal = { kind: 'discard_confirm' };
          this.renderModal();
        } else {
          this.setRun(finishCustomizationAndRollRoutes(this.run));
        }
        return;
      }

      if (this.run && action === 'confirm-discard-finish' && this.run.customizeDraft) {
        this.modal = { kind: 'none' };
        this.setRun(finishCustomizationAndRollRoutes(this.run));
        return;
      }

      if (this.run && action === 'reroll-shop') {
        soundEngine.diceRoll();
        this.setRun(rerollShop(this.run));
        return;
      }

      if (this.run && action === 'open-rest-grind') {
        this.modal = { kind: 'rest_skill' };
        this.renderModal();
        return;
      }

      if (this.run && action === 'open-rest-forge') {
        const firstStarterIdx = Math.max(
          0,
          this.run.dice[0].faces.findIndex((f) => f.isStarter),
        );
        this.modal = { kind: 'rest_forge', dieIdx: 0, faceIdx: firstStarterIdx };
        this.renderModal();
        return;
      }

      if (this.run && (action === 'leave-shop' || action === 'leave-rest' || action === 'leave-event')) {
        this.setRun(advanceAfterNonCombatNode(this.run));
        return;
      }

      if (this.run && action === 'cancel-boss-replace') {
        this.setRun(cancelPendingBossEquip(this.run));
        return;
      }

      if (this.run && action === 'skip-boss-equip') {
        soundEngine.coinClink();
        this.setRun(skipBossEquipmentForGold(this.run));
        return;
      }

      if (this.run && action === 'enter-endless') {
        this.setRun(enterEndlessMode(this.run));
        return;
      }

      if (action !== 'close-modal') {
        return;
      }
    }

    const previewFaceEl = target.closest('[data-class-preview-face]')                      ;
    if (previewFaceEl && !this.run && this.titleView === 'class_select') {
      const key = previewFaceEl.dataset.classPreviewFace ;
      const [clsId] = key.split(':')                         ;
      this.selectedHeroClass = clsId;
      this.inspectedClassFaceKey = this.inspectedClassFaceKey === key ? null : key;
      this.syncClassSelectionDom();
      if (this.inspectedClassFaceKey) {
        const html = this.buildTooltipHtmlForEl(previewFaceEl);
        if (html) {
          this.activeHoverEl = previewFaceEl;
          this.hoverTooltipRoot.innerHTML = html;
          this.positionHoverTooltip(previewFaceEl);
          soundEngine.diceSelect(true);
        }
      } else {
        this.clearHoverTooltip();
      }
      return;
    }

    const selectClassEl = target.closest('[data-select-class]')                      ;
    if (selectClassEl) {
      this.inspectedClassFaceKey = null;
      this.clearHoverTooltip();
      if (this.isTouchMobile()) {
        void this.enterMobileLandscapeFullscreen();
      }
      const heroClass = selectClassEl.dataset.selectClass               ;
      this.selectedHeroClass = heroClass;
      this.cancelPendingCombatTimers();
      this.clearHoldOverlay();
      clearSavedRun();
      this.selectedEnemyId = null;
      this.altHandMenuOpen = false;
      this.modal = { kind: 'none' };
      this.titleView = 'title';
      this.rollVersion += 1;
      soundEngine.diceRoll();
      this.setRun(createNewRun(Date.now(), heroClass), true);
      return;
    }

    const focusClassEl = target.closest('[data-focus-class]')                      ;
    if (focusClassEl && !this.run && this.titleView === 'class_select') {
      const clsId = focusClassEl.dataset.focusClass               ;
      if (this.selectedHeroClass !== clsId) {
        this.selectedHeroClass = clsId;
        this.syncClassSelectionDom();
        soundEngine.diceSelect(true);
      }
      return;
    }

    if (!this.run) return;

    // 2. HUD Equip / Consumable inspection
    const eqEl = target.closest('[data-equip-id]')                      ;
    if (eqEl) {
      this.modal = { kind: 'equip', equipId: eqEl.dataset.equipId  };
      this.renderModal();
      return;
    }

    const consEl = target.closest('[data-cons-id]')                      ;
    if (consEl) {
      this.modal = { kind: 'cons', consInstanceId: consEl.dataset.consId  };
      this.renderModal();
      return;
    }

    // 3. Modal item actions (Sell / Use / Targeted pickers / Rest Grind & Forge)
    const sellEqEl = target.closest('[data-sell-equip]')                      ;
    if (sellEqEl) {
      soundEngine.coinClink();
      this.modal = { kind: 'none' };
      this.setRun(sellEquipment(this.run, sellEqEl.dataset.sellEquip ));
      return;
    }

    const sellConsEl = target.closest('[data-sell-cons]')                      ;
    if (sellConsEl) {
      soundEngine.coinClink();
      this.modal = { kind: 'none' };
      this.setRun(sellConsumable(this.run, sellConsEl.dataset.sellCons ));
      return;
    }

    const useConsEl = target.closest('[data-use-cons]')                      ;
    if (useConsEl && this.run.phase === 'combat' && !this.isCombatTransitioning()) {
      const item = this.run.consumables.find((c) => c.instanceId === useConsEl.dataset.useCons );
      if (!item) return;
      if (item.targetMode === 'none') {
        this.applyConsumablePayload(item, {});
      } else {
        this.modal = { kind: 'targeted_cons', item, chiselDieIdx: 0 };
        this.renderModal();
      }
      return;
    }

    if (this.modal.kind === 'targeted_cons') {
      const { item, chiselDieIdx } = this.modal;
      const tEnemy = target.closest('[data-target-enemy]')                      ;
      if (tEnemy) {
        this.applyConsumablePayload(item, { targetEnemyId: tEnemy.dataset.targetEnemy  });
        return;
      }
      const cDie = target.closest('[data-chisel-die]')                      ;
      if (cDie) {
        this.modal = { ...this.modal, chiselDieIdx: Number(cDie.dataset.chiselDie ) };
        this.renderModal();
        return;
      }
      const cRank = target.closest('[data-chisel-rank]')                      ;
      if (cRank) {
        this.applyConsumablePayload(item, {
          dieIndex: chiselDieIdx,
          rank: Number(cRank.dataset.chiselRank )             ,
        });
        return;
      }
      const cSuit = target.closest('[data-chisel-suit]')                      ;
      if (cSuit) {
        this.applyConsumablePayload(item, {
          dieIndex: chiselDieIdx,
          suit: cSuit.dataset.chiselSuit              ,
        });
        return;
      }
      const vRank = target.closest('[data-virtual-rank]')                      ;
      if (vRank) {
        this.applyConsumablePayload(item, { rank: Number(vRank.dataset.virtualRank )              });
        return;
      }
      const infEl = target.closest('[data-infuse-elem]')                      ;
      if (infEl) {
        this.applyConsumablePayload(item, { element: infEl.dataset.infuseElem                 });
        return;
      }
    }

    const grindEl = target.closest('[data-grind-hand]')                      ;
    if (grindEl) {
      soundEngine.socketInstall();
      this.modal = { kind: 'none' };
      this.setRun(upgradeSkillAtRest(this.run, grindEl.dataset.grindHand                  ));
      return;
    }

    if (this.modal.kind === 'rest_forge') {
      const fDieEl = target.closest('[data-forge-die]')                      ;
      if (fDieEl) {
        const dieIdx = Number(fDieEl.dataset.forgeDie );
        const die = this.run.dice[dieIdx] ?? this.run.dice[0];
        const firstStarter = Math.max(0, die.faces.findIndex((f) => f.isStarter));
        this.modal = { kind: 'rest_forge', dieIdx, faceIdx: firstStarter };
        this.renderModal();
        return;
      }
      const fFaceEl = target.closest('[data-forge-face]')                      ;
      if (fFaceEl) {
        this.modal = { ...this.modal, faceIdx: Number(fFaceEl.dataset.forgeFace ) };
        this.renderModal();
        return;
      }
      const fApplyEl = target.closest('[data-forge-apply]')                      ;
      if (fApplyEl) {
        const targetKind = fApplyEl.dataset.forgeApply                                               ;
        soundEngine.socketInstall();
        const next = forgeStarterFaceAtRest(this.run, this.modal.dieIdx, this.modal.faceIdx, targetKind);
        this.modal = { kind: 'none' };
        this.setRun(next);
        return;
      }
    }

    // 4. Combat Status Badges (touch tap), Enemy Target & Alt Hand clicks
    const statusTipEl = target.closest('[data-status-tip]')                      ;
    if (statusTipEl && this.isTouchMobile()) {
      const html = this.buildTooltipHtmlForEl(statusTipEl);
      if (html) {
        this.clearHoverTooltip();
        this.holdOverlayRoot.innerHTML = html;
        window.setTimeout(() => {
          if (this.holdPointerId === null) {
            this.holdOverlayRoot.innerHTML = '';
          }
        }, 2200);
        return;
      }
    }

    const enemyEl = target.closest('[data-enemy-id]')                      ;
    if (enemyEl) {
      this.selectedEnemyId = enemyEl.dataset.enemyId ;
      this.render(false);
      return;
    }

    const altHandEl = target.closest('[data-alt-hand]')                      ;
    if (altHandEl && this.run.combat) {
      this.altHandMenuOpen = false;
      this.setRun(setPreferredHandOverride(this.run, altHandEl.dataset.altHand                  ));
      return;
    }

    // 5. Face Reward & Boss Equipment Reward
    const rewardEl = target.closest('[data-reward-face-id]')                      ;
    if (rewardEl) {
      soundEngine.socketInstall();
      this.setRun(pickFaceReward(this.run, rewardEl.dataset.rewardFaceId ));
      return;
    }

    const bossEquipEl = target.closest('[data-boss-equip-id]')                      ;
    if (bossEquipEl) {
      soundEngine.socketInstall();
      this.setRun(selectPendingBossEquip(this.run, bossEquipEl.dataset.bossEquipId ));
      return;
    }

    const replaceEquipEl = target.closest('[data-replace-equip-id]')                      ;
    if (replaceEquipEl && this.run.pendingBossEquipId) {
      soundEngine.socketInstall();
      this.setRun(
        claimBossEquipmentReward(
          this.run,
          this.run.pendingBossEquipId,
          replaceEquipEl.dataset.replaceEquipId ,
        ),
      );
      return;
    }

    // 6. Customize Die tabs, Tray, Net slots
    const customDieEl = target.closest('[data-custom-die]')                      ;
    if (customDieEl && this.run.customizeDraft) {
      this.setRun({
        ...this.run,
        customizeDraft: {
          ...this.run.customizeDraft,
          selectedDieIndex: Number(customDieEl.dataset.customDie ),
          lastErrorKey: null,
        },
      });
      return;
    }

    const trayEl = target.closest('[data-tray-face]')                      ;
    if (trayEl && this.run.customizeDraft) {
      const fId = trayEl.dataset.trayFace ;
      const d = this.run.customizeDraft;
      this.setRun({
        ...this.run,
        customizeDraft: {
          ...d,
          selectedTrayFaceId: d.selectedTrayFaceId === fId ? null : fId,
          swapSource: null,
          lastErrorKey: null,
        },
      });
      return;
    }

    const netEl = target.closest('[data-net-face]')                      ;
    if (netEl && this.run.customizeDraft) {
      this.setRun({
        ...this.run,
        customizeDraft: {
          ...this.run.customizeDraft,
          selectedFaceIndex: Number(netEl.dataset.netFace ),
          lastErrorKey: null,
        },
      });
      return;
    }

    // 7. Route / Shop / Rest / Event
    const routeEl = target.closest('[data-route-id]')                      ;
    if (routeEl) {
      this.altHandMenuOpen = false;
      const next = selectRouteOption(this.run, routeEl.dataset.routeId );
      if (next.phase === 'combat') {
        this.rollVersion += 1;
        this.selectedEnemyId = null;
        soundEngine.diceRoll();
      }
      this.setRun(next);
      return;
    }

    const buyEqEl = target.closest('[data-buy-equip]')                      ;
    if (buyEqEl) {
      soundEngine.coinClink();
      this.setRun(buyShopEquipment(this.run, Number(buyEqEl.dataset.buyEquip )));
      return;
    }

    const buyConsEl = target.closest('[data-buy-cons]')                      ;
    if (buyConsEl) {
      soundEngine.coinClink();
      this.setRun(buyShopConsumable(this.run, Number(buyConsEl.dataset.buyCons )));
      return;
    }

    const buyTomeEl = target.closest('[data-buy-tome]')                      ;
    if (buyTomeEl) {
      soundEngine.coinClink();
      this.setRun(buyShopSkillTome(this.run, Number(buyTomeEl.dataset.buyTome )));
      return;
    }

    const restEl = target.closest('[data-rest-opt]')                      ;
    if (restEl) {
      soundEngine.healChime();
      this.setRun(useRestOption(this.run, restEl.dataset.restOpt                 ));
      return;
    }

    const eventEl = target.closest('[data-event-choice]')                      ;
    if (eventEl) {
      this.setRun(resolveEventChoice(this.run, eventEl.dataset.eventChoice ));
      return;
    }
  };
}

const rootEl = document.getElementById('root');
if (rootEl) {
  new GameApp(rootEl);
}
