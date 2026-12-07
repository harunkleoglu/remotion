// See all configuration options: https://remotion.dev/docs/config
// Each option also is available as a CLI flag: https://remotion.dev/docs/cli

// Note: When using the Node.JS APIs, the config file doesn't apply. Instead, pass options directly to the APIs

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

// Paralel render (concurrency > 1), Chromium'un bazı karelerde ekranın bir
// parçasını tüm kareye döşemesine yol açıyordu (bozuk / "glitch" kareler).
// Tek sekmeyle render etmek bu hatayı tamamen ortadan kaldırıyor.
Config.setConcurrency(1);
