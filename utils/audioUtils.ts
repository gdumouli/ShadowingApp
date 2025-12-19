import * as FileSystem from 'expo-file-system';
import { AudioSegment } from '../app/AudioScreen';
import { v4 as uuid } from 'uuid';


// NOTE: Expo cannot truly slice audio without FFmpeg.
// This assumes server-side or preprocessed slicing.
// Here we simulate 5s chunks by duplicating URI references.
export async function segmentAudio(uri: string, seconds: number): Promise<AudioSegment[]> {
    // Placeholder: assume 6 segments
    const segments: AudioSegment[] = [];
    segments.push({id: uuid(), uri}); // just add the whole uri for now
    /*
    for (let i = 0; i < 6; i++) {
        segments.push({
            id: uuid(),
            uri,
        });
    }
        */
       
    return segments;
}