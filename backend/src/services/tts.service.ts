import { type ChildProcessWithoutNullStreams, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, unlinkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export type TtsLang = 'es' | 'en';

export type EsVoiceModel = 'es-ar-male' | 'es-ar-female';

export type EnVoiceModel = 'en-male-1' | 'en-male-2' | 'en-female-1' | 'en-female-2';

export type VoiceTimbre = 'neutral' | 'bright' | 'warm' | 'deep' | 'crisp';

export interface NpcVoiceSpec {
  gender: 'male' | 'female';
  esModel: EsVoiceModel;
  enModel: EnVoiceModel;
  pitch: number;
  tempo: number;
  timbre: VoiceTimbre;
}

export interface TtsStatus {
  ready: boolean;
  engine: 'piper-neural';
  voicesReady: string[];
}

const CACHE_DIR = path.resolve(__dirname, '../../.cache/tts');
const PIPER_BIN = path.join(CACHE_DIR, 'piper', 'piper');
const VOICES_DIR = path.join(CACHE_DIR, 'voices');
const VOICE_MODELS: readonly string[] = [
  'es-ar-female',
  'es-ar-male',
  'en-male-1',
  'en-male-2',
  'en-female-1',
  'en-female-2',
];

const TIMBRE_EQ: Record<VoiceTimbre, string> = {
  neutral: '',
  bright: ',treble=g=4:f=2600,bass=g=-2:f=180',
  warm: ',bass=g=5:f=160,treble=g=-2.5:f=3200',
  deep: ',bass=g=7:f=130,treble=g=-3.5:f=2600',
  crisp: ',equalizer=f=2100:t=q:w=1.2:g=4,bass=g=-1.5:f=160',
};

export const NPC_VOICE_PROFILES: Record<string, NpcVoiceSpec> = {
  // Generic player character voices (100% Argentine Spanish in es, neutral timbre)
  'player-male': {
    gender: 'male',
    esModel: 'es-ar-male',
    enModel: 'en-male-2',
    pitch: 1.0,
    tempo: 1.02,
    timbre: 'neutral',
  },
  'player-female': {
    gender: 'female',
    esModel: 'es-ar-female',
    enModel: 'en-female-2',
    pitch: 1.0,
    tempo: 1.02,
    timbre: 'neutral',
  },

  // Male NPCs (19) — ALL genuine Argentine Spanish (es-ar-male) with distinct vocal tract & EQ
  santi: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.13, tempo: 1.09, timbre: 'bright' },
  tomi: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 0.9, tempo: 0.97, timbre: 'warm' },
  agus: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.94, tempo: 0.95, timbre: 'warm' },
  nico: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.08, tempo: 0.96, timbre: 'crisp' },
  lucho: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 0.87, tempo: 1.11, timbre: 'crisp' },
  fran: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.16, tempo: 1.05, timbre: 'bright' },
  bauti: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.83, tempo: 0.98, timbre: 'deep' },
  thiago: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.18, tempo: 1.08, timbre: 'crisp' },
  mateo: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.92, tempo: 1.04, timbre: 'warm' },
  enzo: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 1.11, tempo: 1.12, timbre: 'crisp' },
  lean: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.86, tempo: 0.99, timbre: 'warm' },
  joaco: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.06, tempo: 1.12, timbre: 'bright' },
  rama: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.88, tempo: 0.92, timbre: 'warm' },
  beto: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.81, tempo: 0.94, timbre: 'deep' },
  mati: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.14, tempo: 1.13, timbre: 'bright' },
  lucas: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 0.95, tempo: 1.03, timbre: 'crisp' },
  facu: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.1, tempo: 1.07, timbre: 'bright' },
  marcos: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.78, tempo: 0.9, timbre: 'deep' },
  rolo: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-2', pitch: 0.84, tempo: 0.92, timbre: 'deep' },

  // Female NPCs (13) — ALL genuine Argentine Spanish (es-ar-female) with distinct vocal tract & EQ
  mica: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-1', pitch: 1.11, tempo: 1.08, timbre: 'bright' },
  sofi: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-2', pitch: 0.89, tempo: 0.96, timbre: 'warm' },
  juli: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-1', pitch: 0.93, tempo: 0.95, timbre: 'warm' },
  valen: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-2', pitch: 1.08, tempo: 1.05, timbre: 'crisp' },
  cami: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-1', pitch: 1.15, tempo: 1.1, timbre: 'bright' },
  martu: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-2', pitch: 0.87, tempo: 0.93, timbre: 'deep' },
  lara: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-1', pitch: 0.85, tempo: 0.98, timbre: 'warm' },
  delfi: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-2', pitch: 1.17, tempo: 1.09, timbre: 'bright' },
  cata: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-1', pitch: 1.12, tempo: 1.06, timbre: 'crisp' },
  zoe: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-2', pitch: 0.95, tempo: 1.06, timbre: 'crisp' },
  pili: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-1', pitch: 1.06, tempo: 1.11, timbre: 'bright' },
  vicky: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-2', pitch: 0.91, tempo: 0.92, timbre: 'warm' },
  bianca: { gender: 'female', esModel: 'es-ar-female', enModel: 'en-female-1', pitch: 1.1, tempo: 1.04, timbre: 'crisp' },

  // Pause menu voice test
  test: { gender: 'male', esModel: 'es-ar-male', enModel: 'en-male-1', pitch: 1.05, tempo: 1.03, timbre: 'bright' },
};

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const FALLBACK_TIMBRES: VoiceTimbre[] = ['bright', 'warm', 'deep', 'crisp'];

