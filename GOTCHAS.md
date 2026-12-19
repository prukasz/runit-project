# runIT — Gotcha Log

Short list (max 15 bullets) of non-obvious hardware, OS and toolchain traps that cannot be read directly from the code. Keep entries to 1–2 lines; **delete an entry as soon as the underlying issue is gone**.

- **ESP-IDF v6.1 `i2c_master_probe` false ACK:** after a NACKed probe, `i2c_master_probe` occasionally reports ACK before the address hits the wire; `device_esp_i2c` requires two consecutive ACKs.
- **Classic ESP32 vs ESP32-S3 PSRAM:** on classic ESP32 (WROVER), peripheral/SPI DMA cannot read PSRAM and the CPU cannot fetch instructions from PSRAM (`board_mem` rejects `BOARD_MEM_SPIRAM | BOARD_MEM_DMA` on `esp32`). ESP32-S3 supports both.
- **Two firmware configs:** ESP-IDF options live in `config/sdkconfig.{esp32s3,esp32}` (one `sdkconfig.h`; changes rebuild everything), while runIT component options live in `Kconfig.runit` + `config/runit.config` (per-component `kconfig/<comp>.h`). Hand-edited values in `runit.config` must drop their `# default:` line or the build resets them.
- **Single BLE client per board:** while the app or a phone is connected over BLE, no second client can discover or connect. Opening the USB/UART console port can reset the board and drop BLE.
- **Windows BLE GATT cache:** after a GATT table change, Windows may report no disconnect and fail writes until the link is closed and reopened.
- **Two boards over UART:** a devkit's onboard USB-UART bridge (CH343/CP210x) drives UART0 RX; unplug its UART USB (power it another way) when wiring UART0 to another board.
- **Electron from a VS Code terminal:** VS Code sets `ELECTRON_RUN_AS_NODE=1`, which makes bare `electron .` start as Node; always launch via `npm run app` (`electron/start.mjs` strips it).
- **Vite cache on `generated/`:** after `tools/descriptors/sync.*` updates descriptors, Vite may keep serving cached JSON until changed files are touched or `npm run dev` is restarted.
- **Windows Git hooks & Python:** Windows ships a broken `python3` Microsoft Store stub; shell hooks must test `python3 -c "import sys"` before falling back to `python` and always use LF line endings.
