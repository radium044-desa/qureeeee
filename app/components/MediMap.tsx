"use client"

import { useEffect, useState, useRef } from "react"
import { MapPin, Loader2, Navigation, Search, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

interface Hospital {
  id: number
  name: string
  lat: number
  lon: number
  address?: string
  phone?: string
}

// Dynamically load the map to avoid SSR issues
function MediMapInner() {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [radius, setRadius] = useState(5000) // metres
  const [mapReady, setMapReady] = useState(false)
  const mapRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<any[]>([])
  const userMarkerRef = useRef<any>(null)
  const leafletRef = useRef<any>(null)

  // Initialize Leaflet map
  useEffect(() => {
    let cancelled = false

    async function initMap() {
      // Dynamic import leaflet client-side only
      const L = (await import("leaflet")).default
      await import("leaflet/dist/leaflet.css")

      // Fix default marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      })

      if (cancelled || !mapContainerRef.current) return

      leafletRef.current = L

      const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5) // Default to India center

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map)

      mapRef.current = map

      // Fix Leaflet rendering on mobile — tiles may not load until resize
      setTimeout(() => {
        map.invalidateSize()
      }, 200)

      setMapReady(true)
    }

    function handleResize() {
      if (mapRef.current) {
        mapRef.current.invalidateSize()
      }
    }

    initMap()
    window.addEventListener("resize", handleResize)

    return () => {
      cancelled = true
      window.removeEventListener("resize", handleResize)
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  // Request geolocation once map is ready
  useEffect(() => {
    if (!mapReady) return

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          setUserLocation(loc)
          if (mapRef.current) {
            mapRef.current.setView([loc.lat, loc.lng], 14)
          }
        },
        () => {
          // Default to New Delhi if denied
          const fallback = { lat: 28.6139, lng: 77.209 }
          setUserLocation(fallback)
          if (mapRef.current) {
            mapRef.current.setView([fallback.lat, fallback.lng], 13)
          }
          setError("Location access denied. Showing default location (New Delhi).")
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    } else {
      const fallback = { lat: 28.6139, lng: 77.209 }
      setUserLocation(fallback)
      setError("Geolocation not supported. Showing default location.")
    }
  }, [mapReady])

  // Fetch hospitals when location or radius changes
  useEffect(() => {
    if (!userLocation || !mapReady) return
    fetchHospitals(userLocation.lat, userLocation.lng, radius)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation, radius, mapReady])

  async function fetchHospitals(lat: number, lng: number, r: number) {
    setLoading(true)
    setError(null)

    try {
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="hospital"](around:${r},${lat},${lng});
          way["amenity"="hospital"](around:${r},${lat},${lng});
          relation["amenity"="hospital"](around:${r},${lat},${lng});
        );
        out center body;
      `

      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: `data=${encodeURIComponent(query)}`,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })

      if (!res.ok) throw new Error("Failed to fetch hospital data")

      const data = await res.json()

      const parsed: Hospital[] = data.elements
        .map((el: any) => {
          const elLat = el.lat || el.center?.lat
          const elLon = el.lon || el.center?.lon
          if (!elLat || !elLon) return null
          return {
            id: el.id,
            name: el.tags?.name || "Unnamed Hospital",
            lat: elLat,
            lon: elLon,
            address:
              [el.tags?.["addr:street"], el.tags?.["addr:city"], el.tags?.["addr:postcode"]]
                .filter(Boolean)
                .join(", ") || undefined,
            phone: el.tags?.phone || el.tags?.["contact:phone"] || undefined,
          }
        })
        .filter(Boolean) as Hospital[]

      setHospitals(parsed)
      updateMarkers(parsed, lat, lng)
    } catch (err: any) {
      setError(err.message || "Failed to fetch hospitals")
    } finally {
      setLoading(false)
    }
  }

  function updateMarkers(hospitals: Hospital[], userLat: number, userLng: number) {
    const L = leafletRef.current
    const map = mapRef.current
    if (!L || !map) return

    // Clear existing markers
    markersRef.current.forEach((m) => map.removeLayer(m))
    markersRef.current = []
    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current)
    }

    // Add user marker
    const userIcon = L.divIcon({
      html: `<div style="width:16px;height:16px;background:#3cdd74;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(60,221,116,0.5);"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
      className: "",
    })
    userMarkerRef.current = L.marker([userLat, userLng], { icon: userIcon })
      .addTo(map)
      .bindPopup("<strong>Your Location</strong>")

    // Add hospital markers
    const hospitalIcon = L.divIcon({
      html: `<div style="width:28px;height:28px;background:white;border:2px solid #3cdd74;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.15);font-size:14px;">🏥</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      className: "",
    })

    hospitals.forEach((h) => {
      const marker = L.marker([h.lat, h.lon], { icon: hospitalIcon }).addTo(map)
      const popupContent = `
        <div style="font-family:Inter,sans-serif;min-width:180px;">
          <strong style="font-size:14px;color:#1a3a2a;">${h.name}</strong>
          ${h.address ? `<p style="margin:4px 0 0;font-size:12px;color:#666;">${h.address}</p>` : ""}
          ${h.phone ? `<p style="margin:2px 0 0;font-size:12px;color:#3cdd74;">${h.phone}</p>` : ""}
          <a href="https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}" 
             target="_blank" rel="noopener"
             style="display:inline-block;margin-top:8px;padding:4px 12px;background:#3cdd74;color:white;border-radius:6px;text-decoration:none;font-size:12px;font-weight:600;">
            Get Directions
          </a>
        </div>
      `
      marker.bindPopup(popupContent)
      markersRef.current.push(marker)
    })
  }

  function handleRecenter() {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          setUserLocation(loc)
          if (mapRef.current) {
            mapRef.current.setView([loc.lat, loc.lng], 14)
          }
        },
        () => setError("Unable to get your location")
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Title area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex flex-col mb-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-2">MediMap</h1>
          <p className="text-gray-500 text-base sm:text-lg">Find hospitals and medical facilities near you</p>
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-2xl border border-gray-200"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <label className="text-sm font-medium text-gray-600 whitespace-nowrap">
            Search radius:
          </label>
          <input
            type="range"
            min={1000}
            max={20000}
            step={1000}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="flex-1 accent-[#3cdd74]"
          />
          <span className="text-sm font-semibold text-[#3cdd74] min-w-[50px]">
            {radius >= 1000 ? `${radius / 1000}km` : `${radius}m`}
          </span>
        </div>
        <Button
          onClick={handleRecenter}
          className="bg-[#3cdd74] hover:bg-[#2bb85e] text-white rounded-xl gap-2"
        >
          <Navigation className="w-4 h-4" />
          Re-centre
        </Button>
      </motion.div>

      {/* Status messages */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 p-3 bg-amber-50 text-amber-700 rounded-xl text-sm"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </motion.div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Map container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative rounded-2xl overflow-hidden border border-gray-200 flex-1 h-[50vh] lg:h-[65vh] min-h-[300px]"
        >
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Loading overlay */}
          {loading && (
            <div className="absolute inset-0 bg-white/90 flex items-center justify-center z-[1000]">
              <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-2xl border border-gray-200">
                <Loader2 className="w-5 h-5 animate-spin text-[#3cdd74]" />
                <span className="text-gray-600 font-medium">Finding hospitals...</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Hospital list */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="w-full lg:w-[350px] flex flex-col gap-4 order-first lg:order-last"
        >
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-black text-gray-900">Nearby Hospitals</h2>
            {!loading && hospitals.length > 0 && (
              <span className="text-sm font-semibold text-[#3cdd74] bg-[#edfaf2] px-3 py-1 rounded-full">
                {hospitals.length} found
              </span>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto max-h-[40vh] lg:max-h-[65vh] pr-2 space-y-3 lg:space-y-4 custom-scrollbar">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 animate-spin text-[#3cdd74]" />
              </div>
            ) : hospitals.length > 0 ? (
              hospitals.map((h, i) => (
                <div key={h.id || i} className="p-4 bg-white rounded-2xl shadow-sm border border-[#3cdd74]/15 hover:border-[#3cdd74]/40 transition-colors flex flex-col gap-2">
                  <h3 className="font-bold text-gray-800 text-sm">{h.name}</h3>
                  {h.address && <p className="text-xs text-gray-500 leading-relaxed">{h.address}</p>}
                  {h.phone && <p className="text-xs text-[#3cdd74] font-medium">{h.phone}</p>}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-center gap-2 text-xs font-semibold py-2.5 px-4 bg-[#edfaf2] hover:bg-[#3cdd74] hover:text-white text-[#2bb85e] rounded-xl transition-all duration-300"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Get Directions
                  </a>
                </div>
              ))
            ) : (
              !error && (
                <div className="flex flex-col items-center justify-center h-40 text-center px-4">
                  <p className="text-gray-500 text-sm">No hospitals found within {radius / 1000}km.</p>
                  <p className="text-gray-400 text-xs mt-1">Try increasing the search radius.</p>
                </div>
              )
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default MediMapInner
