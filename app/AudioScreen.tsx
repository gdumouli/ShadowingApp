import React, { useState, useEffect } from 'react';
import { View, Button, FlatList, Text, TouchableOpacity } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { AudioModule, setAudioModeAsync} from 'expo-audio'
import { segmentAudio } from '../utils/audioUtils';
import { useEchoCycle } from '../utils/playbackCycle';


export type AudioSegment = {
    id: string;
    uri: string;
};

export default function AudioScreen() {
    const [segments, setSegments] = useState<AudioSegment[]>([]);
    const {playWithEchoCycle} = useEchoCycle();
    
    // ask permission for recording
    useEffect(() => {
        (async () => {
            const status = await AudioModule.requestRecordingPermissionsAsync();
            if (!status.granted) {
                alert('Permission to access microphone was denied');
            }
            setAudioModeAsync({
                playsInSilentMode: true,
                allowsRecording: true,
            });
        })();
    }, []);
    
    
    const pickAudio = async () => {
        // EDIT file type might be wrong?
        const result = await DocumentPicker.getDocumentAsync({ type: 'audio/*' });
        // EDIT missing case where we have multiple assets or no assets
        if (result.assets?.[0]) {
            const uri = result.assets[0].uri;
            // EDIT missing try catch block
            const segs = await segmentAudio(uri, 5);
            setSegments(segs);
        }
    };
    
    
    const onPressSegment = async (segment: AudioSegment) => {
        const repeatTimes = 3;
        await playWithEchoCycle(segment.uri, repeatTimes);
    };
    
    
    return (
        <View style={{ flex: 1, padding: 16 }}>
        
        <Text> Audio List </Text>
        <FlatList
        data={segments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
            <TouchableOpacity onPress={() => onPressSegment(item)}>
            <Text style={{ padding: 12 }}>
            Segment {item.id}
            </Text>
            </TouchableOpacity>
        )}
        />

        <Button title="Upload Audio" onPress={pickAudio} />
        </View>
    );
}