'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import L from 'leaflet';
import { Flame, MapPin, Crosshair, X, AlertTriangle, Shield, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ReportForm } from '@/components/ui/report-form';
import { BaseMapSelector } from '@/components/map/base-map-selector';
import { useLanguage } from '@/lib/i18n/language-context';
import type { BaseMapType } from '@/components/map/leaflet-map';

// Dynamic imports for Leaflet components (SSR disabled)
const LeafletMap = dynamic(
  () => import('@/components/map/leaflet-map').then((mod) => mod.LeafletMap),
  { ssr: false, loading: () => <MapLoadingState /> }
);

const HydrantLayer = dynamic(
  () => import('@/components/map/hydrant-layer').then((mod) => mod.HydrantLayer),
  { ssr: false }
);

const StationLayer = dynamic(
  () => import('@/components/map/station-layer').then((mod) => mod.StationLayer),
  { ssr: false }
);

function MapLoadingState() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 dark:from-slate-900 dark:to-slate-800">
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
          <Flame className="absolute inset-0 m-auto h-5 w-5 text-primary" />
        </div>
        <span className="text-sm text-muted-foreground">Loading map...</span>
      </div>
    </div>
  );
}

export default function CitizenPage() {
  const { t, language } = useLanguage();
  const [map, setMap] = useState<L.Map | null>(null);
  const [baseMap, setBaseMap] = useState<BaseMapType>('openstreet');
  const [selectedLocation, setSelectedLocation] = useState<[number, number] | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationMarker, setLocationMarker] = useState<L.Marker | null>(null);
  const [selectionMarker, setSelectionMarker] = useState<L.Marker | null>(null);

  // Create user location icon
  const createUserLocationIcon = () => {
    return L.divIcon({
      className: 'user-location-marker',
      html: `
        <div style="
          width: 20px;
          height: 20px;
          background-color: #3b82f6;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.5);
        "></div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
  };

  // Create selection marker icon
  const createSelectionIcon = () => {
    return L.divIcon({
      className: 'selection-marker',
      html: `
        <div style="position: relative;">
          <div class="incident-marker-pulse" style="
            position: absolute;
            width: 48px;
            height: 48px;
            background-color: rgba(239, 68, 68, 0.3);
            border-radius: 50%;
            top: -12px;
            left: -12px;
          "></div>
          <div style="
            width: 28px;
            height: 28px;
            background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 4px 16px rgba(239, 68, 68, 0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            z-index: 10;
          ">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/>
            </svg>
          </div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
  };

  // Handle map click
  const handleMapClick = useCallback((latlng: L.LatLng) => {
    setSelectedLocation([latlng.lat, latlng.lng]);
    setLocationError(null);
  }, []);

  // Update selection marker when location changes
  useEffect(() => {
    if (!map) return;

    if (selectionMarker) {
      map.removeLayer(selectionMarker);
    }

    if (selectedLocation) {
      const marker = L.marker(selectedLocation, {
        icon: createSelectionIcon(),
      }).addTo(map);
      
      setSelectionMarker(marker);
    }

    return () => {
      if (selectionMarker) {
        map.removeLayer(selectionMarker);
      }
    };
  }, [map, selectedLocation]);

  // Get user's current location
  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(
        language === 'sw' 
          ? 'Kivinjari chako hakisaidii GPS' 
          : 'Geolocation is not supported by your browser'
      );
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const coords: [number, number] = [latitude, longitude];
        
        setSelectedLocation(coords);
        
        if (map) {
          map.setView(coords, 16);
          
          // Add/update user location marker
          if (locationMarker) {
            locationMarker.setLatLng(coords);
          } else {
            const marker = L.marker(coords, {
              icon: createUserLocationIcon(),
            }).addTo(map);
            setLocationMarker(marker);
          }
        }
        
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError(
              language === 'sw' 
                ? 'Ruhusa ya GPS imekataliwa' 
                : 'Location permission denied'
            );
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError(
              language === 'sw' 
                ? 'Mahali hapapatikani' 
                : 'Location unavailable'
            );
            break;
          case error.TIMEOUT:
            setLocationError(
              language === 'sw' 
                ? 'Muda wa GPS umeisha' 
                : 'Location request timed out'
            );
            break;
          default:
            setLocationError(
              language === 'sw' 
                ? 'Imeshindikana kupata mahali' 
                : 'Failed to get location'
            );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [map, locationMarker, language]);

  // Handle map ready
  const handleMapReady = useCallback((mapInstance: L.Map) => {
    setMap(mapInstance);
  }, []);

  // Handle report submission success
  const handleReportSuccess = useCallback(() => {
    setShowReportForm(false);
    setSelectedLocation(null);
    
    if (selectionMarker && map) {
      map.removeLayer(selectionMarker);
      setSelectionMarker(null);
    }
  }, [map, selectionMarker]);

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col bg-gradient-to-br from-orange-50 to-red-50 dark:from-slate-900 dark:to-slate-800">
      {/* Header Card */}
      <div className="absolute left-2 right-2 top-2 z-[1000] sm:left-4 sm:right-4 sm:top-4">
        <Card className="rounded-2xl border-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-lg">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Title */}
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 shadow-lg">
                  <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-base sm:text-lg font-bold text-foreground">{t.citizen.title}</h1>
                  <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1">{t.citizen.subtitle}</p>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex items-center gap-2">
                <BaseMapSelector
                  currentMap={baseMap}
                  onMapChange={setBaseMap}
                />
                <Button
                  variant="default"
                  size="sm"
                  onClick={getUserLocation}
                  disabled={isLocating}
                  className="gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600"
                >
                  <Crosshair className={`h-4 w-4 ${isLocating ? 'animate-pulse' : ''}`} />
                  <span className="hidden sm:inline">{t.citizen.useMyLocation}</span>
                  <span className="sm:hidden">GPS</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Location Error Alert */}
      {locationError && (
        <div className="absolute left-2 right-2 top-20 z-[1000] sm:left-4 sm:right-4 sm:top-24">
          <Card className="rounded-2xl border-destructive/50 bg-destructive/10 backdrop-blur-xl">
            <CardContent className="flex items-center justify-between p-3">
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                <span className="line-clamp-1">{locationError}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 flex-shrink-0"
                onClick={() => setLocationError(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Map */}
      <div className="flex-1">
        <LeafletMap
          onMapReady={handleMapReady}
          onMapClick={handleMapClick}
          className="h-full w-full"
          baseMap={baseMap}
        />
        {map && (
          <>
            <HydrantLayer map={map} visible={true} />
            <StationLayer map={map} visible={true} />
          </>
        )}
      </div>

      {/* Bottom Action Bar */}
      {!showReportForm && (
        <div className="absolute bottom-4 left-2 right-2 z-[1000] sm:left-4 sm:right-4 safe-area-bottom">
          {/* Location Display */}
          {selectedLocation && (
            <Card className="mb-3 rounded-2xl border-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl">
              <CardContent className="flex items-center gap-3 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {language === 'sw' ? 'Mahali Ulipochagua' : 'Selected Location'}
                  </p>
                  <p className="font-mono text-sm font-medium truncate">
                    {selectedLocation[0].toFixed(5)}, {selectedLocation[1].toFixed(5)}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Report Button */}
          <Button
            size="lg"
            onClick={() => setShowReportForm(true)}
            disabled={!selectedLocation}
            className="w-full gap-3 rounded-2xl py-6 text-lg font-semibold bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 shadow-lg shadow-red-500/30 touch-target"
          >
            <Flame className="h-6 w-6" />
            {t.citizen.reportButton}
          </Button>

          {/* Help Text */}
          {!selectedLocation && (
            <p className="mt-2 text-center text-xs sm:text-sm text-muted-foreground">
              {language === 'sw' 
                ? 'Bonyeza ramani kuchagua mahali pa moto au tumia GPS' 
                : 'Tap the map to select fire location or use GPS'}
            </p>
          )}

          {/* Emergency Hotline */}
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Phone className="h-3 w-3" />
            <span>{language === 'sw' ? 'Dharura:' : 'Emergency:'}</span>
            <a href="tel:114" className="font-bold text-primary hover:underline">114</a>
          </div>
        </div>
      )}

      {/* Report Form Modal */}
      {showReportForm && (
        <div className="absolute bottom-0 left-0 right-0 z-[1000] max-h-[80vh] overflow-y-auto p-2 sm:p-4 safe-area-bottom">
          <ReportForm
            selectedLocation={selectedLocation}
            onSubmitSuccess={handleReportSuccess}
            onClose={() => setShowReportForm(false)}
          />
        </div>
      )}
    </div>
  );
}
