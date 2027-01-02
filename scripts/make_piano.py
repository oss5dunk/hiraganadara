#!/usr/bin/env python3
"""Soft, slow piano bed plus small "stamp" thumps for the Story style (numpy only, mono 48 kHz)."""
import numpy as np

SR = 48000
BEAT = 60.0 / 72
CHORDS = [[48, 55, 64, 67, 71], [45, 52, 60, 64, 67], [41, 48, 57, 60, 64], [43, 50, 59, 62, 67]]


def note(midi, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    f = 440 * 2 ** ((midi - 69) / 12)
    env = np.exp(-t * 1.9) * np.minimum(1, t / 0.008) * np.minimum(1, (dur - t) / 0.05)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.08 * np.sin(6 * np.pi * f * t) * np.exp(-t * 6)
    return amp * env * s


def add(out, t, x):
    i = int(t * SR)
    out[i:i + len(x)] += x[: max(0, len(out) - i)]


def build(seconds):
    out = np.zeros(int(seconds * SR) + 4 * SR)
    for b in range(int(seconds / (4 * BEAT)) + 1):
        low, *up = CHORDS[b % 4]
        t0 = b * 4 * BEAT
        add(out, t0, note(low, 3.2, 0.5))
        for k, i in enumerate([0, 1, 2, 3, 2, 1]):
            add(out, t0 + (k + 1) * BEAT * 0.55, note(up[i], 2.2, 0.28))
    out = out[: int(seconds * SR)]
    return (out / max(1e-6, np.abs(out).max())).astype(np.float32)


def thump():
    """short wooden stamp sound"""
    t = np.arange(int(0.14 * SR)) / SR
    noise = np.random.default_rng(7).standard_normal(len(t)) * np.exp(-t * 90) * 0.35
    body = np.sin(2 * np.pi * (190 - 500 * t) * t) * np.exp(-t * 32)
    return (body + noise).astype(np.float32)
