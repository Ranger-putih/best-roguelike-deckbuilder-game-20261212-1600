// Keyboard and mouse. Buttons registered by render.js carry action
// strings; this module turns clicks and keys into game moves.

import { playCard, endPlayerTurn } from './combat.js';
import {
  enterNode, takeReward, buyShopCard, buyShopRelic, removeDeckCard,
  leaveToMap, restHeal, restUpgrade, chooseEvent, saveRun,
} from './run.js';
import { setMuted, isMuted, playSound } from './audio.js';

export function attachInput(canvas, getState, hooks) {
  const state = () => getState();

  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    state().mouse = toGame(event);
  });

  canvas.addEventListener('click', (event) => {
    const s = state();
    const pos = toGame(event);
    s.mouse = pos;
    // Topmost button wins: later registrations draw on top.
    for (let i = s.buttons.length - 1; i >= 0; i--) {
      const b = s.buttons[i];
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        dispatch(s, b.action, hooks);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const s = state();
    const key = event.key.toLowerCase();
    if (key === 'm') { setMuted(!isMuted()); return; }
    if (key === 'd') {
      s.overlay = s.overlay === 'deck' ? null : 'deck';
      return;
    }
    if (key === 'h') {
      s.overlay = s.overlay === 'help' ? null : 'help';
      return;
    }
    if (key === 'escape') { s.overlay = null; return; }
    if (s.overlay) return;

    if (s.screen === 'title' && key === 'enter') { hooks.newRun(); return; }
    if ((s.screen === 'victory' || s.screen === 'defeat') && key === 'enter') {
      hooks.newRun(); return;
    }
    if (s.screen === 'combat' && s.combat && !s.combat.over) {
      if (key >= '1' && key <= '9') {
        playCard(s, Number(key) - 1);
        hooks.afterMove();
      } else if (key === 'e' || key === 'enter') {
        endPlayerTurn(s);
        hooks.afterMove();
      } else if (key === 'tab') {
        event.preventDefault();
        cycleTarget(s);
      }
    }
    if (s.screen === 'reward' && key === 'enter') {
      takeReward(s, null);
    }
  });
}

function cycleTarget(state) {
  const alive = state.combat.enemies.filter((e) => e.hp > 0);
  if (!alive.length) return;
  const index = alive.findIndex((e) => e.uid === state.combat.selectedUid);
  state.combat.selectedUid = alive[(index + 1) % alive.length].uid;
  playSound('card');
}

export function dispatch(state, action, hooks) {
  const [verb, arg] = action.split(':');
  switch (verb) {
    case 'new': hooks.newRun(); break;
    case 'continue': hooks.continueRun(); break;
    case 'deck': state.overlay = 'deck'; break;
    case 'closeOverlay': state.overlay = null; break;
    case 'mute': setMuted(!isMuted()); break;
    case 'node': enterNode(state, arg); break;
    case 'enemy':
      if (state.combat) {
        state.combat.selectedUid = Number(arg);
        playSound('card');
      }
      break;
    case 'play':
      playCard(state, Number(arg));
      hooks.afterMove();
      break;
    case 'end':
      endPlayerTurn(state);
      hooks.afterMove();
      break;
    case 'reward': takeReward(state, arg); break;
    case 'skip': takeReward(state, null); break;
    case 'shopcard': buyShopCard(state, Number(arg)); break;
    case 'shoprelic': buyShopRelic(state); break;
    case 'shopremove': state.shop.removing = true; break;
    case 'cancelRemove': state.shop.removing = false; break;
    case 'remove': removeDeckCard(state, Number(arg)); break;
    case 'leave': leaveToMap(state); break;
    case 'heal': restHeal(state); break;
    case 'upgradeMode': state.restMode = 'upgrade'; break;
    case 'cancelRest': state.restMode = null; break;
    case 'upgrade': restUpgrade(state, Number(arg)); break;
    case 'event': chooseEvent(state, Number(arg)); break;
    case 'noop': break;
    default: break;
  }
  saveRun(state);
}
