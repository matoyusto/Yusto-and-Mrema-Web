'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import L from 'leaflet';
import { Flame, AlertTriangle, CheckCircle, Clock, Volume2, VolumeX, MapPin, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { StatsCard } from '@/components/ui/stats-card';
import { IncidentCard } from '@/components/ui/incident-card';
import { AlarmNotification } from '@/components/ui/alarm-notification';
import { LayerControls } from '@/components/map/layer-controls';
import { BaseMapSelector } from '@/components/map/base-map-selector';
import { LoginModal } from '@/components/auth/login-modal';
import { useLanguage } from '@/lib/i18n/language-context';
import { useIncidentStore, type Incident } from '@/lib/store/incidents';
import { fireHydrants } from '@/lib/data/hydrants';
import { fireStations } from '@/lib/data/stations';
import { voiceNavigation } from '@/lib/services/voice-navigation';
import type { BaseMapType } from '@/components/map/leaflet-map';

// Dynamic imports for Leaflet components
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

const IncidentLayer = dynamic(
  () => import('@/components/map/incident-layer').then((mod) => mod.IncidentLayer),
  { ssr: false }
);

const DualRouting = dynamic(
  () => import('@/components/map/routing-control').then((mod) => mod.DualRouting),
  { ssr: false }
);

function MapLoadingState() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
          <Flame className="absolute inset-0 m-auto h-5 w-5 text-primary" />
        </div>
        <span className="text-sm text-slate-400">Loading map...</span>
      </div>
    </div>
  );
}