export function getNpcVoiceSpec(npcId: string): NpcVoiceSpec {
  const key = npcId.trim().toLowerCase();
  const known = NPC_VOICE_PROFILES[key];
  if (known) return known;

  const h = hashId(key || 'npc');
  const gender = h % 2 === 0 ? 'male' : 'female';
  return {
    gender,
    esModel: gender === 'male' ? 'es-ar-male' : 'es-ar-female',
    enModel:
      gender === 'male'
        ? ((h >> 1) % 2 === 0 ? 'en-male-1' : 'en-male-2')
        : ((h >> 1) % 2 === 0 ? 'en-female-1' : 'en-female-2'),
    pitch: Number((0.84 + (h % 32) * 0.01).toFixed(2)),
    tempo: Number((0.93 + ((h >> 3) % 17) * 0.01).toFixed(2)),
    timbre: FALLBACK_TIMBRES[(h >> 5) % FALLBACK_TIMBRES.length],
  };
}

export function resolveVoiceModelName(lang: TtsLang, spec: NpcVoiceSpec): string {
  return lang === 'es' ? spec.esModel : spec.enModel;
}

export function sanitizeTtsText(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 360);
}

interface PiperJob {
  text: string;
  outFile: string;
  resolve: (wav: Buffer) => void;
  reject: (err: Error) => void;
}

/**
 * Keeps a Piper ONNX voice loaded in RAM via `--json-input` so each sentence
 * synthesizes in ~80-350ms instead of cold-loading 60-115 MB per request.
 */
class PiperWorker {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private stdoutBuf = '';
  private activeJob: PiperJob | null = null;
  private readonly queue: PiperJob[] = [];

  constructor(private readonly modelPath: string) {}

  private ensureProcess(): ChildProcessWithoutNullStreams {
    if (this.proc && !this.proc.killed && this.proc.exitCode === null) {
      return this.proc;
    }

    const proc = spawn(PIPER_BIN, ['--model', this.modelPath, '--json-input'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    this.proc = proc;
    this.stdoutBuf = '';

    proc.stdout.on('data', (chunk: Buffer) => {
      this.stdoutBuf += chunk.toString('utf8');
      let nl = this.stdoutBuf.indexOf('\n');
      while (nl !== -1) {
        this.stdoutBuf = this.stdoutBuf.slice(nl + 1);
        const job = this.activeJob;
        this.activeJob = null;
        if (job) {
          try {
            const wav = readFileSync(job.outFile);
            try {
              unlinkSync(job.outFile);
            } catch {
              /* ignore */
            }
            job.resolve(wav);
          } catch (err) {
            job.reject(err instanceof Error ? err : new Error('Failed to read synthesized WAV'));
          }
        }
        this.pump();
        nl = this.stdoutBuf.indexOf('\n');
      }
    });

    proc.on('error', (err) => this.failAll(err));
    proc.on('close', (code) => {
      if (this.proc === proc) this.proc = null;
      if (this.activeJob || this.queue.length > 0) {
        this.failAll(new Error(`Piper worker exited unexpectedly (code ${code})`));
      }
    });

    return proc;
  }

  private failAll(err: Error): void {
    const jobs = this.activeJob ? [this.activeJob, ...this.queue] : [...this.queue];
    this.activeJob = null;
    this.queue.length = 0;
    for (const job of jobs) {
      try {
        unlinkSync(job.outFile);
      } catch {
        /* ignore */
      }
      job.reject(err);
    }
  }

  private pump(): void {
    if (this.activeJob || this.queue.length === 0) return;
    const job = this.queue.shift()!;
    this.activeJob = job;
    const proc = this.ensureProcess();
    proc.stdin.write(`${JSON.stringify({ text: job.text, output_file: job.outFile })}\n`);
  }

  synthesizeWav(text: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const outFile = path.join(os.tmpdir(), `dbo-tts-${randomUUID()}.wav`);
      this.queue.push({ text, outFile, resolve, reject });
      this.pump();
    });
  }

