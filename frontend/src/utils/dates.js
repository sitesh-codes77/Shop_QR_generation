function dateFromInputValue(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function startOfLocalDay(date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfLocalDay(date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function getRangeDates(range, customFrom, customTo) {
  if (range === "custom") {
    if (!customFrom || !customTo) {
      throw new Error("Choose both From Date and To Date");
    }

    const start = startOfLocalDay(dateFromInputValue(customFrom));
    const end = endOfLocalDay(dateFromInputValue(customTo));

    if (start > end) {
      throw new Error("From Date must be before To Date");
    }

    return { start, end };
  }

  const days = Number(range);
  const end = endOfLocalDay(new Date());
  const start = startOfLocalDay(new Date());
  start.setDate(start.getDate() - (days - 1));

  return { start, end };
}

export function formatDisplayDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
