import { NextRequest, NextResponse } from 'next/server';

// In-memory incidents store reference (shared with main route)
// In production, this would be a database query

interface UpdateBody {
  status?: 'pending' | 'responding' | 'resolved';
  assignedStationId?: string;
  nearestHydrantId?: string;
}

// GET - Get single incident
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // In production, fetch from database
  return NextResponse.json({
    success: true,
    message: `Incident ${id} details`,
    note: 'Connect to database for real data',
  });
}

// PATCH - Update incident status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: UpdateBody = await request.json();
    const { status } = body;

    // Validate status
    if (status && !['pending', 'responding', 'resolved'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status' },
        { status: 400 }
      );
    }

    // In production, update database
    const updatedIncident = {
      id,
      status,
      updatedAt: new Date().toISOString(),
      ...(status === 'responding' && { respondedAt: new Date().toISOString() }),
      ...(status === 'resolved' && { resolvedAt: new Date().toISOString() }),
    };

    return NextResponse.json({
      success: true,
      data: updatedIncident,
      message: `Incident ${id} updated successfully`,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to update incident' },
      { status: 500 }
    );
  }
}

// DELETE - Delete incident (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // In production, soft delete from database
  return NextResponse.json({
    success: true,
    message: `Incident ${id} deleted`,
  });
}
