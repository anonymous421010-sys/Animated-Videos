import {readFileSync} from 'node:fs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {parseFile} from 'music-metadata';
import type {Episode, EpisodeScene, CaptionCue, CaptionWord} from '../src/types.js';

type Subtopic = {
  id: string; title: string; objectId: string; telemetry: {label: string; value: string; meter: number}[];
  comparison: {left: string; right: string; leftValue: number; rightValue: number; unit: string};
};
type Curriculum = {topics: {id: string; title: string; themeId: string; description: string; subtopics: Subtopic[]}[]};

type Args = {topicId: string; subtopicId: string; offline: boolean};
const studio = resolve(process.cwd());
const curriculumPath = join(studio, 'curriculum.json');
const audioDir = join(studio, 'public', 'audio');
const generatedPath = join(studio, 'src', 'data', 'episode.json');

const args = (): Args => {
  const values = new Map<string, string>();
  for (let i = 2; i < process.argv.length; i += 1) {
    const value = process.argv[i];
    if (value.startsWith('--') && process.argv[i + 1] && !process.argv[i + 1].startsWith('--')) values.set(value.slice(2), process.argv[++i]);
  }
  const topicId = values.get('topic') ?? 'solar-system';
  const subtopicId = values.get('subtopic') ?? 'saturn-rings';
  return {topicId, subtopicId, offline: process.argv.includes('--offline')};
};

const loadEnv = () => {
  const path = join(studio, '.env');
  if (!existsSync(path)) return;
  const lines = readFileSync(path, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*["']?([^"']*)["']?\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
};

const clean = (text: string) => text.replace(/\s+/g, ' ').trim();
const splitSentences = (text: string) => clean(text).match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(clean) ?? [clean(text)];
const estimateSeconds = (text: string) => Math.max(3.2, clean(text).split(/\s+/).length / 2.35);

const makeCues = (text: string, durationFrames: number): CaptionCue[] => {
  const sentences = splitSentences(text);
  const totalWords = Math.max(1, clean(text).split(/\s+/).length);
  let wordCursor = 0;
  return sentences.map((sentence) => {
    const words = sentence.split(/\s+/);
    const startFrame = Math.round(durationFrames * wordCursor / totalWords);
    const endFrame = Math.max(startFrame + 6, Math.round(durationFrames * (wordCursor + words.length) / totalWords));
    const captionWords: CaptionWord[] = words.map((word, index) => ({
      word,
      startFrame: startFrame + Math.round((endFrame - startFrame) * index / words.length),
      endFrame: startFrame + Math.max(1, Math.round((endFrame - startFrame) * (index + 1) / words.length)),
    }));
    wordCursor += words.length;
    return {text: sentence, startFrame, endFrame, words: captionWords};
  });
};

const lessonText = (subtopic: Subtopic) => {
  const id = subtopic.id;
  if (id === 'saturn-rings') return [
    ['hook', 'One of the most famous sights in the Solar System is not one solid ring. It is a huge crowd of ice and rock, circling Saturn like glitter caught in a whirlpool.'],
    ['concept', 'Saturn is a gas giant, but its rings are much thinner than they look. Each piece follows its own orbit. Gravity keeps the swarm together while tiny gaps and waves reveal the pull of Saturn and its moons.'],
    ['comparison', 'Some ring pieces are smaller than a grain of sand. Others are as big as a house. From far away they blur into bright bands, but up close the rings are more like a moving highway with no road.'],
    ['takeaway', 'The rings are a lesson in scale: billions of separate pieces can look like one smooth shape. When you see Saturn, remember that the picture is made from countless worlds in motion.'],
  ] as [EpisodeScene['kind'], string][];
  if (id === 'event-horizon') return [
    ['hook', 'What would happen if gravity became so strong that even a beam of light could not escape?'],
    ['concept', 'A black hole is not a cosmic vacuum cleaner. It is a region where matter has been squeezed into an extreme space-time shape. The event horizon is the boundary where the escape speed passes the speed of light.'],
    ['comparison', 'Imagine rolling a ball up a hill. On Earth, a fast enough ball can get away. Near an event horizon, the hill is so steep that every possible path points back down.'],
    ['takeaway', 'We cannot see inside the boundary, but we can study how nearby stars, gas, and light behave. The invisible edge leaves visible clues.'],
  ] as [EpisodeScene['kind'], string][];
  return [
    ['hook', `How can ${subtopic.title.toLowerCase()} change the way we understand space?`],
    ['concept', `${subtopic.title} is easier to picture when we start with the big idea. Watch the object, then connect its motion to the simple force or signal that explains it.`],
    ['comparison', `The numbers are useful, but the comparison is the key: one scale tells us how large or fast something is, while the other gives us a familiar reference point. Scientific pictures become clearer when both travel together.`],
    ['takeaway', `The next time you meet ${subtopic.title.toLowerCase()}, look for the pattern: an object, a motion, and a clue. That pattern turns a distant space scene into a story we can test.`],
  ] as [EpisodeScene['kind'], string][];
};

const wavHeader = (dataBytes: number, sampleRate: number) => {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + dataBytes, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(dataBytes, 40); return header;
};

const writeOfflineNarration = async (path: string, text: string) => {
  const sampleRate = 22050;
  const seconds = estimateSeconds(text);
  const samples = Math.ceil(seconds * sampleRate);
  const body = Buffer.alloc(samples * 2);
  const words = clean(text).split(/\s+/).length;
  for (let i = 0; i < samples; i += 1) {
    const time = i / sampleRate;
    const pulse = Math.sin(time * Math.PI * 2 * (205 + (Math.floor(time * 2.2) % Math.max(1, words)) * 7));
    const harmonic = Math.sin(time * Math.PI * 2 * 410) * 0.24;
    const envelope = Math.min(1, time * 12, (seconds - time) * 12);
    body.writeInt16LE(Math.round((pulse * 0.045 + harmonic * 0.018) * envelope * 32767), i * 2);
  }
  await writeFile(path, Buffer.concat([wavHeader(body.length, sampleRate), body]));
};

const saveElevenLabs = async (text: string, path: string) => {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return false;
  const voice = process.env.ELEVENLABS_VOICE_ID ?? '21m00Tcm4TlvDq8ikWAM';
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
    method: 'POST', headers: {'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg'},
    body: JSON.stringify({text, model_id: 'eleven_multilingual_v2', voice_settings: {stability: 0.52, similarity_boost: 0.76}}),
  });
  if (!response.ok) throw new Error(`ElevenLabs request failed: ${response.status}`);
  await writeFile(path, Buffer.from(await response.arrayBuffer()));
  return true;
};

