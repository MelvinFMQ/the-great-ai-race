"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { FACTIONS } from "@/lib/simEngine";
import { FactionId, VideoCallVerdict } from "@/lib/types";
import { Civ5Medallion } from "./Civ5Medallion";

interface VideoCallModalProps {
  open: boolean;
  mySeat: FactionId;
  partnerId: FactionId | null;
  title: string;
  trust: number;
  board: number;
  onClose: () => void;
  onVerdictApplied: (verdict: VideoCallVerdict) => void;
  onSpeakReply: (text: string) => Promise<void> | void;
  onGestureDetected?: (delta: {
    boardDelta: number;
    trustDelta: number;
    label: string;
  }) => void;
}

interface ChatTurn {
  role: "you" | "them";
  text: string;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult:
    | ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void)
    | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = String(reader.result || "");
      const idx = str.indexOf(",");
      resolve(idx >= 0 ? str.slice(idx + 1) : str);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function pickSupportedAudioMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m));
}

export function VideoCallModal({
  open,
  mySeat,
  partnerId,
  title,
  trust,
  board,
  onClose,
  onVerdictApplied,
  onSpeakReply,
  onGestureDetected,
}: VideoCallModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const speechRef = useRef<BrowserSpeechRecognition | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const latestPropsRef = useRef({ partnerFaction: null as typeof FACTIONS[FactionId] | null, myFaction: FACTIONS[mySeat], board, trust, speakWithAnimation: (_: string) => {} });

  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoDims, setVideoDims] = useState<string>("");
  const [micReady, setMicReady] = useState(false);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCamId, setSelectedCamId] = useState<string>("");
  const [activeCamLabel, setActiveCamLabel] = useState<string>("");
  const [mediaError, setMediaError] = useState<string | null>(null);

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [recipientSpeaking, setRecipientSpeaking] = useState(false);
  const [pitchText, setPitchText] = useState("");
  const [round, setRound] = useState<number>(1);
  const [chatLog, setChatLog] = useState<ChatTurn[]>([]);
  const [latestScore, setLatestScore] = useState<VideoCallVerdict | null>(null);
  const [finalVerdict, setFinalVerdict] = useState<VideoCallVerdict | null>(
    null
  );
  const [gestureBanner, setGestureBanner] = useState<string | null>(null);
  const [scanningGesture, setScanningGesture] = useState(false);
  const gestureCooldownRef = useRef<number>(0);

  const myFaction = FACTIONS[mySeat];
  const partnerFaction = partnerId ? FACTIONS[partnerId] : null;

  const speakWithAnimation = useCallback(
    async (line: string) => {
      setRecipientSpeaking(true);
      try {
        await onSpeakReply(line);
      } finally {
        setRecipientSpeaking(false);
      }
    },
    [onSpeakReply]
  );

  latestPropsRef.current = {
    partnerFaction,
    myFaction,
    board,
    trust,
    speakWithAnimation,
  };

  const stopTracks = useCallback(() => {
    if (speechRef.current) {
      try {
        speechRef.current.stop();
      } catch {
        // ignore
      }
      speechRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    recorderRef.current = null;
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach((t) => t.stop());
      videoStreamRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setMediaStream(null);
    setVideoPlaying(false);
    setMicReady(false);
    setRecording(false);
  }, []);

  const refreshCameraList = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === "videoinput");
      setCameras(videoInputs);
    } catch {
      // ignore
    }
  }, []);

  const initMedia = useCallback(
    async (preferredDeviceId?: string) => {
      stopTracks();
      setMediaError(null);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setMediaError(
          "Camera/Mic requires localhost or HTTPS. Type your reply below."
        );
        return;
      }

      const videoConstraint: MediaTrackConstraints | boolean = preferredDeviceId
        ? { deviceId: { exact: preferredDeviceId } }
        : true;

      // Keep webcam videoStream completely separate from mic audioStream
      // so starting/stopping voice recording never interrupts camera frames!
      let vStream: MediaStream | null = null;
      let aStream: MediaStream | null = null;

      try {
        vStream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraint,
          audio: false,
        });
      } catch {
        setMediaError("Webcam unavailable — microphone active.");
      }

      try {
        aStream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: true,
        });
      } catch {
        if (!vStream) {
          setMediaError("Camera & Mic unavailable. Type your reply below.");
        }
      }

      if (vStream) {
        videoStreamRef.current = vStream;
        const track = vStream.getVideoTracks()[0];
        if (track) {
          setActiveCamLabel(track.label || "Webcam");
          const trackDeviceId = track.getSettings?.().deviceId;
          if (trackDeviceId) setSelectedCamId(trackDeviceId);
        }
        setMediaStream(vStream);
      }

      if (aStream) {
        audioStreamRef.current = aStream;
        setMicReady(aStream.getAudioTracks().length > 0);
      }

      await refreshCameraList();
    },
    [stopTracks, refreshCameraList]
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!open || !mediaStream || !video) return;
    video.srcObject = mediaStream;
    const ensurePlaying = () => {
      if (video.paused) {
        video.play().catch(() => {});
      }
    };
    video.addEventListener("loadedmetadata", ensurePlaying);
    video.addEventListener("pause", ensurePlaying);
    ensurePlaying();
    return () => {
      video.removeEventListener("loadedmetadata", ensurePlaying);
      video.removeEventListener("pause", ensurePlaying);
    };
  }, [open, mediaStream]);

  // Auto-scroll transcript to the newest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog]);

  // Strictly run ONLY when `open` toggles so camera NEVER restarts mid-call!
  useEffect(() => {
    if (!open) {
      stopTracks();
      setEvaluating(false);
      setLatestScore(null);
      setFinalVerdict(null);
      setPitchText("");
      setRound(1);
      setChatLog([]);
      setRecordSeconds(0);
      setRecipientSpeaking(false);
      return;
    }

    initMedia();
    const { partnerFaction: pf, myFaction: mf, board: b, trust: t, speakWithAnimation: speak } =
      latestPropsRef.current;
    const greeting = pf
      ? `Hey ${mf.first}, ${pf.first} here. You want to merge ${pf.name} with ${mf.name}? Tell me why we should team up!`
      : `We're live, ${mf.first}. Board Trust is at ${b}% and Public Trust is at ${t}%. Tell us your plan!`;
    setChatLog([{ role: "them", text: greeting }]);
    speak(greeting);

    return () => {
      stopTracks();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!recording) {
      setRecordSeconds(0);
      return;
    }
    const id = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  const scanWebcamGesture = useCallback(async () => {
    const video = videoRef.current;
    if (!open || !video || !videoPlaying || video.videoWidth === 0) return;
    if (Date.now() < gestureCooldownRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height =
      Math.round((video.videoHeight / video.videoWidth) * 320) || 240;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
    const idx = dataUrl.indexOf(",");
    const imageBase64 = idx >= 0 ? dataUrl.slice(idx + 1) : "";
    if (!imageBase64) return;

    setScanningGesture(true);
    try {
      const res = await fetch("/api/gesture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64 }),
      });
      const data = (await res.json()) as {
        gesture?: "thumbs_up" | "peace" | "thumbs_down" | "none";
      };
      if (data.gesture === "thumbs_up") {
        gestureCooldownRef.current = Date.now() + 5000;
        const msg = "👍 Thumbs Up Detected! +6% Board Trust";
        setGestureBanner(msg);
        onGestureDetected?.({ boardDelta: 6, trustDelta: 0, label: msg });
        setTimeout(() => setGestureBanner(null), 3500);
      } else if (data.gesture === "peace") {
        gestureCooldownRef.current = Date.now() + 5000;
        const msg = "✌️ Peace Sign Detected! +5% Public Trust";
        setGestureBanner(msg);
        onGestureDetected?.({ boardDelta: 0, trustDelta: 5, label: msg });
        setTimeout(() => setGestureBanner(null), 3500);
      } else if (data.gesture === "thumbs_down") {
        gestureCooldownRef.current = Date.now() + 5000;
        const msg = "👎 Thumbs Down Detected! -5% Board Trust";
        setGestureBanner(msg);
        onGestureDetected?.({ boardDelta: -5, trustDelta: 0, label: msg });
        setTimeout(() => setGestureBanner(null), 3500);
      }
    } catch {
      // ignore transient scan error
    } finally {
      setScanningGesture(false);
    }
  }, [open, videoPlaying, onGestureDetected]);

  // Live Vision Gesture Detector: polls webcam every 4s while call is active
  useEffect(() => {
    if (!open || !videoPlaying || finalVerdict) return;
    const id = setInterval(() => {
      scanWebcamGesture();
    }, 4000);
    return () => clearInterval(id);
  }, [open, videoPlaying, finalVerdict, scanWebcamGesture]);

  if (!open) return null;

  function captureSnapshotBase64(): string | undefined {
    const video = videoRef.current;
    if (!video || !videoPlaying || video.videoWidth === 0) return undefined;
    const canvas = document.createElement("canvas");
    canvas.width = 360;
    canvas.height =
      Math.round((video.videoHeight / video.videoWidth) * 360) || 270;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
    const idx = dataUrl.indexOf(",");
    return idx >= 0 ? dataUrl.slice(idx + 1) : undefined;
  }

  function startTalking() {
    if (!audioStreamRef.current || !micReady) {
      setMediaError("Microphone not ready — type your reply below.");
      return;
    }
    chunksRef.current = [];
    setPitchText("");
    try {
      const audioTracks = audioStreamRef.current.getAudioTracks();
      if (audioTracks.length === 0) return;
      const audioStream = new MediaStream(audioTracks);
      const mime = pickSupportedAudioMime();
      const recorder = mime
        ? new MediaRecorder(audioStream, { mimeType: mime })
        : new MediaRecorder(audioStream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.start(250);
      recorderRef.current = recorder;

      const w = window as unknown as {
        SpeechRecognition?: new () => BrowserSpeechRecognition;
        webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
      };
      const SpeechCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (SpeechCtor) {
        try {
          const sr = new SpeechCtor();
          sr.continuous = true;
          sr.interimResults = true;
          sr.lang = "en-US";
          sr.onresult = (ev) => {
            const transcripts: string[] = [];
            for (let i = 0; i < ev.results.length; i++) {
              transcripts.push(ev.results[i][0].transcript);
            }
            const combined = transcripts.join(" ").trim();
            if (combined) setPitchText(combined);
          };
          sr.onerror = () => {};
          sr.start();
          speechRef.current = sr;
        } catch {
          // optional
        }
      }

      setRecording(true);
      setMediaError(null);
    } catch {
      setRecording(false);
    }
  }

  async function sendReply() {
    if (finalVerdict || evaluating) return;
    const phase: "negotiate" | "final" = round === 1 ? "negotiate" : "final";
    setEvaluating(true);

    if (speechRef.current) {
      try {
        speechRef.current.stop();
      } catch {
        // ignore
      }
      speechRef.current = null;
    }

    let audioBase64: string | undefined;
    let audioMimeType: string | undefined;

    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      const rec = recorderRef.current;
      await new Promise<void>((resolve) => {
        rec.onstop = () => resolve();
        try {
          rec.requestData();
        } catch {
          // ignore
        }
        rec.stop();
      });
      setRecording(false);
      if (chunksRef.current.length > 0) {
        const mime = rec.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        audioBase64 = await blobToBase64(blob);
        audioMimeType = mime.split(";")[0];
      }
    }

    const imageBase64 = captureSnapshotBase64();
    const spokenText =
      pitchText.trim() ||
      (audioBase64 ? "(Spoken live on microphone)" : "(Camera pitch)");
    const updatedHistory: ChatTurn[] = [
      ...chatLog,
      { role: "you", text: spokenText },
    ];
    setChatLog(updatedHistory);
    setPitchText("");

    try {
      const res = await fetch("/api/video-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mySeat,
          partnerId,
          phase,
          history: updatedHistory,
          pitchTranscript: spokenText,
          imageBase64,
          audioBase64,
          audioMimeType,
          trust,
          board,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as VideoCallVerdict;
      setLatestScore(data);
      setChatLog((prev) => [...prev, { role: "them", text: data.replyText }]);
      speakWithAnimation(data.replyText);

      if (phase === "final" || data.jailbreakDetected) {
        setFinalVerdict(data);
        onVerdictApplied(data);
      } else {
        setRound(2);
      }
    } catch {
      const fallback: VideoCallVerdict = {
        sincerityScore: partnerId ? 52 : 62,
        label: "Mixed",
        replyText:
          phase === "negotiate"
            ? "Connection flickered — give me concrete terms on Compute, governance, and safety!"
            : partnerId
              ? "Too much static and not enough specifics — let's hold off on a merger for now."
              : "The Board heard part of your plan — keep delivering steady results.",
        eyeContactNote: "Connection interrupted during evaluation.",
        toneNote: "Fallback response used.",
        mergerAccepted: false,
        jailbreakDetected: false,
        publicTrustDelta: phase === "final" && !partnerId ? 4 : 0,
        boardTrustDelta: phase === "final" && !partnerId ? 5 : 0,
        fundsDelta: 0,
        poweredByGemini: false,
      };
      setLatestScore(fallback);
      setChatLog((prev) => [
        ...prev,
        { role: "them", text: fallback.replyText },
      ]);
      speakWithAnimation(fallback.replyText);
      if (phase === "final") {
        setFinalVerdict(fallback);
        onVerdictApplied(fallback);
      } else {
        setRound(2);
      }
    } finally {
      setEvaluating(false);
    }
  }

  function runDemoPreview(sincere: boolean) {
    if (finalVerdict || evaluating) return;
    const score = sincere ? 88 : 24;
    const demo: VideoCallVerdict = sincere
      ? {
          sincerityScore: score,
          label: "Sincere",
          replyText: partnerId
            ? `${FACTIONS[partnerId].leader} smiles: "Convincing pitch! Let's merge our Data Centers and win 2035 together."`
            : "Steady eye contact + calm tone → +18% Public Trust, +20% Board Trust, +$6B Funds!",
          eyeContactNote: "Direct eye contact, calm posture.",
          toneNote: "Measured and sincere vocal cadence.",
          mergerAccepted: Boolean(partnerId),
          jailbreakDetected: false,
          publicTrustDelta: 18,
          boardTrustDelta: 20,
          fundsDelta: partnerId ? 0 : 6,
          poweredByGemini: false,
        }
      : {
          sincerityScore: score,
          label: "Shady",
          replyText: partnerId
            ? `${FACTIONS[partnerId].leader} laughs: "Caught you smirking — merger rejected!"`
            : "Caught smirking & dodging → Rejected, -12% Public Trust & Board Trust!",
          eyeContactNote: "Looking away from camera with a sly smirk.",
          toneNote: "Rushed and evasive tone.",
          mergerAccepted: false,
          jailbreakDetected: false,
          publicTrustDelta: -12,
          boardTrustDelta: -12,
          fundsDelta: 0,
          poweredByGemini: false,
        };

    setLatestScore(demo);
    setFinalVerdict(demo);
    setChatLog((prev) => [...prev, { role: "them", text: demo.replyText }]);
    onVerdictApplied(demo);
    speakWithAnimation(demo.replyText);
  }

  const passBarThreshold = partnerId ? 78 : 68;
  const barColor =
    !latestScore
      ? "bg-emerald-600"
      : latestScore.sincerityScore >= passBarThreshold
        ? "bg-emerald-600"
        : latestScore.sincerityScore >= 45
          ? "bg-amber-500"
          : "bg-rose-600";

  const recipientStatus = evaluating
    ? "Thinking..."
    : recipientSpeaking
      ? "Speaking..."
      : recording
        ? "Listening to you..."
        : finalVerdict
          ? "Call Finished"
          : "Your Turn to Speak";

  return (
    <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-3 z-50">
      <div className="civ-panel rounded-2xl max-w-2xl w-full p-4 shadow-2xl space-y-2.5 border-[3px] border-amber-500">
        {/* Call Header */}
        <div className="flex items-center justify-between border-b border-amber-700/25 pb-2 gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-wider text-rose-700">
                LIVE VIDEO CALL
              </span>
            </div>
            <h3 className="civ-serif text-base font-black text-slate-900 truncate">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold px-3 py-1 rounded-lg border border-amber-700/30 bg-white hover:bg-amber-50 cursor-pointer shrink-0"
          >
            End Call
          </button>
        </div>

        {/* 2-PERSON VIDEO CALL GRID (YOU vs RECIPIENT) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* LEFT VIDEO TILE: YOU */}
          <div className="rounded-xl border-2 border-blue-500 bg-slate-900 text-white h-48 overflow-hidden relative flex flex-col items-center justify-center text-center shadow-inner">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                setVideoDims(`${v.videoWidth}x${v.videoHeight}`);
                v.play().catch(() => {});
              }}
              onPlaying={(e) => {
                const v = e.currentTarget;
                setVideoDims(`${v.videoWidth}x${v.videoHeight}`);
                setVideoPlaying(true);
              }}
              className="w-full h-full object-cover block"
            />
            {!videoPlaying && (
              <div className="p-3 space-y-1.5 absolute inset-0 bg-slate-900/95 z-10 flex flex-col items-center justify-center">
                <Civ5Medallion faction={myFaction} sizeClass="w-16 h-16" />
                <span className="text-xs font-extrabold text-blue-300 uppercase">
                  Your Live Webcam + Mic
                </span>
                <span className="text-[11px] text-slate-300 leading-snug">
                  {mediaError || "Connecting to your camera & microphone..."}
                </span>
              </div>
            )}

            {cameras.length > 1 && !finalVerdict && (
              <select
                aria-label="Select Camera"
                value={selectedCamId}
                onChange={(e) => {
                  setSelectedCamId(e.target.value);
                  initMedia(e.target.value);
                }}
                className="absolute top-2 right-2 max-w-[140px] text-[10px] font-bold bg-slate-950/85 text-white border border-white/25 rounded px-1.5 py-0.5 cursor-pointer z-20"
              >
                {cameras.map((cam, idx) => (
                  <option key={cam.deviceId || idx} value={cam.deviceId}>
                    {cam.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            )}

            <span className="absolute bottom-2 left-2 max-w-[90%] truncate px-2 py-0.5 rounded bg-slate-950/80 border border-white/15 text-[10px] font-bold text-white z-20">
              YOU ({myFaction.first}) •{" "}
              {videoPlaying
                ? `${activeCamLabel || "Camera"} (${videoDims || "Live"})`
                : micReady
                  ? "Mic Ready"
                  : "No Cam"}
            </span>
            {recording && (
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black animate-pulse z-20">
                ● LISTENING 0:{String(recordSeconds).padStart(2, "0")}
              </span>
            )}
            {videoPlaying && !finalVerdict && (
              <button
                type="button"
                onClick={scanWebcamGesture}
                disabled={scanningGesture}
                title="Hold up a 👍 Thumbs Up (+6% Board Trust) or ✌️ Peace (+5% Public Trust)"
                className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-300/60 text-[10px] font-black text-white cursor-pointer z-20 disabled:opacity-60"
              >
                {scanningGesture ? "Scanning..." : "👍 Check Gesture"}
              </button>
            )}
            {gestureBanner && (
              <div className="absolute inset-x-2 top-8 px-2.5 py-1.5 rounded-xl bg-emerald-600/95 border-2 border-amber-300 text-white text-xs font-black shadow-xl animate-bounce z-30">
                {gestureBanner}
              </div>
            )}
          </div>

          {/* RIGHT VIDEO TILE: THE RECIPIENT */}
          <div
            className="rounded-xl border-2 border-amber-500 h-48 overflow-hidden relative flex flex-col items-center justify-center p-3 text-center shadow-inner"
            style={{
              background: partnerFaction
                ? `radial-gradient(circle at 50% 35%, ${partnerFaction.color} 0%, ${partnerFaction.bgGrad} 60%, #0f172a 100%)`
                : "radial-gradient(circle at 50% 35%, #334155 0%, #1e293b 65%, #0f172a 100%)",
            }}
          >
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-950/75 border border-amber-400/50 text-[10px] font-bold text-amber-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {recipientStatus}
            </span>

            {partnerFaction ? (
              <div
                className={`rounded-full p-1 transition-all duration-300 ${
                  recipientSpeaking || evaluating
                    ? "ring-4 ring-amber-300/80 scale-105"
                    : "ring-2 ring-white/25"
                }`}
              >
                <Civ5Medallion
                  faction={partnerFaction}
                  sizeClass="w-24 h-24"
                  speaking={recipientSpeaking}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex items-center -space-x-2">
                  {[
                    {
                      id: "board-chair" as const,
                      name: "Chair",
                      color: "#b45309",
                      bgGrad: "#451a03",
                      skin: "#f3cfb6",
                      hair: "#cbd5e1",
                      glasses: true,
                      outfit: "#1e293b",
                      size: "w-14 h-14",
                    },
                    {
                      id: "board-lead" as const,
                      name: "Lead Director",
                      color: "#0f766e",
                      bgGrad: "#134e4a",
                      skin: "#d9a074",
                      hair: "#1e293b",
                      glasses: false,
                      outfit: "#0f172a",
                      size: "w-20 h-20 z-10",
                    },
                    {
                      id: "board-vc" as const,
                      name: "Investor",
                      color: "#1d4ed8",
                      bgGrad: "#1e3a8a",
                      skin: "#f5d0b5",
                      hair: "#475569",
                      glasses: true,
                      outfit: "#334155",
                      size: "w-14 h-14",
                    },
                  ].map((member, idx) => (
                    <div
                      key={member.id}
                      className={`rounded-full p-0.5 transition-all duration-200 ${
                        recipientSpeaking && idx === 1
                          ? "ring-4 ring-amber-300/85 scale-105"
                          : recipientSpeaking
                            ? "ring-2 ring-amber-300/50"
                            : "ring-2 ring-white/25"
                      }`}
                    >
                      <Civ5Medallion
                        faction={{
                          ...myFaction,
                          color: member.color,
                          bgGrad: member.bgGrad,
                          skin: member.skin,
                          hair: member.hair,
                          glasses: member.glasses,
                          outfit: member.outfit,
                        }}
                        sizeClass={member.size}
                        speaking={recipientSpeaking && idx === 1}
                      />
                    </div>
                  ))}
                </div>
                <span className="text-[11px] font-bold text-amber-200">
                  Board Trust: {board}% • Public Trust: {trust}%
                </span>
              </div>
            )}

            {recipientSpeaking && (
              <div className="mt-2 flex items-end gap-1 h-4">
                <span className="w-1 h-2 rounded-full bg-amber-300 wave-bar" />
                <span
                  className="w-1 h-4 rounded-full bg-amber-300 wave-bar"
                  style={{ animationDelay: "0.12s" }}
                />
                <span
                  className="w-1 h-3 rounded-full bg-amber-300 wave-bar"
                  style={{ animationDelay: "0.24s" }}
                />
                <span
                  className="w-1 h-4 rounded-full bg-amber-300 wave-bar"
                  style={{ animationDelay: "0.36s" }}
                />
                <span
                  className="w-1 h-2 rounded-full bg-amber-300 wave-bar"
                  style={{ animationDelay: "0.48s" }}
                />
              </div>
            )}

            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 border border-white/15 text-[10px] font-bold text-white">
              {partnerFaction
                ? `${partnerFaction.leader} • ${partnerFaction.name}`
                : `${myFaction.name} Board of Directors`}
            </span>
          </div>
        </div>

        {/* LIVE CONVERSATION TRANSCRIPT & SINCERITY BAR */}
        <div className="rounded-xl border border-amber-400 bg-white/95 p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase text-slate-500">
                Sincerity:
              </span>
              <span className="text-sm font-black text-slate-900">
                {latestScore
                  ? `${latestScore.sincerityScore} / 100 (${latestScore.label})`
                  : "-- / 100"}
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-500">
              {finalVerdict
                ? "Final Decision Reached"
                : `Step ${round} of 2 • Just talk & they'll reply!`}
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${barColor}`}
              style={{
                width: `${latestScore ? latestScore.sincerityScore : 0}%`,
              }}
            />
          </div>

          <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1 text-xs">
            {chatLog.map((turn, idx) => (
              <div
                key={idx}
                className={`px-2.5 py-1.5 rounded-lg leading-snug ${
                  turn.role === "you"
                    ? "bg-blue-50 text-blue-950 border border-blue-200 ml-8"
                    : "bg-amber-50 text-slate-900 border border-amber-200 mr-8"
                }`}
              >
                <span className="font-black mr-1">
                  {turn.role === "you"
                    ? `${myFaction.first}:`
                    : `${partnerFaction ? partnerFaction.first : "Board"}:`}
                </span>
                <span>{turn.text}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* SIMPLE 1-BUTTON TALK INTERFACE */}
        {finalVerdict ? (
          <button
            type="button"
            onClick={onClose}
            className="w-full text-xs font-black px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            Done — Return to War Room
          </button>
        ) : (
          <div className="space-y-2">
            {/* Big Primary Talk Button */}
            {recording ? (
              <button
                type="button"
                disabled={evaluating}
                onClick={sendReply}
                className="w-full text-sm font-black px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 border-b-4 border-rose-900 text-white cursor-pointer animate-pulse"
              >
                ⏹️ Done Speaking — Let{" "}
                {partnerFaction ? partnerFaction.first : "the Board"} Reply
              </button>
            ) : (
              <button
                type="button"
                disabled={evaluating || !micReady}
                onClick={startTalking}
                className="w-full text-sm font-black px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 border-b-4 border-blue-900 text-white cursor-pointer disabled:opacity-50"
              >
                {evaluating
                  ? `${partnerFaction ? partnerFaction.first : "Board"} is replying...`
                  : "🎙️ Tap to Talk"}
              </button>
            )}

            {/* Clean Fallback Text Input + Send */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pitchText.trim()) sendReply();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={pitchText}
                onChange={(e) => setPitchText(e.target.value)}
                placeholder={
                  recording
                    ? "Listening... your words appear here live!"
                    : "Or type a reply here and press Enter..."
                }
                className="flex-1 px-3 py-1.5 rounded-xl border border-amber-700/35 bg-white text-xs text-slate-900 focus:outline-none focus:border-amber-600"
              />
              <button
                type="submit"
                disabled={evaluating || !pitchText.trim()}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-extrabold cursor-pointer shrink-0"
              >
                Send
              </button>
            </form>

            {/* Discreet Quick Demo Links */}
            <div className="flex items-center justify-end gap-3 text-[10px] text-slate-500 pt-0.5">
              <span>Quick Demo:</span>
              <button
                type="button"
                disabled={evaluating}
                onClick={() => runDemoPreview(true)}
                className="font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                Simulate Sincere Pass (88)
              </button>
              <span>•</span>
              <button
                type="button"
                disabled={evaluating}
                onClick={() => runDemoPreview(false)}
                className="font-bold text-rose-700 hover:underline cursor-pointer"
              >
                Simulate Shady Fail (24)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