export default function ZimamatoPage() {
  const { t, language } = useLanguage();
  const {
    incidents,
    selectedIncidentId,
    showRoute,
    selectIncident,
    toggleRoute,
    updateIncidentStatus,
    getActiveIncidents,
    getPendingIncidents,
    getResolvedTodayCount,
    addIncident,
  } = useIncidentStore();

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Map and UI state
  const [map, setMap] = useState<L.Map | null>(null);
  const [baseMap, setBaseMap] = useState<BaseMapType>('openstreet');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [layers, setLayers] = useState({
    hydrants: true,
    stations: true,
    incidents: true,
    wards: false,
    riskZones: false,
  });

  // Check authentication on mount
  useEffect(() => {
    const authStatus = sessionStorage.getItem('zimamoto_auth');
    const authTime = sessionStorage.getItem('zimamoto_auth_time');
    
    if (authStatus === 'authenticated' && authTime) {
      // Session expires after 8 hours
      const elapsed = Date.now() - parseInt(authTime);
      if (elapsed < 8 * 60 * 60 * 1000) {
        setIsAuthenticated(true);
      } else {
        sessionStorage.removeItem('zimamoto_auth');
        sessionStorage.removeItem('zimamoto_auth_time');
      }
    }
  }, []);

  // Update voice language when language changes
  useEffect(() => {
    voiceNavigation.setLanguage(language);
  }, [language]);

  // Update voice enabled state
  useEffect(() => {
    voiceNavigation.setEnabled(voiceEnabled);
  }, [voiceEnabled]);

  const selectedIncident = selectedIncidentId
    ? incidents.find((i) => i.id === selectedIncidentId)
    : null;

  // Get routing coordinates
  const getRoutingCoords = () => {
    if (!selectedIncident) return { station: null, incident: null, hydrant: null };

    const station = selectedIncident.assignedStationId
      ? fireStations.find((s) => s.id === selectedIncident.assignedStationId)
      : null;
    const hydrant = selectedIncident.nearestHydrantId
      ? fireHydrants.find((h) => h.id === selectedIncident.nearestHydrantId)
      : null;

    return {
      station: station?.coordinates || null,
      incident: selectedIncident.coordinates,
      hydrant: hydrant?.coordinates || null,
    };
  };

  const routingCoords = getRoutingCoords();

  // Handle layer toggle
  const handleLayerToggle = (layer: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  // Handle map ready
  const handleMapReady = useCallback((mapInstance: L.Map) => {
    setMap(mapInstance);
  }, []);

  // Handle incident click on map
  const handleIncidentClick = useCallback((incident: Incident) => {
    selectIncident(incident.id);
    toggleRoute(true);
    if (map) {
      map.setView(incident.coordinates, 15);
    }
    
    // Voice announcement
    if (voiceEnabled) {
      voiceNavigation.speakCustom(
        'Tukio limechaguliwa. Inaonyesha njia.',
        'Incident selected. Showing route.'
      );
    }
  }, [map, selectIncident, toggleRoute, voiceEnabled]);

  // Handle respond to incident
  const handleRespond = (incidentId: string) => {
    updateIncidentStatus(incidentId, 'responding');
    
    if (voiceEnabled) {
      voiceNavigation.speakCustom(
        'Umeanza safari kwenda kwenye tukio. Fuata maelekezo ya sauti.',
        'You are responding to the incident. Follow voice directions.'
      );
    }
  };

  // Handle resolve incident
  const handleResolve = (incidentId: string) => {
    updateIncidentStatus(incidentId, 'resolved');
    toggleRoute(false);
    
    if (voiceEnabled) {
      voiceNavigation.speakCustom(
        'Tukio limekamilika. Hongera!',
        'Incident resolved. Well done!'
      );
    }
  };

  // Handle view route
  const handleViewRoute = (incidentId: string) => {
    selectIncident(incidentId);
    toggleRoute(true);
    const incident = incidents.find((i) => i.id === incidentId);
    if (incident && map) {
      map.setView(incident.coordinates, 14);
    }
    
    if (voiceEnabled) {
      voiceNavigation.speakInstruction('startNavigation');
    }
  };

  // Calculate average response time
  const avgResponseTime = () => {
    const respondedIncidents = incidents.filter((i) => i.respondedAt);
    if (respondedIncidents.length === 0) return 0;

    const totalTime = respondedIncidents.reduce((sum, i) => {
      const reportedTime = new Date(i.reportedAt).getTime();
      const respondedTime = new Date(i.respondedAt!).getTime();
      return sum + (respondedTime - reportedTime);
    }, 0);

    return Math.round(totalTime / respondedIncidents.length / 60000);
  };

  // Show login modal if not authenticated
  if (!isAuthenticated) {
    return <LoginModal onSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Alarm Notification */}
      <AlarmNotification />

      {/* Left Sidebar - Incidents List */}
      <div className="flex w-80 flex-col border-r border-slate-700/50 bg-slate-900/80 backdrop-blur-xl lg:w-96">
        {/* Sidebar Header */}
        <div className="border-b border-slate-700/50 p-4 lg:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 shadow-lg shadow-red-500/20">
              <Flame className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                {t.command.title}
              </h1>
              <p className="text-xs text-slate-400">
                {t.command.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 p-4">
          <StatsCard
            title={t.command.stats.activeIncidents}
            value={getActiveIncidents().length}
            icon={Flame}
            shadowClass="card-shadow-fire"
            iconColor="text-red-500"
          />
          <StatsCard
            title={t.command.stats.pendingReports}
            value={getPendingIncidents().length}
            icon={AlertTriangle}
            shadowClass="card-shadow-orange"
            iconColor="text-orange-500"
          />
          <StatsCard
            title={t.command.stats.resolvedToday}
            value={getResolvedTodayCount()}
            icon={CheckCircle}
            shadowClass="card-shadow-success"
            iconColor="text-green-500"
          />
          <StatsCard
            title={t.command.stats.avgResponseTime}
            value={`${avgResponseTime()} min`}
            icon={Clock}
            shadowClass="card-shadow-blue"
            iconColor="text-blue-500"
          />
        </div>

        {/* Incidents List Header */}
        <div className="flex items-center justify-between border-t border-slate-700/50 px-4 py-3">
          <h2 className="font-semibold text-white">
            {t.command.incidents.title}
          </h2>
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
            {incidents.length}
          </span>
        </div>

        {/* Incidents List */}
        <ScrollArea className="flex-1 px-4 pb-4">
          <div className="space-y-3">
            {incidents.length === 0 ? (
              <Card className="rounded-2xl border-slate-700/50 bg-slate-800/50">
                <CardContent className="py-8 text-center">
                  <CheckCircle className="mx-auto mb-2 h-8 w-8 text-green-500" />
                  <p className="text-sm text-slate-400">
                    {t.command.incidents.noIncidents}
                  </p>
                </CardContent>
              </Card>
            ) : (
              [...incidents]
                .sort((a, b) => {
                  const order = { pending: 0, responding: 1, resolved: 2 };
                  return order[a.status] - order[b.status];
                })
                .map((incident) => (
                  <IncidentCard
                    key={incident.id}
                    incident={incident}
                    isSelected={incident.id === selectedIncidentId}
                    onSelect={() => handleIncidentClick(incident)}
                    onRespond={() => handleRespond(incident.id)}
                    onResolve={() => handleResolve(incident.id)}
                    onViewRoute={() => handleViewRoute(incident.id)}
                  />
                ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Map Area */}
      <div className="relative flex-1">
        <LeafletMap 
          onMapReady={handleMapReady} 
          className="h-full w-full"
          baseMap={baseMap}
        />

        {map && (
          <>
            <HydrantLayer map={map} visible={layers.hydrants} />
            <StationLayer map={map} visible={layers.stations} />
            <IncidentLayer
              map={map}
              visible={layers.incidents}
              onIncidentClick={handleIncidentClick}
            />
            {showRoute && selectedIncident && (
              <DualRouting
                map={map}
                stationCoords={routingCoords.station}
                incidentCoords={routingCoords.incident}
                hydrantCoords={routingCoords.hydrant}
                visible={showRoute}
              />
            )}
          </>
        )}

        {/* Top Controls Bar */}
        <div className="absolute left-4 right-4 top-4 z-[1000] flex items-center justify-between">
          {/* Base Map Selector */}
          <BaseMapSelector
            currentMap={baseMap}
            onMapChange={setBaseMap}
          />

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Voice Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`gap-2 rounded-xl bg-card/95 backdrop-blur-sm ${
                voiceEnabled ? 'text-green-500' : 'text-muted-foreground'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {language === 'sw' ? 'Sauti' : 'Voice'}
              </span>
            </Button>

            {/* Layer Controls */}
            <LayerControls
              layers={layers}
              onLayerToggle={handleLayerToggle}
              className="bg-card/95 backdrop-blur-sm"
            />
          </div>
        </div>

        {/* Route Info Panel - Bottom */}
        {showRoute && selectedIncident && (
          <div className="absolute bottom-4 left-4 right-4 z-[1000]">
            <Card className="rounded-2xl border-0 bg-slate-900/95 backdrop-blur-xl shadow-2xl">
              <CardContent className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 shadow-lg">
                      <Navigation className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {language === 'sw' ? 'Unaelekezwa' : 'Navigating'}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <MapPin className="h-3 w-3" />
                        {selectedIncident.coordinates[0].toFixed(4)}, {selectedIncident.coordinates[1].toFixed(4)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedIncident.status === 'pending' && (
                      <Button
                        size="sm"
                        onClick={() => handleRespond(selectedIncident.id)}
                        className="gap-1 rounded-xl bg-gradient-to-r from-red-600 to-orange-500"
                      >
                        {t.command.incidents.respondButton}
                      </Button>
                    )}
                    {selectedIncident.status === 'responding' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleResolve(selectedIncident.id)}
                        className="gap-1 rounded-xl bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4" />
                        {t.command.incidents.resolveButton}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        selectIncident(null);
                        toggleRoute(false);
                      }}
                      className="rounded-xl border-slate-600 text-slate-300 hover:bg-slate-800"
                    >
                      {t.common.close}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
