# Back button check

On a DualSense Edge, compare each assigned back button with its physical face button. Repeat the comparison after a USB disconnect and reconnect. The page reads button events through the browser Gamepad API. It has no device-writing code, network requests, or analytics.

[Open the check](https://sqa2022.github.io/back-button-check/) or serve these files locally with `python -m http.server` and visit `http://localhost:8000/` in Chrome or Edge.

1. Use a USB data cable. On Windows, assign the paddles in [PlayStation Accessories](https://controller.dl.playstation.net/controller/lang/en/2100005.html) and select the saved profile.
2. Keep the page focused. Press and release any button to select the controller, then follow the prompts for physical Cross, left paddle, physical Circle, and right paddle.
3. Unplug, wait for the reconnect prompt and reconnect the same pad. Compare the buttons again. Finally try the assignments in the game where you intend to use them.

When the browser exposes a standard mapping, the check also verifies Cross and Circle against the W3C positions. For other layouts it learns the two reference inputs from the physical face buttons. The stage after reconnect requires the same reported model. Connect only the controller you are testing and disable Bluetooth during a USB test.
