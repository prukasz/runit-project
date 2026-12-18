<div align="center">

<img src="docs/assets/logo.svg" alt="runIT logo" width="76" height="76">

# runIT

### Stop fiddling, just run it.

**Your custom ESP32 board, one firmware, one simple app.**<br>
Describe the hardware, drop in logic, scale from one board to many. Or start right away with the runIT board.

[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)
[![ESP-IDF v6.1](https://img.shields.io/badge/ESP--IDF-v6.1-E7352C.svg)](https://docs.espressif.com/projects/esp-idf/)
[![Targets](https://img.shields.io/badge/targets-ESP32--S3%20%7C%20ESP32-informational.svg)](#getting-started)
[![Status](https://img.shields.io/badge/status-active%20development-orange.svg)](#project-status)

**[Website](https://zip-tie.github.io/runit-project/)** · **[Roadmap](https://github.com/users/zip-tie/projects/1)**

</div>

---

Want to build an RC model with smart logic, put together a simple IoT project, or test an idea in minutes, plug and play?
Tired of writing the same code over and over, untangling wires and solving the power supply from scratch on every
project? **runIT has you covered.**

## Meet runIT

| | |
|---|---|
| **[runit-esp](runit-esp)** | **One firmware, one project, many boards.** A ready-to-use framework for the ESP32, with the most common drivers built in and a simple block language for your logic. |
| **[runit-app](runit-app)** | **From idea to working project in minutes.** Set up your boards, build the logic, test it live, debug it and steer it, straight from the app. |
| **[runit-board](runit-board)** | **The demo board: an Arduino on steroids.** Ready to power your motors and sensors, it measures what they draw and handles far more than 5 V out of the box. |

<p align="center">
  <img src="docs/images/runit-app.png" alt="runit-app: the block editor, device setup, a screen on a linked board showing values from another board, and the power manager" width="100%">
  <br>
  <sub>Logic from blocks · device setup · a screen on one board showing values from another · power management</sub>
</p>

## Why runIT

### The big four

<table>
<tr>
<td width="50%" valign="top">

**⚡ Flash once, never compile again**

One firmware for every board. Add a part, change a pin, set up Wi-Fi: it takes seconds in the app, not a build-and-flash
cycle.

</td>
<td width="50%" valign="top">

**🧩 Logic that lives on the board**

Drop in blocks and the board runs them on its own: no phone, no PC, no cloud needed once it is set up, and it starts again
after a power cut.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**🔗 Many boards, one machine**

Every board runs the same firmware, so any of them joins a project. Link them by wire or wirelessly and they work as one
device: each runs its own logic, and all of them share their parts and screens.

</td>
<td width="50%" valign="top">

**👁 See it work, live**

Every value, device and error on screen while it runs. Pause, step, change, try again.

</td>
</tr>
</table>

### And everything else you would expect to build yourself

- **Describe your hardware, don't code it.** Tell runIT what is on your board; it knows the rest.
- **Popular parts just work.** Servos, motors, sensors, displays, power chips: ready to use, nothing to install.
- **Learn once, use everywhere.** Every part is used the same way, so a servo is a servo, on any pin, on any board. Swap a
  part, keep your logic.
- **A screen in minutes.** Plug in a display, build the screen in the app and show your values on it, with no graphics
  code.
- **Wireless out of the box.** Control it over Bluetooth from the app, or over Wi-Fi through MQTT, where it joins your IoT
  or home automation setup.
- **On your desk and in your pocket.** The app runs on your computer and on your Android phone: set up at the bench, then
  take control in the field.
- **Your phone is the remote.** Steer your model or machine straight from the app, and mix live control with the logic
  running on the board.
- **Updates over the air.** New firmware and new programs reach the board wirelessly: no cable, no taking the model apart.
- **Record what happened.** Log values and events over time and look back at what your project did.
- **Safe by default.** It watches the power, reacts to faults and stops everything when the controller is lost, so a
  dropped link never leaves a motor running.
- **Errors that tell you what to do.** Every problem comes with a plain message and a hint, not a number.
- **Grows with you.** When blocks are not enough, write your own part or block in C; it shows up in the app by itself.
- **Open and affordable.** Open source, on the ESP32: a cheap chip you can buy anywhere.

## The runIT board

runIT runs on your own ESP32 board. The runIT board is our demo board: the shortcut when you would rather skip the wiring
and the power supply puzzle. It powers and drives motors, servos and sensors from 5 V to 20 V, measures what everything
draws and protects itself.

<img src="docs/images/runit-board-top.png" alt="The runIT demo board, top view" width="300" align="right">

- **Power outputs**: four H-bridges, up to 20 V and 5 A, for motors and actuators
- **Inputs that take 20 V**: eight analog and digital inputs, no level shifting needed
- **Two adjustable power supplies**: 4.5 V to 20 V, for the board's outputs or as a bench supply
- **Power from anywhere**: USB-C PD up to 20 V / 5 A, or a 5 V to 20 V battery or adapter, or both at once
- **Eight servo and ESC channels** on standard 3-pin headers
- **Protected on every side**: e-fuses, reverse polarity, ESD, current limits and power alerts
- **ESP32-S3** with Wi-Fi and Bluetooth, plus free GPIO, I2C, SPI and UART for anything else

Schematics, layout and manufacturing files: [runit-board](runit-board).

<br clear="right">

## How it works

### From idea to running project

```mermaid
flowchart LR
  subgraph APP["💻 runit-app"]
    direction TB
    D["<b>1 · Describe</b><br/>boards, parts, pins"]
    B["<b>2 · Build</b><br/>logic from blocks<br/>screens for your values"]
    W["<b>5 · Watch and steer</b><br/>live values, debugging<br/>remote control"]
    D --> B
  end

  subgraph BOARD["🔌 Board · runit-esp"]
    direction TB
    S["<b>3 · Store</b><br/>the project in flash<br/>kept across restarts"]
    R["<b>4 · Run</b><br/>your logic, your parts<br/>power and safety checks"]
    S --> R
  end

  B -->|"upload, wired or wireless"| S
  R -->|"values · events · errors"| W
  W -.->|"tweak and upload again"| B

  classDef app fill:#e8f1fd,stroke:#3b82f6,color:#0f172a
  classDef board fill:#eaf7ee,stroke:#22a06b,color:#0f172a
  class D,B,W app
  class S,R board
```

1. **Describe** each board in the app: which parts are on it and where they are connected. Nothing is compiled.
2. **Build** the logic from blocks, and the screens that show your values.
3. **Store**: the app compiles the project and sends it to the board, which keeps it in its own memory.
4. **Run**: the board runs your logic on its own, with no app needed, and starts it again after a power cut.
5. **Watch and steer**: connect the app at any time to see every value live, debug step by step or take control.

### One project, many boards

```mermaid
flowchart TB
  subgraph CTRL["Control"]
    direction LR
    PC["💻 Desktop app"]
    PHONE["📱 Android app"]
  end

  CLOUD[("☁️ MQTT broker<br/>your IoT and home automation")]

  subgraph PROJ["One project · one machine"]
    direction LR
    MAIN["<b>Main board</b><br/>own logic · parts · screen"]
    B2["<b>Board 2</b><br/>own logic · parts"]
    B3["<b>Board 3</b><br/>own logic · parts · screen"]
  end

  CTRL <-->|"Bluetooth"| MAIN
  CTRL <-->|"Wi-Fi"| CLOUD
  CLOUD <-->|"Wi-Fi"| MAIN
  MAIN <-->|"wire · UART"| B2
  MAIN <-->|"wireless · Bluetooth"| B3

  classDef app fill:#e8f1fd,stroke:#3b82f6,color:#0f172a
  classDef board fill:#eaf7ee,stroke:#22a06b,color:#0f172a
  classDef cloud fill:#fdf3e7,stroke:#f59e0b,color:#0f172a
  class PC,PHONE app
  class MAIN,B2,B3 board
  class CLOUD cloud
```

- **Every board is equal**: the same firmware runs on each, so a board joins a project just by being described in it.
- **Each board runs its own logic**, at the same time as the others.
- **Parts and screens are shared**: a board uses the motors, sensors and displays of the boards it is linked to as if they
  were its own.
- **One app for all of them**: the app connects to one board and reaches every other board of the project through it.
- **Safe together**: when the controller is lost, every linked board stops, not just the one it was talking to.

The firmware and the app share one description of every part, command and error. A new part added to the firmware
appears in the app with no code written for it.

## Getting started

### Prerequisites

- [ESP-IDF v6.1](https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/get-started/)
- Python 3.8+ with `jsonschema`: `pip install -r runit-esp/tools/descriptors/requirements.txt`
- Node.js (current LTS) and npm
- Git

### Clone

```sh
git clone --recurse-submodules https://github.com/zip-tie/runit-project.git
cd runit-project
```

Open `runit.code-workspace` in VS Code to get both repositories, their build tasks and the shared settings.

### Flash the firmware

```sh
cd runit-esp
tools/idf.sh -t esp32s3 -p /dev/ttyUSB0     # Linux, macOS
tools/idf.ps1 -t esp32s3 -p COM5            # Windows
```

Use `-t esp32` for ESP32 boards, and leave out `-p` to build without flashing. More in
[runit-esp/CONTRIBUTING.md](runit-esp/CONTRIBUTING.md).

### Start the app

```sh
cd runit-app
npm install
npm run app          # the desktop app
npm run app:dist     # a Windows installer, in release/
```

## Repository layout

The firmware, the app and the board are repositories of their own, checked out here side by side as submodules.

```text
runit-project/
├── runit-esp/             the firmware
├── runit-app/             the app
├── runit-board/           the runIT board: schematics, layout, manufacturing files
├── docs/                  documentation and images
├── runit.code-workspace   the VS Code workspace for all of them
├── CONTRIBUTING.md
└── LICENSE
```

## Project status

runIT is in active development. The board is built and running, and the firmware and the app grow together with it, so
some of what this page describes is still in progress. Until the first release, flash the firmware and the app from the
same revision.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md): it says where bugs, ideas and pull requests go.

## License

runIT is free software under the [GNU General Public License v3.0](LICENSE).

Copyright © 2026 Łukasz Gójski and the runIT contributors.
