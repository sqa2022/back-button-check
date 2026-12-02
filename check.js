'use strict';

const heading = document.querySelector('#instruction');
const detail = document.querySelector('#detail');
const resultList = document.querySelector('#result');
const steps = ['face Cross (×)', 'left back paddle', 'face Circle (○)', 'right back paddle'];
let phase, padIndex, padId, step, armed, faceButtons, pass;

function prompt(title, message) {
  if (heading.textContent !== title) heading.textContent = title;
  if (detail.textContent !== message) detail.textContent = message;
}

function reset() {
  phase = 'connect';
  padIndex = null;
  padId = null;
  pass = 1;
  resultList.replaceChildren();
  prompt('Connect your controller', 'Use a USB data cable, keep this tab in front, then press and release a button on the controller.');
}

function nextPress() {
  prompt('Press the ' + steps[step], 'Pass ' + pass + ' of 2. Press one button at a time and release it before continuing.');
}

function startPass(pad) {
  phase = 'read';
  padId = pad.id;
  padIndex = pad.index;
  step = 0;
  armed = false;
  faceButtons = [];
  nextPress();
}

function disconnected(index) {
  if (index !== padIndex || phase === 'done') return;
  padIndex = null;
  if (phase === 'unplug') {
    pass = 2;
    phase = 'reconnect';
    prompt('Reconnect the same controller', 'Plug it back in, then press and release any button. Leave the saved profile as it is.');
  } else if (phase === 'read') {
    phase = pass === 1 ? 'connect' : 'reconnect';
    if (pass === 1) padId = null;
    prompt('Controller disconnected', 'Reconnect it and press any button to restart this pass.');
  }
}

function record(pad, index) {
  const side = step < 2 ? 0 : 1;
  if (step % 2 === 0) {
    if (pad.mapping === 'standard' && index !== side) {
      prompt('Check the face button', 'The browser reported button ' + index + '. Press the physical ' + steps[step] + ' after releasing it.');
      return;
    }
    if (side === 1 && index === faceButtons[0]) {
      prompt('Both face buttons sent the same input', 'Check the face-button assignments in your profile, then press Circle again.');
      return;
    }
    faceButtons[side] = index;
  } else if (index !== faceButtons[side]) {
    prompt('Paddle did not match', 'The paddle sent button ' + index + ', while the face button sent ' + faceButtons[side] + '. Check the profile, then retry the same paddle.');
    return;
  }
  step++;
  if (step < steps.length) {
    nextPress();
    return;
  }
  const entry = document.createElement('li');
  entry.textContent = (pass === 1 ? 'Before reconnect' : 'After reconnect') + ': left matched Cross (button ' + faceButtons[0] + '), right matched Circle (button ' + faceButtons[1] + ').';
  resultList.append(entry);
  if (pass === 1) {
    phase = 'unplug';
    prompt('Unplug the USB cable', 'Both paddles matched. Disconnect the controller and wait for the reconnect prompt.');
  } else {
    phase = 'done';
    prompt('Both paddles matched after reconnect', 'The browser received the selected face-button input from each paddle on both passes.');
  }
}

function scan() {
  if (phase === 'done' || document.hidden) return;
  let pads;
  try {
    pads = Array.from(navigator.getGamepads()).filter(pad => pad && pad.connected);
  } catch {
    prompt('Gamepad input is unavailable', 'Open the page directly over HTTPS in a browser that allows gamepad access.');
    return;
  }
  if (padIndex === null) {
    const candidate = pads.find(pad => (padId === null || pad.id === padId) && pad.buttons.some(button => button.pressed));
    if (candidate) startPass(candidate);
    return;
  }
  const pad = pads.find(item => item.index === padIndex && item.id === padId);
  if (!pad) {
    disconnected(padIndex);
    return;
  }
  if (phase !== 'read') return;
  const pressed = [];
  pad.buttons.forEach((button, index) => { if (button.pressed) pressed.push(index); });
  if (!pressed.length) {
    armed = true;
  } else if (armed) {
    armed = false;
    if (pressed.length === 1) record(pad, pressed[0]);
    else prompt('Release all buttons', 'Then press just the ' + steps[step] + '.');
  }
}

document.querySelector('#reset').addEventListener('click', reset);
window.addEventListener('gamepaddisconnected', event => disconnected(event.gamepad.index));
document.addEventListener('visibilitychange', () => { armed = false; });
reset();
function frame() {
  scan();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
