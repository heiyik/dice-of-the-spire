import { soundEngine } from './audio/soundEngine.js';
import {
  getAllCombatDice,
  playSelectedHand,
  rerollDice,
  setPreferredHandOverride,
  toggleSelectDie,
  useConsumableInCombat,
                         
} from './engine/combat.js';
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
  clearSavedRun,
  createNewRun,
  enterEndlessMode,
  finishCustomizationAndRollRoutes,
  loadSavedRun,
  pickFaceReward,
  rerollShop,
  resolveEventChoice,
  saveRunToStorage,
  selectRouteOption,
  sellConsumable,
  sellEquipment,
  useRestOption,
                    
} from './engine/runState.js';
             
                 
              
                
            
           
            
                        
import { toggleLocale } from './ui/i18n.js';
import {
  renderCombatShellHtml,
  renderConsumableDetailModalHtml,
  renderCustomizeShellHtml,
  renderDeckInspectorModalHtml,
  renderDiscardConfirmModalHtml,
  renderEquipModalHtml,
  renderEventHtml,
  renderFaceRewardHtml,
  renderHelpModalHtml,
  renderRestHtml,
  renderRotateOverlayHtml,
  renderRouteSelectHtml,
  renderRunEndHtml,
  renderShopHtml,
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
          hudRoot              ;
          stageBody              ;
          modalRoot              ;

          savedRun                  = loadSavedRun();
          run                  = null;
          mountedPhase         = '';

          rollVersion = 1;
          customPulseVersion = 0;
          selectedEnemyId                = null;
          rotateDismissed = false;
          modal             = { kind: 'none' };
          combatWinTimer                = null;

          showcaseCtrl                                 = null;
          combatCtrl                                = null;
          customizerCtrl                                   = null;

  constructor(root             ) {
    this.root = root;
    this.root.innerHTML = `
      <div class="viewport-shell">
        <div id="rotate-root"></div>
        <main class="game-stage">
          <header id="hud-root"></header>
          <div id="stage-body" class="stage-body"></div>
          <div id="modal-root"></div>
        </main>
      </div>
    `;

    this.rotateRoot = document.getElementById('rotate-root') ;
    this.hudRoot = document.getElementById('hud-root') ;
    this.stageBody = document.getElementById('stage-body') ;
    this.modalRoot = document.getElementById('modal-root') ;

    this.root.addEventListener('click', this.handleClick);
    document.addEventListener('fullscreenchange', () => this.render(this.run === null));
    this.render(true);
  }

          isTouchMobile()          {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0 ||
      Math.min(window.innerWidth, window.innerHeight) < 600
    );
  }

          isFullscreen()          {
    const doc = document                                                           ;
    return Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
  }

          async enterMobileLandscapeFullscreen() {
    try {
      const el = document.documentElement                   
                                                      
       ;
      if (!this.isFullscreen()) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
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
        await orient.lock('landscape');
      }
    } catch {
      // Orientation lock only works on supported browsers (e.g., Android Chrome fullscreen)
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

          isCombatTransitioning()          {
    return Boolean(
      this.run?.phase === 'combat' &&
        this.run.combat &&
        this.run.combat.enemies.every((e) => e.hp <= 0),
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
        }, 450);
      }
    }

    this.render(forceShellRebuild);
  }

          render(forceShellRebuild = false) {
    this.rotateRoot.innerHTML = renderRotateOverlayHtml(this.rotateDismissed);
    const muted = soundEngine.isMuted();
    const showFsHighlight = this.isTouchMobile() && !this.isFullscreen();

    if (!this.run) {
      this.hudRoot.className = '';
      this.hudRoot.innerHTML = '';
      this.stageBody.className = '';
      this.stageBody.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';

      if (this.mountedPhase !== 'title' || forceShellRebuild) {
        this.destroy3DControllers();
        this.stageBody.innerHTML = renderTitleBodyHtml(this.savedRun?.stage ?? null, muted, showFsHighlight);
        const host = document.getElementById('showcase-3d-host');
        if (host) {
          this.showcaseCtrl = new ShowcaseDie3DController(host);
        }
        this.mountedPhase = 'title';
      }
      this.renderModal();
      return;
    }

    const run = this.run;
    this.hudRoot.className = 'top-hud';
    this.hudRoot.innerHTML = renderTopHudHtml(run, muted, showFsHighlight);
    this.stageBody.className = 'stage-body';
    this.stageBody.style.cssText = '';

    const phaseChanged = this.mountedPhase !== run.phase || forceShellRebuild;
    if (phaseChanged) {
      this.destroy3DControllers();
      this.mountedPhase = run.phase;

      if (run.phase === 'combat') {
        this.stageBody.innerHTML = renderCombatShellHtml();
        const host = document.getElementById('combat-3d-host');
        if (host) {
          this.combatCtrl = new CombatDice3DController(
            host,
            (dieIdx) => this.handleToggleDie(dieIdx),
            (dieIdx) => {
              this.modal = { kind: 'deck', dieIndex: dieIdx };
              this.renderModal();
            },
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
      const { arenaHtml, badgesHtml, stripHtml, bottomHtml } = updateCombatPanelsHtml(
        run,
        this.selectedEnemyId,
      );
      document.getElementById('combat-arena') .innerHTML = arenaHtml;
      document.getElementById('combat-turn-badges') .innerHTML = badgesHtml;
      document.getElementById('combat-dice-strip') .innerHTML = stripHtml;
      document.getElementById('combat-bottom') .innerHTML = bottomHtml;

      const allDice = getAllCombatDice(run);
      this.combatCtrl?.update(allDice, run.combat.rolls, run.combat.selectedDiceIndices, this.rollVersion);
    } else if (run.phase === 'face_reward') {
      this.stageBody.innerHTML = renderFaceRewardHtml(run.faceRewards);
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
      this.stageBody.innerHTML = renderRouteSelectHtml(run.stage, run.routeOptions);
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

    if (!this.run) {
      this.modalRoot.innerHTML = '';
      return;
    }

    if (this.modal.kind === 'deck') {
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
    const target = e.target               ;

    // 1. Check specific data attributes via closest()
    const actionEl = target.closest('[data-action]')                      ;
    if (actionEl) {
      const action = actionEl.dataset.action ;
      if (action === 'close-modal') {
        if (target.closest('[data-stop-prop]') && target === actionEl) {
          // shouldn't happen since close-modal is backdrop or close button
        }
        if (target === actionEl || actionEl.tagName === 'BUTTON') {
          this.modal = { kind: 'none' };
          this.renderModal();
        }
        return;
      }

      if (action === 'enter-landscape-fs') {
        this.rotateDismissed = true;
        this.rotateRoot.innerHTML = '';
        void this.enterMobileLandscapeFullscreen();
        return;
      }

      if (action === 'dismiss-rotate') {
        this.rotateDismissed = true;
        this.rotateRoot.innerHTML = '';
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

      if (action === 'new-run' || action === 'restart-run') {
        if (this.isTouchMobile()) {
          void this.enterMobileLandscapeFullscreen();
        }
        clearSavedRun();
        this.selectedEnemyId = null;
        this.modal = { kind: 'none' };
        this.rollVersion += 1;
        soundEngine.diceRoll();
        this.setRun(createNewRun(), true);
        return;
      }

      if (action === 'continue-run' && this.savedRun) {
        if (this.isTouchMobile()) {
          void this.enterMobileLandscapeFullscreen();
        }
        this.rollVersion += 1;
        this.setRun(this.savedRun, true);
        return;
      }

      if (!this.run) return;

      if (action === 'open-deck') {
        this.modal = { kind: 'deck', dieIndex: null };
        this.renderModal();
        return;
      }

      // Combat actions
      if (action === 'reroll-selected' && this.run.combat && !this.isCombatTransitioning()) {
        const indices = this.run.combat.selectedDiceIndices;
        if (indices.length > 0) {
          this.rollVersion += 1;
          soundEngine.diceRoll();
          this.setRun(rerollDice(this.run, indices));
        }
        return;
      }

      if (action === 'reroll-unselected' && this.run.combat && !this.isCombatTransitioning()) {
        const allLen = getAllCombatDice(this.run).length;
        const sel = new Set(this.run.combat.selectedDiceIndices);
        const rest = Array.from({ length: allLen }, (_, i) => i).filter((i) => !sel.has(i));
        if (rest.length > 0) {
          this.rollVersion += 1;
          soundEngine.diceRoll();
          this.setRun(rerollDice(this.run, rest));
        }
        return;
      }

      if (action === 'play-hand' && this.run.combat && !this.isCombatTransitioning()) {
        const living = this.run.combat.enemies.filter((x) => x.hp > 0);
        const targetId =
          living.find((x) => x.id === this.selectedEnemyId)?.id ?? living[0]?.id ?? null;
        const next = playSelectedHand(this.run, targetId);
        const summary = next.combat?.lastPlayedSummary;
        if (summary) {
          if (summary.counteredEnemyIds.length > 0) soundEngine.elementCrit();
          else soundEngine.attackHit();
        }
        this.rollVersion += 1;
        this.setRun(next);
        return;
      }

      // Customize actions
      if (action === 'install-tray' && this.run.customizeDraft) {
        const d = this.run.customizeDraft;
        if (d.selectedTrayFaceId) {
          const nextDraft = installFromTray(d, d.selectedTrayFaceId, d.selectedDieIndex, d.selectedFaceIndex);
          this.customPulseVersion += 1;
          soundEngine.socketInstall();
          this.setRun({ ...this.run, customizeDraft: nextDraft });
        }
        return;
      }

      if (action === 'swap-face' && this.run.customizeDraft) {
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

      if (action === 'reset-draft' && this.run.customizeDraft) {
        this.setRun({ ...this.run, customizeDraft: resetCustomizeDraft(this.run.customizeDraft) });
        return;
      }

      if (action === 'finish-customize' && this.run.customizeDraft) {
        if (this.run.customizeDraft.tray.length > 0) {
          this.modal = { kind: 'discard_confirm' };
          this.renderModal();
        } else {
          this.setRun(finishCustomizationAndRollRoutes(this.run));
        }
        return;
      }

      if (action === 'confirm-discard-finish' && this.run.customizeDraft) {
        this.modal = { kind: 'none' };
        this.setRun(finishCustomizationAndRollRoutes(this.run));
        return;
      }

      if (action === 'reroll-shop') {
        soundEngine.diceRoll();
        this.setRun(rerollShop(this.run));
        return;
      }

      if (action === 'leave-shop' || action === 'leave-rest' || action === 'leave-event') {
        this.setRun(advanceAfterNonCombatNode(this.run));
        return;
      }

      if (action === 'enter-endless') {
        this.setRun(enterEndlessMode(this.run));
        return;
      }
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

    // 3. Modal item actions (Sell / Use / Targeted pickers)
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

    // 4. Combat Strip & Enemy clicks
    const inspectEl = target.closest('[data-inspect-die]')                      ;
    if (inspectEl) {
      this.modal = { kind: 'deck', dieIndex: Number(inspectEl.dataset.inspectDie ) };
      this.renderModal();
      return;
    }

    const dieChipEl = target.closest('[data-die-idx]')                      ;
    if (dieChipEl) {
      this.handleToggleDie(Number(dieChipEl.dataset.dieIdx ));
      return;
    }

    const enemyEl = target.closest('[data-enemy-id]')                      ;
    if (enemyEl) {
      this.selectedEnemyId = enemyEl.dataset.enemyId ;
      this.render(false);
      return;
    }

    const altHandEl = target.closest('[data-alt-hand]')                      ;
    if (altHandEl && this.run.combat) {
      this.setRun(setPreferredHandOverride(this.run, altHandEl.dataset.altHand                  ));
      return;
    }

    // 5. Face Reward
    const rewardEl = target.closest('[data-reward-face-id]')                      ;
    if (rewardEl) {
      soundEngine.socketInstall();
      this.setRun(pickFaceReward(this.run, rewardEl.dataset.rewardFaceId ));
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
