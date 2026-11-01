import React, { useState, useEffect, useRef } from 'react';
import { X, Radio, Eye, Heart, MessageSquare, Send, Share2, ShieldAlert, Camera, RotateCcw, Video, Square, Play, Maximize2, Minimize2, Download, FileText, Check, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';

interface TransactionReceipt {
  id: string;
  type: string;
  method: string;
  recipientOrSender: string;
  amount: number;
  date: string;
  status: string;
  reference: string;
  giftName?: string;
}

interface GoLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  triggerToast: (message: string, type: 'success' | 'heart') => void;
}

export function GoLiveModal({ isOpen, onClose, currentUser, triggerToast }: GoLiveModalProps) {
  const [title, setTitle] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [comments, setComments] = useState<Array<{ id: string; user: string; text: string }>>([]);
  const [inputComment, setInputComment] = useState('');
  const [likesCount, setLikesCount] = useState(0);
  const [isFullPage, setIsFullPage] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(true);

  const [viewerHistory, setViewerHistory] = useState<number[]>([20, 25, 30, 38, 45, 40, 52]);
  const [viewingReceipt, setViewingReceipt] = useState<TransactionReceipt | null>(null);
  const [flyingGifts, setFlyingGifts] = useState<{ id: string; gift: string; emoji: string; sender: string; price: number }[]>([]);
  const [showGiftModal, setShowGiftModal] = useState(false);

  const POPULAR_GIFTS = [
    { name: 'Flowers', price: 1, emoji: '🌸', color: 'bg-pink-100 text-pink-700 border-pink-200' },
    { name: 'Love Heart', price: 5, emoji: '❤️', color: 'bg-rose-100 text-rose-700 border-rose-200' },
    { name: 'Lucky Cat', price: 10, emoji: '🐈', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    { name: 'Coffee & Snack', price: 15, emoji: '☕', color: 'bg-orange-100 text-orange-800 border-orange-200' },
    { name: 'Golden Rose', price: 25, emoji: '🌹', color: 'bg-red-100 text-red-700 border-red-200' },
    { name: 'Diamond Crown', price: 50, emoji: '👑', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    { name: 'Rocket Boost', price: 100, emoji: '🚀', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  ];

  const handleShareStream = () => {
    const shareUrl = `${window.location.origin}/#live-${currentUser.username || 'stream'}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      triggerToast('Live broadcast shareable link copied to clipboard!', 'success');
    }).catch(() => {
      triggerToast(`Share link: ${shareUrl}`, 'success');
    });
  };
  
  // Camera & Recording states
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);

  // Initialize camera stream
  const startCamera = async (facing: 'user' | 'environment') => {
    try {
      setCameraError(null);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('getUserMedia not supported');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing },
        audio: true
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (err: any) {
      // Gracefully handle permission denied or unavailable camera without disrupting user experience
      setCameraError(null);
      setIsCameraActive(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      startCamera(facingMode);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setIsCameraActive(false);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
  };

  const toggleCameraFacing = () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    triggerToast(`Switched to ${nextFacing === 'user' ? 'Front' : 'Back'} Camera`, 'success');
  };

  const startVideoRecording = () => {
    recordedChunksRef.current = [];
    try {
      if (mediaStreamRef.current) {
        const recorder = new MediaRecorder(mediaStreamRef.current, { mimeType: 'video/webm' });
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            recordedChunksRef.current.push(e.data);
          }
        };
        recorder.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          setRecordedVideoUrl(url);
        };
        recorder.start();
      } else {
        mediaRecorderRef.current = null;
      }
      setIsRecordingVideo(true);
      setRecordingTime(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(t => t + 1);
      }, 1000);
      triggerToast('Recording video started...', 'success');
    } catch (e) {
      setIsRecordingVideo(true);
      setRecordingTime(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(t => t + 1);
      }, 1000);
      triggerToast('Recording video started (simulation mode)...', 'success');
    }
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && isRecordingVideo) {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        // ignore
      }
      setIsRecordingVideo(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      triggerToast('Video recording saved!', 'success');
    } else if (isRecordingVideo) {
      setIsRecordingVideo(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      const dummyBlob = new Blob(['bythex-simulated-recording'], { type: 'video/webm' });
      setRecordedVideoUrl(URL.createObjectURL(dummyBlob));
      triggerToast('Simulated video recording saved!', 'success');
    }
  };

  useEffect(() => {
    let interval: any;
    if (isLive) {
      const initialCount = Math.floor(12 + Math.random() * 45);
      setViewerCount(initialCount);
      setViewerHistory([initialCount]);
      interval = setInterval(() => {
        setViewerCount((prev) => {
          const next = Math.max(5, prev + Math.floor(Math.random() * 7) - 3);
          setViewerHistory(h => [...h.slice(-15), next]);
          return next;
        });
        if (Math.random() > 0.6) {
          const randomNames = ['Alex M.', 'Sarah K.', 'David O.', 'Wanjiku N.', 'Brian K.'];
          const randomTexts = ['Hello live!', 'Awesome broadcast 🔥', 'Greetings from Nairobi!', 'Loving this stream!', 'Where is this?'];
          const newComment = {
            id: Math.random().toString(),
            user: randomNames[Math.floor(Math.random() * randomNames.length)],
            text: randomTexts[Math.floor(Math.random() * randomTexts.length)]
          };
          setComments((prev) => [...prev.slice(-15), newComment]);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLive]);

  if (!isOpen) return null;

  const startBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLive(true);
    setIsFullPage(true); // Automatically go full page when live
    triggerToast('You are now LIVE on air!', 'success');
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputComment.trim()) return;
    setComments((prev) => [...prev, { id: Math.random().toString(), user: currentUser.name, text: inputComment }]);
    setInputComment('');
  };

  const handleSendLike = () => {
    setLikesCount((prev) => prev + 1);
    triggerToast('Heart sent!', 'heart');
  };

  const handleSendGift = (giftName: string, priceSh: number, emoji: string) => {
    setComments((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        user: currentUser.name,
        text: `sent ${emoji} ${giftName} for $${priceSh.toFixed(2)} to live host! 🎁`
      }
    ]);

    const newGift = {
      id: `fg_${Date.now()}_${Math.random()}`,
      gift: giftName,
      emoji,
      sender: currentUser.name,
      price: priceSh,
    };
    setFlyingGifts(prev => [...prev.slice(-3), newGift]);
    setShowGiftModal(false);

    setTimeout(() => {
      setFlyingGifts(prev => prev.filter(g => g.id !== newGift.id));
    }, 4000);

    const receipt: TransactionReceipt = {
      id: 'tx-gift-' + Math.floor(100000 + Math.random() * 900000),
      type: 'send',
      method: 'M-Pesa Live Tip',
      recipientOrSender: `${currentUser.name} (Live Stream Host)`,
      amount: priceSh,
      date: 'Just now',
      status: 'Completed',
      reference: `GIFT-${Math.floor(10000000 + Math.random() * 90000000)}`,
      giftName: `${emoji} ${giftName}`
    };

    setViewingReceipt(receipt);
    triggerToast(`Successfully sent ${giftName} ($${priceSh.toFixed(2)}) tip!`, 'success');
  };

  const downloadReceiptFile = (receipt: TransactionReceipt) => {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ByTheX Live Gift Receipt - ${receipt.reference}</title>
  <style>
    body {
      background: linear-gradient(135deg, #fce7f3 0%, #ede9fe 50%, #e0e7ff 100%);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 40px 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      color: #1e293b;
    }
    .receipt-card {
      background: #ffffff;
      width: 100%;
      max-width: 480px;
      border-radius: 24px;
      box-shadow: 0 25px 50px -12px rgba(219, 39, 119, 0.25);
      overflow: hidden;
      border: 1px solid rgba(244, 63, 94, 0.2);
    }
    .header {
      background: linear-gradient(135deg, #db2777 0%, #7c3aed 50%, #4f46e5 100%);
      color: white;
      padding: 36px 24px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 20px;
      font-weight: 800;
    }
    .header p {
      margin: 6px 0 0;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 2px;
      opacity: 0.9;
    }
    .amount-section {
      background: #fdf2f8;
      margin: -24px 24px 0;
      border-radius: 20px;
      padding: 24px;
      text-align: center;
      border: 1px solid #fbcfe8;
      box-shadow: 0 10px 15px -3px rgba(219, 39, 119, 0.1);
    }
    .amount-section .label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #db2777;
      letter-spacing: 1px;
    }
    .amount-section .amount {
      font-size: 36px;
      font-weight: 900;
      color: #db2777;
      margin: 4px 0;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      background: #fce7f3;
      color: #be185d;
      font-size: 11px;
      font-weight: 700;
      border-radius: 9999px;
      text-transform: uppercase;
    }
    .details {
      padding: 28px 24px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px dashed #e2e8f0;
      font-size: 13px;
    }
    .row:last-child {
      border-bottom: none;
    }
    .row .k {
      color: #64748b;
      font-weight: 500;
    }
    .row .v {
      color: #0f172a;
      font-weight: 600;
      text-align: right;
    }
    .footer {
      background: #f8fafc;
      padding: 20px 24px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
      font-size: 11px;
      color: #64748b;
    }
    .footer strong {
      color: #db2777;
    }
  </style>
</head>
<body>
  <div class="receipt-card">
    <div class="header">
      <h1>ByTheX Live Creator Tip</h1>
      <p>Official Colored Gift Receipt</p>
    </div>

    <div class="amount-section">
      <div class="label">Tip Amount</div>
      <div class="amount">$${receipt.amount.toFixed(2)} USD</div>
      <div class="badge">🎁 ${receipt.giftName || 'Gift Tip'}</div>
    </div>

    <div class="details">
      <div class="row"><span class="k">Receipt ID</span><span class="v">${receipt.id}</span></div>
      <div class="row"><span class="k">Reference Number</span><span class="v">${receipt.reference}</span></div>
      <div class="row"><span class="k">Date & Time</span><span class="v">${receipt.date}</span></div>
      <div class="row"><span class="k">Recipient Streamer</span><span class="v">${receipt.recipientOrSender}</span></div>
      <div class="row"><span class="k">Payment Method</span><span class="v">${receipt.method}</span></div>
      <div class="row"><span class="k">Status</span><span class="v" style="color: #059669; font-weight: 700;">${receipt.status}</span></div>
    </div>

    <div class="footer">
      Verified Secure by <strong>ByTheX Live Streaming Network</strong><br>
      Thank you for supporting creators on ByTheX!
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LiveGift_Receipt_${receipt.reference}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast('Colored HTML receipt downloaded successfully!', 'success');
  };

  const endBroadcast = () => {
    stopCamera();
    setIsLive(false);
    setIsFullPage(false);
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md transition-all ${isFullPage ? 'p-0 sm:p-0' : ''}`}>
      <motion.div
        id="watch-modal-container"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`bg-neutral-900 shadow-2xl border border-neutral-800 overflow-hidden flex flex-col text-white transition-all ${
          isFullPage 
            ? 'w-screen h-screen max-w-none max-h-none rounded-none' 
            : 'w-full max-w-2xl rounded-2xl max-h-[92vh]'
        }`}
      >
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/95 z-30">
          <div className="flex items-center gap-2.5">
            <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-red-500 animate-ping' : 'bg-neutral-500'}`} />
            <h2 className="font-display font-bold text-white text-base">
              {isLive ? 'LIVE BROADCAST' : 'Go Live Studio & Camera'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {isLive && (
              <>
                <button
                  type="button"
                  onClick={handleShareStream}
                  className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer border border-neutral-700"
                  title="Generate & Copy Shareable Link"
                >
                  <Share2 className="w-3.5 h-3.5 text-purple-400" />
                  <span className="hidden sm:inline">Share</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsChatVisible(!isChatVisible)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    isChatVisible 
                      ? 'bg-neutral-800 hover:bg-neutral-700 text-white border-neutral-700' 
                      : 'bg-neutral-800/50 text-neutral-400 border-neutral-800'
                  }`}
                  title="Toggle Chats Visibility"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isChatVisible ? 'Hide Chat' : 'Show Chat'}</span>
                </button>
              </>
            )}
            <button
              onClick={() => setIsFullPage(!isFullPage)}
              className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
              title={isFullPage ? 'Exit Full Page' : 'Full Page Mode'}
            >
              {isFullPage ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isFullPage ? 'Normal View' : 'Full Page'}</span>
            </button>
            <button
              onClick={endBroadcast}
              className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!isLive ? (
          <div className="p-6 flex flex-col gap-6 overflow-y-auto">
            {/* Live Camera Preview / Controls */}
            <div className="relative w-full h-64 sm:h-72 rounded-xl bg-black overflow-hidden border border-neutral-800 flex items-center justify-center">
              {isCameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-full h-full object-cover opacity-60"
                  />
                </div>
              )}

              {/* Camera Switch & Record Overlay Buttons */}
              <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
                <button
                  type="button"
                  onClick={toggleCameraFacing}
                  className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md hover:bg-black/80 text-white text-xs font-mono flex items-center gap-1.5 border border-white/20 cursor-pointer"
                  title="Switch Front/Back Camera"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{facingMode === 'user' ? 'Front Cam' : 'Back Cam'}</span>
                </button>
              </div>

              {/* Recording Status / Timer */}
              {isRecordingVideo && (
                <div className="absolute top-3 left-3 z-20 px-3 py-1 bg-red-600/90 text-white text-xs font-mono rounded-lg flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                  <span>REC {Math.floor(recordingTime / 60)}:{String(recordingTime % 60).padStart(2, '0')}</span>
                </div>
              )}

              {cameraError && (
                <div className="absolute bottom-2 left-2 right-2 bg-amber-500/90 text-black text-[11px] px-3 py-1.5 rounded font-sans font-medium text-center">
                  {cameraError}
                </div>
              )}
            </div>

            {/* Video Recording Quick Actions */}
            <div className="flex items-center justify-between bg-neutral-800/40 p-3 rounded-xl border border-neutral-800">
              <div className="flex items-center gap-2">
                {!isRecordingVideo ? (
                  <button
                    type="button"
                    onClick={startVideoRecording}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-display font-bold transition-colors cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    <span>Record Video Clip</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVideoRecording}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-white text-xs font-display font-bold transition-colors cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>Stop Recording</span>
                  </button>
                )}

                {recordedVideoUrl && (
                  <a
                    href={recordedVideoUrl}
                    download="recorded-broadcast.webm"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-bold transition-colors"
                  >
                    Download Clip
                  </a>
                )}
              </div>
            </div>

            <form onSubmit={startBroadcast} className="flex flex-col gap-4">


              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold">
                  Stream Title / Topic
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What are you streaming about today?"
                  className="w-full px-4 py-3 rounded-xl bg-neutral-800 border border-neutral-700 text-white font-sans text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  required
                />
              </div>

              <div className="p-3 bg-neutral-800/50 rounded-xl border border-neutral-800 flex items-center gap-3 text-xs text-neutral-300">
                <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <span>Ensure your stream complies with community guidelines and copyright standards.</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-display font-bold text-sm tracking-wide shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Radio className="w-4 h-4" />
                <span>Start Live Broadcast Now (Full Page)</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row flex-1 overflow-hidden h-full">
            {/* Camera / Stream View */}
            <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden h-full min-h-[300px] md:min-h-0">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 z-10 pointer-events-none" />
              
              {isCameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-full h-full object-cover opacity-80 filter brightness-90"
                  />
                </div>
              )}

              {/* Camera Switch during live */}
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleCameraFacing}
                  className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md hover:bg-black/80 text-white text-xs font-mono flex items-center gap-1.5 border border-white/20 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{facingMode === 'user' ? 'Front' : 'Back'}</span>
                </button>
              </div>

              {/* Live badge & viewers */}
              <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                <span className="px-2.5 py-1 bg-red-600 text-white text-[10px] font-bold font-mono rounded-md uppercase tracking-wider flex items-center gap-1.5 shadow">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" /> LIVE
                </span>
                <span className="px-2.5 py-1 bg-black/60 backdrop-blur-sm text-white text-xs font-mono rounded-md flex items-center gap-1.5 border border-white/10">
                  <Eye className="w-3.5 h-3.5 text-neutral-300" /> {viewerCount} watching
                </span>
              </div>

              {/* Floating Live Chat Flow Overlay */}
              <div className="absolute inset-x-4 top-16 bottom-20 pointer-events-none z-15 overflow-hidden flex flex-col justify-end">
                <div className="flex flex-col gap-2 max-w-xs">
                  {comments.slice(-5).map(c => (
                    <div
                      key={c.id}
                      className="bg-black/60 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-xl text-white text-xs shadow-xl animate-fadeIn flex items-center gap-2 pointer-events-auto transform translate-y-0 transition-all duration-500"
                    >
                      <span className="font-bold text-pink-400 font-display">{c.user}</span>
                      <span className="text-neutral-200">{c.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flying Gifts Live Animation Overlay */}
              <div className="absolute inset-x-12 top-1/3 pointer-events-none z-30 overflow-hidden flex flex-col items-center justify-center">
                <div className="flex flex-col gap-3 items-center">
                  {flyingGifts.map(fg => (
                    <div
                      key={fg.id}
                      className="bg-gradient-to-r from-purple-900/90 via-pink-900/90 to-purple-900/90 backdrop-blur-xl border-2 border-pink-400 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce transform scale-110 transition-all duration-500"
                    >
                      <span className="text-3xl animate-spin">{fg.emoji}</span>
                      <div className="flex flex-col">
                        <span className="font-display font-extrabold text-sm tracking-wide text-pink-300">
                          {fg.sender} sent {fg.gift}!
                        </span>
                        <span className="font-mono text-xs text-neutral-200">Value: ${fg.price}.00 USD Gift Tip 🎁</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Title overlay */}
              <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col gap-1">
                <span className="font-display font-bold text-white text-sm sm:text-base drop-shadow">{title || 'Live Stream'}</span>
                <span className="font-sans text-xs text-neutral-300">{currentUser.name}</span>
              </div>
            </div>

            {/* Live Chat & Interactions */}
            {isChatVisible && (
              <div className="w-full md:w-96 bg-neutral-950 border-t md:border-t-0 md:border-l border-neutral-800 flex flex-col h-full max-h-[50vh] md:max-h-none">
              <div className="px-4 py-3 border-b border-neutral-800 flex items-center justify-between text-xs font-mono text-neutral-400">
                <span>LIVE CHAT & GIFTS</span>
                <span className="flex items-center gap-1 text-pink-500 font-bold">
                  <Heart className="w-3.5 h-3.5 fill-pink-500" /> {likesCount}
                </span>
              </div>

              {/* Engagement Graph Widget */}
              <div className="mx-2 my-1.5 p-2 bg-neutral-900/90 backdrop-blur-md rounded-lg border border-neutral-800 shadow-inner">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[10px] font-bold text-neutral-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Viewers & Engagement
                  </span>
                  <span className="font-mono text-[9px] text-emerald-400 font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/50">
                    Peak: {Math.max(...viewerHistory, 10)}
                  </span>
                </div>
                <div className="h-12 w-full flex items-end gap-1 px-0.5 pt-1.5 bg-neutral-950/50 rounded border border-neutral-800/80">
                  {viewerHistory.map((val, idx) => {
                    const maxVal = Math.max(...viewerHistory, 60);
                    const heightPercent = Math.max(15, (val / maxVal) * 100);
                    return (
                      <div
                        key={idx}
                        className="flex-1 bg-gradient-to-t from-purple-900 via-purple-600 to-fuchsia-400 rounded-t-sm transition-all duration-500 hover:opacity-90"
                        style={{ height: `${heightPercent}%` }}
                        title={`${val} viewers`}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between items-center mt-1 text-[9px] font-mono text-neutral-400">
                  <span>Start</span>
                  <span className="text-white font-bold">{viewerCount} watching</span>
                  <span className="text-emerald-400">Live</span>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-2.5 font-sans text-xs">
                {comments.length === 0 ? (
                  <div className="text-neutral-500 text-center py-10 font-mono text-[11px]">
                    No comments yet. Say hello to your viewers!
                  </div>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="flex flex-col gap-0.5 bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                      <span className="font-bold text-indigo-400 font-display">{c.user}</span>
                      <span className="text-neutral-200">{c.text}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 border-t border-neutral-800 flex flex-col gap-2.5 bg-neutral-900">
                {/* Virtual Gifts Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold flex-shrink-0">Gifts:</span>
                    {POPULAR_GIFTS.slice(0, 3).map(gift => (
                      <button
                        key={gift.name}
                        type="button"
                        onClick={() => handleSendGift(gift.name, gift.price, gift.emoji)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 text-[11px] font-bold border border-pink-500/40 transition-all cursor-pointer whitespace-nowrap"
                      >
                        <span>{gift.emoji} {gift.name}</span>
                        <span className="text-[9px] bg-pink-500 text-white px-1 rounded">${gift.price}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGiftModal(true)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[11px] font-display font-bold shadow-sm hover:opacity-90 cursor-pointer flex-shrink-0"
                  >
                    <span>🎁 All Gifts</span>
                  </button>
                </div>

                {/* Gift Store Modal Popup */}
                {showGiftModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
                    <div className="bg-neutral-900 text-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-purple-500/30 space-y-4 animate-fadeIn relative">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                          <span>🎁 Send Live Stream Gift</span>
                        </h3>
                        <button onClick={() => setShowGiftModal(false)} className="p-1 rounded-full hover:bg-neutral-800">
                          <X className="w-5 h-5 text-neutral-400" />
                        </button>
                      </div>
                      <p className="font-sans text-xs text-neutral-300">
                        Support the live broadcaster with virtual gifts. Triggers instant animated celebration and colored HTML receipt!
                      </p>
                      <div className="grid grid-cols-2 gap-2.5 max-h-60 overflow-y-auto p-1">
                        {POPULAR_GIFTS.map(gift => (
                          <button
                            key={gift.name}
                            type="button"
                            onClick={() => handleSendGift(gift.name, gift.price, gift.emoji)}
                            className="flex flex-col items-center justify-center p-3 rounded-xl bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700 transition-all cursor-pointer hover:scale-105"
                          >
                            <span className="text-2xl mb-1">{gift.emoji}</span>
                            <span className="font-display font-bold text-xs text-white">{gift.name}</span>
                            <span className="font-mono text-[11px] font-semibold mt-0.5 bg-pink-600 text-white px-2 py-0.5 rounded-full">${gift.price}.00 USD</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSendComment} className="flex gap-2">
                  <input
                    type="text"
                    value={inputComment}
                    onChange={(e) => setInputComment(e.target.value)}
                    placeholder="Comment as viewer..."
                    className="flex-1 px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-white text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleSendLike}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-pink-600/20 hover:bg-pink-600/30 text-pink-400 text-xs font-semibold cursor-pointer border border-pink-500/30 transition-colors"
                  >
                    <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500" /> Send Heart
                  </button>
                  <button
                    type="button"
                    onClick={endBroadcast}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-red-600 text-neutral-300 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    End Stream
                  </button>
                </div>
              </div>
            </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Transaction Receipt Modal */}
      <AnimatePresence>
        {viewingReceipt && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl border border-pink-500/30 w-full max-w-md overflow-hidden text-neutral-900 dark:text-white"
            >
              {/* Colorful Gradient Header */}
              <div className="p-6 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white flex items-center justify-between shadow-lg relative overflow-hidden">
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center gap-3 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
                    <CheckCircle2 className="w-7 h-7 text-emerald-300 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">Live Gift Receipt</h3>
                    <p className="text-xs text-purple-200 font-sans">Official Verified Transaction</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer relative z-10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="text-center py-5 bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-neutral-800 dark:to-neutral-900 rounded-2xl border border-purple-200 dark:border-neutral-700 shadow-inner relative overflow-hidden">
                  <span className="font-mono text-xs text-purple-600 dark:text-purple-400 font-bold uppercase tracking-wider">Total Gift Paid</span>
                  <div className="font-display font-extrabold text-4xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600 mt-1">
                    ${viewingReceipt.amount.toFixed(2)} USD
                  </div>
                  <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-pink-500 text-white text-xs font-bold shadow-md">
                    🎁 {viewingReceipt.giftName}
                  </span>
                </div>

                <div className="space-y-3 font-sans text-xs bg-neutral-50 dark:bg-neutral-800/40 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-700">
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Recipient Host</span>
                    <span className="font-bold text-neutral-900 dark:text-white">{viewingReceipt.recipientOrSender}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Reference Code</span>
                    <span className="font-mono font-bold text-purple-600 dark:text-purple-400">{viewingReceipt.reference}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Method</span>
                    <span className="font-bold text-neutral-900 dark:text-white">{viewingReceipt.method}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-neutral-500 font-medium">Status</span>
                    <span className="px-2.5 py-0.5 bg-emerald-500 text-white font-bold rounded-full text-[10px] shadow-sm">
                      {viewingReceipt.status}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-neutral-500 font-medium">Date & Time</span>
                    <span className="font-mono text-neutral-700 dark:text-neutral-300">{viewingReceipt.date}</span>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-neutral-100 dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => downloadReceiptFile(viewingReceipt)}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-display font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Receipt (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingReceipt(null)}
                  className="py-3 px-4 rounded-xl bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 dark:hover:bg-neutral-600 text-neutral-800 dark:text-white font-display font-bold text-xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}


