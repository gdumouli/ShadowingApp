import React, {useRef } from 'react';
import {
    useAudioPlayer,
    useAudioRecorder,
    AudioModule,
    RecordingPresets,
    setAudioModeAsync,
    useAudioPlayerStatus,
    AudioStatus,
    RecordingStatus,
} from 'expo-audio';

const recordNotif = require('../assets/sounds/hint.wav');

export function useEchoCycle() {
    // segmentUri must be 5 seconds long (no railguards)
    const audioPlayer = useAudioPlayer();
    const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
    
    // play sound and wait for it to end
    const playAndWait = (uri: string) => {
        return new Promise<void>((resolve) => {
            audioPlayer.replace({ uri });
            
            // async func will only resolve when audio finishes
            const handler = (status: AudioStatus) => {
                if (status.didJustFinish) {
                    resolve();
                    audioPlayer.removeListener("playbackStatusUpdate", handler);
                }
            };
            
            audioPlayer.addListener("playbackStatusUpdate", handler);
            audioPlayer.play();
        });
    };
    
    // play sound for specific duration
    const playForDuration = (uri: string, timestamp: number, duration: number) => {
        return new Promise<void>((resolve) => {
            audioPlayer.replace({uri});
            audioPlayer.seekTo(timestamp);
            audioPlayer.play();
            
            setTimeout(() => {
                audioPlayer.pause();
                resolve()
            }, duration);
        })
    };

    // record for specific duration
    const recordAndWait = (duration: number) => {
        return new Promise<string|null>((resolve) => {
            // resolve only when recording is finished
            const handler = (status: RecordingStatus) => {
                if (status.isFinished){
                    resolve(audioRecorder.uri);
                    audioRecorder.removeListener("recordingStatusUpdate", handler);
                }
            };
            audioRecorder.addListener("recordingStatusUpdate", handler);
            
            (async () => {
                await audioRecorder.prepareToRecordAsync();
                audioRecorder.record({forDuration: duration});
            })();
        })
    }

    // given audio, goes through listening/recording loop
    const playWithEchoCycle = async (
        segmentUri: string,
        repeatTimes: number
    ) => {
        for (let i = 0; i < repeatTimes; i++) {
            // Play 5-second segment
            await playAndWait(segmentUri)
            
            // record 6-second segment
            const recordTime = 6;
            await playAndWait(recordNotif)
            const recordUri = await recordAndWait(recordTime);
            await playAndWait(recordNotif)
            
            if(recordUri){
                await playAndWait(recordUri);
            }
            else{
                alert("No recordings");
            }
        }
    };

    return { playWithEchoCycle };
}


function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}