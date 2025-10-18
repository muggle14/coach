import { useState, useEffect, useRef } from "react";

export interface VoiceRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  audioLevel: number;
  transcript: string;
  hasPermission: boolean | null;
  permissionDenied: boolean;
}

export const useVoiceRecorder = () => {
  const [state, setState] = useState<VoiceRecorderState>({
    isRecording: false,
    isPaused: false,
    audioLevel: 0,
    transcript: "",
    hasPermission: null,
    permissionDenied: false,
  });

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  // Check microphone permission
  const checkPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setState(prev => ({ ...prev, hasPermission: true, permissionDenied: false }));
      return true;
    } catch (error) {
      setState(prev => ({ ...prev, hasPermission: false, permissionDenied: true }));
      return false;
    }
  };

  // Calculate audio level (VU meter)
  const updateAudioLevel = () => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    const normalized = Math.min(average / 128, 1); // Normalize to 0-1

    setState(prev => ({ ...prev, audioLevel: normalized }));
    animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
  };

  // Start recording
  const startRecording = async () => {
    const hasPermission = await checkPermission();
    if (!hasPermission) return;

    try {
      // Get media stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      // Set up audio context for VU meter
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);

      analyser.fftSize = 256;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // Start VU meter animation
      updateAudioLevel();

      // Set up speech recognition
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + " ";
            } else {
              interimTranscript += transcript;
            }
          }

          setState(prev => ({
            ...prev,
            transcript: prev.transcript + finalTranscript + interimTranscript,
          }));
        };

        recognition.start();
        recognitionRef.current = recognition;
      }

      setState(prev => ({ ...prev, isRecording: true, isPaused: false }));
    } catch (error) {
      console.error("Error starting recording:", error);
      setState(prev => ({ ...prev, permissionDenied: true }));
    }
  };

  // Pause recording
  const pauseRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setState(prev => ({ ...prev, isPaused: true }));
  };

  // Resume recording
  const resumeRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
    updateAudioLevel();
    setState(prev => ({ ...prev, isPaused: false }));
  };

  // Stop recording
  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    setState(prev => ({ ...prev, isRecording: false, isPaused: false, audioLevel: 0 }));
  };

  // Update transcript manually
  const setTranscript = (transcript: string) => {
    setState(prev => ({ ...prev, transcript }));
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  return {
    state,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    setTranscript,
    checkPermission,
  };
};