const saveEdgeTts = async (text: string, path: string) => {
  const edge = await import('edge-tts');
  await Promise.race([
    edge.ttsSave(text, path, {voice: process.env.EDGE_TTS_VOICE ?? 'en-US-AriaNeural', rate: '+0%', volume: '+0%'}),
    new Promise((_, reject) => setTimeout(() => reject(new Error('Edge TTS timeout')), 15000)),
  ]);
};

const audioDuration = async (path: string) => {
  const metadata = await parseFile(path);
  return metadata.format.duration ?? estimateSeconds(path);
};

const main = async () => {
  loadEnv();
  const {topicId, subtopicId, offline} = args();
  const curriculum = JSON.parse(await readFile(curriculumPath, 'utf8')) as Curriculum;
  const topic = curriculum.topics.find((item) => item.id === topicId);
  const subtopic = topic?.subtopics.find((item) => item.id === subtopicId);
  if (!topic || !subtopic) throw new Error(`Unknown topic/subtopic: ${topicId}/${subtopicId}`);
  await mkdir(audioDir, {recursive: true});
  await mkdir(dirname(generatedPath), {recursive: true});

  const scripts = lessonText(subtopic);
  const scenes: EpisodeScene[] = [];
  let cursor = 0;
  let audioMode: Episode['audioMode'] = 'offline-fallback';
  for (const [kind, narration] of scripts) {
    const sceneId = `${subtopic.id}-${kind}`;
    const edgePath = join(audioDir, `${sceneId}.mp3`);
    const fallbackPath = join(audioDir, `${sceneId}.wav`);
    let audioPath = fallbackPath;
    let mode: Episode['audioMode'] = 'offline-fallback';
    if (!offline) {
      try {
        if (process.env.ELEVENLABS_API_KEY) { await saveElevenLabs(narration, edgePath); audioPath = edgePath; mode = 'elevenlabs'; }
        else { await saveEdgeTts(narration, edgePath); audioPath = edgePath; mode = 'edge-tts'; }
      } catch (error) {
        console.warn(`TTS unavailable for ${kind}; using offline timing tone (${(error as Error).message}).`);
      }
    }
    if (mode === 'offline-fallback') await writeOfflineNarration(fallbackPath, narration);
    const seconds = await audioDuration(audioPath);
    const durationInFrames = Math.max(30, Math.ceil(seconds * 30));
    const brollPath = join(studio, 'public', 'broll', `${subtopic.id}.mp4`);
    const brollAvailable = existsSync(brollPath);
    const brollDurationInFrames = brollAvailable ? Math.max(1, Math.round(((await parseFile(brollPath)).format.duration ?? 12) * 30)) : undefined;
    const scene: EpisodeScene = {
      id: sceneId, kind, title: kind === 'hook' ? 'Start with the surprising picture' : kind === 'concept' ? 'The idea in motion' : kind === 'comparison' ? 'A scale we can feel' : 'The clue to remember',
      narration, startFrame: cursor, durationInFrames, audioFile: `audio/${audioPath.split('/audio/')[1]}`, audioMode: mode,
      captions: makeCues(narration, durationInFrames), telemetry: subtopic.telemetry, comparison: kind === 'comparison' ? subtopic.comparison : undefined,
      brollFile: `${subtopic.id}.mp4`, brollAvailable, brollDurationInFrames,
    };
    scenes.push(scene); cursor += durationInFrames; audioMode = mode;
  }
  const episode: Episode = {
    topicId, topicTitle: topic.title, themeId: topic.themeId, subtopicId, subtopicTitle: subtopic.title,
    subtitle: topic.description, durationInFrames: cursor, audioFile: '', audioMode, scenes,
  };
  await writeFile(generatedPath, JSON.stringify(episode, null, 2) + '\n');
  console.log(`Generated ${topic.title} / ${subtopic.title}`);
  console.log(`Audio mode: ${audioMode}; timeline: ${cursor} frames (${(cursor / 30).toFixed(2)}s)`);
  console.log(`Episode JSON: ${generatedPath}`);
};

main().catch((error) => { console.error(error); process.exitCode = 1; });
