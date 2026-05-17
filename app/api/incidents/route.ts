import { NextRequest, NextResponse } from 'next/server';

// In-memory store for incidents (in production, use database)
let incidents: Incident[] = [];
let lastId = 0;

export interface Incident {
  id: string;
  coordinates: [number, number];
  status: 'pending' | 'responding' | 'resolved';
  fireType: string;
  description?: string;
  reporterPhone?: string;
  reportedAt: string;
  respondedAt?: string;
  resolvedAt?: string;
  assignedStationId?: string;
  nearestHydrantId?: string;
}

// GET - Fetch all incidents
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const since = searchParams.get('since');

  let filteredIncidents = [...incidents];

  // Filter by status
  if (status) {
    filteredIncidents = filteredIncidents.filter((i) => i.status === status);
  }

  // Filter by time (for polling)
  if (since) {
    const sinceTime = new Date(since).getTime();
    filteredIncidents = filteredIncidents.filter(
      (i) => new Date(i.reportedAt).getTime() > sinceTime
    );
  }

  return NextResponse.json({
    success: true,
    data: filteredIncidents,
    total: filteredIncidents.length,
    timestamp: new Date().toISOString(),
  });
}

// POST - Create new incident (from citizen)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { coordinates, fireType, description, reporterPhone } = body;

    if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
      return NextResponse.json(
        { success: false, error: 'Invalid coordinates' },
        { status: 400 }
      );
    }

    // Generate ID
    lastId++;
    const id = `INC-${Date.now()}-${lastId}`;

    // Find nearest station and hydrant (simplified)
    const nearestStationId = findNearestStation(coordinates);
    const nearestHydrantId = findNearestHydrant(coordinates);

    const newIncident: Incident = {
      id,
      coordinates,
      status: 'pending',
      fireType: fireType || 'other',
      description,
      reporterPhone,
      reportedAt: new Date().toISOString(),
      assignedStationId: nearestStationId,
      nearestHydrantId: nearestHydrantId,
    };

    incidents.unshift(newIncident);

    // Keep only last 100 incidents in memory
    if (incidents.length > 100) {
      incidents = incidents.slice(0, 100);
    }

    return NextResponse.json({
      success: true,
      data: newIncident,
      message: 'Incident reported successfully',
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to create incident' },
      { status: 500 }
    );
  }
}

// Helper functions for finding nearest station/hydrant
function findNearestStation(coordinates: [number, number]): string {
  // Simplified - in production, use spatial query
  const stations = [
    { id: 'station-1', coords: [-6.8160, 39.2820] },
    { id: 'station-2', coords: [-6.7922, 39.2621] },
    { id: 'station-3', coords: [-6.8283, 39.2689] },
    { id: 'station-4', coords: [-6.7756, 39.2384] },
  ];

  let nearest = stations[0];
  let minDist = Number.MAX_VALUE;

  stations.forEach((station) => {
    const dist = Math.sqrt(
      Math.pow(station.coords[0] - coordinates[0], 2) +
      Math.pow(station.coords[1] - coordinates[1], 2)
    );
    if (dist < minDist) {
      minDist = dist;
      nearest = station;
    }
  });

  return nearest.id;
}

function findNearestHydrant(coordinates: [number, number]): string {
  // Simplified - in production, use spatial query from GeoServer/PostGIS
  return `hydrant-${Math.floor(Math.random() * 50) + 1}`;
}
