import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const CACHE_DIR = path.resolve(__dirname, '../../.cache/tts');
const VOICES_DIR = path.join(CACHE_DIR, 'voices');
const PIPER_BIN = path.join(CACHE_DIR, 'piper', 'piper');
const PIPER_TARBALL_URL =
  'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz';

interface VoiceDownload {
  name: string;
  onnxUrl: string;
  jsonUrl: string;
  patchArgentineSeseo?: boolean;
}

const VOICES: VoiceDownload[] = [
  {
    name: 'es-ar-female',
    onnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_AR/daniela/high/es_AR-daniela-high.onnx',
    jsonUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_AR/daniela/high/es_AR-daniela-high.onnx.json',
  },
  {
    name: 'es-ar-male',
    onnxUrl:
      'https://huggingface.co/Dancenteno/piper-es-victor/resolve/main/es_ES-victor-mejor_mos-medium.onnx',
    jsonUrl:
      'https://huggingface.co/Dancenteno/piper-es-victor/resolve/main/es_ES-victor-mejor_mos-medium.onnx.json',
    patchArgentineSeseo: true,
  },
  {
    name: 'es-male-bruno',
    onnxUrl:
      'https://huggingface.co/Dancenteno/voz-bruno-piper/resolve/main/es_ES-bruno-ultimo-medium.onnx',
    jsonUrl:
      'https://huggingface.co/Dancenteno/voz-bruno-piper/resolve/main/es_ES-bruno-ultimo-medium.onnx.json',
    patchArgentineSeseo: true,
  },
  {
    name: 'es-male-mateo',
    onnxUrl:
      'https://huggingface.co/Dancenteno/voz-mateo-piper/resolve/main/es_ES-mateo-mejor_mos-medium.onnx',
    jsonUrl:
      'https://huggingface.co/Dancenteno/voz-mateo-piper/resolve/main/es_ES-mateo-mejor_mos-medium.onnx.json',
    patchArgentineSeseo: true,
  },
  {
    name: 'es-male-atlas',
    onnxUrl:
      'https://huggingface.co/Dancenteno/voz-atlas-piper/resolve/main/es_ES-atlas-mejor_mos-medium.onnx',
    jsonUrl:
      'https://huggingface.co/Dancenteno/voz-atlas-piper/resolve/main/es_ES-atlas-mejor_mos-medium.onnx.json',
    patchArgentineSeseo: true,
  },
  {
    name: 'es-female-alba',
    onnxUrl:
      'https://huggingface.co/Dancenteno/voz-alba-piper/resolve/main/es_ES-alba-mejor_mos-medium.onnx',
    jsonUrl:
      'https://huggingface.co/Dancenteno/voz-alba-piper/resolve/main/es_ES-alba-mejor_mos-medium.onnx.json',
    patchArgentineSeseo: true,
  },
  {
    name: 'es-female-sabina',
    onnxUrl:
      'https://huggingface.co/Dancenteno/voz-sabina-piper/resolve/main/es_ES-sabina-mejor_mos-medium.onnx',
    jsonUrl:
      'https://huggingface.co/Dancenteno/voz-sabina-piper/resolve/main/es_ES-sabina-mejor_mos-medium.onnx.json',
    patchArgentineSeseo: true,
  },
  {
    name: 'en-male-1',
    onnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/bryce/medium/en_US-bryce-medium.onnx',
    jsonUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/bryce/medium/en_US-bryce-medium.onnx.json',
  },
  {
    name: 'en-male-2',
    onnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/norman/medium/en_US-norman-medium.onnx',
    jsonUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/norman/medium/en_US-norman-medium.onnx.json',
  },
  {
    name: 'en-female-1',
    onnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium/en_US-lessac-medium.onnx',
    jsonUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/lessac/medium/en_US-lessac-medium.onnx.json',
  },
  {
    name: 'en-female-2',
    onnxUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx',
    jsonUrl:
      'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx.json',
  },
];

function isNonEmptyFile(filePath: string): boolean {
  return existsSync(filePath) && statSync(filePath).size > 0;
}

function downloadFile(url: string, dest: string): void {
  if (isNonEmptyFile(dest)) {
    console.log(`[tts:setup] Skipping existing ${path.basename(dest)}`);
    return;
  }
  console.log(`[tts:setup] Downloading ${path.basename(dest)}...`);
  execFileSync('curl', ['-fsSL', '--retry', '3', '-o', dest, url], { stdio: 'inherit' });
}

function ensurePiperBinary(): void {
  if (isNonEmptyFile(PIPER_BIN)) {
    console.log('[tts:setup] Piper binary already present.');
    return;
  }
  const tarPath = path.join(CACHE_DIR, 'piper_linux_x86_64.tar.gz');
  downloadFile(PIPER_TARBALL_URL, tarPath);
  console.log('[tts:setup] Extracting Piper binary...');
  execFileSync('tar', ['-xzf', tarPath, '-C', CACHE_DIR], { stdio: 'inherit' });
  chmodSync(PIPER_BIN, 0o755);
}

function patchArgentineSeseoConfig(jsonPath: string): void {
  const raw = readFileSync(jsonPath, 'utf8');
  const cfg = JSON.parse(raw) as {
    espeak?: { voice?: string };
    phoneme_id_map?: Record<string, number[]>;
  };
  cfg.espeak = { ...cfg.espeak, voice: 'es-419' };
  if (cfg.phoneme_id_map) {
    for (const key of Object.keys(cfg.phoneme_id_map)) {
      if ([...key].length > 1) {
        delete cfg.phoneme_id_map[key];
      }
    }
    if (Array.isArray(cfg.phoneme_id_map['s'])) {
      cfg.phoneme_id_map['θ'] = cfg.phoneme_id_map['s'];
    }
  }
  writeFileSync(jsonPath, JSON.stringify(cfg, null, 2));
}

function main(): void {
  mkdirSync(VOICES_DIR, { recursive: true });
  ensurePiperBinary();

  for (const voice of VOICES) {
    const onnxPath = path.join(VOICES_DIR, `${voice.name}.onnx`);
    const jsonPath = path.join(VOICES_DIR, `${voice.name}.onnx.json`);
    downloadFile(voice.onnxUrl, onnxPath);
    downloadFile(voice.jsonUrl, jsonPath);
    if (voice.patchArgentineSeseo) {
      patchArgentineSeseoConfig(jsonPath);
    }
  }

  console.log('[tts:setup] All Piper neural voices ready.');
}

main();
