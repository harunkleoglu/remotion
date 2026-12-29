"""Bardak kırılması (sentez): tahtaya çarpma → camın dağılması → saçılan kırıkların çınlaması. public/ses/kurgu/cam.wav"""
import os
import numpy as np
from scipy import signal as sg
from scipy.io import wavfile

SR = 48000; r = np.random.default_rng(1979); N = int(2.6 * SR); y = np.zeros((N, 2))
suz = lambda x, f, t: sg.sosfilt(sg.butter(2, f, t, fs=SR, output="sos"), x)


def koy(x, t, g, pan=0.):
    i = int(t * SR); x = x[:N - i]
    y[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2); y[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)


def kirik(f0, sure, parlak):
    """Tek cam parçası: uyumsuz, çok hızlı sönen tiz tınılar + minik temas sesi."""
    t = np.arange(int(min(.5, sure * 6) * SR)) / SR; x = np.zeros(len(t))
    for k, o in enumerate((1, 1.58, 2.24, 2.92, 3.71)):
        f = f0 * o * r.uniform(.96, 1.04)
        if f < 19000: x += np.sin(2 * np.pi * f * t + r.uniform(0, 6.28)) * np.exp(-t / (sure / (1 + .55 * k))) * parlak ** k * r.uniform(.5, 1)
    n = int(.0025 * SR); x[:n] += suz(r.normal(0, 1, n), 3000, "high") * np.linspace(1, 0, n) * 1.2
    return x


t = np.arange(int(.09 * SR)) / SR                                      # tahtada tok ses
koy((np.sin(2 * np.pi * 165 * t) + .6 * np.sin(2 * np.pi * 290 * t)) * np.exp(-t / .016), 0, .32)
t = np.arange(int(.35 * SR)) / SR                                      # çatlama: çok kısa, tiz gürültü
koy(suz(r.normal(0, 1, len(t)), 2600, "high") * np.exp(-t / .012), .002, .62)
koy(suz(r.normal(0, 1, len(t)), 5200, "high") * (np.exp(-t / .055) * (1 - np.exp(-t / .004))), .006, .3)
for f in (2150, 2870, 3640, 4580, 5920, 7450): koy(kirik(f, r.uniform(.05, .1), .75), r.uniform(0, .008), .26, r.uniform(-.4, .4))   # bardağın gövdesi
for _ in range(85):                                                    # dağılan parçalar, giderek seyrelir
    a = r.exponential(.13) + .012
    if a < 1.1: koy(kirik(r.uniform(2800, 8200), r.uniform(.012, .05), r.uniform(.55, .85)), a, .27 * np.exp(-a / .33) * r.uniform(.25, 1), r.uniform(-.8, .8))
for a, f, g in ((.52, 4300, .15), (.63, 5600, .1), (.71, 4350, .085), (.77, 4400, .06), (.98, 6300, .07), (1.06, 6350, .045), (1.31, 5100, .035)):   # seken son parçalar
    koy(kirik(f, .075, .6), a, g, r.uniform(-.6, .6))
y[-4800:] *= np.linspace(1, 0, 4800)[:, None]; y = np.tanh(y / np.abs(y).max() * 1.5); y *= .9 / np.abs(y).max()
wavfile.write(os.path.join(os.path.dirname(__file__), "../public/ses/kurgu/cam.wav"), SR, (y * 32767).astype(np.int16))
