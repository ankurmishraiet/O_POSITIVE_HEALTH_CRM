// Returns start and end of a day (default: today)
const dayRange = (dateString) => {
  const start = dateString ? new Date(dateString) : new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
};

// Returns start and end of the day before the given start
const previousDayRange = (start) => {
  const prevStart = new Date(start);
  prevStart.setDate(prevStart.getDate() - 1);
  return { start: prevStart, end: start };
};

// Percent change between today and yesterday
const percentChange = (today, yesterday) => {
  if (!yesterday) return 0;
  return Math.round(((today - yesterday) / yesterday) * 100);
};

module.exports = { dayRange, previousDayRange, percentChange };