  dispose(): void {
    if (this.proc && !this.proc.killed) {
      this.proc.kill();
    }
    this.proc = null;
  }
}

function applyFastTimbreShift(
  wavInput: Buffer,
  pitch: number,
  tempo: number,
  timbre: VoiceTimbre,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const atempo = Math.max(0.5, Math.min(2.0, tempo / pitch)).toFixed(4);
    const eq = TIMBRE_EQ[timbre];
    const filter = `asetrate=22050*${pitch.toFixed(3)},aresample=22050,atempo=${atempo}${eq}`;
    const args = [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      'wav',
      '-i',
      'pipe:0',
      '-af',
      filter,
      '-f',
      'wav',
      '-acodec',
      'pcm_s16le',
      'pipe:1',
    ];
    const child = spawn('ffmpeg', args, { stdio: ['pipe', 'pipe', 'pipe'] });
    const chunks: Buffer[] = [];
    const errChunks: Buffer[] = [];

    child.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
    child.stderr.on('data', (chunk: Buffer) => errChunks.push(chunk));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0 && chunks.length > 0) {
        resolve(Buffer.concat(chunks));
      } else {
        const msg = Buffer.concat(errChunks).toString('utf8').trim();
        reject(new Error(msg || `ffmpeg exited with code ${code}`));
      }
    });

    child.stdin.end(wavInput);
  });
}

export class TtsService {
  private readonly cache = new Map<string, Buffer>();
  private readonly workers = new Map<string, PiperWorker>();
  private readonly maxCacheEntries = 240;
  private readonly maxWarmWorkers = 6;

  constructor() {
    const cleanup = () => this.disposeAll();
    process.once('exit', cleanup);
    process.once('SIGINT', cleanup);
    process.once('SIGTERM', cleanup);
  }

  disposeAll(): void {
    for (const w of this.workers.values()) w.dispose();
    this.workers.clear();
  }

  private getWorker(modelName: string, modelPath: string): PiperWorker {
    const existing = this.workers.get(modelName);
    if (existing) {
      this.workers.delete(modelName);
      this.workers.set(modelName, existing);
      return existing;
    }

    if (this.workers.size >= this.maxWarmWorkers) {
      const oldest = this.workers.entries().next().value;
      if (oldest) {
        oldest[1].dispose();
        this.workers.delete(oldest[0]);
      }
    }

    const worker = new PiperWorker(modelPath);
    this.workers.set(modelName, worker);
    return worker;
  }

  getStatus(): TtsStatus {
    const binReady = existsSync(PIPER_BIN);
    const voicesReady = VOICE_MODELS.filter((name) =>
      existsSync(path.join(VOICES_DIR, `${name}.onnx`)),
    );
    return {
      ready: binReady && voicesReady.length === VOICE_MODELS.length,
      engine: 'piper-neural',
      voicesReady,
    };
  }

  async synthesize(text: string, lang: TtsLang, npcId: string): Promise<Buffer> {
    const cleanText = sanitizeTtsText(text);
    if (!cleanText) {
      throw new Error('Empty text after sanitization');
    }

    const cacheKey = `${lang}:${npcId.toLowerCase()}:${cleanText}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      this.cache.delete(cacheKey);
      this.cache.set(cacheKey, cached);
      return cached;
    }

    const spec = getNpcVoiceSpec(npcId);
    const modelName = resolveVoiceModelName(lang, spec);
    const modelPath = path.join(VOICES_DIR, `${modelName}.onnx`);
    if (!existsSync(PIPER_BIN) || !existsSync(modelPath)) {
      throw new Error('TTS engine not ready');
    }

    const worker = this.getWorker(modelName, modelPath);
    const rawWav = await worker.synthesizeWav(cleanText);
    const needsShift =
      Math.abs(spec.pitch - 1.0) > 0.005 ||
      Math.abs(spec.tempo - 1.0) > 0.005 ||
      spec.timbre !== 'neutral';
    const wavBuffer = needsShift
      ? await applyFastTimbreShift(rawWav, spec.pitch, spec.tempo, spec.timbre)
      : rawWav;

    if (this.cache.size >= this.maxCacheEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
    this.cache.set(cacheKey, wavBuffer);
    return wavBuffer;
  }
}

export const ttsService = new TtsService();
