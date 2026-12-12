declare module '@ffmpeg-installer/ffmpeg' {
  const value: {path: string; version?: string; url?: string};
  export default value;
}

declare module 'edge-tts' {
  export function ttsSave(text: string, path: string, options?: {voice?: string; rate?: string; volume?: string; pitch?: string}): Promise<void>;
}
