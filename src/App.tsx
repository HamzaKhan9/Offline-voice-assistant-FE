import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import RecordRTC from 'recordrtc';
import './App.css';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const recorderRef = useRef<RecordRTC | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recordedBlobRef = useRef<Blob | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      });

      streamRef.current = stream;

      const recorder = new RecordRTC(stream, {
        type: 'audio',
        mimeType: 'audio/webm',
        recorderType: RecordRTC.StereoAudioRecorder,
        numberOfAudioChannels: 1,
        desiredSampRate: 16000,
      });

      recorder.startRecording();
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Error accessing microphone. Please ensure you have granted microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current) {
      recorderRef.current.stopRecording(() => {
        setIsRecording(false);
        setIsProcessing(true);

        // Get the recorded blob and save it
        const blob = recorderRef.current?.getBlob();
        if (blob) {
          recordedBlobRef.current = blob;
        }

        // Stop all tracks to release microphone
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }

        // Simulate processing for 10 seconds then automatically play back
        setTimeout(() => {
          setIsProcessing(false);
          playBackRecording();
        }, 10000);
      });
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const playBackRecording = () => {
    if (recordedBlobRef.current) {
      const audioUrl = URL.createObjectURL(recordedBlobRef.current);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlayingBack(false);
        URL.revokeObjectURL(audioUrl);
      };

      audio.play();
      setIsPlayingBack(true);
    }
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <h1 className="title">Offline Voice Assistant</h1>
          <p className="subtitle">Speak your mind, get instant responses</p>
        </div>

        <div className="voice-section">
          <div className="status-indicator">
            {isProcessing && (
              <div className="processing-indicator">
                <Loader2 className="spin" size={24} />
                <span>Processing your voice...</span>
              </div>
            )}
            {isPlayingBack && (
              <div className="playback-indicator">
                <div className="pulse-dot-green"></div>
                <span>Playing back your recording...</span>
              </div>
            )}
            {isRecording && !isProcessing && (
              <div className="recording-indicator">
                <div className="pulse-dot"></div>
                <span>Listening...</span>
              </div>
            )}
            {!isRecording && !isProcessing && !isPlayingBack && (
              <div className="ready-indicator">
                <span>Ready to listen</span>
              </div>
            )}
          </div>

          <button
            className={`record-button ${isRecording ? 'recording' : ''} ${isProcessing ? 'processing' : ''} ${isPlayingBack ? 'playback' : ''}`}
            onClick={toggleRecording}
            disabled={isProcessing || isPlayingBack}
          >
            <div className="button-inner">
              {isProcessing ? (
                <Loader2 className="spin" size={40} />
              ) : isRecording ? (
                <MicOff size={40} />
              ) : (
                <Mic size={40} />
              )}
            </div>
          </button>

          <div className="instructions">
            {isProcessing ? (
              <p>Processing your request... Please wait.</p>
            ) : isPlayingBack ? (
              <p>Playing back your recording...</p>
            ) : isRecording ? (
              <p>Speak now, then tap to stop recording</p>
            ) : (
              <p>Tap the microphone to start speaking</p>
            )}
          </div>
        </div>

        <div className="features">
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">🎤</div>
              <h3>Voice Recognition</h3>
              <p>Advanced speech-to-text processing</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🧠</div>
              <h3>Smart Processing</h3>
              <p>AI-powered response generation</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Fully Offline</h3>
              <p>Complete privacy, no internet required</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Real-time</h3>
              <p>Instant voice-to-voice responses</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
