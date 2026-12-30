"""심장 소리: 녹음된 문소리(slam.mp3)의 첫 울림을 깎아 만든다.
예전 심장은 78→42Hz 사인파라 폰 스피커(약 300Hz 아래를 못 냄)에서는 거의 안 들렸다. 300~700Hz에 살을 붙인다."""
import os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); P = HERE + '/../public/sfx/'; SR = 44100
def load(n):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', P + n, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64)
def band(x, lo, hi): return sosfilt(butter(3, [lo, hi], 'bp', fs=SR, output='sos'), x)
def make():
    x = load('slam.mp3'); start = int(np.argmax(np.abs(x) > .12 * np.abs(x).max())); x = x[max(0, start - 60):start + int(.34 * SR)]
    n = len(x); t = np.arange(n) / SR
    body = band(x, 55, 240); body /= np.abs(body).max()
    flesh = band(x, 240, 760); flesh /= np.abs(flesh).max()
    y = body * np.exp(-t / .075) + flesh * .85 * np.exp(-t / .042)
    y = np.tanh(y * 2.1) / np.tanh(2.1)                     # 살짝 눌러 배음을 만든다
    y = band(y, 60, 1100); y *= np.minimum(1, t / .004) * np.clip((n / SR - t) / .05, 0, 1)
    return y / np.abs(y).max() * .72
if __name__ == '__main__':
    y = make().astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', P + 'heart.mp3'], input=y.tobytes(), check=True)
    hp = butter(4, 320, 'hp', fs=SR, output='sos'); w = np.ones(2205) / 2205
    lv = lambda z: 10 * np.log10(np.convolve(z ** 2, w, 'valid').max())
    print('큰 곳 %.1fdB, 폰에서 %.1fdB, %dKB' % (lv(y), lv(sosfilt(hp, y)), os.path.getsize(P + 'heart.mp3') // 1024))
