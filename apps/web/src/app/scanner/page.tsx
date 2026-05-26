"use client"

import React, { useEffect, useState, useRef } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { ProtectedRoute } from "@/components/shared/protected-route"
import { registrationsService } from "@/services/registrations"
import { Registration } from "@/types"
import { Camera, StopCircle, RefreshCw, CheckCircle, AlertTriangle, XCircle, Search, QrCode, Sparkles, User, Ticket } from "lucide-react"
import { Html5Qrcode } from "html5-qrcode"
import toast from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"

export default function QRScannerPage() {
  const [scannerActive, setScannerActive] = useState(false)
  const [cameras, setCameras] = useState<Html5QrcodeCamera[]>([])
  const [selectedCameraId, setSelectedCameraId] = useState<string>("")
  const [scanResult, setScanResult] = useState<{
    status: "success" | "warning" | "error"
    message: string
    registration?: Registration
  } | null>(null)
  
  const [manualCode, setManualCode] = useState("")
  const [processing, setProcessing] = useState(false)
  
  const qrScannerRef = useRef<Html5Qrcode | null>(null)
  const qrRegionId = "qr-scanner-region"

  interface Html5QrcodeCamera {
    id: string
    label: string
  }

  // Pre-seed some additional active registrations in local db for testing if not present
  useEffect(() => {
    // We can dynamically add a few standard tickets to make testing smooth
    try {
      const fetchList = async () => {
        const list = await registrationsService.getMyRegistrations()
        // If Sneha's ticket isn't seeded yet, let's create a couple of seeds dynamically in service mock list
        const snehaTechfestExists = list.some(r => r.qrCode === "UE-techfest-sneha-token-54321")
        if (!snehaTechfestExists) {
          // Sneha Patel (usr-std2)
          list.push({
            id: "reg-2",
            eventId: "evt-techfest",
            userId: "usr-std2",
            status: "APPROVED",
            ticketTierId: "tkt-vip",
            qrCode: "UE-techfest-sneha-token-54321",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            event: {
              id: "evt-techfest",
              title: "TechFest 2026 — Annual Hackathon",
              slug: "techfest-2026-hackathon",
              startDate: new Date().toISOString(),
              endDate: new Date().toISOString(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              organizerId: "usr-org",
              status: "PUBLISHED",
              visibility: "PUBLIC",
              isRecurring: false,
              waitlistEnabled: false,
              isPaid: true,
              currency: "INR"
            },
            user: {
              id: "usr-std2",
              email: "sneha@unievents.edu",
              name: "Sneha Patel",
              role: "STUDENT",
              emailVerified: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            },
            ticketTier: {
              id: "tkt-vip",
              eventId: "evt-techfest",
              name: "Premium Dev Ticket",
              price: 499,
              capacity: 50,
              soldCount: 15
            }
          })
        }
      }
      fetchList()
    } catch (e) {
      console.warn("Could not auto-seed test registrations", e)
    }
  }, [])

  // Request list of cameras on mount
  useEffect(() => {
    // Only in client browser context
    if (typeof window === "undefined") return

    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          const mappedDevices = devices.map(d => ({ id: d.id, label: d.label }))
          setCameras(mappedDevices)
          setSelectedCameraId(mappedDevices[0].id)
        }
      })
      .catch((err) => {
        console.warn("No camera hardware found or permissions omitted", err)
      })

    return () => {
      // Clean up scanning if page unmounts
      if (qrScannerRef.current && qrScannerRef.current.isScanning) {
        qrScannerRef.current.stop().catch(console.error)
      }
    }
  }, [])

  const startScanning = async () => {
    if (!selectedCameraId) {
      toast.error("No camera hardware selected or active.")
      return
    }

    setScanResult(null)
    setScannerActive(true)

    try {
      const html5QrCode = new Html5Qrcode(qrRegionId)
      qrScannerRef.current = html5QrCode

      await html5QrCode.start(
        selectedCameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          // On QR Code read success
          await handleCheckIn(decodedText)
          // Stop scanning automatically after parsing one ticket to allow review
          stopScanning()
        },
        (errorMessage) => {
          // Silently capture parsing frames
        }
      )
    } catch (error) {
      console.error("Camera scanner startup failed", error)
      toast.error("Could not start camera feed. Please check permissions.")
      setScannerActive(false)
    }
  }

  const stopScanning = async () => {
    if (qrScannerRef.current && qrScannerRef.current.isScanning) {
      try {
        await qrScannerRef.current.stop()
        setScannerActive(false)
        qrScannerRef.current = null
      } catch (err) {
        console.error("Failed to stop scanner", err)
      }
    } else {
      setScannerActive(false)
    }
  }

  const handleCheckIn = async (code: string) => {
    setProcessing(true)
    try {
      const data = await registrationsService.checkIn(code)
      setScanResult({
        status: "success",
        message: "Attendee checked in successfully! Gate pass activated.",
        registration: data,
      })
      toast.success("Ticket Checked In successfully!", { icon: "✅" })
    } catch (error: any) {
      const errMsg = error?.message || "Could not complete registration scan."
      
      if (errMsg.includes("already")) {
        // Retrieve ticket if possible for warnings
        try {
          const list = await registrationsService.getMyRegistrations()
          const matched = list.find(r => r.qrCode === code)
          setScanResult({
            status: "warning",
            message: errMsg,
            registration: matched,
          })
        } catch {
          setScanResult({
            status: "warning",
            message: errMsg,
          })
        }
        toast.error("Ticket already checked in!", { icon: "⚠️" })
      } else {
        setScanResult({
          status: "error",
          message: errMsg,
        })
        toast.error("Invalid event check-in token!", { icon: "❌" })
      }
    } finally {
      setProcessing(false)
    }
  }

  const triggerManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualCode.trim()) return
    handleCheckIn(manualCode.trim())
    setManualCode("")
  }

  return (
    <ProtectedRoute allowedRoles={["ORGANIZER", "FACULTY", "SUPER_ADMIN", "ADMIN"]}>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-gradient-to-r from-indigo-600/5 via-violet-600/5 to-purple-600/5 border border-primary/10 rounded-[32px] p-6 sm:p-8">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground tracking-tight flex items-center gap-3">
                  QR Ticket Scanner <Camera className="h-6 w-6 text-primary" />
                </h1>
              </div>
              <p className="text-xs text-muted-foreground">
                Instantly check-in attendees at the campus venue using a camera scanner or manual token qualifiers.
              </p>
            </div>

            <div className="px-4 py-2 bg-card rounded-2xl border border-border text-xs font-bold text-muted-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              Role Authorized: <span className="text-primary font-extrabold">Coordinators Only</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* LEFT CONTAINER: ACTIVE CAMERA SCANNER */}
            <div className="lg:col-span-7 space-y-6">
              <div className="glass-card bg-card border border-border/80 p-6 rounded-3xl flex flex-col items-center">
                <h2 className="text-base font-bold font-heading text-foreground mb-4 w-full text-left flex items-center gap-2">
                  <Camera className="h-4.5 w-4.5 text-primary" /> Camera Feed Selector
                </h2>

                {/* Dropdown controls */}
                <div className="flex flex-col sm:flex-row gap-3 w-full mb-6">
                  <select
                    value={selectedCameraId}
                    onChange={(e) => setSelectedCameraId(e.target.value)}
                    disabled={scannerActive}
                    className="flex-grow px-3 py-2.5 rounded-xl border border-border bg-secondary/40 text-xs outline-none text-foreground"
                  >
                    {cameras.length === 0 ? (
                      <option value="">No Camera Devices Found</option>
                    ) : (
                      cameras.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label || `Camera Device ${c.id.substring(0, 5)}`}
                        </option>
                      ))
                    )}
                  </select>

                  <div className="flex gap-2 shrink-0">
                    {!scannerActive ? (
                      <button
                        onClick={startScanning}
                        disabled={cameras.length === 0}
                        className="flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-md focus:outline-none disabled:opacity-40 w-full sm:w-auto"
                      >
                        <Camera className="h-4 w-4" /> Start Camera
                      </button>
                    ) : (
                      <button
                        onClick={stopScanning}
                        className="flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-destructive hover:bg-destructive/95 rounded-xl transition-all shadow-md focus:outline-none w-full sm:w-auto"
                      >
                        <StopCircle className="h-4 w-4" /> Stop Camera
                      </button>
                    )}
                  </div>
                </div>

                {/* Camera Box Scan Frame */}
                <div className="relative w-full aspect-square max-w-[340px] bg-secondary/25 border border-dashed border-border rounded-3xl overflow-hidden flex items-center justify-center">
                  
                  {/* HTML5 QRCode region container */}
                  <div id={qrRegionId} className="absolute inset-0 w-full h-full" />
                  
                  {/* Custom Aesthetic Scanner Lines Overlay */}
                  {!scannerActive && (
                    <div className="text-center p-6 space-y-2 z-10">
                      <QrCode className="h-12 w-12 text-muted-foreground/40 mx-auto animate-pulse" />
                      <p className="text-xs font-extrabold text-foreground">Camera Feed Offline</p>
                      <p className="text-[10px] text-muted-foreground max-w-[220px]">
                        Click &apos;Start Camera&apos; above or use the Mock Sandbox Simulator to bypass.
                      </p>
                    </div>
                  )}

                  {scannerActive && (
                    <>
                      {/* Scanning visual brackets */}
                      <div className="absolute inset-10 border-2 border-primary/40 rounded-2xl pointer-events-none" />
                      <div className="absolute top-10 left-10 h-6 w-6 border-t-4 border-l-4 border-primary rounded-tl-lg pointer-events-none" />
                      <div className="absolute top-10 right-10 h-6 w-6 border-t-4 border-r-4 border-primary rounded-tr-lg pointer-events-none" />
                      <div className="absolute bottom-10 left-10 h-6 w-6 border-b-4 border-l-4 border-primary rounded-bl-lg pointer-events-none" />
                      <div className="absolute bottom-10 right-10 h-6 w-6 border-b-4 border-r-4 border-primary rounded-br-lg pointer-events-none" />
                      
                      {/* Glowing scanner horizontal line */}
                      <div className="absolute left-10 right-10 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_8px_rgba(124,58,237,0.8)] animate-[scan_2.5s_ease-in-out_infinite] pointer-events-none" />
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT CONTAINER: SANDBOX SIMULATOR & TEST RESULTS */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* MOCK SANDBOX SIMULATOR PANEL */}
              <div className="glass-card bg-card border border-border/80 p-6 rounded-3xl space-y-5">
                <div>
                  <h2 className="text-sm font-bold font-heading text-foreground flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-primary" /> Mock Sandbox Simulator
                  </h2>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Test scanner outcomes instantly without active camera hardware or permission restrictions.
                  </p>
                </div>

                {/* Quick seed buttons */}
                <div className="space-y-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">Quick Test Seeds</span>
                  <div className="grid grid-cols-1 gap-2.5">
                    
                    <button
                      onClick={() => handleCheckIn("UE-techfest-akhil-token-12345")}
                      disabled={processing}
                      className="p-3 bg-secondary hover:bg-secondary/70 border border-border text-left rounded-2xl transition-all flex items-center gap-3 focus:outline-none"
                    >
                      <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                        <User className="h-4.5 w-4.5" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-[11px] font-bold text-foreground">Akhil — TechFest</div>
                        <div className="text-[9px] text-primary font-bold mt-0.5">UE-techfest-akhil-token-12345</div>
                      </div>
                    </button>

                    <button
                      onClick={() => handleCheckIn("UE-techfest-sneha-token-54321")}
                      disabled={processing}
                      className="p-3 bg-secondary hover:bg-secondary/70 border border-border text-left rounded-2xl transition-all flex items-center gap-3 focus:outline-none"
                    >
                      <div className="h-8 w-8 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center shrink-0">
                        <User className="h-4.5 w-4.5" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-[11px] font-bold text-foreground">Sneha Patel — TechFest (VIP)</div>
                        <div className="text-[9px] text-primary font-bold mt-0.5">UE-techfest-sneha-token-54321</div>
                      </div>
                    </button>

                    <button
                      onClick={() => handleCheckIn("UE-INVALID-TOKEN-99999")}
                      disabled={processing}
                      className="p-3 bg-secondary hover:bg-secondary/70 border border-border text-left rounded-2xl transition-all flex items-center gap-3 focus:outline-none"
                    >
                      <div className="h-8 w-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                        <XCircle className="h-4.5 w-4.5" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-[11px] font-bold text-foreground">Invalid Ticket Simulation</div>
                        <div className="text-[9px] text-destructive font-bold mt-0.5">UE-INVALID-TOKEN-99999</div>
                      </div>
                    </button>
                    
                  </div>
                </div>

                {/* Manual text input */}
                <form onSubmit={triggerManualSubmit} className="space-y-2 pt-2 border-t border-border">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">Or Input Code Manually</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value)}
                      placeholder="e.g. UE-techfest-akhil-token-12345"
                      className="flex-grow px-3 py-2 text-xs rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-1 focus:ring-primary/50"
                    />
                    <button
                      type="submit"
                      disabled={processing || !manualCode.trim()}
                      className="p-2 bg-primary text-white rounded-xl hover:bg-primary/95 transition-all shadow-md focus:outline-none disabled:opacity-50 shrink-0"
                    >
                      <Search className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>

              {/* TEST/SCAN OUTCOME RESULT DIALOG CONTAINER */}
              <AnimatePresence mode="wait">
                {processing && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-6 bg-card border border-border rounded-3xl flex flex-col items-center justify-center text-center space-y-3"
                  >
                    <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-xs font-bold text-foreground">Validating check-in database record...</p>
                  </motion.div>
                )}

                {scanResult && !processing && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`p-6 border rounded-3xl space-y-4 ${
                      scanResult.status === "success"
                        ? "bg-emerald-500/[0.02] border-emerald-500/20 shadow-lg shadow-emerald-500/5"
                        : scanResult.status === "warning"
                        ? "bg-amber-500/[0.02] border-amber-500/20 shadow-lg shadow-amber-500/5"
                        : "bg-rose-500/[0.02] border-rose-500/20 shadow-lg shadow-rose-500/5"
                    }`}
                  >
                    {/* Status Header */}
                    <div className="flex items-center gap-3">
                      {scanResult.status === "success" && <CheckCircle className="h-6 w-6 text-emerald-500 shrink-0" />}
                      {scanResult.status === "warning" && <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0" />}
                      {scanResult.status === "error" && <XCircle className="h-6 w-6 text-rose-500 shrink-0" />}
                      
                      <div>
                        <h3 className={`text-xs font-extrabold uppercase tracking-wider ${
                          scanResult.status === "success"
                            ? "text-emerald-500"
                            : scanResult.status === "warning"
                            ? "text-amber-500"
                            : "text-rose-500"
                        }`}>
                          {scanResult.status === "success" ? "Access Granted" : scanResult.status === "warning" ? "Duplicate Ticket" : "Access Denied"}
                        </h3>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{scanResult.message}</p>
                      </div>
                    </div>

                    {/* Scanned Attendee Metadata Card */}
                    {scanResult.registration && (
                      <div className="bg-secondary/50 rounded-2xl p-4 space-y-3 border border-border text-xs">
                        <div className="flex justify-between items-start border-b border-border/60 pb-2">
                          <div>
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">Attendee</span>
                            <span className="font-extrabold text-foreground">{scanResult.registration.user?.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">ID Number</span>
                            <span className="font-bold text-foreground">{scanResult.registration.user?.universityId || "N/A"}</span>
                          </div>
                        </div>

                        <div className="flex justify-between items-start pt-1">
                          <div>
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block flex items-center gap-1"><Ticket className="h-3 w-3" /> Event Pass</span>
                            <span className="font-extrabold text-foreground leading-snug line-clamp-1">{scanResult.registration.event?.title.split("—")[0]}</span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">Tier Level</span>
                            <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-primary/10 text-primary border border-primary/20">
                              {scanResult.registration.ticketTier?.name || "Entry Pass"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action controls */}
                    <button
                      onClick={() => setScanResult(null)}
                      className="w-full py-2.5 font-bold text-xs bg-secondary hover:bg-muted-foreground/10 text-foreground rounded-xl transition-colors"
                    >
                      Clear Status & Scan Next
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>

        </div>
      </main>

      <Footer />
    </ProtectedRoute>
  )
}
