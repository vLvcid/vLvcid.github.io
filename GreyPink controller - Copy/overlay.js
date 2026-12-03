(function () {
  // ---- Settings ----
  var PAD_INDEX    = null; // null = first connected controller, or 0, 1, 2, 3 to pick one
  var STICK_TRAVEL = 18;   // how many pixels the sticks move at full tilt
  var DEADZONE     = 0.08;

  var root = document.getElementById('controller');
  var q = function (s) { return root.querySelector(s); };

  var el = {
    a: q('.button.a'), b: q('.button.b'), x: q('.button.x'), y: q('.button.y'),
    lb: q('.bumper.left'), rb: q('.bumper.right'),
    lt: q('.trigger.left'), rt: q('.trigger.right'),
    back: q('.back'), start: q('.start'),
    ls: q('.stick.left'), rs: q('.stick.right'),
    up: q('.face.up'), down: q('.face.down'), left: q('.face.left'), right: q('.face.right'),
    meta: q('.meta'), touch: q('.touchpad')
  };

  // Standard Gamepad API mapping (PS4/PS5/Xbox in Chromium/OBS)
  var pressedMap = [
    [0, el.a], [1, el.b], [2, el.x], [3, el.y],
    [4, el.lb], [5, el.rb],
    [8, el.back], [9, el.start],
    [10, el.ls], [11, el.rs],
    [12, el.up], [13, el.down], [14, el.left], [15, el.right],
    [16, el.meta], [17, el.touch]
  ];

  function setStick(node, x, y) {
    var mag = Math.sqrt(x * x + y * y);
    if (mag < DEADZONE) { x = 0; y = 0; }
    else if (mag > 1)   { x /= mag; y /= mag; }
    node.style.transform = 'translate(' + (x * STICK_TRAVEL).toFixed(1) + 'px,' + (y * STICK_TRAVEL).toFixed(1) + 'px)';
  }

  function trig(btn) {
    if (!btn) return 0;
    return btn.value || (btn.pressed ? 1 : 0);
  }

  function getPad() {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (PAD_INDEX !== null) return pads[PAD_INDEX] || null;
    for (var i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) return pads[i];
    }
    return null;
  }

  function frame() {
    var gp = getPad();

    if (!gp) {
      root.classList.add('disconnected');
    } else {
      root.classList.remove('disconnected');
      var btns = gp.buttons, ax = gp.axes;

      for (var i = 0; i < pressedMap.length; i++) {
        var b = btns[pressedMap[i][0]];
        pressedMap[i][1].classList.toggle('pressed', !!(b && b.pressed));
      }

      el.lt.style.opacity = trig(btns[6]);
      el.rt.style.opacity = trig(btns[7]);

      setStick(el.ls, ax[0] || 0, ax[1] || 0);
      setStick(el.rs, ax[2] || 0, ax[3] || 0);
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
