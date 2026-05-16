interface TourRequest {
  employee: string;
  stops: Array<{ customer: string; address: string; durationMinutes: number }>;
  startAddress: string;
}

export function planTour(request: TourRequest) {
  const start = new Date();
  const stopCount = request.stops.length;
  const travelMinutes = stopCount * 15;
  const durationMinutes = request.stops.reduce((sum, stop) => sum + stop.durationMinutes, 0) + travelMinutes;
  const end = new Date(start.getTime() + durationMinutes * 60_000);

  return {
    id: `tour-${Date.now()}`,
    employee: request.employee,
    stops: request.stops,
    startAddress: request.startAddress,
    startTime: start,
    endTime: end,
    travelMinutes,
    durationMinutes,
  };
}
